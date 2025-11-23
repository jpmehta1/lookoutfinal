/**
 * HomeScreen - Professional enterprise dashboard
 * Header with app name + profile icon, user status card, map preview, professional SOS button
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  Alert,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Modal,
} from 'react-native';
import MapView, { PROVIDER_GOOGLE, Circle, Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';
import { getCurrentLocation } from '../services/location';
import { createAlert } from '../services/alertService';
import { createEmergencyEvent } from '../services/emergencyService';
import SOSButton from '../components/SOSButton';
import AnimatedGlow from '../components/AnimatedGlow';
import { useRouter } from 'expo-router';
import { Colors, Typography } from '@/constants/colors';
import { Shield, User, MapPin, LogOut, Settings } from 'lucide-react-native';

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const [isHelper, setIsHelper] = useState(false);
  const [locationActive, setLocationActive] = useState(true);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [mapLoading, setMapLoading] = useState(true);
  const [locationPermission, setLocationPermission] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  // Madison default region
  const MADISON_REGION = {
    latitude: 43.0731,
    longitude: -89.4012,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationPermission(true);
        getUserLocation();
      } else {
        setLocationPermission(false);
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
      setLocationPermission(false);
    } finally {
      setMapLoading(false);
    }
  };

  const getUserLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const coords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setUserLocation(coords);

      // Animate to user location
      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            ...coords,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          },
          1000
        );
      }
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const handleSOSPress = async (
    withAudio: boolean, 
    transcription?: string, 
    alertMessage?: string
  ) => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to send an alert');
      return;
    }

    try {
      const location = await getCurrentLocation();
      
      // Create alert in Firebase (existing functionality)
      const alertId = await createAlert(
        user.uid,
        user.displayName || user.email || 'User',
        location.lat,
        location.lng,
        'emergency',
        withAudio
      );
      
      // Create emergency event in backend (triggers notifications to all users)
      try {
        const emergencyEvent = await createEmergencyEvent(
          location.lat,
          location.lng,
          transcription || undefined,
          user.displayName || user.email || 'User'
        );
        console.log('✅ Emergency event created in backend:', emergencyEvent);
      } catch (backendError) {
        console.error('⚠️ Failed to create backend emergency event:', backendError);
        // Continue anyway - Firebase alert still created
      }
      
      console.log('Emergency Alert Data:', {
        alertId,
        withAudio,
        transcription: transcription?.substring(0, 100),
        alertMessage: alertMessage?.substring(0, 100),
      });

      // Store transcription and alert message
      if (transcription && alertMessage) {
        console.log('=== TRANSCRIPTION ===');
        console.log(transcription);
        console.log('=== ALERT MESSAGE ===');
        console.log(alertMessage);
        // TODO: Save to database or send to emergency contacts
      }
      
      Alert.alert(
        'Alert Sent', 
        `Emergency alert has been dispatched to all nearby responders${withAudio ? ' with voice message' : ''}!`
      );
    } catch (error) {
      console.error('Error sending SOS:', error);
      Alert.alert('Error', 'Failed to send emergency alert. Please try again.');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      router.replace('/auth');
    } catch (error) {
      console.error('Error signing out:', error);
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.profileButtonLeft}
          onPress={() => setShowUserMenu(true)}
          activeOpacity={0.7}
        >
          <User size={20} color={Colors.lilac} strokeWidth={2} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Lookout</Text>
        <View style={styles.profileButtonRight} />
      </View>

      {/* User Profile Menu Modal */}
      <Modal
        visible={showUserMenu}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowUserMenu(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowUserMenu(false)}
        >
          <View style={styles.userMenuCard}>
            <View style={styles.userMenuHeader}>
              <View style={styles.userInitials}>
                <Text style={styles.userInitialsText}>
                  {user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
              <View style={styles.userMenuInfo}>
                <Text style={styles.userMenuName}>
                  {user?.displayName || user?.email?.split('@')[0] || 'User'}
                </Text>
                <Text style={styles.userMenuEmail}>{user?.email || ''}</Text>
              </View>
            </View>
            
            <View style={styles.divider} />
            
            <TouchableOpacity 
              style={styles.signOutButton}
              onPress={() => {
                setShowUserMenu(false);
                handleSignOut();
              }}
            >
              <LogOut size={18} color={Colors.emergencyRed} strokeWidth={2} />
              <Text style={styles.signOutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Emergency SOS Section */}
        <View style={styles.cardWrapper}>
          <View style={styles.sosSection}>
            <Text style={styles.sosTitle}>Emergency Alert</Text>
            <View style={styles.sosButtonContainer}>
              <SOSButton onPress={handleSOSPress} />
            </View>
          </View>
        </View>

        {/* Status Card */}
        <View style={styles.cardWrapper}>
          <View style={styles.statusCard}>
            <View style={styles.helperToggle}>
              <View style={styles.helperToggleLeft}>
                <Text style={styles.helperLabel}>Emergency Responder Mode</Text>
                <Text style={styles.helperDescription}>
                  Enable to receive and respond to emergency alerts
                </Text>
              </View>
              <Switch
                value={isHelper}
                onValueChange={setIsHelper}
                trackColor={{ false: Colors.statusInactive, true: Colors.statusActive }}
                thumbColor={Colors.white}
              />
            </View>
          </View>
        </View>

        {/* Map Preview Card */}
        <View style={styles.cardWrapper}>
          <View style={styles.mapCard}>
            <View style={styles.mapCardHeader}>
              <MapPin size={18} color={Colors.lilac} strokeWidth={2} />
              <Text style={styles.mapCardTitle}>Location Overview</Text>
            </View>
            <View style={styles.mapContainer}>
              {mapLoading ? (
                <View style={styles.mapLoadingContainer}>
                  <ActivityIndicator size="large" color={Colors.lilac} />
                </View>
              ) : (
                <MapView
                  ref={mapRef}
                  provider={PROVIDER_GOOGLE}
                  style={styles.map}
                  initialRegion={userLocation ? {
                    ...userLocation,
                    latitudeDelta: 0.02,
                    longitudeDelta: 0.02,
                  } : MADISON_REGION}
                  showsUserLocation={locationPermission && !!userLocation}
                  showsMyLocationButton={false}
                  showsCompass={true}
                  mapType="standard"
                >
                  {/* 1km radius circle showing potential helpers area */}
                  {userLocation && (
                    <Circle
                      center={userLocation}
                      radius={1000}
                      strokeColor={Colors.lilac}
                      strokeWidth={2}
                      fillColor="rgba(200, 179, 230, 0.15)"
                    />
                  )}
                  
                  {/* User marker */}
                  {userLocation && (
                    <Marker
                      coordinate={userLocation}
                      title="Your Location"
                      description="1km helper radius"
                      pinColor={Colors.lilac}
                    />
                  )}
                </MapView>
              )}
              
              {/* Recenter button */}
              {!mapLoading && (
                <TouchableOpacity
                  style={styles.recenterButton}
                  onPress={getUserLocation}
                  activeOpacity={0.8}
                >
                  <MapPin size={18} color={Colors.white} strokeWidth={2.5} />
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.mapCardActions}>
              <TouchableOpacity style={styles.mapActionButton}>
                <Text style={styles.mapActionText}>View Full Map</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.mapActionButton}>
                <Text style={styles.mapActionText}>Report Location</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderSecondary,
    backgroundColor: Colors.background,
  },
  headerTitle: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
    flex: 1,
    textAlign: 'center',
  },
  profileButtonLeft: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.lilacLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.lilac,
  },
  profileButtonRight: {
    width: 40,
    height: 40,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    paddingTop: 60,
    paddingRight: 20,
    alignItems: 'flex-end',
  },
  userMenuCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    minWidth: 280,
    borderWidth: 2,
    borderColor: Colors.lilac,
    shadowColor: Colors.lilac,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.8,
    shadowRadius: 16,
    elevation: 10,
  },
  userMenuHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userMenuInfo: {
    flex: 1,
  },
  userMenuName: {
    fontSize: Typography.sizes.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  userMenuEmail: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: Colors.lilacLight,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.emergencyRed,
  },
  signOutText: {
    fontSize: Typography.sizes.sm,
    fontWeight: '600',
    color: Colors.emergencyRed,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  cardWrapper: {
    position: 'relative',
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: Colors.lilac,
    width: '100%',
    shadowColor: Colors.lilac,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userInitials: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: Colors.lilacLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.lilac,
  },
  userInitialsText: {
    fontSize: Typography.sizes.lg,
    fontWeight: '700',
    color: Colors.lilac,
  },
  userDetails: {
    flex: 1,
    minWidth: 0,
  },
  userName: {
    fontSize: Typography.sizes.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    flexShrink: 1,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.statusInactive,
  },
  statusDotActive: {
    backgroundColor: Colors.statusActive,
  },
  statusText: {
    fontSize: Typography.sizes.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.lilacBorder,
    marginVertical: 16,
  },
  helperToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  helperToggleLeft: {
    flex: 1,
    marginRight: 16,
  },
  helperLabel: {
    fontSize: Typography.sizes.sm,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  helperDescription: {
    fontSize: Typography.sizes.xs,
    color: Colors.textSecondary,
    lineHeight: 16,
  },
  mapCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: Colors.lilac,
    width: '100%',
    shadowColor: Colors.lilac,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  mapCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  mapCardTitle: {
    fontSize: Typography.sizes.base,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  mapContainer: {
    height: 200,
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: Colors.steelBlue,
    position: 'relative',
  },
  map: {
    flex: 1,
  },
  mapLoadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.steelBlue,
  },
  recenterButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.lilac,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },
  mapCardActions: {
    flexDirection: 'row',
    gap: 12,
  },
  mapActionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: Colors.lilacLight,
    borderWidth: 1,
    borderColor: Colors.lilac,
    alignItems: 'center',
  },
  mapActionText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  sosSection: {
    width: '100%',
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 24,
    borderWidth: 2,
    borderColor: Colors.emergencyRed,
    shadowColor: Colors.emergencyRed,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 20,
    elevation: 10,
  },
  sosTitle: {
    fontSize: Typography.sizes.xl,
    fontWeight: '700',
    color: Colors.emergencyRed,
    marginBottom: 20,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  sosButtonContainer: {
    alignItems: 'center',
    transform: [{ scale: 1.15 }],
  },
});

