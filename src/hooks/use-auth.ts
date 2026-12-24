'use client';

import { useCallback } from 'react';
import { useAuthStore } from '@/src/store/auth-store';
import { authService } from '@/src/lib/auth';
import { LoginCredentials, User } from '@/src/types/auth';

export function useAuth() {
  const { user, isAuthenticated, isInitialized, setUser, clearAuth } = useAuthStore();

  const login = useCallback(
    async (credentials: LoginCredentials): Promise<User> => {
      const loggedUser = await authService.login(credentials);
      setUser(loggedUser);
      return loggedUser;
    },
    [setUser]
  );

  const logout = useCallback(async (): Promise<void> => {
    await authService.logout();
    clearAuth();
  }, [clearAuth]);

  return {
    user,
    isAuthenticated,
    isInitialized,
    login,
    logout,
  };
}
