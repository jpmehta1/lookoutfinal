#!/bin/bash

# Start Test Backend Script
# Run this to start the emergency notification test backend

echo "=========================================="
echo "🚨 Lookout Test Backend Starter"
echo "=========================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null && ! command -v python &> /dev/null
then
    echo "❌ Python is not installed!"
    echo "   Please install Python 3.7+ from python.org"
    exit 1
fi

# Check if dependencies are installed
echo "📦 Checking dependencies..."
python3 -c "import fastapi" 2>/dev/null || python -c "import fastapi" 2>/dev/null
if [ $? -ne 0 ]; then
    echo "❌ FastAPI not installed!"
    echo ""
    echo "Installing dependencies..."
    if command -v python3 &> /dev/null; then
        pip3 install fastapi uvicorn pydantic
    else
        pip install fastapi uvicorn pydantic
    fi
fi

echo "✅ Dependencies OK"
echo ""

# Get computer's IP address
echo "🌐 Finding your IP address..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    IP=$(ipconfig getifaddr en0)
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    # Linux
    IP=$(hostname -I | awk '{print $1}')
else
    # Windows/Other
    IP="localhost"
fi

if [ -z "$IP" ]; then
    IP="localhost"
fi

echo "   Your IP: $IP"
echo ""
echo "⚠️  IMPORTANT: Update these files with your IP:"
echo "   - ../src/services/emergencyService.ts"
echo "   - ../src/services/emergencyPolling.ts"
echo ""
echo "   Replace: 'http://10.140.142.225:8090'"
echo "   With:    'http://$IP:8090'"
echo ""
echo "=========================================="
echo "🚀 Starting backend on port 8090..."
echo "   Press Ctrl+C to stop"
echo "=========================================="
echo ""

# Start the backend
if command -v python3 &> /dev/null; then
    python3 test_backend.py
else
    python test_backend.py
fi
