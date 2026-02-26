import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;
const USE_MOCK_DATA = import.meta.env.VITE_USE_MOCK_DATA === 'true';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

const apiService = {
  auth: {
    login: async (credentials) => {
      if (USE_MOCK_DATA) {
        return { success: true, user: credentials };
      }
      const response = await api.post('/auth/login', credentials);
      return response.data;
    },
    logout: async () => {
      if (USE_MOCK_DATA) {
        return { success: true };
      }
      const response = await api.post('/auth/logout');
      return response.data;
    },
  },

  getAll: async (entity) => {
    if (USE_MOCK_DATA) {
      const data = JSON.parse(localStorage.getItem(entity) || '[]');
      return { success: true, data };
    }
    const response = await api.get(`/${entity}`);
    return response.data;
  },

  getById: async (entity, id) => {
    if (USE_MOCK_DATA) {
      const data = JSON.parse(localStorage.getItem(entity) || '[]');
      const item = data.find(item => item.id === id);
      return { success: true, data: item };
    }
    const response = await api.get(`/${entity}/${id}`);
    return response.data;
  },

  create: async (entity, data) => {
    if (USE_MOCK_DATA) {
      return { success: true, data: { ...data, id: Date.now() } };
    }
    const response = await api.post(`/${entity}`, data);
    return response.data;
  },

  update: async (entity, id, data) => {
    if (USE_MOCK_DATA) {
      return { success: true, data: { ...data, id } };
    }
    const response = await api.put(`/${entity}/${id}`, data);
    return response.data;
  },

  delete: async (entity, id) => {
    if (USE_MOCK_DATA) {
      return { success: true };
    }
    const response = await api.delete(`/${entity}/${id}`);
    return response.data;
  },
};

export default apiService;
