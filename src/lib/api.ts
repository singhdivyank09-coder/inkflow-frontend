import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
  withCredentials: true, // Enables HTTP-only cookies parsing automatically
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor to handle token injection or clean parsing
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Standardize error formats
    const message = error.response?.data?.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

export default api;
