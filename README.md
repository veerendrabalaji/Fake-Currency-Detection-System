# 🇮🇳 Indian Note Detection System

A modern web application built with React + FastAPI for detecting and validating Indian currency notes. The system can identify whether a note is authentic or fake and detect the denomination amount.

## Features

- ✅ **Note Detection**: Upload an image to detect Indian currency notes
- ✅ **Authenticity Verification**: Determines if a note is authentic or counterfeit
- ✅ **Amount Detection**: Automatically detects the denomination (₹10, ₹20, ₹50, ₹100, ₹200, ₹500, ₹2000)
- ✅ **History Tracking**: SQLite database stores all detection history
- ✅ **Beautiful UI**: Modern, responsive design with Tailwind CSS
- ✅ **Real-time Results**: Instant feedback on note authenticity

## Tech Stack

### Frontend
- React 19 with TypeScript
- Vite
- Tailwind CSS
- Modern UI/UX design

### Backend
- FastAPI (Python)
- SQLite database
- Image processing with Pillow
- RESTful API

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- Python 3.8 or higher
- pip (Python package manager)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Run the FastAPI server:
```bash
python main.py
```

The backend API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the project root:
```bash
cd note
```

2. Install Node.js dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Usage

1. Start both the backend and frontend servers
2. Open your browser and navigate to `http://localhost:5173`
3. Click "Select Image" to upload a note image
4. Click "Detect Note" to analyze the image
5. View the results showing authenticity status and denomination
6. Check the history panel to see all previous detections

## API Endpoints

- `POST /detect-note` - Upload an image file to detect and validate a note
  - Returns: `{ id, is_authentic, amount, currency, message }`

- `GET /history?limit=50` - Get detection history
  - Returns: `{ history: [...] }`

- `DELETE /history/{id}` - Delete a specific history item

## Database

The SQLite database (`note_history.db`) is automatically created in the backend directory on first run. It stores:
- Detection timestamp
- Authenticity status
- Detected amount
- Image path
- Additional notes

## Supported Denominations

- ₹10
- ₹20
- ₹50
- ₹100
- ₹200
- ₹500
- ₹2000

## Notes

⚠️ **Important**: This is a demo application. The detection logic uses simplified heuristics for demonstration purposes. For production use, you should implement:
- Proper OCR (Optical Character Recognition) using libraries like Tesseract
- Machine Learning models trained on Indian currency notes
- Advanced security feature detection (watermarks, security threads, etc.)
- Image preprocessing and enhancement

## Project Structure

```
note/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── requirements.txt     # Python dependencies
│   └── README.md            # Backend documentation
├── src/
│   ├── App.tsx              # Main React component
│   ├── main.tsx             # React entry point
│   └── index.css            # Global styles
├── package.json             # Node.js dependencies
└── README.md               # This file
```

## Development

### Frontend Development
```bash
npm run dev      # Start dev server
npm run build    # Build for production
npm run preview  # Preview production build
```

### Backend Development
The FastAPI server supports hot-reload when using uvicorn with `--reload` flag.

## License

This project is for educational and demonstration purposes.
