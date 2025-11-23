/**
 * Audio Recording Service
 * Handles audio recording for emergency alerts
 */

import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';

export interface RecordingResult {
  uri: string;
  durationMs: number;
  size: number;
}

let recording: Audio.Recording | null = null;

/**
 * Request audio recording permissions
 */
export async function requestAudioPermissions(): Promise<boolean> {
  try {
    const { status } = await Audio.requestPermissionsAsync();
    return status === 'granted';
  } catch (error) {
    console.error('Error requesting audio permissions:', error);
    return false;
  }
}

/**
 * Start audio recording
 */
export async function startRecording(): Promise<boolean> {
  try {
    // Request permissions first
    const hasPermission = await requestAudioPermissions();
    if (!hasPermission) {
      console.error('Audio recording permission denied');
      return false;
    }

    // Set audio mode for recording
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
      staysActiveInBackground: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });

    // Create and start recording
    recording = new Audio.Recording();
    await recording.prepareToRecordAsync({
      android: {
        extension: '.m4a',
        outputFormat: Audio.AndroidOutputFormat.MPEG_4,
        audioEncoder: Audio.AndroidAudioEncoder.AAC,
        sampleRate: 44100,
        numberOfChannels: 2,
        bitRate: 128000,
      },
      ios: {
        extension: '.m4a',
        outputFormat: Audio.IOSOutputFormat.MPEG4AAC,
        audioQuality: Audio.IOSAudioQuality.HIGH,
        sampleRate: 44100,
        numberOfChannels: 2,
        bitRate: 128000,
        linearPCMBitDepth: 16,
        linearPCMIsBigEndian: false,
        linearPCMIsFloat: false,
      },
      web: {
        mimeType: 'audio/webm',
        bitsPerSecond: 128000,
      },
    });

    await recording.startAsync();
    console.log('Recording started');
    return true;
  } catch (error) {
    console.error('Failed to start recording:', error);
    recording = null;
    return false;
  }
}

/**
 * Stop audio recording and return the recording data
 */
export async function stopRecording(): Promise<RecordingResult | null> {
  try {
    if (!recording) {
      console.error('No recording in progress');
      return null;
    }

    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    const status = await recording.getStatusAsync();
    
    if (!uri) {
      console.error('Recording URI is null');
      return null;
    }

    // Get file info
    const fileInfo = await FileSystem.getInfoAsync(uri);
    const fileSize = fileInfo.exists && !fileInfo.isDirectory ? fileInfo.size : 0;
    
    console.log('Recording stopped:', {
      uri,
      duration: status.durationMillis,
      size: fileSize,
    });

    const result: RecordingResult = {
      uri,
      durationMs: status.durationMillis || 0,
      size: fileSize || 0,
    };

    recording = null;
    return result;
  } catch (error) {
    console.error('Failed to stop recording:', error);
    recording = null;
    return null;
  }
}

/**
 * Cancel recording without saving
 */
export async function cancelRecording(): Promise<void> {
  try {
    if (recording) {
      await recording.stopAndUnloadAsync();
      recording = null;
      console.log('Recording cancelled');
    }
  } catch (error) {
    console.error('Failed to cancel recording:', error);
    recording = null;
  }
}

/**
 * Check if currently recording
 */
export function isRecording(): boolean {
  return recording !== null;
}

/**
 * Convert audio file to base64 for API transmission
 */
export async function audioToBase64(uri: string): Promise<string> {
  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: 'base64',
    });
    return base64;
  } catch (error) {
    console.error('Failed to convert audio to base64:', error);
    throw error;
  }
}
