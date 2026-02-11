import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface SleepRecord {
  id: string;
  date: string;
  bedTime: string;
  wakeTime: string;
  duration: number; // in minutes
  quality: 'poor' | 'fair' | 'good' | 'excellent';
  notes?: string;
  createdAt: string;
}

export interface HeartRateRecord {
  id: string;
  timestamp: string;
  bpm: number;
  type: 'resting' | 'active' | 'exercise';
  notes?: string;
}

export interface LocationRecord {
  id: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  address?: string;
  activity?: string;
  notes?: string;
}

interface HealthState {
  sleepRecords: SleepRecord[];
  heartRateRecords: HeartRateRecord[];
  locationRecords: LocationRecord[];
  isLoading: boolean;
  error: string | null;

  // Sleep actions
  addSleepRecord: (record: Omit<SleepRecord, 'id' | 'createdAt'>) => void;
  updateSleepRecord: (id: string, updates: Partial<SleepRecord>) => void;
  deleteSleepRecord: (id: string) => void;

  // Heart rate actions
  addHeartRateRecord: (record: Omit<HeartRateRecord, 'id'>) => void;
  deleteHeartRateRecord: (id: string) => void;

  // Location actions
  addLocationRecord: (record: Omit<LocationRecord, 'id'>) => void;
  deleteLocationRecord: (id: string) => void;

  // Load/save
  loadHealthData: () => Promise<void>;
  saveHealthData: () => Promise<void>;
}

export const useHealthStore = create<HealthState>((set, get) => ({
  sleepRecords: [],
  heartRateRecords: [],
  locationRecords: [],
  isLoading: false,
  error: null,

  addSleepRecord: (record) => {
    const newRecord: SleepRecord = {
      ...record,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };

    set((state) => ({
      sleepRecords: [...state.sleepRecords, newRecord].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    }));

    get().saveHealthData();
  },

  updateSleepRecord: (id, updates) => {
    set((state) => ({
      sleepRecords: state.sleepRecords.map((record) =>
        record.id === id ? { ...record, ...updates } : record
      ),
    }));
    get().saveHealthData();
  },

  deleteSleepRecord: (id) => {
    set((state) => ({
      sleepRecords: state.sleepRecords.filter((record) => record.id !== id),
    }));
    get().saveHealthData();
  },

  addHeartRateRecord: (record) => {
    const newRecord: HeartRateRecord = {
      ...record,
      id: Date.now().toString() + Math.random(),
    };

    set((state) => ({
      heartRateRecords: [...state.heartRateRecords, newRecord].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    }));

    get().saveHealthData();
  },

  deleteHeartRateRecord: (id) => {
    set((state) => ({
      heartRateRecords: state.heartRateRecords.filter((record) => record.id !== id),
    }));
    get().saveHealthData();
  },

  addLocationRecord: (record) => {
    const newRecord: LocationRecord = {
      ...record,
      id: Date.now().toString() + Math.random(),
    };

    set((state) => ({
      locationRecords: [...state.locationRecords, newRecord].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    }));

    get().saveHealthData();
  },

  deleteLocationRecord: (id) => {
    set((state) => ({
      locationRecords: state.locationRecords.filter((record) => record.id !== id),
    }));
    get().saveHealthData();
  },

  loadHealthData: async () => {
    try {
      set({ isLoading: true });

      const [sleepData, heartRateData, locationData] = await Promise.all([
        AsyncStorage.getItem('sleepRecords'),
        AsyncStorage.getItem('heartRateRecords'),
        AsyncStorage.getItem('locationRecords'),
      ]);

      set({
        sleepRecords: sleepData ? JSON.parse(sleepData) : [],
        heartRateRecords: heartRateData ? JSON.parse(heartRateData) : [],
        locationRecords: locationData ? JSON.parse(locationData) : [],
        isLoading: false,
      });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load health data',
        isLoading: false,
      });
    }
  },

  saveHealthData: async () => {
    const { sleepRecords, heartRateRecords, locationRecords } = get();
    try {
      await Promise.all([
        AsyncStorage.setItem('sleepRecords', JSON.stringify(sleepRecords)),
        AsyncStorage.setItem('heartRateRecords', JSON.stringify(heartRateRecords)),
        AsyncStorage.setItem('locationRecords', JSON.stringify(locationRecords)),
      ]);
    } catch (error) {
      console.error('Failed to save health data:', error);
    }
  },
}));
