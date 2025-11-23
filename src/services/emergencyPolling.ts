/**
 * Emergency polling service for POC
 * Polls the backend for new emergencies and triggers local notifications
 * Works in Expo Go since it uses local notifications
 */

import * as Notifications from 'expo-notifications';
import { getToken } from './auth';

// Use the same API URL as the main API service
const API_BASE_URL = 'http://10.140.142.225:8090';
const POLL_INTERVAL = 3000; // Poll every 3 seconds

let pollingInterval: any = null;
let lastCheckedTimestamp: string | null = null;

interface EmergencyEvent {
  id: number;
  user_id: number;
  latitude: number;
  longitude: number;
  created_at: string;
  transcript?: string;
  user_name?: string;
}

/**
 * Set up notification handler
 * Configure how notifications behave
 */
export function setupNotifications() {
  // Configure notification behavior
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/**
 * Request notification permissions
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== 'granted') {
      console.warn('Notification permission not granted');
      return false;
    }
    
    console.log('✅ Notification permissions granted');
    return true;
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
}

/**
 * Start polling for emergencies
 * User ID is now obtained from JWT token automatically
 */
export function startEmergencyPolling() {
  // Stop any existing polling
  stopEmergencyPolling();
  
  // Start checking from 1 hour ago to catch recent emergencies
  // This ensures we don't miss emergencies that happened just before login
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
  lastCheckedTimestamp = oneHourAgo.toISOString();
  
  console.log('🔄 Emergency polling started - checking from:', lastCheckedTimestamp);
  
  // Poll immediately
  checkForEmergencies();
  
  // Then poll at intervals
  pollingInterval = setInterval(() => {
    checkForEmergencies();
  }, POLL_INTERVAL);
}

/**
 * Stop polling for emergencies
 */
export function stopEmergencyPolling() {
  if (pollingInterval) {
    clearInterval(pollingInterval);
    pollingInterval = null;
    console.log('⏸️ Emergency polling stopped');
  }
}

/**
 * Check for new emergencies and show notifications
 */
async function checkForEmergencies() {
  try {
    const token = await getToken();
    if (!token) {
      // Not authenticated, skip polling
      return;
    }

    const since = lastCheckedTimestamp || new Date(Date.now() - 60000).toISOString(); // Last minute as fallback
    
    const url = `${API_BASE_URL}/emergency/recent?since=${encodeURIComponent(since)}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // Try to get error details
      let errorText = '';
      try {
        errorText = await response.text();
      } catch (e) {
        errorText = 'Could not read error response';
      }
      console.error(`HTTP error! status: ${response.status}, response: ${errorText}`);
      // Don't throw - just log and continue polling
      return;
    }

    let emergencies: EmergencyEvent[];
    try {
      emergencies = await response.json();
    } catch (e) {
      console.error('Error parsing JSON response:', e);
      return; // Continue polling on next interval
    }
    
    // Ensure emergencies is an array
    if (!Array.isArray(emergencies)) {
      console.warn('Response is not an array:', emergencies);
      return; // Continue polling on next interval
    }
    
    if (emergencies.length > 0) {
      console.log(`🚨 Found ${emergencies.length} new emergency(ies)`);
      console.log('📋 Emergencies:', JSON.stringify(emergencies, null, 2));
      
      // Update last checked timestamp
      lastCheckedTimestamp = new Date().toISOString();
      
      // Show notification for each new emergency
      for (const emergency of emergencies) {
        console.log('🔔 Processing emergency for notification:', emergency);
        if (emergency && emergency.id) {
          await showEmergencyNotification(emergency);
        } else {
          console.warn('⚠️ Invalid emergency object:', emergency);
        }
      }
    } else {
      console.log('📭 No new emergencies found');
    }
  } catch (error: any) {
    // Only log errors, don't stop polling
    console.error('Error checking for emergencies:', error.message || error);
  }
}

/**
 * Show a local notification for an emergency
 */
async function showEmergencyNotification(emergency: EmergencyEvent) {
  try {
    console.log('🔔 showEmergencyNotification called with:', emergency);
    
    // Safely format location coordinates
    const lat = typeof emergency.latitude === 'number' 
      ? emergency.latitude.toFixed(4) 
      : emergency.latitude || 'unknown';
    const lon = typeof emergency.longitude === 'number' 
      ? emergency.longitude.toFixed(4) 
      : emergency.longitude || 'unknown';
    
    const userName = emergency.user_name || `User ${emergency.user_id}`;
    const transcript = emergency.transcript || 'No message';
    const body = emergency.transcript 
      ? `${userName}: "${transcript.substring(0, 100)}${transcript.length > 100 ? '...' : ''}"` 
      : `${userName} needs help! Location: ${lat}, ${lon}`;
    
    console.log('📍 Formatted location:', { lat, lon });
    console.log('🔔 Scheduling notification...');
    
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🚨 Emergency Alert',
        body: body,
        data: {
          emergency_id: emergency.id,
          user_id: emergency.user_id,
          latitude: emergency.latitude,
          longitude: emergency.longitude,
          transcript: emergency.transcript,
          user_name: emergency.user_name,
        },
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: null, // Show immediately
    });
    
    console.log('✅ Emergency notification scheduled! ID:', notificationId, 'Emergency:', emergency.id);
  } catch (error) {
    console.error('❌ Error showing notification:', error);
    console.error('Full error:', JSON.stringify(error, null, 2));
    // Don't throw - just log the error and continue
  }
}
