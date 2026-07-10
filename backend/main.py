from fastapi import FastAPI, File, UploadFile, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import sqlite3
import os
from datetime import datetime, timedelta
from typing import Optional, List, Tuple
import uvicorn
from PIL import Image, ImageStat, ImageEnhance
import io
import numpy as np
from collections import Counter
import requests
import base64
import json
import re

app = FastAPI(title="Indian Note Detection API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
DB_PATH = "note_history.db"

def init_db():
    """Initialize SQLite database"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS note_detections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT NOT NULL,
            is_authentic INTEGER NOT NULL,
            amount INTEGER,
            image_path TEXT,
            notes TEXT,
            confidence_score REAL,
            security_features TEXT,
            image_quality REAL
        )
    """)
    conn.commit()
    conn.close()

# Initialize database on startup
init_db()

# Gemini API configuration
GEMINI_API_KEY = "AIzaSyCxCvv8srO4-exD_x9MU8TXeYrYh5HYGsc"
GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"

# Indian currency note denominations with their characteristics
INDIAN_NOTES = {
    10: {"color": "brown", "size": (137, 63), "features": ["watermark", "security_thread"]},
    20: {"color": "green", "size": (147, 63), "features": ["watermark", "security_thread", "latent_image"]},
    50: {"color": "violet", "size": (147, 73), "features": ["watermark", "security_thread", "hologram"]},
    100: {"color": "blue", "size": (157, 73), "features": ["watermark", "security_thread", "hologram", "microprinting"]},
    200: {"color": "yellow", "size": (166, 66), "features": ["watermark", "security_thread", "hologram", "microprinting"]},
    500: {"color": "stone_grey", "size": (167, 73), "features": ["watermark", "security_thread", "hologram", "microprinting", "see_through"]},
    2000: {"color": "magenta", "size": (166, 66), "features": ["watermark", "security_thread", "hologram", "microprinting", "see_through", "color_shift"]}
}

def analyze_image_quality(image: Image.Image) -> float:
    """Analyze image quality and return a score (0-100)"""
    try:
        # Convert to RGB if needed
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Calculate sharpness (variance of Laplacian)
        from PIL import ImageFilter
        gray = image.convert('L')
        laplacian = gray.filter(ImageFilter.Kernel((3, 3), (-1, -1, -1, -1, 8, -1, -1, -1, -1)))
        stat = ImageStat.Stat(laplacian)
        sharpness = stat.var[0]
        
        # Calculate brightness and contrast
        stat = ImageStat.Stat(image)
        brightness = sum(stat.mean) / 3
        contrast = sum(stat.stddev) / 3
        
        # Normalize scores
        quality_score = min(100, (sharpness / 100) * 40 + (brightness / 255) * 30 + (contrast / 100) * 30)
        return round(quality_score, 2)
    except:
        return 50.0

def detect_security_features(image: Image.Image) -> List[str]:
    """Detect security features in the note"""
    detected_features = []
    
    try:
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        width, height = image.size
        
        # Check for watermark (usually in left side)
        left_region = image.crop((0, 0, width // 4, height))
        left_stat = ImageStat.Stat(left_region)
        if left_stat.mean[0] < 200:  # Darker region suggests watermark
            detected_features.append("watermark")
        
        # Check for security thread (vertical line)
        center_x = width // 2
        thread_region = image.crop((center_x - 5, 0, center_x + 5, height))
        thread_stat = ImageStat.Stat(thread_region)
        if thread_stat.stddev[0] > 30:  # Variation suggests thread
            detected_features.append("security_thread")
        
        # Check image quality for hologram detection
        quality = analyze_image_quality(image)
        if quality > 60:
            detected_features.append("hologram")
        
        # Microprinting check (would need high resolution)
        if width > 1000 and height > 500:
            detected_features.append("microprinting")
        
    except Exception as e:
        pass
    
    return detected_features

def detect_note_amount(image: Image.Image) -> Tuple[Optional[int], float]:
    """Detect the amount/denomination from the note image with confidence"""
    try:
        # Convert to RGB if needed
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        width, height = image.size
        aspect_ratio = width / height
        
        # Get color analysis
        stat = ImageStat.Stat(image)
        avg_r, avg_g, avg_b = stat.mean
        
        # Calculate dominant color
        pixels = np.array(image)
        pixels_flat = pixels.reshape(-1, 3)
        
        # Analyze color distribution
        brightness = (avg_r + avg_g + avg_b) / 3
        saturation = np.std([avg_r, avg_g, avg_b])
        
        # Size-based detection (Indian notes have specific dimensions)
        # Normalized dimensions (approximate ratios)
        size_ratios = {
            10: 2.17,
            20: 2.33,
            50: 2.01,
            100: 2.15,
            200: 2.52,
            500: 2.29,
            2000: 2.52
        }
        
        # Color-based detection (simplified)
        color_hints = {
            10: (brightness < 120, "brown"),
            20: (100 < brightness < 140 and avg_g > avg_r, "green"),
            50: (120 < brightness < 160 and avg_b > avg_r, "violet"),
            100: (130 < brightness < 170 and avg_b > avg_g, "blue"),
            200: (brightness > 150 and avg_r > avg_b, "yellow"),
            500: (100 < brightness < 140, "grey"),
            2000: (brightness < 110 and avg_r > avg_b, "magenta")
        }
        
        # Multi-factor scoring
        scores = {}
        for amount, info in INDIAN_NOTES.items():
            score = 0.0
            
            # Aspect ratio match
            expected_ratio = size_ratios.get(amount, 2.3)
            ratio_diff = abs(aspect_ratio - expected_ratio)
            if ratio_diff < 0.3:
                score += 30 - (ratio_diff * 50)
            
            # Color match
            color_match, _ = color_hints.get(amount, (False, ""))
            if color_match:
                score += 40
            
            # Size match (normalized)
            expected_size = info["size"]
            size_score = 1 - abs(width / expected_size[0] - 1) * 0.5
            size_score = max(0, min(1, size_score))
            score += size_score * 30
            
            scores[amount] = max(0, min(100, score))
        
        # Get best match
        best_amount = max(scores, key=scores.get)
        confidence = scores[best_amount]
        
        # Only return if confidence is reasonable
        if confidence > 30:
            return best_amount, round(confidence, 2)
        else:
            return None, 0.0
            
    except Exception as e:
        return None, 0.0

def validate_indian_note(image: Image.Image, amount: Optional[int], detected_features: List[str]) -> Tuple[bool, float, str]:
    """Validate if the note is an authentic Indian currency note"""
    if amount is None or amount not in INDIAN_NOTES:
        return False, 0.0, "Invalid denomination detected"
    
    note_info = INDIAN_NOTES[amount]
    width, height = image.size
    
    # Validation score
    validation_score = 0.0
    reasons = []
    
    # Check 1: Dimensions
    expected_size = note_info["size"]
    width_ratio = width / expected_size[0]
    height_ratio = height / expected_size[1]
    
    if 0.7 < width_ratio < 1.5 and 0.7 < height_ratio < 1.5:
        validation_score += 25
        reasons.append("✓ Correct dimensions")
    else:
        reasons.append("✗ Dimension mismatch")
    
    # Check 2: Aspect ratio
    aspect_ratio = width / height
    expected_ratios = {10: 2.17, 20: 2.33, 50: 2.01, 100: 2.15, 200: 2.52, 500: 2.29, 2000: 2.52}
    expected_ratio = expected_ratios.get(amount, 2.3)
    
    if abs(aspect_ratio - expected_ratio) < 0.3:
        validation_score += 20
        reasons.append("✓ Correct aspect ratio")
    else:
        reasons.append("✗ Aspect ratio mismatch")
    
    # Check 3: Security features
    required_features = note_info["features"]
    found_features = [f for f in detected_features if f in required_features]
    feature_score = (len(found_features) / len(required_features)) * 35
    validation_score += feature_score
    
    if found_features:
        reasons.append(f"✓ Found {len(found_features)}/{len(required_features)} security features")
    else:
        reasons.append("✗ Missing security features")
    
    # Check 4: Image quality
    quality = analyze_image_quality(image)
    quality_score = (quality / 100) * 20
    validation_score += quality_score
    
    if quality > 60:
        reasons.append("✓ Good image quality")
    else:
        reasons.append("⚠ Low image quality")
    
    # Determine authenticity
    is_authentic = validation_score >= 60
    
    return is_authentic, round(validation_score, 2), "; ".join(reasons)

def call_gemini_api(image_base64: str, mime_type: str) -> dict:
    """Call Gemini API to analyze the note image"""
    if not GEMINI_API_KEY:
        raise HTTPException(status_code=500, detail="GEMINI_API_KEY not configured")
    
    prompt = """Analyze this Indian currency note image and provide a JSON response with the following structure:
{
  "amount": <denomination in rupees: 10, 20, 50, 100, 200, 500, or 2000>,
  "is_authentic": <true or false>,
  "confidence": <0-100>,
  "security_features": ["feature1", "feature2", ...],
  "validation_details": "brief explanation",
  "notes": "any additional observations"
}

Focus on:
1. Identifying the denomination (₹10, ₹20, ₹50, ₹100, ₹200, ₹500, ₹2000)
2. Checking authenticity based on security features like watermark, security thread, hologram, microprinting
3. Analyzing print quality, colors, and dimensions
4. Providing confidence score based on how clearly you can see the note features

Return ONLY valid JSON, no additional text."""
    
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": prompt
                    },
                    {
                        "inline_data": {
                            "mime_type": mime_type,
                            "data": image_base64
                        }
                    }
                ]
            }
        ]
    }
    
    headers = {
        "x-goog-api-key": GEMINI_API_KEY,
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.post(GEMINI_API_URL, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        
        result = response.json()
        
        # Extract text from Gemini response
        if "candidates" in result and len(result["candidates"]) > 0:
            text_content = result["candidates"][0]["content"]["parts"][0]["text"]
            
            # Try to extract JSON from the response (handle nested braces)
            # First, try to find JSON object boundaries
            start_idx = text_content.find('{')
            if start_idx != -1:
                brace_count = 0
                end_idx = start_idx
                for i in range(start_idx, len(text_content)):
                    if text_content[i] == '{':
                        brace_count += 1
                    elif text_content[i] == '}':
                        brace_count -= 1
                        if brace_count == 0:
                            end_idx = i + 1
                            break
                
                if brace_count == 0:
                    json_str = text_content[start_idx:end_idx]
                    try:
                        return json.loads(json_str)
                    except json.JSONDecodeError:
                        pass
            
            # Fallback: try to parse the entire response as JSON
            try:
                return json.loads(text_content)
            except json.JSONDecodeError:
                # If all else fails, return a default structure
                raise Exception(f"Could not parse JSON from Gemini response: {text_content[:200]}")
        else:
            raise Exception("No candidates in Gemini response")
            
    except requests.exceptions.RequestException as e:
        raise HTTPException(status_code=500, detail=f"Gemini API error: {str(e)}")
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse Gemini response: {str(e)}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calling Gemini API: {str(e)}")

@app.get("/")
def read_root():
    return {
        "message": "Indian Note Detection API",
        "version": "2.0",
        "endpoints": ["/detect-note", "/history", "/statistics", "/health"]
    }

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.post("/detect-note")
async def detect_note(file: UploadFile = File(...)):
    """Detect and validate Indian currency note using Gemini API"""
    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))
        
        # Convert image to base64
        image_buffer = io.BytesIO()
        image_format = image.format or "PNG"
        mime_type = f"image/{image_format.lower()}" if image_format else "image/png"
        image.save(image_buffer, format=image_format or "PNG")
        image_base64 = base64.b64encode(image_buffer.getvalue()).decode('utf-8')
        
        # Analyze image quality (for fallback metrics)
        quality_score = analyze_image_quality(image)
        
        # Call Gemini API
        gemini_result = call_gemini_api(image_base64, mime_type)
        
        # Extract data from Gemini response
        amount = gemini_result.get("amount")
        is_authentic = gemini_result.get("is_authentic", False)
        confidence_score = gemini_result.get("confidence", 0.0)
        security_features_list = gemini_result.get("security_features", [])
        validation_details = gemini_result.get("validation_details", "")
        notes = gemini_result.get("notes", "")
        
        # Ensure amount is valid
        if amount not in INDIAN_NOTES:
            amount = None
        
        # Convert security_features to list if it's a string
        if isinstance(security_features_list, str):
            security_features_list = [f.strip() for f in security_features_list.split(",") if f.strip()]
        elif not isinstance(security_features_list, list):
            security_features_list = []
        
        # Save image
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        image_dir = "uploads"
        os.makedirs(image_dir, exist_ok=True)
        image_path = f"{image_dir}/{timestamp}_{file.filename}"
        image.save(image_path)
        
        # Store in database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO note_detections 
            (timestamp, is_authentic, amount, image_path, notes, confidence_score, security_features, image_quality)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            datetime.now().isoformat(),
            1 if is_authentic else 0,
            amount,
            image_path,
            f"Detected ₹{amount} note - {'Authentic' if is_authentic else 'Fake'}" if amount else notes,
            confidence_score,
            ", ".join(security_features_list),
            quality_score
        ))
        conn.commit()
        detection_id = cursor.lastrowid
        conn.close()
        
        return JSONResponse({
            "id": detection_id,
            "is_authentic": is_authentic,
            "amount": amount,
            "currency": "INR",
            "confidence_score": round(confidence_score, 2),
            "amount_confidence": round(confidence_score, 2),
            "image_quality": quality_score,
            "security_features": security_features_list,
            "validation_details": validation_details or f"Gemini analysis: {notes}",
            "message": f"Detected ₹{amount} note - {'Authentic' if is_authentic else 'Fake/Counterfeit'} (Confidence: {confidence_score}%)" if amount else f"Analysis: {notes}"
        })
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error processing image: {str(e)}")

@app.get("/history")
def get_history(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    amount: Optional[int] = Query(None),
    is_authentic: Optional[bool] = Query(None),
    start_date: Optional[str] = Query(None),
    end_date: Optional[str] = Query(None)
):
    """Get detection history with filters"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Build query
    query = "SELECT id, timestamp, is_authentic, amount, notes, confidence_score, security_features, image_quality FROM note_detections WHERE 1=1"
    params = []
    
    if amount:
        query += " AND amount = ?"
        params.append(amount)
    
    if is_authentic is not None:
        query += " AND is_authentic = ?"
        params.append(1 if is_authentic else 0)
    
    if start_date:
        query += " AND timestamp >= ?"
        params.append(start_date)
    
    if end_date:
        query += " AND timestamp <= ?"
        params.append(end_date)
    
    query += " ORDER BY timestamp DESC LIMIT ? OFFSET ?"
    params.extend([limit, offset])
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    
    # Get total count
    count_query = "SELECT COUNT(*) FROM note_detections WHERE 1=1"
    count_params = []
    
    if amount:
        count_query += " AND amount = ?"
        count_params.append(amount)
    if is_authentic is not None:
        count_query += " AND is_authentic = ?"
        count_params.append(1 if is_authentic else 0)
    if start_date:
        count_query += " AND timestamp >= ?"
        count_params.append(start_date)
    if end_date:
        count_query += " AND timestamp <= ?"
        count_params.append(end_date)
    
    cursor.execute(count_query, count_params)
    total_count = cursor.fetchone()[0]
    
    conn.close()
    
    history = []
    for row in rows:
        history.append({
            "id": row[0],
            "timestamp": row[1],
            "is_authentic": bool(row[2]),
            "amount": row[3],
            "notes": row[4],
            "confidence_score": row[5] or 0.0,
            "security_features": row[6] or "",
            "image_quality": row[7] or 0.0
        })
    
    return {
        "history": history,
        "total": total_count,
        "limit": limit,
        "offset": offset
    }

@app.get("/statistics")
def get_statistics():
    """Get comprehensive statistics"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    # Total detections
    cursor.execute("SELECT COUNT(*) FROM note_detections")
    total = cursor.fetchone()[0]
    
    # Authentic vs Fake
    cursor.execute("SELECT COUNT(*) FROM note_detections WHERE is_authentic = 1")
    authentic_count = cursor.fetchone()[0]
    fake_count = total - authentic_count
    
    # Amount distribution
    cursor.execute("""
        SELECT amount, COUNT(*) as count 
        FROM note_detections 
        WHERE amount IS NOT NULL
        GROUP BY amount 
        ORDER BY amount
    """)
    amount_dist = {row[0]: row[1] for row in cursor.fetchall()}
    
    # Recent activity (last 7 days)
    week_ago = (datetime.now() - timedelta(days=7)).isoformat()
    cursor.execute("SELECT COUNT(*) FROM note_detections WHERE timestamp >= ?", (week_ago,))
    recent_count = cursor.fetchone()[0]
    
    # Average confidence
    cursor.execute("SELECT AVG(confidence_score) FROM note_detections WHERE confidence_score IS NOT NULL")
    avg_confidence = cursor.fetchone()[0] or 0.0
    
    # Daily activity (last 30 days)
    cursor.execute("""
        SELECT DATE(timestamp) as date, COUNT(*) as count
        FROM note_detections
        WHERE timestamp >= datetime('now', '-30 days')
        GROUP BY DATE(timestamp)
        ORDER BY date DESC
    """)
    daily_activity = [{"date": row[0], "count": row[1]} for row in cursor.fetchall()]
    
    conn.close()
    
    return {
        "total_detections": total,
        "authentic_count": authentic_count,
        "fake_count": fake_count,
        "authentic_percentage": round((authentic_count / total * 100) if total > 0 else 0, 2),
        "amount_distribution": amount_dist,
        "recent_activity_7days": recent_count,
        "average_confidence": round(avg_confidence, 2),
        "daily_activity": daily_activity
    }

@app.delete("/history/{detection_id}")
def delete_history_item(detection_id: int):
    """Delete a specific history item"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM note_detections WHERE id = ?", (detection_id,))
    conn.commit()
    deleted = cursor.rowcount
    conn.close()
    
    if deleted == 0:
        raise HTTPException(status_code=404, detail="Detection not found")
    
    return {"message": "Deleted successfully"}

@app.delete("/history")
def clear_history():
    """Clear all history"""
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    cursor.execute("DELETE FROM note_detections")
    conn.commit()
    deleted = cursor.rowcount
    conn.close()
    
    return {"message": f"Deleted {deleted} records successfully"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
