import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import * as Location from 'expo-location';
import { ThemedView } from '@/components/themed-view';
import { ThemedText } from '@/components/themed-text';
import { IconSymbol } from '@/components/ui/icon-symbol';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackgroundLocationService } from '@/src/services/background-location';

interface Settings {
  locationTrackingEnabled: boolean;
  backgroundLocationEnabled: boolean;
  storeRawGPSPoints: boolean;
  autoAISummaryEnabled: boolean;
  aiSummaryTime: string;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
}

const DEFAULT_SETTINGS: Settings = {
  locationTrackingEnabled: false,
  backgroundLocationEnabled: false,
  storeRawGPSPoints: false,
  autoAISummaryEnabled: true,
  aiSummaryTime: '23:00',
  dailyReminderEnabled: false,
  dailyReminderTime: '20:00',
};

export default function SettingsScreen() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [hasLocationPermission, setHasLocationPermission] = useState<Location.PermissionStatus>(Location.PermissionStatus.UNDETERMINED);
  const [hasBackgroundPermission, setHasBackgroundPermission] = useState<Location.PermissionStatus>(Location.PermissionStatus.UNDETERMINED);

  useEffect(() => {
    loadSettings();
    checkPermissions();
  }, []);

  const loadSettings = async () => {
    try {
      const stored = await AsyncStorage.getItem('user-settings');
      if (stored) {
        setSettings(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async (newSettings: Settings) => {
    try {
      await AsyncStorage.setItem('user-settings', JSON.stringify(newSettings));
      setSettings(newSettings);
      console.log('[Settings] Saved:', newSettings);
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const checkPermissions = async () => {
    try {
      const { status: foregroundStatus } = await Location.getForegroundPermissionsAsync();
      setHasLocationPermission(foregroundStatus);

      const { status: backgroundStatus } = await Location.getBackgroundPermissionsAsync();
      setHasBackgroundPermission(backgroundStatus);
    } catch (error) {
      console.error('Error checking permissions:', error);
    }
  };

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setHasLocationPermission(status);

      if (status === Location.PermissionStatus.GRANTED) {
        Alert.alert('Success', 'Location permission granted!');
        await saveSettings({ ...settings, locationTrackingEnabled: true });
      } else {
        Alert.alert('Permission Denied', 'Location tracking requires permission to access your location.');
        await saveSettings({ ...settings, locationTrackingEnabled: false, backgroundLocationEnabled: false });
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
      Alert.alert('Error', 'Failed to request location permission');
    }
  };

  const requestBackgroundPermission = async () => {
    if (hasLocationPermission !== Location.PermissionStatus.GRANTED) {
      Alert.alert(
        'Foreground Permission Required',
        'Please enable location tracking first before enabling background tracking.',
      );
      return;
    }

    try {
      const { status } = await Location.requestBackgroundPermissionsAsync();
      setHasBackgroundPermission(status);

      if (status === Location.PermissionStatus.GRANTED) {
        Alert.alert(
          'Background Location Enabled',
          'The app will now track your location in the background to automatically detect places you visit. This helps create your daily diary automatically.',
        );
        await saveSettings({ ...settings, backgroundLocationEnabled: true });
      } else {
        Alert.alert(
          'Permission Denied',
          'Background location tracking requires "Allow all the time" permission in your device settings.',
        );
        await saveSettings({ ...settings, backgroundLocationEnabled: false });
      }
    } catch (error) {
      console.error('Error requesting background permission:', error);
      Alert.alert('Error', 'Failed to request background location permission');
    }
  };

  const toggleLocationTracking = async (value: boolean) => {
    if (value && hasLocationPermission !== Location.PermissionStatus.GRANTED) {
      await requestLocationPermission();
    } else if (!value) {
      await saveSettings({ ...settings, locationTrackingEnabled: false, backgroundLocationEnabled: false });
    } else {
      await saveSettings({ ...settings, locationTrackingEnabled: value });
    }
  };

  const toggleBackgroundTracking = async (value: boolean) => {
    if (value && hasBackgroundPermission !== Location.PermissionStatus.GRANTED) {
      await requestBackgroundPermission();
    } else if (!value) {
      // Stop background tracking
      const stopped = await BackgroundLocationService.stop();
      if (stopped) {
        await saveSettings({ ...settings, backgroundLocationEnabled: false });
        Alert.alert('Background Tracking Stopped', 'Location tracking in the background has been disabled.');
      }
    } else {
      // Start background tracking
      const started = await BackgroundLocationService.start();
      if (started) {
        await saveSettings({ ...settings, backgroundLocationEnabled: true });
        Alert.alert(
          'Background Tracking Started',
          'The app will now track your location in the background to automatically detect places you visit.',
        );
      } else {
        Alert.alert('Error', 'Failed to start background location tracking. Please check permissions.');
      }
    }
  };

  const SettingRow = ({
    icon,
    title,
    description,
    value,
    onValueChange,
    disabled = false,
  }: {
    icon: string;
    title: string;
    description?: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
    disabled?: boolean;
  }) => (
    <View style={styles.settingRow}>
      <View style={styles.settingLeft}>
        <IconSymbol name={icon as any} size={24} color="#667eea" />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {description && <Text style={styles.settingDescription}>{description}</Text>}
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: '#ccc', true: '#667eea' }}
        thumbColor={value ? '#fff' : '#f4f3f4'}
      />
    </View>
  );

  const PermissionStatus = ({ status, type }: { status: Location.PermissionStatus; type: string }) => {
    const isGranted = status === Location.PermissionStatus.GRANTED;
    return (
      <View style={[styles.permissionStatus, isGranted && styles.permissionGranted]}>
        <IconSymbol
          name={isGranted ? 'checkmark.circle.fill' : 'xmark.circle.fill'}
          size={16}
          color={isGranted ? '#10b981' : '#ef4444'}
        />
        <Text style={[styles.permissionText, isGranted && styles.permissionTextGranted]}>
          {type}: {status}
        </Text>
      </View>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <IconSymbol name="gear" size={40} color="#667eea" />
          <ThemedText style={styles.title}>Settings</ThemedText>
        </View>

        {/* Location Tracking Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Location Tracking</Text>
          <Text style={styles.sectionDescription}>
            Allow the app to track your location to automatically detect places you visit and create your daily diary.
          </Text>

          <View style={styles.permissionContainer}>
            <PermissionStatus status={hasLocationPermission} type="Location" />
            <PermissionStatus status={hasBackgroundPermission} type="Background" />
          </View>

          <SettingRow
            icon="location.fill"
            title="Location Tracking"
            description="Track your location when using the app"
            value={settings.locationTrackingEnabled && hasLocationPermission === Location.PermissionStatus.GRANTED}
            onValueChange={toggleLocationTracking}
          />

          <SettingRow
            icon="location.circle.fill"
            title="Background Location"
            description="Track location even when app is closed (recommended)"
            value={settings.backgroundLocationEnabled && hasBackgroundPermission === Location.PermissionStatus.GRANTED}
            onValueChange={toggleBackgroundTracking}
            disabled={!settings.locationTrackingEnabled || hasLocationPermission !== Location.PermissionStatus.GRANTED}
          />

          <SettingRow
            icon="point.3.filled.connected.trianglepath.dotted"
            title="Store Raw GPS Points"
            description="Save detailed GPS data (uses more storage)"
            value={settings.storeRawGPSPoints}
            onValueChange={(value) => saveSettings({ ...settings, storeRawGPSPoints: value })}
            disabled={!settings.locationTrackingEnabled}
          />
        </View>

        {/* AI Summary Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Diary Summary</Text>
          <Text style={styles.sectionDescription}>
            Automatically generate daily summaries using AI based on your activities, voice notes, health data, and
            locations.
          </Text>

          <SettingRow
            icon="brain.head.profile"
            title="Auto AI Summary"
            description="Generate summary automatically at 11 PM"
            value={settings.autoAISummaryEnabled}
            onValueChange={(value) => saveSettings({ ...settings, autoAISummaryEnabled: value })}
          />
        </View>

        {/* Notifications Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reminders</Text>

          <SettingRow
            icon="bell.fill"
            title="Daily Reminder"
            description="Remind to record diary at 8 PM"
            value={settings.dailyReminderEnabled}
            onValueChange={(value) => saveSettings({ ...settings, dailyReminderEnabled: value })}
          />
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <IconSymbol name="info.circle.fill" size={20} color="#667eea" />
          <Text style={styles.infoText}>
            <Text style={styles.infoBold}>Battery Impact:</Text> Background location uses ~1-2% battery per day. We
            only track significant location changes, not continuous GPS.
          </Text>
        </View>

        <View style={styles.infoSection}>
          <IconSymbol name="lock.shield.fill" size={20} color="#10b981" />
          <Text style={styles.infoText}>
            <Text style={styles.infoBold}>Privacy:</Text> All location data is stored locally and on your private
            server. You can view, edit, or delete any location data anytime.
          </Text>
        </View>

        <View style={styles.bottomSpace} />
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
    padding: 20,
    paddingTop: 60,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: 12,
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  settingText: {
    marginLeft: 12,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1f2937',
  },
  settingDescription: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  permissionContainer: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  permissionStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#fee2e2',
  },
  permissionGranted: {
    backgroundColor: '#d1fae5',
  },
  permissionText: {
    fontSize: 12,
    color: '#ef4444',
    fontWeight: '500',
  },
  permissionTextGranted: {
    color: '#10b981',
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f0f9ff',
    borderRadius: 8,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: '#374151',
    lineHeight: 18,
  },
  infoBold: {
    fontWeight: '600',
    color: '#1f2937',
  },
  bottomSpace: {
    height: 40,
  },
});
