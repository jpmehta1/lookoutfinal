# 🚨 Alerts Tab - Complete Feature Guide

## ✨ New Features Implemented

### 1. **Real Emergency Alerts in Alerts Tab**
- All emergencies now appear in the Alerts tab
- Shows emergencies from ALL users (including your own)
- Real-time data from backend instead of mock data

### 2. **Transcript Display**
- Emergency voice transcripts shown in alert cards
- Full transcript displayed when opening alert details
- Preview shown in the list view (2 lines max)

### 3. **Google Maps Integration**
- Direct "Open in Google Maps" button in alert details
- Shows exact location (latitude/longitude) of emergency
- Opens native Google Maps app with directions

### 4. **Enhanced Notifications**
- Notifications now show transcript in the notification body
- Format: "User Name: 'transcript preview...'"
- Still includes location for emergencies without transcripts

---

## 📋 How It Works

### **Creating an Emergency:**

1. Press and hold SOS button on Home screen
2. Slide to send
3. Voice recording automatically transcribed
4. Emergency created with:
   - ✅ Location (GPS coordinates)
   - ✅ Transcript (voice message)
   - ✅ User name
   - ✅ Timestamp

### **Viewing in Alerts Tab:**

1. Go to Alerts tab (second icon in bottom navigation)
2. See all emergencies listed with:
   - User name
   - Transcript preview
   - Time (e.g., "2m ago", "Just now")
   - Status badge (CRITICAL)
3. Pull down to refresh

### **Opening Alert Details:**

1. Tap any alert card
2. View:
   - Full emergency details
   - Interactive map with location marker
   - Complete voice transcript
   - User name and timestamp
3. Actions available:
   - **"Open in Google Maps"** - Navigate to location
   - **"Navigate to Location"** - Accept and help
   - **"Ignore"** - Dismiss alert

---

## 🎯 Testing Scenarios

### **Scenario 1: Basic Emergency with Transcript**

**Phone A:**
1. Login as `alice@test.com`
2. Press SOS button
3. Say: "Help! I'm locked in my car"
4. Complete the alert

**Phone B:**
1. Login as `bob@test.com`
2. **Notification:** Should show transcript
   ```
   🚨 Emergency Alert
   Alice: "Help! I'm locked in my car"
   ```
3. **Alerts Tab:** Shows the emergency in list
4. **Tap to open:** See full details with:
   - Map showing location
   - Full transcript
   - Google Maps button

**Phone A (Alert Creator):**
1. Go to Alerts tab
2. **Should see your OWN alert!**
3. Can open and view your emergency details

---

### **Scenario 2: Multiple Emergencies**

**Create 3 emergencies:**
- Phone A: Emergency 1 with transcript
- Phone B: Emergency 2 with different transcript  
- Phone A: Emergency 3

**Result on Alerts Tab:**
- All 3 emergencies visible
- Sorted by newest first
- Each shows its own transcript
- Both users see ALL alerts (including their own)

---

### **Scenario 3: Google Maps Navigation**

1. Open any alert from Alerts tab
2. Tap **"Open in Google Maps"** button
3. Google Maps app opens with:
   - Destination set to emergency location
   - Ready to start navigation
   - Works on both iOS and Android

---

## 🛠️ Backend Updates

### **New Endpoint: `/emergency/all`**
```http
GET http://YOUR_IP:8090/emergency/all
Authorization: Bearer TOKEN
```

**Response:**
```json
[
  {
    "id": 1,
    "user_id": 12345,
    "user_name": "Alice",
    "latitude": 43.0731,
    "longitude": -89.4012,
    "transcript": "Help! I'm locked in my car",
    "created_at": "2025-11-23T15:30:00Z"
  }
]
```

### **Updated Endpoint: `/emergency/create`**
Now accepts:
```json
{
  "latitude": 43.0731,
  "longitude": -89.4012,
  "transcript": "Emergency message here",
  "user_name": "Alice"
}
```

---

## 📱 UI Components Updated

### **1. Alerts List Screen** (`app/(tabs)/alerts.tsx`)
- ✅ Fetches real emergencies from backend
- ✅ Shows transcript preview in cards
- ✅ Pull-to-refresh functionality
- ✅ Passes location/transcript to detail view

### **2. Alert Detail Screen** (`src/screens/AlertScreen.tsx`)
- ✅ Shows full transcript section
- ✅ "Open in Google Maps" button
- ✅ Interactive map with location marker
- ✅ Displays user name and details

### **3. Emergency Service** (`src/services/emergencyService.ts`)
- ✅ `getAllEmergencies()` - Fetch all alerts
- ✅ `createEmergencyEvent()` - Accepts transcript & user name
- ✅ Updated interface with transcript fields

### **4. Emergency Polling** (`src/services/emergencyPolling.ts`)
- ✅ Notifications show transcript in body
- ✅ Format: "User: 'transcript preview...'"
- ✅ Falls back to location if no transcript

---

## 🚀 Start Testing

### **1. Restart Backend:**
```bash
cd notifs
./start_test_backend.sh
```

### **2. Start App:**
```bash
npm start
```

### **3. Login on Both Phones**
- Phone A: `alice@test.com / password`
- Phone B: `bob@test.com / password`

### **4. Create Emergency on Phone A**
- Press SOS
- Speak emergency message
- Complete

### **5. Check Phone B**
- ✅ Notification with transcript
- ✅ Alerts tab shows emergency
- ✅ Can open and view details
- ✅ Can navigate via Google Maps

### **6. Check Phone A**
- ✅ Alerts tab shows YOUR OWN emergency
- ✅ Can view your alert details
- ✅ Can see your transcript

---

## 🎨 UI Features

### **Alert Card Shows:**
- 🔴 Emergency icon with status
- 👤 User name
- 💬 Transcript preview (italic text)
- ⏰ Time ago (Just now, 2m ago, etc.)
- 🟢 Active status indicator

### **Alert Details Shows:**
- 🗺️ Interactive map
- 📍 Location marker (tappable)
- 💬 Full transcript section
- 🧭 "Open in Google Maps" button (cyan)
- ✅ "Navigate to Location" button (green)
- ❌ "Ignore" button

---

## 🔧 Customization Options

### **Calculate Distance:**
Update `loadAlerts()` in `alerts.tsx`:
```typescript
distance: calculateDistance(userLocation, emergency.latitude, emergency.longitude)
```

### **Change Alert Colors:**
Update severity levels in `getSeverityColor()`:
- `critical` → Red
- `high` → Orange  
- `medium` → Cyan
- `low` → Gray

### **Modify Notification Format:**
Edit `showEmergencyNotification()` in `emergencyPolling.ts`:
```typescript
const body = `${userName}: "${transcript}"`;
```

---

## 📊 Data Flow

```
┌─────────────┐
│  Phone A    │
│  Press SOS  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────┐
│ createEmergencyEvent()  │
│ - location             │
│ - transcript           │
│ - user_name            │
└──────┬──────────────────┘
       │
       ▼
┌─────────────────────┐
│   Backend API       │
│ POST /emergency/    │
│     create          │
└──────┬──────────────┘
       │
       ▼
┌─────────────────────┐
│  Emergency DB       │
│  [id, lat, lng,     │
│   transcript, etc.] │
└──────┬──────────────┘
       │
       ├──────────────────┐
       │                  │
       ▼                  ▼
┌──────────────┐   ┌──────────────┐
│  Phone B     │   │  Phone A     │
│  Polling     │   │  Alerts Tab  │
│  Notification│   │  GET /all    │
└──────────────┘   └──────────────┘
       │                  │
       ▼                  ▼
┌──────────────┐   ┌──────────────┐
│ Notification │   │ Alerts List  │
│ with         │   │ with         │
│ Transcript   │   │ Transcript   │
└──────────────┘   └──────────────┘
```

---

## ✅ Success Checklist

- [ ] Backend endpoint `/emergency/all` working
- [ ] Alerts tab shows real emergencies
- [ ] Transcript appears in alert cards
- [ ] Can open alert and see full details
- [ ] Map shows correct location
- [ ] "Open in Google Maps" button works
- [ ] Notifications show transcript
- [ ] Both users see all alerts (including own)
- [ ] Pull-to-refresh works
- [ ] Timestamps display correctly

---

## 🎉 Complete!

Your Lookout app now has a fully functional Alerts tab with:
- ✅ Real emergency data
- ✅ Voice transcripts
- ✅ Google Maps integration
- ✅ Beautiful, professional UI
- ✅ Real-time updates

**Try it now and see your emergencies come to life!** 🚨📱
