# 📱 Two-Phone Emergency Notification Test

## ✅ What's Fixed

**Problem:** Same user ID on both phones → No notifications  
**Solution:** Email-based user IDs → Different emails = Different user IDs

---

## 🎯 How It Works Now

### Email → Consistent User ID
- `alice@test.com` → Always user ID: `1234567` (example)
- `bob@test.com` → Always user ID: `7654321` (example)
- **Same email = Same ID across all devices**
- **Different emails = Different IDs**

### Self-Exclusion
- Alice presses SOS → Backend creates emergency with `user_id: 1234567`
- Bob's phone polls → Backend sees Bob's `user_id: 7654321` 
- Backend returns Alice's emergency (different user ID)
- **Bob gets notification! ✅**

---

## 🚀 Testing Steps

### Step 1: Start Backend
```bash
cd notifs
./start_test_backend.sh
```

Wait for: "🚀 Starting server on http://0.0.0.0:8090"

### Step 2: Start Expo
```bash
npm start
```

### Step 3: Phone A (Alice)
1. Open Expo Go → Scan QR
2. **Sign in with:** `alice@test.com` / `password`
3. Grant notification permissions
4. Console should show:
   ```
   🔐 Mock sign in: { uid: '1234567', email: 'alice@test.com' }
   🔄 Emergency polling started
   ```

### Step 4: Phone B (Bob)
1. Open Expo Go → Scan QR
2. **Sign in with:** `bob@test.com` / `password`
3. Grant notification permissions
4. Console should show:
   ```
   🔐 Mock sign in: { uid: '7654321', email: 'bob@test.com' }
   🔄 Emergency polling started
   ```

### Step 5: Trigger Emergency
**On Phone A (Alice):**
1. Press and hold SOS button
2. Slide to activate
3. Backend console shows:
   ```
   🚨 Emergency created: user_id=1234567
   ```

**On Phone B (Bob):**
1. **Within 3 seconds** → Notification appears!
2. Notification says:
   ```
   🚨 Emergency Alert
   User 1234567 needs help!
   Location: 43.0731, -89.4012
   ```

---

## 🔍 Debug - Backend Console

### When Alice presses SOS:
```
🚨 Creating emergency for user 1234567
✅ Emergency created: {id: 1, user_id: 1234567, ...}
📊 Total emergencies in DB: 1
```

### When Bob's phone polls:
```
🔍 GET /emergency/recent called
   Extracted user_id: 7654321 from token
   ✅ Requesting user_id: 7654321
   📍 Will exclude emergencies from user_id: 7654321
   ✅ Including emergency: 1 (from user 1234567)
🎯 Returning 1 emergencies
```

### If Alice's phone polls (her own emergency):
```
🔍 GET /emergency/recent called
   Extracted user_id: 1234567 from token
   ⏭️ Skipping own emergency: 1
🎯 Returning 0 emergencies
```

---

## 📋 Troubleshooting

### ❌ Both phones have same user ID
**Check:** Console logs after sign in
- Each phone should show **different uid**
- If same → Make sure you used **different emails**

### ❌ No notification on Phone B
1. **Check backend console** - Does it show "Including emergency"?
2. **Check Phone B console** - Shows "Emergency polling started"?
3. **Wait 3 seconds** - Polling interval
4. **Check permissions** - Settings → Expo Go → Notifications

### ❌ Notification appears on same phone that sent SOS
- This shouldn't happen! Backend excludes own emergencies
- Check backend console - should show "Skipping own emergency"

---

## 🎓 Testing Scenarios

### Scenario 1: Basic Test
1. Alice signs in → Presses SOS
2. Bob signs in → Gets notification ✅

### Scenario 2: Multiple Emergencies
1. Alice presses SOS
2. Bob gets notification
3. Bob presses SOS
4. Alice gets notification ✅

### Scenario 3: Same Email, Different Devices
1. Device A: Sign in as `alice@test.com`
2. Device B: Sign in as `alice@test.com`
3. Device A: Press SOS
4. Device B: **No notification** (same user ID) ✅

### Scenario 4: Sign Out Test
1. Alice signs in → Polling starts
2. Alice signs out → Polling stops
3. Bob presses SOS
4. Alice gets **no notification** (not polling) ✅

---

## 📊 Test Accounts

Use these for easy testing:

| Email | Password | User ID (example) |
|-------|----------|-------------------|
| `alice@test.com` | `password` | 1234567 |
| `bob@test.com` | `password` | 7654321 |
| `charlie@test.com` | `password` | 9876543 |

**Note:** Actual user IDs are hash-based, these are examples

---

## 🎉 Expected Results

✅ **Different emails** → Get notifications from each other  
✅ **Same email** → Don't get own notifications  
✅ **Sign out** → Stop receiving notifications  
✅ **Sign in** → Resume receiving notifications  
✅ **Multiple users** → All get notified except sender  

---

## 🔬 Advanced Debug

### Check User ID Generation
Add to your code temporarily:
```typescript
console.log('User ID for alice@test.com:', Math.abs(hashCode('alice@test.com')));
console.log('User ID for bob@test.com:', Math.abs(hashCode('bob@test.com')));
```

### View All Emergencies
Open in browser: `http://YOUR_IP:8090/emergencies/debug`

### Clear Emergency Database
Restart backend:
```bash
# In backend terminal:
Ctrl+C
./start_test_backend.sh
```

---

## ✨ Summary

**Now you can:**
- Use **different email accounts** on each phone
- Each email gets a **unique, consistent user ID**
- SOS from one account → **Notification on other accounts**
- Self-exclusion works perfectly!

**Test it now with two phones using different emails!** 🚨📱
