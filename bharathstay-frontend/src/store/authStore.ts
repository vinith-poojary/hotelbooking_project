//authstore.ts//


import { create } from 'zustand';
import { authAPI } from '../services/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role?: 'user' | 'admin';
  isAdmin?: boolean;
}

interface AuthState {
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  register: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  checkAuth: () => Promise<void>;
  setCurrentUser: (user: User | null) => void;

  // Add deleteAccount method signature
  deleteAccount: () => Promise<{ ok: boolean; error?: string }>;
}

const STORAGE_KEY = 'bharathstay_auth_v2';

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: null,
  isLoading: false,
  error: null,

  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authAPI.register(name, email, password);
      if (result.status === 'SUCCESS') {
        const user = result.user as User;
        // Persist token returned from registration so subsequent API calls are authenticated
        if ((result as any).token) {
          localStorage.setItem('authToken', (result as any).token);
        }
        set({ currentUser: user, isLoading: false });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        return { ok: true };
      } else {
        set({ error: result.message, isLoading: false });
        return { ok: false, error: result.message };
      }
    } catch (error: any) {
      const errorMsg = error.message || 'Registration failed';
      set({ error: errorMsg, isLoading: false });
      return { ok: false, error: errorMsg };
    }
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const result = await authAPI.login(email, password);
      if (result.status === 'SUCCESS') {
        const user = result.currentUser as User;
        if (result.token) {
          localStorage.setItem('authToken', result.token); // Save token for authenticated requests
        }
        set({ currentUser: user, isLoading: false });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
        return { ok: true };
      } else {
        set({ error: result.message, isLoading: false });
        return { ok: false, error: result.message };
      }
    } catch (error: any) {
      const errorMsg = error.message || 'Login failed';
      set({ error: errorMsg, isLoading: false });
      return { ok: false, error: errorMsg };
    }
  },

  logout: () => {
    authAPI.logout();
    set({ currentUser: null });
    localStorage.removeItem(STORAGE_KEY);
  },

  checkAuth: async () => {
    try {
      // If there's no token for this origin, skip the request and reset state quietly
      const token = localStorage.getItem('authToken');
      if (!token) {
        set({ currentUser: null });
        localStorage.removeItem(STORAGE_KEY);
        return;
      }
      const result = await authAPI.getCurrentUser();
      if (result.status === 'SUCCESS') {
        set({ currentUser: result.currentUser as User });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(result.currentUser));
      }
    } catch (error) {
      // Token might be missing/invalid for this origin; clear and force re-login
      try { localStorage.removeItem('authToken'); } catch {}
      set({ currentUser: null });
      localStorage.removeItem(STORAGE_KEY);
    }
  },

  setCurrentUser: (user) => {
    set({ currentUser: user });
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  },
  
  // Implementation of deleteAccount
  deleteAccount: async () => {
    try {
      const result = await authAPI.deleteAccount();
      if (result.status === 'SUCCESS') {
        set({ currentUser: null });
        localStorage.removeItem('authToken');
        localStorage.removeItem(STORAGE_KEY);
        return { ok: true };
      } else {
        return { ok: false, error: result.message };
      }
    } catch (error: any) {
      return { ok: false, error: error.message || 'Failed to delete account' };
    }
  }
}));
