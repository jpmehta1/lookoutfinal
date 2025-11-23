"""
TEST BACKEND FOR EXPO GO TESTING
Simple FastAPI server that handles emergency creation and polling

Run this with: python test_backend.py
Then run your Expo app with: npm start

The app will connect to this backend running on your local machine.
"""

from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import uvicorn

app = FastAPI(title="Lookout Test Backend")

# Enable CORS for React Native
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for testing
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory storage for testing (will reset when server restarts)
emergencies_db: List[dict] = []
emergency_id_counter = 1


class CreateEmergencyRequest(BaseModel):
    latitude: float
    longitude: float
    transcript: Optional[str] = None
    user_name: Optional[str] = None


class EmergencyEvent(BaseModel):
    id: int
    user_id: int
    latitude: float
    longitude: float
    created_at: str


def extract_user_id_from_token(token: str) -> int:
    """
    Extract user_id from mock token.
    Format: mock_{userId}_{timestamp}
    
    Example: mock_123456_1700000000 -> userId = 123456
    """
    try:
        if token.startswith("mock_"):
            parts = token.split("_")
            if len(parts) >= 3:
                # Parts: ['mock', 'userId', 'timestamp']
                user_id_str = parts[1]
                # Convert to integer
                user_id = int(user_id_str)
                print(f"   Extracted user_id: {user_id} from token: {token[:30]}...")
                return user_id
        print(f"   ⚠️ Invalid token format: {token[:30]}...")
        return 0
    except Exception as e:
        print(f"   ⚠️ Error parsing token: {e}")
        return 0


@app.post("/emergency/create", response_model=EmergencyEvent)
async def create_emergency(request_body: CreateEmergencyRequest, request: Request):
    """
    Create a new emergency event.
    """
    global emergency_id_counter
    
    # Extract token from Authorization header
    auth_header = request.headers.get("authorization", "")
    print(f"\n🔑 Authorization header: {auth_header[:50]}...")
    
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization header")
    
    token = auth_header[7:]  # Remove 'Bearer ' prefix
    user_id = extract_user_id_from_token(token)
    
    if user_id == 0:
        print(f"⚠️ Could not extract user_id from token: {token[:30]}...")
        user_id = 12345  # Fallback for testing
    
    print(f"✅ Extracted user_id: {user_id}")
    
    # Create emergency (use UTC timestamp)
    emergency = {
        "id": emergency_id_counter,
        "user_id": user_id,
        "latitude": request_body.latitude,
        "longitude": request_body.longitude,
        "transcript": request_body.transcript or "",
        "user_name": request_body.user_name or f"User {user_id}",
        "created_at": datetime.utcnow().isoformat() + 'Z'  # UTC with Z suffix
    }
    
    emergencies_db.append(emergency)
    emergency_id_counter += 1
    
    print(f"🚨 Emergency created: {emergency}")
    print(f"📊 Total emergencies in DB: {len(emergencies_db)}")
    
    return emergency


@app.get("/emergency/recent")
async def get_recent_emergencies(request: Request, since: Optional[str] = None):
    """
    Get recent emergencies (excludes user's own).
    """
    print(f"\n🔍 GET /emergency/recent called")
    print(f"   since parameter: {since}")
    
    # Extract user_id from token
    auth_header = request.headers.get("authorization", "")
    exclude_user_id = None
    
    if auth_header and auth_header.startswith("Bearer "):
        token = auth_header[7:]
        exclude_user_id = extract_user_id_from_token(token)
        if exclude_user_id:
            print(f"   ✅ Requesting user_id: {exclude_user_id}")
            print(f"   📍 Will exclude emergencies from user_id: {exclude_user_id}")
        else:
            print(f"   ⚠️ Could not extract user_id from token")
    
    # Filter emergencies
    result = []
    for emergency in emergencies_db:
        # Skip if it's the requesting user's emergency
        if exclude_user_id and emergency["user_id"] == exclude_user_id:
            print(f"   ⏭️ Skipping own emergency: {emergency['id']}")
            continue
        
        # Skip if older than 'since' timestamp
        if since:
            try:
                emergency_time = datetime.fromisoformat(emergency["created_at"].replace('Z', ''))
                since_time = datetime.fromisoformat(since.replace('Z', ''))
                if emergency_time <= since_time:
                    print(f"   ⏭️ Skipping old emergency: {emergency['id']}")
                    continue
            except:
                pass  # If parsing fails, include the emergency
        
        result.append(emergency)
        print(f"   ✅ Including emergency: {emergency['id']}")
    
    print(f"🎯 Returning {len(result)} emergencies")
    return result


@app.get("/emergency/all")
async def get_all_emergencies(request: Request):
    """
    Get all emergencies for the alerts tab.
    Returns ALL emergencies including the user's own.
    """
    print("\n🔍 GET /emergency/all called")
    
    # Return all emergencies, most recent first
    result = sorted(emergencies_db, key=lambda x: x["created_at"], reverse=True)
    
    print(f"🎯 Returning {len(result)} total emergencies")
    return result


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "running",
        "message": "Lookout Test Backend",
        "emergencies_count": len(emergencies_db)
    }


@app.get("/emergencies/debug")
async def debug_emergencies():
    """Debug endpoint to see all emergencies."""
    return {
        "count": len(emergencies_db),
        "emergencies": emergencies_db
    }


if __name__ == "__main__":
    print("=" * 60)
    print("🚨 LOOKOUT TEST BACKEND")
    print("=" * 60)
    print("\n📱 Update these files with your computer's IP:")
    print("   - src/services/emergencyService.ts")
    print("   - src/services/emergencyPolling.ts")
    print("\n🔧 Replace 'http://10.140.142.225:8090' with:")
    print("   'http://YOUR_IP:8090' (find with: ipconfig getifaddr en0)")
    print("\n🚀 Starting server on http://0.0.0.0:8090")
    print("=" * 60)
    print("\n")
    
    uvicorn.run(app, host="0.0.0.0", port=8090, log_level="info")
