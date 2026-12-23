import axios from 'axios';
import { safeLocalStorage } from '@/src/hooks/use-storage';
import { getLocalizedLoginPath } from '@/src/lib/navigation';

// En développement, utilise le proxy Next.js pour éviter les erreurs CORS
// En production, utilise l'URL fournie en variable d'environnement
const RAW_API_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

// Les routes du front (/students, /auth/login...) sont relatives à /api/v1 :
// on garantit que le suffixe est présent, que la variable le contienne ou non.
function normalizeBaseUrl(url: string): string {
  const trimmed = url.replace(/\/+$/, '');
  return trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api/v1`;
}

const API_URL = normalizeBaseUrl(RAW_API_URL);

export const api = axios.create({
  baseURL: API_URL,
  // Un service Render gratuit peut mettre plus de 2 minutes à démarrer à froid
  timeout: 120000,
  withCredentials: true, // envoie le cookie HttpOnly auth_token (Sprint 3)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptors pour auth JWT - Utilise safeLocalStorage pour éviter les erreurs SSR
api.interceptors.request.use((config) => {
  const storage = safeLocalStorage();
  const token = storage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor pour gérer les erreurs 401 (non autorisé)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expiré ou invalide - nettoyer le storage
      const storage = safeLocalStorage();
      storage.removeItem('auth_token');
      storage.removeItem('refresh_token');
      storage.removeItem('auth_user');

      // Nettoyer le cookie non-HttpOnly résiduel si présent
      if (typeof document !== 'undefined') {
        document.cookie = 'auth_token=; Path=/; Max-Age=0; SameSite=Strict';
      }

      /**
       * Pattern event-driven : au lieu d'appeler window.location.href directement
       * (ce qui casserait le router Next.js et les tests), on dispatch un CustomEvent.
       *
       * Le composant AuthListener (ou le middleware) écoute cet événement et
       * effectue la redirection via useRouter().push() — ce qui préserve l'état React.
       *
       * Écouter avec :
       *   window.addEventListener('auth:unauthorized', (e) => {
       *     router.push(e.detail.redirectTo);
       *   });
       */
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('auth:unauthorized', {
            detail: {
              redirectTo: getLocalizedLoginPath(window.location.pathname),
            },
          })
        );
      }
    }
    return Promise.reject(error);
  }
);

export default api;
