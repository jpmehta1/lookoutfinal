/**
 * Location Service - UI-only implementation
 * Mock location service for UI demonstration
 */

/**
 * Get mock current location (UI-only)
 */
export async function getCurrentLocation(): Promise<{ lat: number; lng: number }> {
  // Mock location (San Francisco coordinates)
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        lat: 37.7749,
        lng: -122.4194,
      });
    }, 300);
  });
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
