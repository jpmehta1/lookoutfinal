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
            auth_header = request.headers.get("authorization", "")
            if auth_header and auth_header.startswith("Bearer "):
                token = auth_header[7:]
                try:
                    from auth_routes import verify_token
                    user_data = verify_token(token)
                    if user_data and isinstance(user_data, dict):
                        exclude_id = user_data.get("user_id")
                        print(f"🔑 Authenticated user_id: {exclude_id}")
                except Exception as e:
                    print(f"⚠️ Token verification failed: {e}")
        except Exception as e:
            print(f"⚠️ Auth header extraction failed: {e}")
        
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