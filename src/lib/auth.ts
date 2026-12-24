import api from './api';
import { API_ROUTES } from './api-routes';
import { LoginCredentials, User } from '@/src/types/auth';

// Re-exports depuis navigation.ts pour maintenir la rétrocompatibilité
export { getLocaleFromPathname, getLocalizedLoginPath } from '@/src/lib/navigation';

/**
 * La session repose uniquement sur le cookie HttpOnly `auth_token` posé par le backend.
 * Aucun token n'est lu ni stocké côté JavaScript.
 */
export const authService = {
  async login(credentials: LoginCredentials): Promise<User> {
    const { data } = await api.post<User>(API_ROUTES.auth.login, credentials);
    return data;
  },

  async logout(): Promise<void> {
    try {
      await api.post(API_ROUTES.auth.logout);
    } catch {
      // Le cookie est de toute façon invalide ou déjà expiré
    }
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const { data } = await api.get<User>(API_ROUTES.auth.me);
      return data;
    } catch {
      return null;
    }
  },
};
