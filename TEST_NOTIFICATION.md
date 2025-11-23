# 🔔 Test Notification Debugging

## Test with Debug Logs

The app now has detailed logging. Here's what to check:

### Step 1: Restart Backend
```bash
cd notifs
./start_test_backend.sh
```

### Step 2: Reload Both Apps
- Close Expo Go completely on both phones
- Reopen and login

### Step 3: Press SOS on Phone A

### Step 4: Watch Phone B Console

You should see these logs IN THIS ORDER:

```
📭 No new emergencies found  (every 3 seconds before SOS)
📭 No new emergencies found
📭 No new emergencies found
🚨 Found 1 new emergency(ies)  ← AFTER Phone A presses SOS
📋 Emergencies: [...]
🔔 Processing emergency for notification: {...}
🔔 showEmergencyNotification called with: {...}
📍 Formatted location: {...}
🔔 Scheduling notification...
✅ Emergency notification scheduled! ID: xxx Emergency: 1
```

### If you DON'T see "🚨 Found 1 new emergency(ies)":
- Backend isn't returning the emergency
- Check backend logs for "Including emergency"

### If you see "🚨 Found" but NO "✅ notification scheduled":
- Notification permission issue
- Check for error logs

---

## Manual Test - Add This To HomeScreen

Add a test button to verify notifications work:

```typescript
import * as Notifications from 'expo-notifications';

// Add this function in HomeScreen.tsx
const testNotification = async () => {
  try {
    console.log('🧪 Testing notification...');
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🧪 Test Notification',
        body: 'If you see this, notifications are working!',
        sound: true,
      },
      trigger: null,
    });
    console.log('✅ Test notification sent! ID:', id);
    Alert.alert('Success', 'Check if you got the test notification');
  } catch (error) {
    console.error('❌ Test notification failed:', error);
    Alert.alert('Error', JSON.stringify(error));
  }
};

// Add this button in your JSX (near the SOS button):
<TouchableOpacity 
  onPress={testNotification}
  style={styles.testButton}
>
  <Text>🧪 Test Notification</Text>
</TouchableOpacity>
```

If the test notification works, the issue is with the polling/backend integration.
If the test notification doesn't work, it's a permission issue.

---

## Check Notification Permissions

On your phone:
1. Go to Settings
2. Find "Expo Go"
3. Tap "Notifications"
4. Make sure ALL notification options are enabled

---

## Backend Debug

Open in browser while testing:
```
http://YOUR_IP:8090/emergencies/debug
```

This shows all emergencies in the database in real-time.

---

## Try This Test Sequence:

1. **Backend:** Start fresh
2. **Browser:** Open `http://YOUR_IP:8090/emergencies/debug` - should show `"count": 0`
3. **Phone A:** Login, press SOS
4. **Browser:** Refresh - should show `"count": 1` with the emergency
5. **Phone B:** Should see console logs about finding emergency
6. **Phone B:** Should get notification

At which step does it fail?
