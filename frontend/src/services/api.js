// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para responses
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.error || 'Error en la petición';
    console.error('API Error:', message);
    return Promise.reject(error.response?.data || error);
  }
);

// ==================== CATEGORÍAS ====================
export const categoriasAPI = {
  getAll: () => api.get('/categorias'),
  create: (data) => api.post('/categorias', data)
};

// ==================== PRODUCTOS ====================
export const productosAPI = {
  getAll: () => api.get('/productos'),
  getById: (id) => api.get(`/productos/${id}`),
  create: (data) => api.post('/productos', data),
  update: (id, data) => api.put(`/productos/${id}`, data),
  delete: (id) => api.delete(`/productos/${id}`),
  getBajoStock: () => api.get('/productos/filtros/bajo-stock')
};

// ==================== CLIENTES ====================
export const clientesAPI = {
  getAll: () => api.get('/clientes'),
  getById: (id) => api.get(`/clientes/${id}`),
  create: (data) => api.post('/clientes', data),
  update: (id, data) => api.put(`/clientes/${id}`, data),
  delete: (id) => api.delete(`/clientes/${id}`)
};

// ==================== VENTAS ====================
export const ventasAPI = {
  getAll: () => api.get('/ventas'),
  getById: (id) => api.get(`/ventas/${id}`),
  create: (data) => api.post('/ventas', data)
};

// ==================== COTIZACIONES ====================
export const cotizacionesAPI = {
  getAll: () => api.get('/cotizaciones'),
  getById: (id) => api.get(`/cotizaciones/${id}`),
  create: (data) => api.post('/cotizaciones', data),
  update: (id, data) => api.put(`/cotizaciones/${id}`, data),
  convertir: (id) => api.post(`/cotizaciones/${id}/convertir`)
};

// ==================== GASTOS ====================
export const gastosAPI = {
  getAll: () => api.get('/gastos'),
  create: (data) => api.post('/gastos', data),
  getRecurrentes: () => api.get('/gastos/recurrentes'),
  createRecurrente: (data) => api.post('/gastos/recurrentes', data),
  ejecutarRecurrentes: () => api.post('/gastos/recurrentes/ejecutar')
};

// ==================== DTEs ====================
export const dteAPI = {
  getAll: () => api.get('/dte'),
  getById: (id) => api.get(`/dte/${id}`),
  generar: (ventaId) => api.post('/dte/generar', { ventaId }),
  firmar: (id) => api.post(`/dte/firmar/${id}`),
  transmitir: (id) => api.post(`/dte/transmitir/${id}`)
};

// ==================== ESTADÍSTICAS ====================
export const estadisticasAPI = {
  getDashboard: () => api.get('/estadisticas')
};

// ==================== AUDITORÍA ====================
export const auditoriaAPI = {
  getAll: (params) => api.get('/auditoria', { params })
};

export default api;
