import axios from 'axios';
import jsCookie from 'js-cookie';

// Create a central Axios instance
// Using /api as baseURL assuming Next.js proxy rewrites pointing to http://localhost:8000
export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Optional: Add request interceptors if auth headers become necessary
api.interceptors.request.use((config) => {
  // Add any global tokens here if backend requires them in the future
  return config;
});
