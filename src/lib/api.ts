import axios from 'axios';
import { getLocalizedLoginPath } from '@/src/lib/navigation';

// Par défaut, les appels passent par le proxy Next.js (/api/v1 -> BACKEND_URL) :
// même origine que le front, donc le cookie HttpOnly est accepté sans CORS.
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
  withCredentials: true, // envoie le cookie HttpOnly auth_token
  headers: {
    'Content-Type': 'application/json',
  },
});

// Les endpoints d'auth gèrent eux-mêmes leurs 401 (identifiants invalides, session absente)
function isAuthEndpoint(url?: string): boolean {
  return typeof url === 'string' && url.startsWith('/auth/');
}

// Erreur 401 hors endpoints d'auth : la session a expiré ou est invalide
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && !isAuthEndpoint(error.config?.url)) {
      // L'événement est écouté par AuthListener, qui nettoie la session et redirige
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
