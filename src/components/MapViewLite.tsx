/**
 * MapViewLite - Professional blueprint-style map
 * Dark theme, clean lines, no decorative elements
 */

import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors, Typography } from '@/constants/colors';
import { MapPin, Navigation } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

export default function MapViewLite() {
  return (
    <View style={styles.container}>
      {/* Blueprint-style grid */}
      <View style={styles.gridOverlay}>
        {Array.from({ length: 8 }).map((_, i) => (
          <View
            key={`h-${i}`}
            style={[
              styles.gridLine,
              styles.horizontal,
              { top: `${(i + 1) * 12.5}%` },
            ]}
          />
        ))}
        {Array.from({ length: 6 }).map((_, i) => (
          <View
            key={`v-${i}`}
            style={[
              styles.gridLine,
              styles.vertical,
              { left: `${(i + 1) * 16.66}%` },
            ]}
          />
        ))}
      </View>

      {/* Center location marker */}
      <View style={styles.markerContainer}>
        <View style={styles.markerOuter}>
          <View style={styles.markerInner}>
            <MapPin size={16} color={Colors.white} strokeWidth={2.5} fill={Colors.emergencyRed} />
          </View>
        </View>
      </View>

      {/* Status indicator */}
      <View style={styles.statusContainer}>
        <View style={styles.statusDot} />
        <Text style={styles.statusText}>Location Active</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.steelBlue,
    position: 'relative',
  },
  gridOverlay: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0.15,
  },
  gridLine: {
    position: 'absolute',
    backgroundColor: Colors.actionCyan,
  },
  horizontal: {
    width: '100%',
    height: 1,
  },
  vertical: {
    width: 1,
    height: '100%',
  },
  markerContainer: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -20 }, { translateY: -20 }],
  },
  markerOuter: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: `${Colors.emergencyRed}30`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  markerInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.emergencyRed,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  statusContainer: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.slateBlue,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.borderPrimary,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.statusActive,
  },
  statusText: {
    fontSize: Typography.sizes.xs,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
});
