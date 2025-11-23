# Emergency Notification System - Integration Guide

## Overview
This system allows the SOS button to notify ALL users in real-time using polling and local notifications.

## Components

### Frontend (React Native)
1. **`/src/services/auth.ts`** - Provides JWT token for API calls
2. **`/src/services/emergencyService.ts`** - Creates emergency events in backend
3. **`/src/services/emergencyPolling.ts`** - Polls backend every 3s for new emergencies
4. **`/src/context/AuthContext.tsx`** - Starts/stops polling based on auth state

### Backend (Python/FastAPI)
1. **`/notifs/emergency_routes.py`** - API routes for emergencies
2. **`/notifs/database.py`** - Database operations
3. **`/notifs/models.py`** - Pydantic models

## How It Works

### 1. User Presses SOS Button
```typescript
// HomeScreen.tsx
handleSOSPress() -> createEmergencyEvent(lat, lng)
  -> POST /emergency/create { latitude, longitude }
  -> Backend creates emergency in database
```

### 2. Backend Stores Emergency
```python
# emergency_routes.py
POST /emergency/create
  -> Extract user_id from JWT token
  -> create_emergency(user_id, latitude, longitude)
  -> Save to SQLite database
  -> Return emergency ID
```

### 3. All Users' Phones Poll Backend
```typescript
// emergencyPolling.ts
Every 3 seconds:
  -> GET /emergency/recent?since={last_timestamp}
  -> Backend filters out user's own emergencies
  -> Returns new emergencies
```

### 4. Local Notifications Shown
```typescript
// emergencyPolling.ts
For each new emergency:
  -> Show notification: "🚨 Emergency Alert"
  -> Include location and user ID
  -> User can tap to see details
```

## Backend Integration Required

### Add to your FastAPI app:

```python
# main.py or wherever you set up routes
from notifs.emergency_routes import router as emergency_router

app = FastAPI()
app.include_router(emergency_router, prefix="/emergency", tags=["emergency"])
```

### Required Dependencies:
```bash
pip install pydantic fastapi python-multipart
```

### Database Setup:
The `emergencies` table is created automatically:
```sql
CREATE TABLE IF NOT EXISTS emergencies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    latitude REAL NOT NULL,
    longitude REAL NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API Endpoints

### POST /emergency/create
Creates a new emergency event.

**Request:**
```json
{
  "latitude": 43.0731,
  "longitude": -89.4012
}
```

**Headers:**
- `Authorization: Bearer <jwt_token>`

**Response:**
```json
{
  "id": 1,
  "user_id": 123,
  "latitude": 43.0731,
  "longitude": -89.4012,
  "created_at": "2024-01-01T12:00:00"
}
```

### GET /emergency/recent?since=<timestamp>
Get recent emergencies (excludes user's own).

**Query Parameters:**
- `since` (optional): ISO timestamp - only return emergencies after this time

**Headers:**
- `Authorization: Bearer <jwt_token>`

**Response:**
```json
[
  {
    "id": 1,
    "user_id": 456,
    "latitude": 43.0731,
    "longitude": -89.4012,
    "created_at": "2024-01-01T12:00:00"
  }
]
```

## Testing

### 1. Start Backend Server
```bash
cd notifs
python main.py  # Your FastAPI server
```

### 2. Start React Native App
```bash
npm start
```

### 3. Login as User A
- Grant notification permissions when prompted
- You should see "Emergency polling started" in console

### 4. Press SOS Button (User A)
- Emergency created in backend
- Console shows "✅ Emergency event created in backend"

### 5. Login as User B (different device/emulator)
- After ~3 seconds, User B should receive notification
- Notification: "🚨 Emergency Alert - User 123 needs help!"

## Troubleshooting

### No notifications appearing?
1. Check notification permissions: Settings -> App -> Notifications
2. Check console for "Emergency polling started"
3. Verify backend is running on correct IP: `http://10.140.142.225:8090`
4. Check backend logs for incoming requests

### Backend not receiving requests?
1. Update `API_BASE_URL` in:
   - `/src/services/emergencyService.ts`
   - `/src/services/emergencyPolling.ts`
2. Ensure backend allows CORS
3. Check token is being sent correctly

### Notifications only shown once?
- This is correct! Polling uses timestamps to avoid duplicates
- Only new emergencies since last check are shown

## Production Considerations

### Replace Polling with WebSockets
For production, replace polling with WebSockets or Firebase Cloud Messaging for better performance.

### Rate Limiting
Add rate limiting to prevent spam:
```python
from fastapi_limiter import FastAPILimiter

@router.post("/create")
@limiter.limit("5/minute")  # Max 5 emergencies per minute
async def create_emergency():
    ...
```

### Database Indexes
Add indexes for better query performance:
```sql
CREATE INDEX idx_emergencies_created_at ON emergencies(created_at);
CREATE INDEX idx_emergencies_user_id ON emergencies(user_id);
```

## Summary

✅ **When SOS pressed**: Backend creates emergency event  
✅ **All phones polling**: Check backend every 3 seconds  
✅ **Self-exclusion**: You don't see your own emergencies  
✅ **Local notifications**: Works in Expo Go without push setup  
✅ **Auto start/stop**: Polling starts on login, stops on logout  

**The system is now fully integrated! 🚨✨**
