import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

console.log('API URL:', API_URL);

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000, // 10 second timeout
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error(
      'API Error:',
      error.response?.status,
      error.config?.url,
      error.message
    );

    if (error.response?.status === 401) {
      console.log('Unauthorized, removing token');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  login: (email, password) =>
    api.post('/auth/login', { email, password }).then((res) => res.data),

  getMe: () => api.get('/auth/me').then((res) => res.data),

  uploadMyProfilePicture: async (file) => {
    const formData = new FormData();
    formData.append('profilePicture', file);

    const response = await api.post('/auth/upload-profile-picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  // Delete current user profile picture
  deleteMyProfilePicture: async () => {
    const response = await api.delete('/auth/profile-picture');
    return response.data;
  },

  updateProfile: (data) =>
    api.put('/auth/profile', data).then((res) => res.data),

  register: (userData) =>
    api.post('/auth/register', userData).then((res) => res.data),
};

// User services
export const userService = {
  getAll: () => api.get('/users').then((res) => res.data),

  getById: (id) => api.get(`/users/${id}`).then((res) => res.data),

  create: (userData) => api.post('/users', userData).then((res) => res.data),

  update: (id, userData) =>
    api.put(`/users/${id}`, userData).then((res) => res.data),

  delete: (id) => api.delete(`/users/${id}`).then((res) => res.data),

  uploadProfilePicture: async (userId, file) => {
    const formData = new FormData();
    formData.append('profilePicture', file);

    const response = await api.post(
      `/users/${userId}/profile-picture`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    return response.data;
  },

  // Delete profile picture
  deleteProfilePicture: async (userId) => {
    const response = await api.delete(`/users/${userId}/profile-picture`);
    return response.data;
  },

  // Get profile picture URL
  getProfilePictureUrl: (userId) => {
    return `${API_URL}/users/${userId}/profile-picture?t=${Date.now()}`;
  },

  updateFingerprint: (id, fingerprint) =>
    api
      .put(`/users/${id}/fingerprint`, { fingerprint_template: fingerprint })
      .then((res) => res.data),
};

// Attendance services
export const attendanceService = {
  // Clock in with geofence validation
  clockIn: (data) =>
    api
      .post('/attendance/clock-in', {
        ...data,
        validate_geofence: true, // Add flag for backend validation
      })
      .then((res) => res.data),

  // Clock out with geofence validation
  clockOut: (data) =>
    api
      .post('/attendance/clock-out', {
        ...data,
        validate_geofence: true, // Add flag for backend validation
      })
      .then((res) => res.data),

  getMyAttendance: (startDate, endDate) =>
    api
      .get(
        `/attendance/my-attendance?startDate=${startDate}&endDate=${endDate}`
      )
      .then((res) => res.data),

  getAllAttendance: (startDate, endDate, department) => {
    let url = `/attendance/all?startDate=${startDate}&endDate=${endDate}`;
    if (department) url += `&department=${department}`;
    return api.get(url).then((res) => res.data);
  },

  getTodayAttendance: () =>
    api.get('/attendance/today').then((res) => res.data),

  // Validate location before clock in/out (frontend pre-check)
  validateLocationForAttendance: async (latitude, longitude) => {
    const response = await api.post('/attendance/validate-location', {
      latitude,
      longitude,
    });
    return response.data;
  },
};

// Geofence services
export const geofenceService = {
  getAll: () => api.get('/geofence').then((res) => res.data),

  getHQ: () => api.get('/geofence/hq').then((res) => res.data),

  create: (zoneData) => api.post('/geofence', zoneData).then((res) => res.data),

  // Validate if a location is within any geofence
  validateLocation: async (latitude, longitude) => {
    const response = await api.post('/geofence/validate-location', {
      latitude,
      longitude,
    });
    return response.data;
  },

  // Get HQ geofence specifically
  getHQZone: async () => {
    const response = await api.get('/geofence/hq');
    return response.data;
  },

  // Get all geofences including HQ
  getAllZones: () => api.get('/geofence').then((res) => res.data),

  update: (id, zoneData) =>
    api.put(`/geofence/${id}`, zoneData).then((res) => res.data),

  delete: (id) => api.delete(`/geofence/${id}`).then((res) => res.data),

  // Check if location is within HQ geofence
  isWithinHQ: async (latitude, longitude) => {
    const response = await api.post('/geofence/validate-hq', {
      latitude,
      longitude,
    });
    return response.data;
  },

  // Get geofence settings and statistics
  getGeofenceStats: () => api.get('/geofence/stats').then((res) => res.data),
};

// Leave services
export const leaveService = {
  create: (leaveData) => api.post('/leave', leaveData).then((res) => res.data),

  getMyRequests: () => api.get('/leave/my-requests').then((res) => res.data),

  getAllRequests: () => api.get('/leave/all').then((res) => res.data),

  updateStatus: (id, status) =>
    api.put(`/leave/${id}/status`, { status }).then((res) => res.data),
};

// Audit services
export const auditService = {
  getLogs: (startDate, endDate, userId) => {
    let url = `/audit?startDate=${startDate}&endDate=${endDate}`;
    if (userId) url += `&userId=${userId}`;
    return api.get(url).then((res) => res.data);
  },

  // Get geofence violation logs
  getGeofenceViolations: (startDate, endDate) => {
    let url = `/audit/geofence-violations?startDate=${startDate}&endDate=${endDate}`;
    return api.get(url).then((res) => res.data);
  },
};

// Location services
export const locationService = {
  // Get current device location with high accuracy
  getCurrentPosition: (options = {}) => {
    return new Promise((resolve, reject) => {
      const defaultOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      };

      navigator.geolocation.getCurrentPosition(resolve, reject, {
        ...defaultOptions,
        ...options,
      });
    });
  },

  // Calculate distance between two coordinates (Haversine formula)
  calculateDistance: (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  },

  // Check if location is within radius
  isWithinRadius: (centerLat, centerLon, checkLat, checkLon, radiusMeters) => {
    const distance = locationService.calculateDistance(
      centerLat,
      centerLon,
      checkLat,
      checkLon
    );
    return distance <= radiusMeters;
  },
};

export default api;
