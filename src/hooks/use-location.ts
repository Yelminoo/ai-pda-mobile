import { useState } from 'react';
import { Alert } from 'react-native';
import * as Location from 'expo-location';

/**
 * Location Hook - Currently using Expo Location
 * 
 * NOTE: If migrating away from Expo to bare React Native:
 * 1. Install: npm install @react-native-community/geolocation
 * 2. Replace expo-location imports with:
 *    import Geolocation from '@react-native-community/geolocation';
 * 3. Replace Location.requestForegroundPermissionsAsync() with PermissionsAndroid
 * 4. Replace Location.getCurrentPositionAsync() with Geolocation.getCurrentPosition()
 * 5. Add to android/app/src/main/AndroidManifest.xml:
 *    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
 */

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy?: number;
  altitude?: number;
  heading?: number;
  speed?: number;
}

interface LocationError {
  code: number;
  message: string;
}

export function useLocation() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [error, setError] = useState<LocationError | null>(null);
  const [loading, setLoading] = useState(false);

  const requestLocationPermission = async (): Promise<boolean> => {
    try {
      console.log('[Location] Requesting location permission...');
      const { status } = await Location.requestForegroundPermissionsAsync();
      console.log('[Location] Permission status:', status);
      return status === 'granted';
    } catch (err) {
      console.error('[Location] Permission request error:', err);
      return false;
    }
  };

  const getCurrentLocation = async (): Promise<LocationData | null> => {
    console.log('[Location] Starting to get current location...');
    setLoading(true);
    setError(null);

    console.log('[Location] Checking permissions...');
    const hasPermission = await requestLocationPermission();
    console.log('[Location] Permission granted:', hasPermission);
    
    if (!hasPermission) {
      const err = { code: 1, message: 'Location permission denied' };
      setError(err);
      setLoading(false);
      Alert.alert('Permission Denied', 'Please enable location permissions in your app settings');
      return null;
    }

    try {
      console.log('[Location] Calling getCurrentPositionAsync...');
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      console.log('[Location] Success! Got position:', position.coords);
      const loc: LocationData = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy || undefined,
        altitude: position.coords.altitude || undefined,
        heading: position.coords.heading || undefined,
        speed: position.coords.speed || undefined,
      };
      setLocation(loc);
      setLoading(false);
      return loc;
    } catch (err: any) {
      console.error('[Location] Error getting location:', err);
      const error: LocationError = {
        code: err.code || -1,
        message: err.message || 'Failed to get location',
      };
      setError(error);
      setLoading(false);
      Alert.alert('Location Error', error.message);
      return null;
    }
  };

  const watchLocation = async (callback: (location: LocationData) => void): Promise<Location.LocationSubscription | null> => {
    console.log('[Location] Starting to watch location...');
    
    const hasPermission = await requestLocationPermission();
    if (!hasPermission) {
      console.log('[Location] No permission for watching location');
      return null;
    }
    
    try {
      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000, // Update every 5 seconds
          distanceInterval: 10, // Or when moved 10 meters
        },
        (position) => {
          console.log('[Location] Watch update:', position.coords);
          const loc: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy || undefined,
            altitude: position.coords.altitude || undefined,
            heading: position.coords.heading || undefined,
            speed: position.coords.speed || undefined,
          };
          setLocation(loc);
          callback(loc);
        }
      );
      return subscription;
    } catch (err) {
      console.error('[Location] Error watching location:', err);
      return null;
    }
  };

  const stopWatching = (subscription: Location.LocationSubscription | null) => {
    if (subscription) {
      console.log('[Location] Stopping location watch');
      subscription.remove();
    }
  };

  // Reverse geocoding - convert coordinates to address
  const getAddressFromCoordinates = async (
    latitude: number,
    longitude: number
  ): Promise<string | null> => {
    try {
      // Using OpenStreetMap Nominatim (free, no API key needed)
      const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`;
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'AI-PDA-Mobile/1.0',
        },
      });
      
      if (!response.ok) return null;
      
      const data = await response.json();
      return data.display_name || null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  return {
    location,
    error,
    loading,
    getCurrentLocation,
    watchLocation,
    stopWatching,
    getAddressFromCoordinates,
  };
}
