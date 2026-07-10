# Indian Note Detection Backend

FastAPI backend for detecting and validating Indian currency notes.

## Setup

1. Install Python dependencies:
```bash
cd backend
pip install -r requirements.txt
```

2. Set up Gemini API Key:
   - Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
   - Set it as an environment variable:
   ```bash
   # Windows PowerShell
   $env:GEMINI_API_KEY="your_api_key_here"
   
   # Windows CMD
   set GEMINI_API_KEY=your_api_key_here
   
   # Linux/Mac
   export GEMINI_API_KEY=your_api_key_here
   ```
   Or create a `.env` file in the backend directory with:
   ```
   GEMINI_API_KEY=your_api_key_here
   ```

3. Run the server:
```bash
python main.py
```

The API will be available at `http://localhost:8000`

## Note Detection

The system uses Google Gemini 2.5 Flash model for note detection and validation. The model analyzes:
- Note denomination (₹10, ₹20, ₹50, ₹100, ₹200, ₹500, ₹2000)
- Authenticity verification
- Security features detection
- Confidence scoring

## API Endpoints

- `POST /detect-note` - Upload an image to detect and validate a note
- `GET /history` - Get detection history
- `DELETE /history/{id}` - Delete a specific history item

## Database

SQLite database (`note_history.db`) is automatically created on first run.

