import { StyleSheet, ScrollView, View, Pressable, ActivityIndicator, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { SleepCard } from '@/components/sleep-card';
import { HeartRateCard } from '@/components/heart-rate-card';
import { LocationCard } from '@/components/location-card';
import { ActivityCard } from '@/components/activity-card';
import { AddSleepModal } from '@/components/add-sleep-modal';
import { Link } from 'expo-router';
import { useState, useEffect } from 'react';
import { useHealthStore } from '@/src/store/health-store';
import { useActivityStore } from '@/src/store/activity-store';
import { useLocation } from '@/src/hooks/use-location';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [sleepModalVisible, setSleepModalVisible] = useState(false);
  
  const { sleepRecords, heartRateRecords, locationRecords, loadHealthData, addHeartRateRecord, addLocationRecord } = useHealthStore();
  const { activities, loadActivities } = useActivityStore();
  const { getCurrentLocation, getAddressFromCoordinates, loading: locationLoading } = useLocation();

  useEffect(() => {
    loadHealthData();
    loadActivities();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayActivities = activities.filter((a) => a.date === today);
  const todaySleep = sleepRecords.find((s) => s.date === today);
  const recentHeartRate = heartRateRecords[0];
  const recentLocation = locationRecords[0];

  const handleAddHeartRate = () => {
    const bpm = Math.floor(Math.random() * (100 - 60 + 1)) + 60; // Demo: random BPM
    addHeartRateRecord({
      timestamp: new Date().toISOString(),
      bpm,
      type: 'resting',
    });
  };

  const handleAddLocation = async () => {
    console.log('[App] Location button pressed');
    const location = await getCurrentLocation();
    
    console.log('[App] Got location result:', location);
    
    if (!location) {
      console.error('[App] No location received');
      // Error is already shown by the hook
      return;
    }

    console.log('[App] Getting address for coordinates...');
    // Get address from coordinates
    const address = await getAddressFromCoordinates(location.latitude, location.longitude);
    console.log('[App] Got address:', address);

    addLocationRecord({
      timestamp: new Date().toISOString(),
      latitude: location.latitude,
      longitude: location.longitude,
      address: address || undefined,
      activity: 'Current Location',
    });
    
    console.log('[App] Location record added');
    Alert.alert('Success', `Location saved: ${address || `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`}`);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <ThemedView style={styles.header}>
          <ThemedText type="title">Today</ThemedText>
          <ThemedText style={[styles.dateText, { color: colors.textSecondary }]}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
          </ThemedText>
        </ThemedView>

      {/* Quick Actions */}
      <ThemedView style={styles.quickActions}>
        <Pressable
          style={[styles.actionButton, { backgroundColor: colors.tint + '20' }]}
          onPress={() => setSleepModalVisible(true)}
        >
          <IconSymbol name="moon.zzz.fill" size={20} color={colors.tint} />
          <ThemedText style={styles.actionText}>Sleep</ThemedText>
        </Pressable>
        <Pressable
          disabled={locationLoading}
        >
          {locationLoading ? (
            <ActivityIndicator size="small" color="#4CAF50" />
          ) : (
            <IconSymbol name="location.fill" size={20} color="#4CAF50" />
          )}
        >
          <IconSymbol name="heart.fill" size={20} color="#F44336" />
          <ThemedText style={styles.actionText}>Heart Rate</ThemedText>
        </Pressable>
        <Pressable
          style={[styles.actionButton, { backgroundColor: colors.tint + '20' }]}
          onPress={handleAddLocation}
        >
          <IconSymbol name="location.fill" size={20} color="#4CAF50" />
          <ThemedText style={styles.actionText}>Location</ThemedText>
        </Pressable>
      </ThemedView>

      {/* Today's Health */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Today's Health</ThemedText>
        {todaySleep ? (
          <SleepCard
            date="Last night"
            duration={todaySleep.duration}
            quality={todaySleep.quality}
            bedTime={todaySleep.bedTime}
            wakeTime={todaySleep.wakeTime}
          />
        ) : (
          <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
            No sleep data for today
          </ThemedText>
        )}
      </ThemedView>

      {/* Recent Activity */}
      {recentHeartRate && (
        <ThemedView style={styles.section}>
          <HeartRateCard
            bpm={recentHeartRate.bpm}
            type={recentHeartRate.type}
            timestamp={new Date(recentHeartRate.timestamp).toLocaleTimeString('en-US', {
              hour: 'numeric',
              minute: '2-digit',
            })}
          />
        </ThemedView>
      )}

      {recentLocation && (
        <ThemedView style={styles.section}>
          <LocationCard
            address={recentLocation.address}
            activity={recentLocation.activity}
            timestamp={new Date(recentLocation.timestamp).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
            latitude={recentLocation.latitude}
            longitude={recentLocation.longitude}
          />
        </ThemedView>
      )}

      {/* Today's Activities */}
      <ThemedView style={styles.section}>
        <ThemedText type="subtitle">Activities ({todayActivities.length})</ThemedText>
        {todayActivities.length > 0 ? (
          todayActivities.slice(0, 3).map((activity) => (
            <ActivityCard
              key={activity.id}
              time={activity.time}
              title={activity.title}
              description={activity.description}
              category={activity.category}
            />
          ))
        ) : (
          <ThemedText style={[styles.emptyText, { color: colors.textSecondary }]}>
            No activities yet
          </ThemedText>
        )}
      </ThemedView>

        <AddSleepModal
          visible={sleepModalVisible}
          onClose={() => setSleepModalVisible(false)}
        />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 8,
    marginBottom: 16,
  },
  dateText: {
    fontSize: 14,
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  actionButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 14,
    marginTop: 8,
  },
});
