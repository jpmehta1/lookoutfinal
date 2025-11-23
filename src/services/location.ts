/**
 * Location Service - Real GPS implementation
 * Gets actual device location
 */

import * as Location from 'expo-location';

/**
 * Get actual current location from device GPS
 */
export async function getCurrentLocation(): Promise<{ lat: number; lng: number }> {
  try {
    // Request permissions
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Location permission denied, using fallback location');
      // Fallback to Madison, WI if permission denied
      return {
        lat: 43.0731,
        lng: -89.4012,
      };
    }

    // Get actual GPS location
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    console.log('📍 Got GPS location:', {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
    });

    return {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
    };
  } catch (error) {
    console.error('Error getting location:', error);
    // Fallback to Madison, WI on error
    return {
      lat: 43.0731,
      lng: -89.4012,
    };
  }
}

/**
 * Watch location updates (UI-only mock)
 */
export function watchLocation(
  onUpdate: (coords: { lat: number; lng: number }) => void
): () => void {
  // Mock location updates
  const interval = setInterval(() => {
    onUpdate({
      lat: 37.7749 + (Math.random() - 0.5) * 0.01,
      lng: -122.4194 + (Math.random() - 0.5) * 0.01,
    });
  }, 5000);

  return () => clearInterval(interval);
}

/**
 * Update user location (UI-only mock)
 */
export async function updateUserLocation(
  uid: string,
  lat: number,
  lng: number
): Promise<void> {
  console.log('Mock updateUserLocation:', { uid, lat, lng });
  return Promise.resolve();
}
