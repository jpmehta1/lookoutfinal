# 🚨 Emergency Notification Testing Guide

## Quick Start - Test in 5 Minutes!

### Step 1: Find Your Computer's IP Address

```bash
# On Mac/Linux
ipconfig getifaddr en0

# On Windows
ipconfig
# Look for IPv4 Address (something like 192.168.1.100)
```

**Example output:** `192.168.1.100`

---

### Step 2: Update API URLs with Your IP

Open these two files and replace `10.140.142.225` with YOUR IP:

#### File 1: `src/services/emergencyService.ts`
```typescript
// Line 7 - UPDATE THIS:
const API_BASE_URL = 'http://YOUR_IP_HERE:8090';
// Example: const API_BASE_URL = 'http://192.168.1.100:8090';
```

#### File 2: `src/services/emergencyPolling.ts`
```typescript
// Line 11 - UPDATE THIS:
const API_BASE_URL = 'http://YOUR_IP_HERE:8090';
// Example: const API_BASE_URL = 'http://192.168.1.100:8090';
```

---

### Step 3: Install Backend Dependencies

```bash
# Install FastAPI and uvicorn
pip install fastapi uvicorn pydantic

# Or if you have pip3:
pip3 install fastapi uvicorn pydantic
```

---

### Step 4: Start the Test Backend

Open a **NEW TERMINAL** and run:

```bash
cd notifs
python test_backend.py

# Or if you have python3:
python3 test_backend.py
```

You should see:
```
🚨 LOOKOUT TEST BACKEND
🚀 Starting server on http://0.0.0.0:8090
```

**KEEP THIS TERMINAL OPEN** - the backend must stay running!

---

### Step 5: Start Expo App

Open **ANOTHER TERMINAL** and run:

```bash
npm start
```

---

### Step 6: Test on Your Phone

1. **Open Expo Go app** on your phone
2. **Scan the QR code** from the terminal
3. **Login** (use any email/password - it's mock auth)
   - Example: `test@test.com` / `password`

4. **Check Console Logs**
   You should see:
   ```
   ✅ Mock user set: mock_1234567890
   User logged in, starting emergency polling...
   🔄 Emergency polling started
   ```

5. **Grant Notification Permissions** when prompted

---

### Step 7: Test Emergency Alert! 🚨

#### On Device A (Your Phone):
1. Press the **SOS Button** (hold and slide)
2. Check console - should see:
   ```
   ✅ Emergency event created in backend
   ```

#### On Device B (Another Phone/Emulator):
1. **Within 3 seconds**, you should get a notification:
   ```
   🚨 Emergency Alert
   User 12345 needs help! Location: 43.0731, -89.4012
   ```

---

## Troubleshooting

### ❌ "Network request failed"
- **Check:** Is your phone on the same WiFi as your computer?
- **Check:** Did you update BOTH files with your IP?
- **Check:** Is the backend still running? (check the terminal)

### ❌ "No notifications appearing"
- **Check:** Console shows "Emergency polling started"?
- **Check:** Did you grant notification permissions?
- **Check:** Try going to phone Settings → Expo Go → Notifications → Enable

### ❌ "Backend not receiving requests"
- **Check:** Backend terminal for incoming requests
- **Try:** Restart the backend: `Ctrl+C` then run `python test_backend.py` again
- **Check:** Firewall not blocking port 8090

### ❌ "Only get notification once"
- **This is correct!** The system tracks timestamps to avoid duplicates
- **To test again:** Restart the backend (clears the database)

---

## Debug Commands

### View Backend Status
Open browser: `http://YOUR_IP:8090`

### View All Emergencies (Debug)
Open browser: `http://YOUR_IP:8090/emergencies/debug`

### Check Backend Logs
Look at the terminal where backend is running - it logs everything!

---

## Testing Checklist

- [ ] Found my computer's IP address
- [ ] Updated both API URLs with my IP
- [ ] Installed Python dependencies (fastapi, uvicorn, pydantic)
- [ ] Started backend (`python test_backend.py`)
- [ ] Started Expo (`npm start`)
- [ ] Logged in on Expo Go app
- [ ] Granted notification permissions
- [ ] Pressed SOS button
- [ ] Received notification on another device!

---

## What's Happening Under the Hood?

```
User A presses SOS
  ↓
POST /emergency/create
  ↓
Backend stores emergency
  ↓
User B's phone polling every 3s
  ↓
GET /emergency/recent?since=...
  ↓
Backend returns User A's emergency
  ↓
User B gets notification! 📱
```

---

## Next Steps After Testing

Once you confirm it works:

1. **Replace mock auth** with real Firebase authentication
2. **Update `auth.ts`** to use real Firebase tokens
3. **Add production backend** (not this test backend)
4. **Replace polling** with WebSockets or push notifications for production

---

## Still Having Issues?

Check the console logs in both:
- **Expo app console** (Metro bundler terminal)
- **Backend console** (Python terminal)

Look for error messages and check against troubleshooting guide above.

**Everything is test-ready! 🎉**
