import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Activity {
  id: string;
  title: string;
  description?: string;
  time: string;
  date: string;
  category?: string;
  source: 'manual' | 'google';
  googleEventId?: string;
  createdAt: string;
  updatedAt: string;
}

interface ActivityState {
  activities: Activity[];
  isLoading: boolean;
  error: string | null;
  googleAccessToken: string | null;
  
  // Actions
  addActivity: (activity: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateActivity: (id: string, updates: Partial<Activity>) => void;
  deleteActivity: (id: string) => void;
  setActivities: (activities: Activity[]) => void;
  setGoogleAccessToken: (token: string | null) => void;
  loadActivities: () => Promise<void>;
  syncWithGoogle: () => Promise<void>;
}

export const useActivityStore = create<ActivityState>((set, get) => ({
  activities: [],
  isLoading: false,
  error: null,
  googleAccessToken: null,

  addActivity: (activity) => {
    const newActivity: Activity = {
      ...activity,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    set((state) => ({
      activities: [...state.activities, newActivity].sort((a, b) => 
        new Date(a.date + ' ' + a.time).getTime() - new Date(b.date + ' ' + b.time).getTime()
      ),
    }));
    
    // Persist to AsyncStorage
    get().saveActivities();
  },

  updateActivity: (id, updates) => {
    set((state) => ({
      activities: state.activities.map((activity) =>
        activity.id === id
          ? { ...activity, ...updates, updatedAt: new Date().toISOString() }
          : activity
      ),
    }));
    get().saveActivities();
  },

  deleteActivity: (id) => {
    set((state) => ({
      activities: state.activities.filter((activity) => activity.id !== id),
    }));
    get().saveActivities();
  },

  setActivities: (activities) => {
    set({ activities });
  },

  setGoogleAccessToken: async (token) => {
    set({ googleAccessToken: token });
    if (token) {
      await AsyncStorage.setItem('googleAccessToken', token);
    } else {
      await AsyncStorage.removeItem('googleAccessToken');
    }
  },

  loadActivities: async () => {
    try {
      set({ isLoading: true });
      
      // Load from AsyncStorage
      const stored = await AsyncStorage.getItem('activities');
      if (stored) {
        const activities = JSON.parse(stored);
        set({ activities, isLoading: false });
      } else {
        set({ isLoading: false });
      }
      
      // Load Google token
      const token = await AsyncStorage.getItem('googleAccessToken');
      if (token) {
        set({ googleAccessToken: token });
      }
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load activities', isLoading: false });
    }
  },

  saveActivities: async () => {
    const { activities } = get();
    try {
      await AsyncStorage.setItem('activities', JSON.stringify(activities));
    } catch (error) {
      console.error('Failed to save activities:', error);
    }
  },

  syncWithGoogle: async () => {
    const { googleAccessToken } = get();
    if (!googleAccessToken) {
      set({ error: 'Not authenticated with Google' });
      return;
    }

    try {
      set({ isLoading: true });
      
      // Fetch events from Google Calendar API
      const response = await fetch(
        'https://www.googleapis.com/calendar/v3/calendars/primary/events?' +
        new URLSearchParams({
          timeMin: new Date().toISOString(),
          maxResults: '100',
          singleEvents: 'true',
          orderBy: 'startTime',
        }),
        {
          headers: {
            Authorization: `Bearer ${googleAccessToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch Google Calendar events');
      }

      const data = await response.json();
      
      // Convert Google events to activities
      const googleActivities: Activity[] = data.items?.map((event: any) => ({
        id: `google_${event.id}`,
        title: event.summary || 'Untitled Event',
        description: event.description,
        time: new Date(event.start.dateTime || event.start.date).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }),
        date: new Date(event.start.dateTime || event.start.date).toISOString().split('T')[0],
        category: 'Google',
        source: 'google' as const,
        googleEventId: event.id,
        createdAt: event.created,
        updatedAt: event.updated,
      })) || [];

      // Merge with existing manual activities
      const manualActivities = get().activities.filter(a => a.source === 'manual');
      const allActivities = [...manualActivities, ...googleActivities].sort((a, b) =>
        new Date(a.date + ' ' + a.time).getTime() - new Date(b.date + ' ' + b.time).getTime()
      );

      set({ activities: allActivities, isLoading: false });
      await get().saveActivities();
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to sync with Google',
        isLoading: false 
      });
    }
  },
}));
