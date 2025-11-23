"""
Complete Emergency API Routes
Handles creating and retrieving emergency events
"""

from fastapi import APIRouter, Request, HTTPException, Depends
from typing import Optional, Dict, Any
from pydantic import BaseModel
from database import create_emergency, get_recent_emergencies

router = APIRouter()


class CreateEmergencyRequest(BaseModel):
    """Request model for creating an emergency"""
    latitude: float
    longitude: float


def get_user_from_token(request: Request) -> Dict[str, Any]:
    """
    Extract and verify user from JWT token in Authorization header.
    You'll need to import your actual token verification function.
    """
    auth_header = request.headers.get("authorization", "")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid authorization header")
    
    token = auth_header[7:]  # Remove 'Bearer ' prefix
    
    try:
        # TODO: Replace with your actual token verification
        from auth_routes import verify_token
        user_data = verify_token(token)
        if not user_data or not isinstance(user_data, dict):
            raise HTTPException(status_code=401, detail="Invalid token")
        return user_data
    except Exception as e:
        print(f"Token verification error: {e}")
        raise HTTPException(status_code=401, detail=f"Token verification failed: {str(e)}")


@router.post("/create")
async def create_emergency_endpoint(
    request: CreateEmergencyRequest,
    user_data: Dict[str, Any] = Depends(get_user_from_token)
):
    """
    Create a new emergency event.
    
    Args:
        latitude: Latitude coordinate
        longitude: Longitude coordinate
        
    Returns:
        EmergencyEvent: Created emergency with ID
    """
    try:
        user_id = user_data.get("user_id")
        if not user_id:
            raise HTTPException(status_code=400, detail="User ID not found in token")
        
        print(f"🚨 Creating emergency for user {user_id} at ({request.latitude}, {request.longitude})")
        
        # Create emergency in database
        emergency_id = create_emergency(
            user_id=int(user_id),
            latitude=request.latitude,
            longitude=request.longitude
        )
        
        if emergency_id < 0:
            raise HTTPException(status_code=500, detail="Failed to create emergency in database")
        
        # Return the created emergency
        result = {
            "id": emergency_id,
            "user_id": int(user_id),
            "latitude": request.latitude,
            "longitude": request.longitude,
            "created_at": None  # Will be set by database
        }
        
        print(f"✅ Emergency created: {result}")
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Error creating emergency: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


# IMPORTANT: /recent must come BEFORE /{emergency_id} to avoid route collision
@router.get("/recent")
async def get_recent_emergencies_endpoint(
    request: Request,
    since: Optional[str] = None
):
    """
    Get recent emergency events (for POC polling).
    
    Args:
        since: ISO timestamp - only return emergencies after this time
        
    Returns:
        List of recent emergency events (always a list, never None)
    """
    print(f"🔍 /recent called with since={since}")
    result = []
    
    try:
        # Try to get user_id from token
        exclude_id = None
        try:
            user_data = get_user_from_token(request)
            exclude_id = user_data.get("user_id")
            print(f"🔑 Authenticated user_id: {exclude_id}")
        except HTTPException as e:
            print(f"⚠️ Token verification failed: {e.detail}")
            # Don't raise - allow unauthenticated polling for POC
        except Exception as e:
            print(f"⚠️ Auth error: {e}")
        
        # Get emergencies from database
        try:
            emergencies = get_recent_emergencies(since, exclude_id)
            print(f"📊 Database returned {len(emergencies) if emergencies else 0} emergencies")
            print(f"📋 Raw emergencies: {emergencies}")
            
            if emergencies and isinstance(emergencies, list):
                for emergency in emergencies:
                    if emergency and isinstance(emergency, dict):
                        try:
                            validated = {
                                'id': int(emergency.get('id', 0)),
                                'user_id': int(emergency.get('user_id', 0)),
                                'latitude': float(emergency.get('latitude', 0.0)),
                                'longitude': float(emergency.get('longitude', 0.0)),
                                'created_at': str(emergency.get('created_at', ''))
                            }
                            if validated['id'] > 0 and validated['user_id'] > 0:
                                result.append(validated)
                                print(f"✅ Added emergency: {validated}")
                        except Exception as e:
                            print(f"❌ Failed to validate emergency: {e}")
                            continue
        except Exception as e:
            print(f"❌ Database error: {e}")
            import traceback
            traceback.print_exc()
    
    except Exception as e:
        print(f"❌ Critical error in endpoint: {e}")
        import traceback
        traceback.print_exc()
    
    print(f"🎯 Returning {len(result)} emergencies: {result}")
    return result


@router.get("/{emergency_id}")
async def get_emergency_by_id(emergency_id: int):
    """
    Get a specific emergency by ID.
    Note: This route must come AFTER /recent to avoid route collision.
    """
    # TODO: Implement getting single emergency
    raise HTTPException(status_code=501, detail="Not implemented yet")
