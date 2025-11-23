/**
 * Alerts Screen - Professional incident list
 * List of incident cards with red alert icon, distance, status badge, transcript preview
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/src/context/AuthContext';
import AlertScreen from '@/src/screens/AlertScreen';
import { Colors, Typography } from '@/constants/colors';
import { AlertCircle, MapPin, Clock, ChevronRight } from 'lucide-react-native';
import { getAllEmergencies, EmergencyEvent } from '@/src/services/emergencyService';

interface Alert {
  id: string;
  requesterName: string;
  type: string;
  distance: number;
  timestamp: Date;
  active: boolean;
  severity?: 'low' | 'medium' | 'high' | 'critical';
  messagePreview?: string;
  latitude?: number;
  longitude?: number;
}

export default function AlertsListScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<string | null>(null);

  useEffect(() => {
    loadAlerts();
    
    // Auto-refresh every 5 seconds
    const interval = setInterval(() => {
      console.log('🔄 Auto-refreshing alerts...');
      loadAlerts();
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  const loadAlerts = async () => {
    try {
      console.log('📋 Alerts Tab: Loading all emergencies...');
      // Fetch real emergencies from backend
      const emergencies = await getAllEmergencies();
      console.log(`📋 Alerts Tab: Received ${emergencies.length} emergencies:`, emergencies);
      
      // Convert to Alert format
      const alertList: Alert[] = emergencies.map((emergency) => ({
        id: emergency.id.toString(),
        requesterName: emergency.user_name || `User ${emergency.user_id}`,
        type: 'emergency',
        distance: 0, // TODO: Calculate actual distance from user location
        timestamp: new Date(emergency.created_at),
        active: true,
        severity: 'critical',
        messagePreview: emergency.transcript || 'No transcript available',
        latitude: emergency.latitude,
        longitude: emergency.longitude,
      }));
      
      console.log(`📋 Alerts Tab: Converted to ${alertList.length} alerts`);
      setAlerts(alertList);
    } catch (error) {
      console.error('❌ Error loading alerts:', error);
      setAlerts([]);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const getSeverityColor = (severity?: string) => {
    switch (severity) {
      case 'critical': return Colors.emergencyRed;
      case 'high': return Colors.statusWarning;
      case 'medium': return Colors.actionCyan;
      default: return Colors.textTertiary;
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  if (selectedAlert) {
    const alert = alerts.find(a => a.id === selectedAlert);
    return (
      <AlertScreen
        alertId={selectedAlert}
        latitude={alert?.latitude}
        longitude={alert?.longitude}
        transcript={alert?.messagePreview}
        userName={alert?.requesterName}
        onDismiss={() => setSelectedAlert(null)}
      />
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.background} />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Emergency Alerts</Text>
        <Text style={styles.headerSubtitle}>Active incidents in your area</Text>
      </View>

      <FlatList
        data={alerts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.lilac}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <AlertCircle size={48} color={Colors.textTertiary} strokeWidth={1.5} />
            <Text style={styles.emptyText}>No active alerts</Text>
            <Text style={styles.emptySubtext}>
              Check back later for emergency requests
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.alertCard}
            onPress={() => setSelectedAlert(item.id)}
            activeOpacity={0.7}
          >
            <View style={styles.cardHeader}>
              <View style={styles.alertIconContainer}>
                <AlertCircle
                  size={20}
                  color={getSeverityColor(item.severity)}
                  strokeWidth={2.5}
                />
              </View>
              <View style={styles.cardContent}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.alertType}>
                    {item.type.toUpperCase()}
                  </Text>
                  {item.severity && (
                    <View
                      style={[
                        styles.severityBadge,
                        { backgroundColor: `${getSeverityColor(item.severity)}20` },
                      ]}
                    >
                      <View
                        style={[
                          styles.severityDot,
                          { backgroundColor: getSeverityColor(item.severity) },
                        ]}
                      />
                      <Text style={styles.severityText}>
                        {item.severity.toUpperCase()}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={styles.alertName}>{item.requesterName}</Text>
              </View>
              <View style={styles.distanceBadge}>
                <Text style={styles.distanceValue}>
                  {item.distance.toFixed(1)}
                </Text>
                <Text style={styles.distanceUnit}>km</Text>
              </View>
            </View>

            {item.messagePreview && (
              <View style={styles.transcriptContainer}>
                <Text style={styles.transcriptLabel}>Transcript:</Text>
                <Text style={styles.transcriptPreview} numberOfLines={2}>
                  {item.messagePreview}
                </Text>
              </View>
            )}

            <View style={styles.cardFooter}>
              <View style={styles.footerLeft}>
                <Clock size={14} color={Colors.textTertiary} strokeWidth={2} />
                <Text style={styles.timestamp}>{formatTime(item.timestamp)}</Text>
                {item.active && (
                  <View style={styles.activeIndicator}>
                    <View style={styles.activeDot} />
                    <Text style={styles.activeText}>Active</Text>
                  </View>
                )}
              </View>
              <ChevronRight size={18} color={Colors.textTertiary} strokeWidth={2} />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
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
  listContent: {
    padding: 20,
    paddingTop: 0,
  },
  alertCard: {
    backgroundColor: Colors.white,
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Colors.lilac,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  alertIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: Colors.lilacLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: Colors.lilac,
  },
  cardContent: {
    flex: 1,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    gap: 8,
  },
  alertType: {
    fontSize: Typography.sizes.xs,
    fontWeight: '700',
    color: Colors.lilac,
    letterSpacing: 1.5,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    gap: 6,
  },
  severityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  severityText: {
    fontSize: Typography.sizes.xs,
    fontWeight: '700',
    color: Colors.textPrimary,
    letterSpacing: 0.5,
  },
  alertName: {
    fontSize: Typography.sizes.base,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  distanceBadge: {
    alignItems: 'flex-end',
    paddingLeft: 12,
  },
  distanceValue: {
    color: Colors.statusActive,
    fontSize: Typography.sizes.lg,
    fontWeight: '700',
  },
  distanceUnit: {
    color: Colors.statusActive,
    fontSize: Typography.sizes.xs,
    fontWeight: '600',
  },
  transcriptContainer: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.lilacBorder,
  },
  transcriptLabel: {
    fontSize: Typography.sizes.xs,
    color: Colors.textTertiary,
    fontWeight: '600',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  transcriptPreview: {
    fontSize: Typography.sizes.sm,
    color: Colors.textSecondary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.lilacBorder,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timestamp: {
    fontSize: Typography.sizes.xs,
    color: Colors.textTertiary,
  },
  activeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginLeft: 12,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.statusActive,
  },
  activeText: {
    fontSize: Typography.sizes.xs,
    color: Colors.statusActive,
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: Typography.sizes.lg,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: Typography.sizes.sm,
    color: Colors.textTertiary,
    textAlign: 'center',
  },
});
