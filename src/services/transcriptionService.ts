/**
 * Transcription Service
 * Connects to Flask backend for audio transcription and emergency alert generation
 */

import { audioToBase64 } from './audioRecording';

// IMPORTANT: Replace with your computer's local network IP
// Find your IP:
// - Mac: System Settings > Network > Wi-Fi > Details > IP Address
// - Windows: ipconfig > IPv4 Address
// - Linux: ifconfig or ip addr show
// Example: 'http://192.168.1.100:8080'
const API_BASE_URL = __DEV__ 
  ? 'http://10.140.142.225:8080'  // Your computer's IP from Flask server
  : 'https://your-production-server.com';

export interface TranscriptionResponse {
  success: boolean;
  transcription?: string;
  language?: string;
  alert_message?: string;
  timestamp?: string;
  error?: string;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

/**
 * Send audio to backend for transcription and alert generation
 */
export async function transcribeAndGenerateAlert(
  audioUri: string,
  location?: LocationData
): Promise<TranscriptionResponse> {
  try {
    console.log('Starting transcription process...');
    console.log('Audio URI:', audioUri);
    
    // Convert audio to base64
    console.log('Converting audio to base64...');
    const audioBase64 = await audioToBase64(audioUri);
    console.log('Audio converted, size:', audioBase64.length, 'characters');

    // Prepare request payload
    const payload = {
      audio: audioBase64,
      format: audioUri.endsWith('.m4a') ? 'm4a' : 'webm',
      location: location ? {
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
      } : undefined,
    };

    console.log('Sending to API:', API_BASE_URL);

    // Send to Flask backend
    const response = await fetch(`${API_BASE_URL}/transcribe-and-alert`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    console.log('Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('API error response:', errorText);
      throw new Error(`API request failed: ${response.status} - ${errorText}`);
    }

    const data: TranscriptionResponse = await response.json();
    console.log('Transcription successful:', {
      transcription: data.transcription?.substring(0, 50),
      hasAlert: !!data.alert_message,
    });

    return data;
  } catch (error) {
    console.error('Transcription error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

/**
 * Check if the Flask backend is reachable
 */
export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      console.log('Backend health check:', data);
      return data.status === 'healthy';
    }
    return false;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
}

/**
 * Get API configuration status
 */
export function getAPIConfig() {
  return {
    baseUrl: API_BASE_URL,
    isDevelopment: __DEV__,
    // Check if the IP address has been configured (not the placeholder)
    isConfigured: !API_BASE_URL.includes('YOUR_COMPUTER_IP'),
  };
}
