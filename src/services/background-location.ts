import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOCATION_TASK_NAME = 'background-location-task';
const PENDING_LOCATIONS_KEY = 'pending-locations';
const CURRENT_VISIT_KEY = 'current-visit';

interface LocationUpdate {
  latitude: number;
  longitude: number;
  accuracy: number | null;
  altitude: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

interface Visit {
  id: string;
  placeId: string;
  placeName: string;
  arrivalTime: number;
  arrivalLat: number;
  arrivalLng: number;
}

// Define the background location task
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }: any) => {
  if (error) {
    console.error('[BackgroundLocation] Task error:', error);
    return;
  }

  if (data) {
    const { locations } = data;
    console.log('[BackgroundLocation] Received locations:', locations.length);

    for (const location of locations) {
      const update: LocationUpdate = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy || null,
        altitude: location.coords.altitude || null,
        heading: location.coords.heading || null,
        speed: location.coords.speed || null,
        timestamp: location.timestamp,
      };

      await processLocationUpdate(update);
    }
  }
});

async function processLocationUpdate(location: LocationUpdate) {
  try {
    console.log('[BackgroundLocation] Processing location:', location.latitude, location.longitude);

    // Store location point offline (will sync later)
    await storePendingLocation(location);

    // Check for visit detection
    await detectVisit(location);
  } catch (error) {
    console.error('[BackgroundLocation] Error processing location:', error);
  }
}

async function storePendingLocation(location: LocationUpdate) {
  try {
    const stored = await AsyncStorage.getItem(PENDING_LOCATIONS_KEY);
    const pending: LocationUpdate[] = stored ? JSON.parse(stored) : [];

    pending.push(location);

    // Keep only last 100 locations to avoid storage overflow
    const trimmed = pending.slice(-100);
    await AsyncStorage.setItem(PENDING_LOCATIONS_KEY, JSON.stringify(trimmed));

    console.log('[BackgroundLocation] Stored pending location, total:', trimmed.length);
  } catch (error) {
    console.error('[BackgroundLocation] Error storing pending location:', error);
  }
}

async function detectVisit(location: LocationUpdate) {
  try {
    // Get current active visit
    const currentVisitStr = await AsyncStorage.getItem(CURRENT_VISIT_KEY);
    const currentVisit: Visit | null = currentVisitStr ? JSON.parse(currentVisitStr) : null;

    const PLACE_RADIUS = 100; // meters
    const MIN_VISIT_DURATION = 5 * 60 * 1000; // 5 minutes

    if (currentVisit) {
      // Check if we're still at the same place
      const distance = calculateDistance(
        location.latitude,
        location.longitude,
        currentVisit.arrivalLat,
        currentVisit.arrivalLng,
      );

      if (distance > PLACE_RADIUS) {
        // We've left the place - end the visit
        const duration = Date.now() - currentVisit.arrivalTime;

        if (duration >= MIN_VISIT_DURATION) {
          console.log('[BackgroundLocation] Visit ended:', currentVisit.placeName, `${Math.floor(duration / 60000)}m`);
          
          // Store visit for syncing
          await storeCompletedVisit({
            ...currentVisit,
            departureTime: Date.now(),
            departureLat: location.latitude,
            departureLng: location.longitude,
            duration: Math.floor(duration / 60000), // minutes
          });
        }

        // Clear current visit
        await AsyncStorage.removeItem(CURRENT_VISIT_KEY);

        // Start detecting new visit
        await startNewVisit(location);
      } else {
        console.log('[BackgroundLocation] Still at:', currentVisit.placeName);
      }
    } else {
      // No current visit - start detecting new one
      await startNewVisit(location);
    }
  } catch (error) {
    console.error('[BackgroundLocation] Error detecting visit:', error);
  }
}

async function startNewVisit(location: LocationUpdate) {
  try {
    // Check if we're near any known place
    // For now, create a generic visit - will be associated with place later
    const visit: Visit = {
      id: `visit-${Date.now()}`,
      placeId: '', // Will be determined by backend
      placeName: 'Unknown Location',
      arrivalTime: Date.now(),
      arrivalLat: location.latitude,
      arrivalLng: location.longitude,
    };

    await AsyncStorage.setItem(CURRENT_VISIT_KEY, JSON.stringify(visit));
    console.log('[BackgroundLocation] Started new visit at:', location.latitude, location.longitude);
  } catch (error) {
    console.error('[BackgroundLocation] Error starting new visit:', error);
  }
}

async function storeCompletedVisit(visit: any) {
  try {
    const stored = await AsyncStorage.getItem('completed-visits');
    const visits = stored ? JSON.parse(stored) : [];
    visits.push(visit);
    await AsyncStorage.setItem('completed-visits', JSON.stringify(visits));
    console.log('[BackgroundLocation] Stored completed visit');
  } catch (error) {
    console.error('[BackgroundLocation] Error storing completed visit:', error);
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

// ============ Public API ============

export const BackgroundLocationService = {
  async start() {
    try {
      console.log('[BackgroundLocation] Starting background location tracking...');

      const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
      if (foregroundStatus !== 'granted') {
        throw new Error('Foreground permission not granted');
      }

      const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
      if (backgroundStatus !== 'granted') {
        throw new Error('Background permission not granted');
      }

      // Check if task is already registered
      const isRegistered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
      if (isRegistered) {
        console.log('[BackgroundLocation] Task already registered, stopping first...');
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
      }

      // Start background location updates
      await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 5 * 60 * 1000, // Update every 5 minutes
        distanceInterval: 100, // Or when moved 100 meters
        foregroundService: {
          notificationTitle: 'AI PDA Location Tracking',
          notificationBody: 'Tracking your location to create your daily diary',
          notificationColor: '#667eea',
        },
        pausesUpdatesAutomatically: true,
        showsBackgroundLocationIndicator: true,
      });

      console.log('[BackgroundLocation] Background location tracking started');
      return true;
    } catch (error) {
      console.error('[BackgroundLocation] Error starting:', error);
      return false;
    }
  },

  async stop() {
    try {
      console.log('[BackgroundLocation] Stopping background location tracking...');
      const isRegistered = await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
      
      if (isRegistered) {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
        console.log('[BackgroundLocation] Background location tracking stopped');
      }

      return true;
    } catch (error) {
      console.error('[BackgroundLocation] Error stopping:', error);
      return false;
    }
  },

  async isRunning() {
    try {
      return await TaskManager.isTaskRegisteredAsync(LOCATION_TASK_NAME);
    } catch (error) {
      console.error('[BackgroundLocation] Error checking status:', error);
      return false;
    }
  },

  async getPendingLocations(): Promise<LocationUpdate[]> {
    try {
      const stored = await AsyncStorage.getItem(PENDING_LOCATIONS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('[BackgroundLocation] Error getting pending locations:', error);
      return [];
    }
  },

  async clearPendingLocations() {
    try {
      await AsyncStorage.removeItem(PENDING_LOCATIONS_KEY);
      console.log('[BackgroundLocation] Cleared pending locations');
    } catch (error) {
      console.error('[BackgroundLocation] Error clearing pending locations:', error);
    }
  },

  async getCompletedVisits() {
    try {
      const stored = await AsyncStorage.getItem('completed-visits');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('[BackgroundLocation] Error getting completed visits:', error);
      return [];
    }
  },

  async clearCompletedVisits() {
    try {
      await AsyncStorage.removeItem('completed-visits');
      console.log('[BackgroundLocation] Cleared completed visits');
    } catch (error) {
      console.error('[BackgroundLocation] Error clearing completed visits:', error);
    }
  },

  async getCurrentVisit(): Promise<Visit | null> {
    try {
      const stored = await AsyncStorage.getItem(CURRENT_VISIT_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error('[BackgroundLocation] Error getting current visit:', error);
      return null;
    }
  },
};
