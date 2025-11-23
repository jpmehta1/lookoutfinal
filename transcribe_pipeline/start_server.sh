#!/bin/bash

echo "🚨 Starting LocalShield Emergency Transcription Server"
echo "=================================================="
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
echo "🔄 Activating virtual environment..."
source venv/bin/activate

# Check if dependencies are installed
if ! python3 -c "import whisper" 2>/dev/null; then
    echo "📥 Installing dependencies (this may take a few minutes)..."
    pip install flask flask-cors openai-whisper google-generativeai python-dotenv
fi

# Check for .env file
if [ ! -f ".env" ]; then
    echo "⚠️  No .env file found!"
    echo "📝 Creating .env file from .env.example..."
    if [ -f ".env.example" ]; then
        cp .env.example .env
        echo ""
        echo "❌ IMPORTANT: Edit .env and add your Gemini API key!"
        echo "   Get your key from: https://makersuite.google.com/app/apikey"
        echo ""
        exit 1
    else
        echo "❌ Error: .env.example not found!"
        exit 1
    fi
fi

# Load environment variables
export $(grep -v '^#' .env | xargs)

# Check if API key is set
if [ -z "$GEMINI_API_KEY" ] || [ "$GEMINI_API_KEY" = "your-api-key-here" ]; then
    echo ""
    echo "❌ GEMINI_API_KEY not configured!"
    echo "   Edit .env and add your Gemini API key"
    echo "   Get your key from: https://makersuite.google.com/app/apikey"
    echo ""
    exit 1
fi

echo ""
echo "✅ Environment ready!"
echo ""

# Start the server
python3 emergency_transcribe.py
