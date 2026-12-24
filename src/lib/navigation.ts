import { routing } from '@/src/routing';

export function getLocaleFromPathname(pathname: string): string {
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];
  if (firstSegment && routing.locales.includes(firstSegment as (typeof routing.locales)[number])) {
    return firstSegment;
  }
  return routing.defaultLocale;
}

export function getLocalizedLoginPath(pathname?: string): string {
  const locale = getLocaleFromPathname(pathname || '');
  return `/${locale}/auth/login`;
}

/**
 * Valide le paramètre ?redirect= : chemin interne uniquement (pas d'URL externe),
 * sans préfixe de langue (le routeur next-intl le rajoute).
 */
export function sanitizeRedirectPath(
  redirect: string | null | undefined,
  fallback = '/candidats'
): string {
  if (!redirect || !redirect.startsWith('/') || redirect.startsWith('//') || redirect.includes('\\')) {
    return fallback;
  }

  const segments = redirect.split('/');
  const first = segments[1];
  if (first && routing.locales.includes(first as (typeof routing.locales)[number])) {
    const rest = `/${segments.slice(2).join('/')}`;
    return rest === '/' ? fallback : rest;
  }

  return redirect;
}
