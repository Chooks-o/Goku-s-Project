import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(
      'API Request:',
      config.method?.toUpperCase(),
      config.url,
      config.data
    );
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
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

  updateFingerprint: (id, fingerprint) =>
    api
      .put(`/users/${id}/fingerprint`, { fingerprint_template: fingerprint })
      .then((res) => res.data),
};

// Attendance services
export const attendanceService = {
  clockIn: (data) =>
    api.post('/attendance/clock-in', data).then((res) => res.data),

  clockOut: () => api.post('/attendance/clock-out').then((res) => res.data),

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
};

// Geofence services
export const geofenceService = {
  getAll: () => api.get('/geofence').then((res) => res.data),

  getHQ: () => api.get('/geofence/hq').then((res) => res.data),

  create: (zoneData) => api.post('/geofence', zoneData).then((res) => res.data),

  update: (id, zoneData) =>
    api.put(`/geofence/${id}`, zoneData).then((res) => res.data),

  delete: (id) => api.delete(`/geofence/${id}`).then((res) => res.data),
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
};

// Notification services
export const notificationService = {
  getAll: () => 
    api.get('/notifications').then(res => res.data),
  
  getUnreadCount: () => 
    api.get('/notifications/unread-count').then(res => res.data),
  
  markAsRead: (id) => 
    api.put(`/notifications/${id}/read`).then(res => res.data),
  
  markAllAsRead: () => 
    api.put('/notifications/mark-all-read').then(res => res.data),
  
  delete: (id) => 
    api.delete(`/notifications/${id}`).then(res => res.data),
};
export default api;
