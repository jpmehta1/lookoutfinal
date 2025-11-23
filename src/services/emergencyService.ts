/**
 * Emergency service
 * Handles creating emergency events in the backend
 */

import { getToken } from './auth';

const API_BASE_URL = 'http://10.140.142.225:8090';

export interface EmergencyEvent {
  id: number;
  user_id: number;
  latitude: number;
  longitude: number;
  created_at: string;
  transcript?: string;
  user_name?: string;
}

/**
 * Create an emergency event in the backend
 * This will trigger notifications to all other users via polling
 */
export async function createEmergencyEvent(
  latitude: number,
  longitude: number,
  transcript?: string,
  user_name?: string
): Promise<EmergencyEvent | null> {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('Not authenticated');
    }

    const response = await fetch(`${API_BASE_URL}/emergency/create`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        latitude,
        longitude,
        transcript,
        user_name,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Failed to create emergency: ${response.status}`, errorText);
      throw new Error(`Failed to create emergency: ${response.status}`);
    }

    const data = await response.json();
    console.log('✅ Emergency created:', data);
    return data;
  } catch (error) {
    console.error('Error creating emergency:', error);
    throw error;
  }
}

/**
 * Get all emergencies for the alerts tab
 */
export async function getAllEmergencies(): Promise<EmergencyEvent[]> {
  try {
    console.log('🔍 getAllEmergencies: Fetching from', `${API_BASE_URL}/emergency/all`);
    const token = await getToken();
    if (!token) {
      console.warn('⚠️ getAllEmergencies: No token available');
      return [];
    }

    const response = await fetch(`${API_BASE_URL}/emergency/all`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error(`❌ Failed to get all emergencies: ${response.status}`);
      const errorText = await response.text();
      console.error('Error details:', errorText);
      return [];
    }

    const data = await response.json();
    console.log(`✅ getAllEmergencies: Received ${Array.isArray(data) ? data.length : 0} emergencies`);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('❌ Error getting all emergencies:', error);
    return [];
  }
}

/**
 * Get recent emergencies (for debugging/testing)
 */
export async function getRecentEmergencies(since?: string): Promise<EmergencyEvent[]> {
  try {
    const token = await getToken();
    if (!token) {
      return [];
    }

    const url = since
      ? `${API_BASE_URL}/emergency/recent?since=${encodeURIComponent(since)}`
      : `${API_BASE_URL}/emergency/recent`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.error(`Failed to get emergencies: ${response.status}`);
      return [];
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error('Error getting emergencies:', error);
    return [];
  }
}
