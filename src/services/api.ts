import axios from 'axios';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface DiaryEntry {
  id: string;
  date: string;
  summary: string;
  activities: Activity[];
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  title: string;
  description?: string;
  time: string;
  category?: string;
  source: 'manual' | 'google';
  googleEventId?: string;
}

// Diary endpoints
export const diaryApi = {
  getEntries: async (startDate?: string, endDate?: string) => {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await api.get<DiaryEntry[]>(`/diary?${params}`);
    return response.data;
  },

  getEntryByDate: async (date: string) => {
    const response = await api.get<DiaryEntry>(`/diary/${date}`);
    return response.data;
  },

  createEntry: async (entry: Omit<DiaryEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    const response = await api.post<DiaryEntry>('/diary', entry);
    return response.data;
  },

  updateEntry: async (id: string, updates: Partial<DiaryEntry>) => {
    const response = await api.patch<DiaryEntry>(`/diary/${id}`, updates);
    return response.data;
  },

  generateSummary: async (date: string) => {
    const response = await api.post<{ summary: string }>(`/diary/${date}/summary`);
    return response.data;
  },
};

// Google Calendar sync endpoints
export const googleCalendarApi = {
  syncEvents: async (accessToken: string, startDate?: string, endDate?: string) => {
    const response = await api.post('/google/sync', {
      accessToken,
      startDate,
      endDate,
    });
    return response.data;
  },

  getEvents: async (accessToken: string, date: string) => {
    const response = await api.get(`/google/events/${date}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    return response.data;
  },
};

// Voice/AI endpoints
export const aiApi = {
  processVoice: async (audioBlob: Blob) => {
    const formData = new FormData();
    formData.append('audio', audioBlob);
    
    const response = await api.post('/ai/voice', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  generateInsights: async (activities: Activity[]) => {
    const response = await api.post('/ai/insights', { activities });
    return response.data;
  },
};

// Location endpoints
export const locationApi = {
  saveLocationPoint: async (userId: string, location: any) => {
    const response = await api.post('/location/points', {
      userId,
      ...location,
    });
    return response.data;
  },

  saveLocationPointsBatch: async (userId: string, points: any[]) => {
    const response = await api.post('/location/points/batch', {
      userId,
      points,
    });
    return response.data;
  },

  getPlaces: async (userId: string) => {
    const response = await api.get(`/location/places/${userId}`);
    return response.data;
  },

  createPlace: async (userId: string, place: any) => {
    const response = await api.post('/location/places', {
      userId,
      ...place,
    });
    return response.data;
  },

  updatePlace: async (placeId: string, updates: any) => {
    const response = await api.put(`/location/place/${placeId}`, updates);
    return response.data;
  },

  deletePlace: async (placeId: string) => {
    await api.delete(`/location/place/${placeId}`);
  },

  findOrCreatePlace: async (userId: string, latitude: number, longitude: number, radius?: number) => {
    const response = await api.post('/location/places/find-or-create', {
      userId,
      latitude,
      longitude,
      radius,
    });
    return response.data;
  },

  getVisits: async (userId: string, startTime?: string, endTime?: string) => {
    const params = new URLSearchParams();
    if (startTime) params.append('startTime', startTime);
    if (endTime) params.append('endTime', endTime);
    
    const response = await api.get(`/location/visits/${userId}?${params}`);
    return response.data;
  },

  getActiveVisit: async (userId: string) => {
    const response = await api.get(`/location/visits/${userId}/active`);
    return response.data;
  },

  createVisit: async (userId: string, visit: any) => {
    const response = await api.post('/location/visits', {
      userId,
      ...visit,
    });
    return response.data;
  },

  endVisit: async (visitId: string, departureTime: string, departureLat: number, departureLng: number) => {
    const response = await api.put(`/location/visit/${visitId}/end`, {
      departureTime,
      departureLat,
      departureLng,
    });
    return response.data;
  },

  getLocationSummary: async (userId: string, date: string) => {
    const response = await api.get(`/location/summary/${userId}/${date}`);
    return response.data;
  },

  getUserSettings: async (userId: string) => {
    const response = await api.get(`/location/settings/${userId}`);
    return response.data;
  },

  updateUserSettings: async (userId: string, settings: any) => {
    const response = await api.put(`/location/settings/${userId}`, settings);
    return response.data;
  },
};

export default api;