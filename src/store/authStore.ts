import { create } from 'zustand';
import api from '../lib/api';

interface User {
  _id: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: string;
  createdAt: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  register: (payload: any) => Promise<void>;
  login: (payload: any) => Promise<void>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  loading: true, // Start in loading state while checking session
  error: null,

  register: async ({ username, email, password }) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/register', { username, email, password });
      set({
        user: data.user,
        isAuthenticated: true,
        loading: false,
      });
    } catch (err: any) {
      set({
        error: err.message || 'Registration failed',
        loading: false,
        isAuthenticated: false,
      });
      throw err;
    }
  },

  login: async ({ email, password }) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      set({
        user: data.user,
        isAuthenticated: true,
        loading: false,
      });
    } catch (err: any) {
      set({
        error: err.message || 'Authentication failed',
        loading: false,
        isAuthenticated: false,
      });
      throw err;
    }
  },

  logout: async () => {
    set({ loading: true, error: null });
    try {
      await api.post('/auth/logout');
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
      });
    } catch (err: any) {
      set({
        error: err.message || 'Logout failed',
        loading: false,
      });
    }
  },

  checkAuth: async () => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.get('/auth/me');
      set({
        user: data.user,
        isAuthenticated: true,
        loading: false,
      });
    } catch (err) {
      // Soft ignore - indicates guest user session (no active cookie token)
      set({
        user: null,
        isAuthenticated: false,
        loading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
