import React, { useEffect, useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { HighlightCard } from '@/components/highlight-card';
import { SleepCard } from '@/components/sleep-card';
import { HeartRateCard } from '@/components/heart-rate-card';
import { LocationCard } from '@/components/location-card';
import { useHealthStore } from '@/src/store/health-store';
import { useActivityStore } from '@/src/store/activity-store';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HighlightsScreen() {
  const { sleepRecords, heartRateRecords, locationRecords, loadHealthData } = useHealthStore();
  const { activities, loadActivities } = useActivityStore();
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  useEffect(() => {
    loadHealthData();
    loadActivities();
  }, [loadHealthData, loadActivities]);

  // Calculate highlights
  const highlights = useMemo(() => {
    const lastWeek = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    // Activities this week
    const weekActivities = activities.filter((a) => a.date >= lastWeek);

    // Average sleep duration
    const weekSleep = sleepRecords.filter((s) => s.date >= lastWeek);
    const avgSleep = weekSleep.length
      ? Math.round(weekSleep.reduce((sum, s) => sum + s.duration, 0) / weekSleep.length)
      : 0;

    // Latest heart rate
    const latestHR = heartRateRecords[0];

    // Places visited
    const weekLocations = locationRecords.filter(
      (loc) => loc.timestamp.split('T')[0] >= lastWeek
    );

    return {
      activities: weekActivities.length,
      sleep: avgSleep,
      heartRate: latestHR?.bpm || 0,
      places: weekLocations.length,
    };
  }, [activities, sleepRecords, heartRateRecords, locationRecords]);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>
            Highlights
          </ThemedText>
          <ThemedText style={[styles.subtitle, { color: colors.textSecondary }]}>
            Your week at a glance
          </ThemedText>
        </View>

        {/* Summary Cards */}
        <View style={styles.highlightGrid}>
          <HighlightCard
            title="Activities"
            value={highlights.activities.toString()}
            subtitle="This week"
            icon="calendar"
            color="#2196F3"
          />
          <HighlightCard
            title="Avg Sleep"
            value={highlights.sleep ? formatDuration(highlights.sleep) : '--'}
            subtitle="Per night"
            icon="moon.zzz.fill"
            color="#9C27B0"
          />
        </View>

        <View style={styles.highlightGrid}>
          <HighlightCard
            title="Heart Rate"
            value={highlights.heartRate ? `${highlights.heartRate}` : '--'}
            subtitle="BPM"
            icon="heart.fill"
            color="#F44336"
          />
          <HighlightCard
            title="Places"
            value={highlights.places.toString()}
            subtitle="Visited"
            icon="location.fill"
            color="#4CAF50"
          />
        </View>

        {/* Recent Sleep */}
        {sleepRecords.length > 0 && (
          <>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Recent Sleep
            </ThemedText>
            {sleepRecords.slice(0, 3).map((sleep) => (
              <SleepCard
                key={sleep.id}
                date={new Date(sleep.date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}
                duration={sleep.duration}
                quality={sleep.quality}
                bedTime={sleep.bedTime}
                wakeTime={sleep.wakeTime}
              />
            ))}
          </>
        )}

        {/* Recent Heart Rate */}
        {heartRateRecords.length > 0 && (
          <>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Recent Heart Rate
            </ThemedText>
            {heartRateRecords.slice(0, 3).map((hr) => (
              <HeartRateCard
                key={hr.id}
                bpm={hr.bpm}
                type={hr.type}
                timestamp={new Date(hr.timestamp).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              />
            ))}
          </>
        )}

        {/* Recent Locations */}
        {locationRecords.length > 0 && (
          <>
            <ThemedText type="subtitle" style={styles.sectionTitle}>
              Recent Locations
            </ThemedText>
            {locationRecords.slice(0, 3).map((loc) => (
              <LocationCard
                key={loc.id}
                address={loc.address}
                activity={loc.activity}
                timestamp={new Date(loc.timestamp).toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
                latitude={loc.latitude}
                longitude={loc.longitude}
              />
            ))}
          </>
        )}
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
  scrollContent: {
    padding: 16,
  },
  header: {
    marginBottom: 24,
    paddingTop: 16,
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  highlightGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    marginTop: 24,
    marginBottom: 12,
  },
});
