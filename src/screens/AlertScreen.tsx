/**
 * AlertScreen - Professional alert details screen
 * Clean design, no gradients, enterprise-grade
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  Platform,
} from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import * as Linking from 'expo-linking';
import { useAuth } from '../context/AuthContext';
import { Colors, Typography } from '@/constants/colors';
import { AlertCircle, MapPin, Clock, X, CheckCircle, Navigation } from 'lucide-react-native';

interface AlertScreenProps {
  alertId: string;
  latitude?: number;
  longitude?: number;
  transcript?: string;
  userName?: string;
  onDismiss?: () => void;
}

interface AlertData {
  requesterId: string;
  requesterName: string;
  location: {
    lat: number;
    lng: number;
  };
  type: string;
  timestamp: Date;
  active: boolean;
  transcript?: string;
  notifiedHelpers: Array<{
    uid: string;
    distance: number;
  }>;
  helperCountNotified?: number;
  acceptedBy?: string;
}

export default function AlertScreen({ alertId, latitude, longitude, transcript, userName, onDismiss }: AlertScreenProps) {
  const { user } = useAuth();
  const mapRef = useRef<MapView>(null);
  const [alertData, setAlertData] = useState<AlertData | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [acceptedCount, setAcceptedCount] = useState(0);

  useEffect(() => {
    loadAlertData();
  }, [alertId]);

  const loadAlertData = async () => {
    try {
      setLoading(true);
      
      // Use passed props if available, otherwise use defaults
      const lat = latitude || 43.0731;
      const lng = longitude || -89.4012;
      const name = userName || 'Emergency Alert';
      
      const mockAlertData: AlertData = {
        requesterId: alertId,
        requesterName: name,
        location: {
          lat: lat,
          lng: lng,
        },
        type: 'emergency',
        timestamp: new Date(),
        active: true,
        transcript: transcript,
        notifiedHelpers: [],
        helperCountNotified: 0,
      };
      setAlertData(mockAlertData);
      setAcceptedCount(0);
    } catch (error) {
      console.error('Error loading alert:', error);
      Alert.alert('Error', 'Failed to load alert details');
    } finally {
      setLoading(false);
    }
  };

  const openGoogleMaps = (lat: number, lng: number) => {
    const scheme = Platform.select({
      ios: 'maps:',
      android: 'geo:',
    });
    const latLng = `${lat},${lng}`;
    const label = 'Emergency Location';
    
    const url = Platform.select({
      ios: `maps://maps.google.com/maps?daddr=${latLng}&directionsmode=driving`,
      android: `google.navigation:q=${latLng}`,
    });

    // Fallback to web-based Google Maps if native app not available
    const webUrl = `https://www.google.com/maps/dir/?api=1&destination=${latLng}`;

    if (url) {
      Linking.canOpenURL(url).then((supported) => {
        if (supported) {
          Linking.openURL(url).catch((err) => {
            console.error('Error opening maps app:', err);
            // Fallback to web
            Linking.openURL(webUrl).catch((err) => {
              console.error('Error opening web maps:', err);
              Alert.alert('Error', 'Could not open maps. Please try again.');
            });
          });
        } else {
          // Fallback to web
          Linking.openURL(webUrl).catch((err) => {
            console.error('Error opening web maps:', err);
            Alert.alert('Error', 'Could not open maps. Please try again.');
          });
        }
      });
    } else {
      // Fallback to web
      Linking.openURL(webUrl).catch((err) => {
        console.error('Error opening web maps:', err);
        Alert.alert('Error', 'Could not open maps. Please try again.');
      });
    }
  };

  const handleAccept = async () => {
    if (!user || !alertData) return;

    try {
      setAccepting(true);
      console.log('Mock handleAccept called for alert:', alertId, 'by user:', user.uid);
      setAcceptedCount((prev) => prev + 1);
      
      // Open Google Maps with the alert location
      openGoogleMaps(alertData.location.lat, alertData.location.lng);
      
      Alert.alert(
        'Alert Accepted',
        'Opening Google Maps with the emergency location. Help is on the way!',
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error accepting alert:', error);
      Alert.alert('Error', 'Failed to accept alert. Please try again.');
    } finally {
      setAccepting(false);
    }
  };

  const handleIgnore = () => {
    Alert.alert('Alert Ignored', 'You can view this alert later if needed.');
    onDismiss?.();
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleString();
  };

  const getDistance = (): string => {
    if (!alertData || !user) return 'Unknown';
    const helperInfo = alertData.notifiedHelpers?.find((h) => h.uid === user.uid);
    if (helperInfo) {
      return `${Math.round(helperInfo.distance)} km away`;
    }
    return 'Distance unknown';
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.actionCyan} />
        </View>
      </View>
    );
  }

  if (!alertData) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
        <View style={styles.errorContainer}>
          <AlertCircle size={48} color={Colors.emergencyRed} strokeWidth={2} />
          <Text style={styles.errorText}>Alert not found</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <AlertCircle size={24} color={Colors.emergencyRed} strokeWidth={2.5} />
          <Text style={styles.headerTitle}>Emergency Alert</Text>
        </View>
        {onDismiss && (
          <TouchableOpacity onPress={onDismiss} style={styles.closeButton}>
            <X size={20} color={Colors.textSecondary} strokeWidth={2} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.alertTypeContainer}>
          <Text style={styles.alertType}>{alertData.type.toUpperCase()}</Text>
          <Text style={styles.distance}>{getDistance()}</Text>
        </View>

        <View style={styles.mapContainer}>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={{
              latitude: alertData.location.lat,
              longitude: alertData.location.lng,
              latitudeDelta: 0.02,
              longitudeDelta: 0.02,
            }}
            showsCompass={true}
            showsScale={true}
            mapType="standard"
          >
            {/* User Location Marker - Clickable */}
            <Marker
              coordinate={{
                latitude: alertData.location.lat,
                longitude: alertData.location.lng,
              }}
              title="Emergency Location"
              description="Tap to navigate"
              pinColor={Colors.emergencyRed}
              onPress={() => openGoogleMaps(alertData.location.lat, alertData.location.lng)}
            />
          </MapView>
          
          {/* Recenter button */}
          <TouchableOpacity
            style={styles.recenterButton}
            onPress={() => {
              if (mapRef.current && alertData) {
                mapRef.current.animateToRegion(
                  {
                    latitude: alertData.location.lat,
                    longitude: alertData.location.lng,
                    latitudeDelta: 0.02,
                    longitudeDelta: 0.02,
                  },
                  500
                );
              }
            }}
            activeOpacity={0.8}
          >
            <MapPin size={20} color={Colors.white} strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        <View style={styles.detailsContainer}>
          <Text style={styles.requesterName}>
            {alertData.requesterName || 'Anonymous'}
          </Text>
          <View style={styles.timestampRow}>
            <Clock size={14} color={Colors.textTertiary} strokeWidth={2} />
            <Text style={styles.timestamp}>
              Alert sent: {formatDate(alertData.timestamp)}
            </Text>
          </View>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>
                {alertData.helperCountNotified || alertData.notifiedHelpers?.length || 0}
              </Text>
              <Text style={styles.statLabel}>Helpers Notified</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{acceptedCount}</Text>
              <Text style={styles.statLabel}>Accepted</Text>
            </View>
          </View>

          {alertData.transcript && (
            <View style={styles.transcriptSection}>
              <Text style={styles.transcriptLabel}>Voice Transcript:</Text>
              <Text style={styles.transcriptText}>{alertData.transcript}</Text>
            </View>
          )}
        </View>

        <TouchableOpacity
          style={[styles.button, styles.mapsButton]}
          onPress={() => openGoogleMaps(alertData.location.lat, alertData.location.lng)}
        >
          <MapPin size={18} color={Colors.white} strokeWidth={2} />
          <Text style={styles.buttonText}>Open in Google Maps</Text>
        </TouchableOpacity>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.acceptButton]}
            onPress={handleAccept}
            disabled={accepting || !alertData.active}
          >
            {accepting ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <Navigation size={18} color={Colors.white} strokeWidth={2} />
                <Text style={styles.buttonText}>Navigate to Location</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.ignoreButton]}
            onPress={handleIgnore}
          >
            <Text style={styles.buttonTextSecondary}>Ignore</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: Typography.sizes.lg,
    color: Colors.emergencyRed,
    textAlign: 'center',
    marginTop: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderPrimary,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.lilacLight,
  },
  scrollContent: {
    padding: 20,
  },
  alertTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  alertType: {
    fontSize: Typography.sizes.lg,
    fontWeight: '700',
    color: Colors.emergencyRed,
    letterSpacing: 1.5,
  },
  distance: {
    fontSize: Typography.sizes.base,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  mapContainer: {
    height: 300,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    backgroundColor: Colors.steelBlue,
    borderWidth: 2,
    borderColor: Colors.lilac,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  recenterButton: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.emergencyRed,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  detailsContainer: {
    backgroundColor: Colors.white,
    padding: 20,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: Colors.lilac,
  },
  requesterName: {
    fontSize: Typography.sizes.xl,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 12,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  timestamp: {
    fontSize: Typography.sizes.sm,
    color: Colors.textTertiary,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.lilacBorder,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: Typography.sizes['2xl'],
    fontWeight: '700',
    color: Colors.lilac,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
  },
  transcriptSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.lilacBorder,
  },
  transcriptLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  transcriptText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  mapsButton: {
    backgroundColor: Colors.actionCyan,
    marginBottom: 12,
  },
  acceptButton: {
    backgroundColor: Colors.statusActive,
  },
  ignoreButton: {
    backgroundColor: Colors.white,
    borderWidth: 2,
    borderColor: Colors.lilac,
  },
  buttonText: {
    color: Colors.white,
    fontSize: Typography.sizes.base,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  buttonTextSecondary: {
    color: Colors.textPrimary,
    fontSize: Typography.sizes.base,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
