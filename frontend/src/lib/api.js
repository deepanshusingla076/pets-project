import axios from 'axios';

// Development uses Vite's local API proxy; VITE_API_BASE_URL is for production builds.
const RAW_API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? '' : import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001');

const API_URL = RAW_API_URL.replace(/\/$/, '').endsWith('/api')
  ? RAW_API_URL.replace(/\/$/, '')
  : `${RAW_API_URL.replace(/\/$/, '')}/api`;

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('petconnect_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error.response?.data;
    const serverMsg =
      (typeof data?.error === 'string' && data.error) ||
      (typeof data?.message === 'string' && data.message) ||
      (typeof data === 'string' ? data : null);
    if (serverMsg) {
      error.message = serverMsg;
    }
    return Promise.reject(error);
  }
);

/** Use when catching axios errors outside the shared instance. */
export function getApiErrorMessage(error) {
  const data = error?.response?.data;
  return (
    (typeof data?.error === 'string' && data.error) ||
    (typeof data?.message === 'string' && data.message) ||
    (typeof data === 'string' ? data : null) ||
    error?.message ||
    'Something went wrong'
  );
}

export const registerUser = async (...args) => {
  // Supports both:
  // registerUser({ name, email, password, role, ...extra })
  // registerUser(name, email, password, role, extra)
  let payload;
  if (typeof args[0] === 'object' && args[0] !== null) {
    payload = args[0];
  } else {
    const [name, email, password, role = 'owner', extra = {}] = args;
    payload = { name, email, password, role, ...(extra || {}) };
  }

  const response = await api.post('/auth/register', payload);
  return response.data;
};

export const loginUser = async (...args) => {
  // Supports both:
  // loginUser({ email, password, ...extra })
  // loginUser(email, password, extra)
  let payload;
  if (typeof args[0] === 'object' && args[0] !== null) {
    payload = args[0];
  } else {
    const [email, password, extra = {}] = args;
    payload = { email, password, ...(extra || {}) };
  }

  const response = await api.post('/auth/login', payload);
  return response.data;
};

// Backward-compatible aliases
export const register = registerUser;
export const login = loginUser;

export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export const updateMe = async (data) => {
  const response = await api.put('/auth/me', data);
  return response.data;
};

export const getForumThreads = async (params) => {
  const response = await api.get('/community/threads', { params });
  return response.data;
};

export const getThreadDetails = async (id) => {
  const response = await api.get(`/community/threads/${id}`);
  return response.data;
};

export const createForumThread = async (threadData) => {
  const response = await api.post('/community/threads', threadData);
  return response.data;
};

export const deleteForumThread = async (id) => {
  const response = await api.delete(`/community/threads/${id}`);
  return response.data;
};

export const replyToThread = async (id, content) => {
  const response = await api.post(`/community/threads/${id}/replies`, { content });
  return response.data;
};

export const getGroups = async () => {
  const response = await api.get('/community/groups');
  return response.data;
};

export const createGroup = async (groupData) => {
  const response = await api.post('/community/groups', groupData);
  return response.data;
};

export const getGroupMessages = async (groupId) => {
  const response = await api.get(`/community/groups/${groupId}/messages`);
  return response.data;
};

export const sendGroupMessage = async (groupId, content) => {
  const response = await api.post(`/community/groups/${groupId}/messages`, { content });
  return response.data;
};

export const getEvents = async () => {
  const response = await api.get('/events');
  return response.data;
};

export const createEvent = async (eventData) => {
  const response = await api.post('/events', eventData);
  return response.data;
};

export const getEventById = async (eventId) => {
  const response = await api.get(`/events/${eventId}`);
  return response.data;
};

export const registerForEvent = async (eventId, data) => {
  const response = await api.post(`/events/${eventId}/register`, data);
  return response.data;
};

export const getEventRegistrations = async (eventId) => {
  const response = await api.get(`/events/${eventId}/registrations`);
  return response.data;
};

export const downloadEventRegistrationsExport = async (eventId, format = 'csv') => {
  const token = localStorage.getItem('petconnect_token');
  const base = api.defaults.baseURL || '/api';
  const url = `${base}/events/${eventId}/registrations/export?format=${format}`;
  const res = await fetch(url, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Export failed');
  }
  const blob = await res.blob();
  const ext = format === 'pdf' ? 'html' : 'csv';
  const filename = `event-registrations-${eventId}.${ext}`;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
  if (format === 'pdf') {
    const text = await blob.text();
    const win = window.open('', '_blank');
    if (win) {
      win.document.write(text);
      win.document.close();
      win.focus();
      win.print();
    }
  }
};

export const getEmergencyLocations = async (lat, lng, maxDistance = 50) => {
  const response = await api.get('/emergency/hospitals', {
    params: { lat, lng, radius: maxDistance },
  });
  return response.data;
};

export const getEmergencyHospitals = async (lat, lng, maxDistance = 50, options = {}) => {
  const { includeLocal = false } = options;
  const response = await api.get('/emergency/hospitals', {
    params: { lat, lng, radius: maxDistance, includeLocal },
  });
  return response.data;
};

export const broadcastSOS = async (sosData) => {
  const response = await api.post('/emergency/sos', sosData);
  return response.data;
};

export const searchGeminiEmergencyCare = async (lat, lng, radius = 20) => {
  const response = await api.get('/emergency/gemini-search', {
    params: { lat, lng, radius },
  });
  return response.data;
};

export const getUserPets = async () => {
  const response = await api.get('/pets');
  return response.data;
};

export const getMyPets = getUserPets;

export const addPet = async (petData) => {
  const response = await api.post('/pets', petData);
  return response.data;
};

export const uploadPetPhoto = async (file) => {
  const formData = new FormData();
  formData.append('photo', file);
  const response = await api.post('/pets/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getPetById = async (id) => {
  const response = await api.get(`/pets/${id}`);
  return response.data;
};

export const updatePet = async (id, petData) => {
  const response = await api.put(`/pets/${id}`, petData);
  return response.data;
};

export const deletePet = async (id) => {
  const response = await api.delete(`/pets/${id}`);
  return response.data;
};

export const uploadPetRecord = async (petId, formData) => {
  const response = await api.post(`/pets/${petId}/records`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const getReports = async (petId, params = {}) => {
  const response = await api.get(`/reports/${petId}`, { params });
  return response.data;
};

export const uploadReport = async (petId, formData) => {
  const response = await api.post(`/reports/${petId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const deleteReport = async (reportId) => {
  const response = await api.delete(`/reports/${reportId}`);
  return response.data;
};

export const sendContactMessage = async (data) => {
  const response = await api.post('/contact', data);
  return response.data;
};

export const sendChatbotMessage = async (message) => {
  const response = await api.post('/chatbot', { message });
  return response.data;
};

export const getMyBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

export const getUnavailableSlots = async (providerId, date) => {
  const response = await api.get('/bookings/availability', {
    params: { providerId, date },
  });
  return response.data.slots;
};

export const createBooking = async (bookingData) => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

export const updateBookingStatus = async (id, status) => {
  const response = await api.put(`/bookings/${id}/status`, { status });
  return response.data;
};

export const getBookingPetProfile = async (bookingId) => {
  const response = await api.get(`/bookings/${bookingId}/pet-profile`);
  return response.data;
};

export const acceptBooking = async (bookingId) => {
  const response = await api.put(`/bookings/${bookingId}/accept`);
  return response.data;
};

export const getProviders = async (roleOrParams, maybeLocation = {}) => {
  // Supports both usages:
  // getProviders('vet') and getProviders('vet', { lat, lng, maxDistance })
  // as well as getProviders({ role, lat, lng, maxDistance })
  let params = {};
  if (typeof roleOrParams === 'string') {
    params = { role: roleOrParams, ...(maybeLocation || {}) };
  } else if (roleOrParams && typeof roleOrParams === 'object') {
    params = roleOrParams;
  }

  // Normalize radius naming used across older callers
  if (params.maxDistance !== undefined && params.radius === undefined) {
    params.radius = params.maxDistance;
  }
  if (params.distance !== undefined && params.radius === undefined) {
    params.radius = params.distance;
  }

  const hasCoords =
    Number.isFinite(Number(params.lat)) && Number.isFinite(Number(params.lng));

  if (!hasCoords) {
    const response = await api.get('/users', { params: { role: params.role } });
    return response.data;
  }

  try {
    const response = await api.get('/location/providers', { params });
    return response.data;
  } catch (error) {
    const status = error?.response?.status;
    // Graceful fallback when geolocation query cannot be satisfied.
    if (status === 400 || status === 404) {
      const response = await api.get('/users', { params: { role: params.role } });
      return response.data;
    }
    throw error;
  }
};
