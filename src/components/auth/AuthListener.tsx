'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authService, getLocalizedLoginPath } from '@/src/lib/auth';
import { useAuthStore } from '@/src/store/auth-store';

/**
 * Charge l'utilisateur courant (/auth/me) et gère l'expiration de session :
 * efface le cookie côté serveur (sinon le middleware renverrait vers le dashboard),
 * puis redirige vers la page de login.
 */
export function AuthListener() {
  const router = useRouter();
  const initialize = useAuthStore((state) => state.initialize);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  useEffect(() => {
    let redirecting = false;

    const redirectToLogin = async () => {
      if (redirecting) {
        return;
      }
      redirecting = true;
      clearAuth();
      await authService.logout();
      router.replace(getLocalizedLoginPath(window.location.pathname));
    };

    window.addEventListener('auth:unauthorized', redirectToLogin);

    initialize().then(() => {
      if (!useAuthStore.getState().user) {
        void redirectToLogin();
      }
    });

    return () => window.removeEventListener('auth:unauthorized', redirectToLogin);
  }, [initialize, clearAuth, router]);

  return null;
}
