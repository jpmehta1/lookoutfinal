/**
 * SOSButton - Professional emergency button with audio recording
 * 3-second transition → 30-second audio recording → backend transcription
 */

import React, { useState, useEffect, useRef } from 'react';
import { View, TouchableOpacity, Text, StyleSheet, Pressable, Animated, Alert } from 'react-native';
import * as Haptics from 'expo-haptics';
import { AlertTriangle, Mic, AlertCircle } from 'lucide-react-native';
import { Colors, Typography } from '@/constants/colors';
import * as AudioRecording from '../services/audioRecording';
import { transcribeAndGenerateAlert, checkBackendHealth, getAPIConfig } from '../services/transcriptionService';

interface SOSButtonProps {
  onPress: (withAudio: boolean, transcription?: string, alertMessage?: string) => void;
}

type ButtonState = 'idle' | 'transitioning' | 'recording' | 'processing';

export default function SOSButton({ onPress }: SOSButtonProps) {
  const [buttonState, setButtonState] = useState<ButtonState>('idle');
  const [recordingTime, setRecordingTime] = useState(0);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const recordingTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Start emergency alert flow
  const handlePress = async () => {
    if (buttonState !== 'idle') return;

    // Check backend connectivity first
    const config = getAPIConfig();
    if (!config.isConfigured) {
      Alert.alert(
        'Configuration Required',
        'Please configure your computer\'s IP address in transcriptionService.ts. Check the console for instructions.',
        [{ text: 'OK' }]
      );
      console.error('API not configured! Edit src/services/transcriptionService.ts and replace YOUR_COMPUTER_IP with your actual IP address.');
      return;
    }

    // Check audio permissions
    const hasPermission = await AudioRecording.requestAudioPermissions();
    if (!hasPermission) {
      Alert.alert(
        'Permission Required',
        'Audio recording permission is required for emergency alerts.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Start transition phase (3 seconds)
    setButtonState('transitioning');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    // Animate progress bar over 3 seconds
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3000,
      useNativeDriver: false,
    }).start(async ({ finished }) => {
      if (finished) {
        // Start actual audio recording
        await startRecording();
      }
    });
  };

  // Start audio recording
  const startRecording = async () => {
    setButtonState('recording');
    setRecordingTime(0);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);

    // Start recording
    const started = await AudioRecording.startRecording();
    if (!started) {
      Alert.alert('Error', 'Failed to start audio recording');
      reset();
      return;
    }

    // Update timer display every second (no limit)
    recordingTimerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1);
    }, 1000);
  };

  // Stop recording and send to backend
  const stopRecordingAndProcess = async () => {
    // Clear timer
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }

    setButtonState('processing');
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Stop recording
    const recordingResult = await AudioRecording.stopRecording();
    
    if (!recordingResult) {
      Alert.alert('Error', 'Failed to save audio recording');
      reset();
      return;
    }

    console.log('Recording completed:', recordingResult);

    // Send to backend for transcription
    const result = await transcribeAndGenerateAlert(recordingResult.uri);

    if (result.success && result.transcription && result.alert_message) {
      // Success - send alert with transcription
      onPress(true, result.transcription, result.alert_message);
      
      Alert.alert(
        'Emergency Alert Sent',
        `Your voice message has been transcribed and sent to your emergency contacts.\n\nTranscription: "${result.transcription.substring(0, 100)}..."`,
        [{ text: 'OK' }]
      );
    } else {
      // Failed - still send alert but without transcription
      Alert.alert(
        'Processing Error',
        result.error || 'Failed to process audio. Sending alert without transcription.',
        [
          {
            text: 'Send Anyway',
            onPress: () => onPress(false),
          },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ]
      );
    }

    reset();
  };

  const reset = () => {
    setButtonState('idle');
    setRecordingTime(0);
    progressAnim.setValue(0);
    
    if (recordingTimerRef.current) {
      clearInterval(recordingTimerRef.current);
      recordingTimerRef.current = null;
    }
  };

  const handleCancel = async () => {
    if (buttonState === 'recording') {
      Alert.alert(
        'Cancel Recording?',
        'Are you sure you want to cancel the emergency alert?',
        [
          {
            text: 'Continue Recording',
            style: 'cancel',
          },
          {
            text: 'Cancel',
            style: 'destructive',
            onPress: async () => {
              await AudioRecording.cancelRecording();
              reset();
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            },
          },
        ]
      );
    }
  };

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, []);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const getButtonText = () => {
    switch (buttonState) {
      case 'transitioning':
        return 'ACTIVATING...';
      case 'recording':
        return 'STOP RECORDING';
      case 'processing':
        return 'PROCESSING...';
      default:
        return 'EMERGENCY SOS';
    }
  };

  const getInstructionText = () => {
    switch (buttonState) {
      case 'transitioning':
        return 'Starting emergency alert...';
      case 'recording':
        return `Recording: ${recordingTime}s - Press button to stop and send`;
      case 'processing':
        return 'Transcribing and sending alert...';
      default:
        return 'Press to activate emergency alert with voice recording';
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={buttonState === 'recording' ? stopRecordingAndProcess : handlePress}
        onLongPress={handleCancel}
        activeOpacity={0.8}
        style={[
          styles.button,
          buttonState === 'recording' && styles.buttonRecording,
          buttonState === 'processing' && styles.buttonProcessing,
        ]}
        disabled={buttonState === 'processing' || buttonState === 'transitioning'}
        accessibilityRole="button"
        accessibilityLabel={getButtonText()}
      >
        {/* Progress Bar */}
        {buttonState === 'transitioning' && (
          <Animated.View
            style={[
              styles.progressBar,
              { width: progressWidth },
            ]}
          />
        )}
        
        <View style={styles.buttonContent}>
          {buttonState === 'recording' ? (
            <Mic size={28} color={Colors.white} strokeWidth={2.5} />
          ) : buttonState === 'processing' ? (
            <AlertCircle size={28} color={Colors.white} strokeWidth={2.5} />
          ) : (
            <AlertTriangle size={28} color={Colors.white} strokeWidth={2.5} />
          )}
          <Text style={styles.buttonText}>
            {getButtonText()}
          </Text>
        </View>
      </TouchableOpacity>
      <Text style={styles.instructionText}>
        {getInstructionText()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    backgroundColor: Colors.emergencyRed,
    borderWidth: 2,
    borderColor: Colors.white,
    borderRadius: 8,
    paddingVertical: 20,
    paddingHorizontal: 32,
    minWidth: 280,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  buttonRecording: {
    backgroundColor: '#DC2626',
  },
  buttonProcessing: {
    backgroundColor: Colors.actionCyan,
  },
  progressBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    zIndex: 1,
  },
  buttonText: {
    color: Colors.white,
    fontSize: Typography.sizes.lg,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  instructionText: {
    marginTop: 12,
    fontSize: Typography.sizes.xs,
    color: Colors.textTertiary,
    fontWeight: '500',
    letterSpacing: 0.5,
    textAlign: 'center',
    maxWidth: 280,
  },
});
