def create_emergency(user_id: int, latitude: float, longitude: float) -> int:
    """
    Create an emergency event in the database.
    
    Args:
        user_id: User identifier
        latitude: Latitude coordinate
        longitude: Longitude coordinate
        
    Returns:
        int: Emergency ID
    """
    try:
        with db.get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO emergencies (user_id, latitude, longitude)
                VALUES (?, ?, ?)
            """, (user_id, latitude, longitude))
            return cursor.lastrowid
    except Exception as e:
        print(f"Error creating emergency: {e}")
        return -1


def get_recent_emergencies(since_timestamp: str = None, exclude_user_id: int = None) -> List[Dict[str, Any]]:
    """
    Get recent emergency events.
    
    Args:
        since_timestamp: Only return emergencies after this timestamp (ISO format)
        exclude_user_id: Exclude emergencies from this user
        
    Returns:
        List of emergency dictionaries
    """
    try:
        # Ensure table exists
        db.initialize_tables()
        
        # Convert ISO timestamp to SQLite format if provided
        if since_timestamp:
            # Remove 'Z' suffix and replace 'T' with space for SQLite comparison
            since_timestamp = since_timestamp.replace('Z', '').replace('T', ' ')
            # Also handle milliseconds - SQLite stores without them
            if '.' in since_timestamp:
                since_timestamp = since_timestamp.split('.')[0]
        
        with db.get_connection() as conn:
            cursor = conn.cursor()
            
            # Handle None values properly
            if since_timestamp and exclude_user_id is not None:
                print(f"🔍 Query: created_at > '{since_timestamp}' AND user_id != {exclude_user_id}")
                cursor.execute("""
                    SELECT id, user_id, latitude, longitude, created_at
                    FROM emergencies
                    WHERE created_at > ? AND user_id != ?
                    ORDER BY created_at DESC
                """, (since_timestamp, exclude_user_id))
            elif since_timestamp:
                print(f"🔍 Query: created_at > '{since_timestamp}'")
                cursor.execute("""
                    SELECT id, user_id, latitude, longitude, created_at
                    FROM emergencies
                    WHERE created_at > ?
                    ORDER BY created_at DESC
                """, (since_timestamp,))
            elif exclude_user_id is not None:
                print(f"🔍 Query: user_id != {exclude_user_id}")
                cursor.execute("""
                    SELECT id, user_id, latitude, longitude, created_at
                    FROM emergencies
                    WHERE user_id != ?
                    ORDER BY created_at DESC
                """, (exclude_user_id,))
            else:
                print("🔍 Query: ALL emergencies (last 50)")
                cursor.execute("""
                    SELECT id, user_id, latitude, longitude, created_at
                    FROM emergencies
                    ORDER BY created_at DESC
                    LIMIT 50
                """)
            
            rows = cursor.fetchall()
            print(f"📊 Found {len(rows) if rows else 0} rows")
            
            # CRITICAL: Always return a list, never None
            if rows is None:
                return []
            if not rows:
                return []
            
            # Convert rows to dictionaries with proper formatting
            result = []
            for row in rows:
                if row:
                    row_dict = dict(row)
                    # Ensure created_at is a string (ISO format)
                    if 'created_at' in row_dict and row_dict['created_at']:
                        if isinstance(row_dict['created_at'], str):
                            pass  # Already a string
                        else:
                            # Convert datetime to ISO string
                            row_dict['created_at'] = row_dict['created_at'].isoformat()
                    # Ensure all required fields are present
                    if all(key in row_dict for key in ['id', 'user_id', 'latitude', 'longitude', 'created_at']):
                        result.append(row_dict)
            
            print(f"✅ Returning {len(result)} emergencies")
            # Final safety check - ensure we return a list
            return result if isinstance(result, list) else []
    except Exception as e:
        print(f"Error in get_recent_emergencies: {e}")
        import traceback
        traceback.print_exc()
        # Return empty list on error instead of crashing
        return []