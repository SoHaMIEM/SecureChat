import { create } from 'zustand';
import axios from 'axios';
import { useChatStore } from './chatStore';

const API_URL = import.meta.env.REACT_APP_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
});

export const useAuthStore = create((set, get) => {
  // Load initial state from localStorage
  const storedToken = localStorage.getItem('auth-token');
  const storedTheme = localStorage.getItem('auth-theme') || 'light';
  
  return {
    user: null,
    token: storedToken,
    theme: storedTheme,
      
    setToken: (token) => {
      set({ token });
      if (token) {
        localStorage.setItem('auth-token', token);
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      } else {
        localStorage.removeItem('auth-token');
        delete api.defaults.headers.common['Authorization'];
      }
    },
      
    login: async (email, password) => {
      const response = await api.post('/auth/login', { email, password });
      const { token, user } = response.data;
      set({ token, user });
      localStorage.setItem('auth-token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return user;
    },
      
    register: async (name, email, password) => {
      const response = await api.post('/auth/register', { name, email, password });
      const { token, user } = response.data;
      set({ token, user });
      localStorage.setItem('auth-token', token);
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      return user;
    },
      
    logout: () => {
      set({ user: null, token: null });
      localStorage.removeItem('auth-token');
      delete api.defaults.headers.common['Authorization'];
      
      // Clear chat store to prevent data leak between users
      useChatStore.getState().clearStore();
    },
      
    loadUser: async () => {
      try {
        const token = get().token;
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const response = await api.get('/auth/me');
          set({ user: response.data.user });
        }
      } catch (error) {
        console.error('Failed to load user:', error);
        get().logout();
      }
    },
      
    toggleTheme: () => {
      const newTheme = get().theme === 'light' ? 'dark' : 'light';
      set({ theme: newTheme });
      localStorage.setItem('auth-theme', newTheme);
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    },
  };
});

export const useApi = () => api;
