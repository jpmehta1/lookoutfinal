/**
 * Maps Screen - Professional resource map with embedded map
 * Filters are compact and clearly visible above the map
 */

import { Colors, Typography } from '@/constants/colors';
import * as Location from 'expo-location';
import {
  MapPin,
  Navigation,
  Phone,
  Shield,
  X
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Linking,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MapView, { PROVIDER_GOOGLE, Region } from 'react-native-maps';
import MapMarker from '../components/MapMarker';
import {
  EmergencyLocation,
  loadEmergencyLocations
} from '../utils/mapUtils';

const { width } = Dimensions.get('window');

// Default region centered on Madison, Wisconsin
const MADISON_REGION: Region = {
  latitude: 43.0731,
  longitude: -89.4012,
  latitudeDelta: 0.1,
  longitudeDelta: 0.1,
};

interface Resource {
  id: string;
  name: string;
  type: 'police' | 'hospital' | 'fire' | 'clinic' | 'shelter';
  address: string;
  phone: string;
  distance: number;
  lat: number;
  lng: number;
}

const getResourceIcon = (type: string) => {
  switch (type) {
    case 'police':
      return Shield;
    case 'hospital':
      return MapPin;
    case 'fire':
      return Shield;
    default:
      return MapPin;
  }
};

const getResourceColor = (type: string) => {
  switch (type) {
    case 'police':
      return Colors.policeBlue;
    case 'hospital':
      return Colors.hospitalTeal;
    case 'fire':
      return Colors.fireRed;
    case 'clinic':
      return Colors.actionCyan;
    case 'shelter':
      return Colors.statusWarning;
    default:
      return Colors.textSecondary;
  }
};

/**
 * Convert EmergencyLocation to Resource format
 */
const convertToResource = (location: EmergencyLocation, index: number): Resource => {
  const resourceType = location.type === 'fire_station' ? 'fire' : location.type;
  
  return {
    id: `${location.type}-${location.lat}-${location.lng}-${index}`,
    name: location.name,
    type: resourceType as Resource['type'],
    address: location.address,
    phone: location.phone,
    distance: 0,
    lat: location.lat,
    lng: location.lng,
  };
};

export default function SafeResourcesScreen() {
  const mapRef = useRef<MapView>(null);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [emergencyLocations, setEmergencyLocations] = useState<EmergencyLocation[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationPermission, setLocationPermission] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLocations();
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setLocationPermission(true);
        getCurrentLocation();
      } else {
        setLocationPermission(false);
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
      setLocationPermission(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const userCoords = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setUserLocation(userCoords);

      if (mapRef.current) {
        mapRef.current.animateToRegion(
          {
            latitude: userCoords.latitude,
            longitude: userCoords.longitude,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          },
          1000
        );
      }
    } catch (error) {
      console.error('Error getting current location:', error);
    }
  };

  const loadLocations = () => {
    try {
      const locations = loadEmergencyLocations();
      setEmergencyLocations(locations);
      const resourceList = locations.map((loc, index) => convertToResource(loc, index));
      setResources(resourceList);
      setLoading(false);
    } catch (error) {
      console.error('Error loading emergency locations:', error);
      Alert.alert('Error', 'Failed to load emergency locations');
      setLoading(false);
    }
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) *
        Math.cos(lat2 * (Math.PI / 180)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const filteredResources = (() => {
    let filtered = filter
      ? resources.filter((r) => {
          if (filter === 'police') return r.type === 'police';
          if (filter === 'hospital') return r.type === 'hospital';
          if (filter === 'fire') return r.type === 'fire';
          return true;
        })
      : resources;

    if (userLocation) {
      filtered = filtered.map((r) => ({
        ...r,
        distance: calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          r.lat,
          r.lng
        ),
      }));

      filtered = filtered.sort((a, b) => a.distance - b.distance).slice(0, 10);
    } else {
      filtered = filtered.slice(0, 10);
    }

    return filtered;
  })();

  const filteredEmergencyLocations = (() => {
    let filtered = filter
      ? emergencyLocations.filter((loc) => {
          if (filter === 'police') return loc.type === 'police';
          if (filter === 'hospital') return loc.type === 'hospital';
          if (filter === 'fire') return loc.type === 'fire_station';
          return true;
        })
      : emergencyLocations;

    if (userLocation) {
      const locationsWithDistance = filtered.map((loc) => ({
        ...loc,
        distance: calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          loc.lat,
          loc.lng
        ),
      }));

      return locationsWithDistance.sort((a, b) => a.distance - b.distance).slice(0, 10);
    }

    return filtered.slice(0, 10);
  })();

  const recenterOnUser = async () => {
    if (!locationPermission) {
      await requestLocationPermission();
      return;
    }

    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion(
        {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        },
        1000
      );
    } else {
      await getCurrentLocation();
    }
  };

  const handleNavigate = (resource: Resource) => {
    const url = `https://maps.google.com/?daddr=${resource.lat},${resource.lng}`;
    Linking.openURL(url).catch((err) => console.error('Error opening maps:', err));
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch((err) => console.error('Error calling:', err));
  };

  const ResourceIcon = selectedResource
    ? getResourceIcon(selectedResource.type)
    : null;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Maps</Text>
          <Text style={styles.headerSubtitle}>Emergency services near you</Text>
        </View>

        {/* Filters above the map, single row, compact */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterContainer}
        >
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ selected: !filter }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.filterButton, !filter && styles.filterButtonActive]}
            onPress={() => setFilter(null)}
          >
            <Text style={[styles.filterText, !filter && styles.filterTextActive]}>
              All
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ selected: filter === 'police' }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.filterButton, filter === 'police' && styles.filterButtonActive]}
            onPress={() => setFilter('police')}
          >
            <Text
              style={[styles.filterText, filter === 'police' && styles.filterTextActive]}
            >
              Police
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ selected: filter === 'hospital' }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[
              styles.filterButton,
              filter === 'hospital' && styles.filterButtonActive,
            ]}
            onPress={() => setFilter('hospital')}
          >
            <Text
              style={[
                styles.filterText,
                filter === 'hospital' && styles.filterTextActive,
              ]}
            >
              Hospital
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            accessibilityState={{ selected: filter === 'fire' }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={[styles.filterButton, filter === 'fire' && styles.filterButtonActive]}
            onPress={() => setFilter('fire')}
          >
            <Text style={[styles.filterText, filter === 'fire' && styles.filterTextActive]}>
              Fire
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Map */}
        <View style={styles.mapContainer}>
          {loading ? (
            <View style={styles.mapLoadingContainer}>
              <ActivityIndicator size="large" color={Colors.actionCyan} />
            </View>
          ) : (
            <MapView
              ref={mapRef}
              provider={PROVIDER_GOOGLE}
              style={styles.map}
              initialRegion={MADISON_REGION}
              showsUserLocation={locationPermission && !!userLocation}
              showsMyLocationButton={false}
              showsCompass={true}
              showsScale={true}
              mapType="standard"
            >
              {filteredEmergencyLocations.map((location, index) => (
                <MapMarker
                  key={`${location.type}-${location.lat}-${location.lng}-${index}`}
                  location={location}
                  onPress={() => {
                    const resource = convertToResource(location, index);
                    setSelectedResource(resource);
                  }}
                />
              ))}
            </MapView>
          )}

          {/* Recenter button inside map */}
          <TouchableOpacity
            style={styles.recenterButton}
            onPress={recenterOnUser}
            activeOpacity={0.8}
          >
            <Navigation size={20} color={Colors.white} strokeWidth={2.5} />
          </TouchableOpacity>
        </View>

        {/* Resources list below map */}
        <View style={styles.listContent}>
          {filteredResources.map((item) => {
            const IconComponent = getResourceIcon(item.type);
            const iconColor = getResourceColor(item.type);

            return (
              <TouchableOpacity
                key={item.id}
                style={styles.resourceCard}
                onPress={() => setSelectedResource(item)}
                activeOpacity={0.7}
              >
                <View style={styles.cardHeader}>
                  <View
                    style={[
                      styles.resourceIconContainer,
                      { backgroundColor: `${iconColor}20` },
                    ]}
                  >
                    <IconComponent size={20} color={iconColor} strokeWidth={2.5} />
                  </View>
                  <View style={styles.cardContent}>
                    <Text style={styles.resourceName}>{item.name}</Text>
                    <Text style={styles.resourceAddress}>{item.address}</Text>
                    <View style={styles.distanceRow}>
                      <Text style={styles.distanceText}>
                        {item.distance > 0
                          ? `${item.distance.toFixed(1)} km away`
                          : 'Location available'}
                      </Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Bottom sheet always on top of everything */}
      {selectedResource && (
        <View style={styles.bottomSheet}>
          <View style={styles.bottomSheetHeader}>
            <View style={styles.bottomSheetTitleRow}>
              {ResourceIcon && (
                <ResourceIcon
                  size={24}
                  color={getResourceColor(selectedResource.type)}
                  strokeWidth={2.5}
                />
              )}
              <Text style={styles.bottomSheetTitle}>{selectedResource.name}</Text>
            </View>
            <TouchableOpacity
              onPress={() => setSelectedResource(null)}
              style={styles.closeButton}
            >
              <X size={20} color={Colors.textSecondary} strokeWidth={2} />
            </TouchableOpacity>
          </View>

          <View style={styles.bottomSheetContent}>
            <View style={styles.infoRow}>
              <MapPin size={16} color={Colors.textTertiary} strokeWidth={2} />
              <Text style={styles.infoText}>{selectedResource.address}</Text>
            </View>
            {selectedResource.phone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Phone: </Text>
                <Text style={styles.infoValue}>{selectedResource.phone}</Text>
              </View>
            )}
          </View>

          <View style={styles.bottomSheetActions}>
            {selectedResource.phone && (
              <TouchableOpacity
                style={[styles.actionButton, styles.callButton]}
                onPress={() => handleCall(selectedResource.phone)}
              >
                <Phone size={18} color={Colors.white} strokeWidth={2} />
                <Text style={styles.actionButtonText}>Call</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionButton, styles.navigateButton]}
              onPress={() => handleNavigate(selectedResource)}
            >
              <Navigation size={18} color={Colors.white} strokeWidth={2} />
              <Text style={styles.actionButtonText}>Navigate</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingBottom: 120, // space for bottom sheet
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderPrimary,
  },
  headerTitle: {
    fontSize: Typography.sizes['3xl'],
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    fontWeight: '500',
  },

  // Filters above map
  filterContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
  },
  filterButton: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.lilac,
    marginRight: 8,
    minHeight: 32,
    justifyContent: 'center',
  },
  filterButtonActive: {
    backgroundColor: Colors.lilac,
    borderColor: Colors.lilac,
  },
  filterText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textPrimary,
    fontWeight: '600',
    textAlign: 'center',
  },
  filterTextActive: {
    color: Colors.white,
  },

  mapContainer: {
    height: 280,
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 16,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: Colors.steelBlue,
    borderWidth: 1,
    borderColor: Colors.borderPrimary,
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
    bottom: 12,
    right: 12,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.lilac,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 6,
  },

  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  resourceCard: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: Colors.lilac,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  resourceIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: Colors.borderPrimary,
  },
  cardContent: {
    flex: 1,
  },
  resourceName: {
    fontSize: Typography.sizes.base,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  resourceAddress: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: Typography.sizes.xs,
    color: Colors.lilac,
    fontWeight: '600',
  },

  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    borderTopWidth: 2,
    borderTopColor: Colors.lilac,
    padding: 20,
    maxHeight: '50%',
  },
  bottomSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  bottomSheetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  bottomSheetTitle: {
    fontSize: Typography.sizes.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.lilacLight,
  },
  bottomSheetContent: {
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  infoLabel: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
  },
  infoText: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    flex: 1,
  },
  infoValue: {
    fontSize: Typography.sizes.sm,
    color: Colors.textPrimary,
    fontWeight: '600',
  },
  bottomSheetActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 8,
    gap: 8,
  },
  callButton: {
    backgroundColor: Colors.statusActive,
  },
  navigateButton: {
    backgroundColor: Colors.lilac,
    borderWidth: 1,
    borderColor: Colors.lilac,
  },
  actionButtonText: {
    fontSize: Typography.sizes.base,
    fontWeight: '700',
    color: Colors.white,
  },
});
