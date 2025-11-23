/**
 * MapMarker Component
 * Custom marker component for emergency locations on the map
 */

import React from 'react';
import { Marker } from 'react-native-maps';
import { EmergencyLocation, getMarkerColor } from '../utils/mapUtils';
import { Colors } from '@/constants/colors';

interface MapMarkerProps {
  location: EmergencyLocation;
  onPress?: () => void;
}

/**
 * Custom marker component that displays emergency locations
 * Uses different colors based on location type
 */
export default function MapMarker({ location, onPress }: MapMarkerProps) {
  const markerColor = getMarkerColor(location.type);

  return (
    <Marker
      coordinate={{
        latitude: location.lat,
        longitude: location.lng,
      }}
      title={location.name}
      description={location.address || location.phone}
      onPress={onPress}
      pinColor={markerColor}
    />
  );
}

