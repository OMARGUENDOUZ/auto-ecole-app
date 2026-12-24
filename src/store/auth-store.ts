'use client';

import { create } from 'zustand';
import { User } from '@/src/types/auth';
import { authService } from '@/src/lib/auth';

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isInitialized: boolean;
  setUser: (user: User) => void;
  clearAuth: () => void;
  initialize: () => Promise<void>;
}

// Pas de persistance : la source de vérité est le cookie HttpOnly (vérifié via /auth/me)
export const useAuthStore = create<AuthStore>()((set, get) => ({
  user: null,
  isAuthenticated: false,
  isInitialized: false,

  setUser: (user) => {
    set({ user, isAuthenticated: true, isInitialized: true });
  },

  clearAuth: () => {
    set({ user: null, isAuthenticated: false, isInitialized: true });
  },

  initialize: async () => {
    if (get().isInitialized) {
      return;
    }
    const user = await authService.getCurrentUser();
    set({ user, isAuthenticated: !!user, isInitialized: true });
  },
}));
