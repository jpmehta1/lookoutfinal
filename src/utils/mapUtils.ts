/**
 * Map Utilities
 * Helper functions for loading and processing emergency location data
 */

// Import JSON data
import emergencyLocationsData from '../data/madison_emergency_locations.json';

// Type definitions for location data
export interface EmergencyLocation {
  type: 'police' | 'hospital' | 'clinic' | 'fire_station' | 'unknown';
  name: string;
  lat: number;
  lng: number;
  address: string;
  phone: string;
}

/**
 * Load all emergency locations from JSON file
 * Filters out unknown types and returns categorized locations
 */
export function loadEmergencyLocations(): EmergencyLocation[] {
  return (emergencyLocationsData as EmergencyLocation[]).filter(
    (location) => location.type !== 'unknown'
  );
}

/**
 * Get locations filtered by type
 * @param type - The type of emergency resource to filter
 */
export function getLocationsByType(
  type: 'police' | 'hospital' | 'clinic' | 'fire_station'
): EmergencyLocation[] {
  return loadEmergencyLocations().filter((location) => location.type === type);
}

/**
 * Get all locations within a bounding box
 * @param northEast - Northeast corner of bounding box
 * @param southWest - Southwest corner of bounding box
 */
export function getLocationsInBounds(
  northEast: { lat: number; lng: number },
  southWest: { lat: number; lng: number }
): EmergencyLocation[] {
  return loadEmergencyLocations().filter((location) => {
    return (
      location.lat >= southWest.lat &&
      location.lat <= northEast.lat &&
      location.lng >= southWest.lng &&
      location.lng <= northEast.lng
    );
  });
}

/**
 * Get the color for a marker based on location type
 * Colors match user requirements:
 * - Blue for police
 * - Green for hospitals
 * - Orange for fire stations
 * - Teal for clinics
 */
export function getMarkerColor(type: EmergencyLocation['type']): string {
  switch (type) {
    case 'police':
      return '#3B82F6'; // Blue
    case 'hospital':
      return '#10B981'; // Green
    case 'clinic':
      return '#14B8A6'; // Teal
    case 'fire_station':
      return '#F59E0B'; // Orange (as requested)
    default:
      return '#6B7280'; // Gray
  }
}

