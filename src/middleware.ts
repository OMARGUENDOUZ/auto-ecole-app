import createMiddleware from 'next-intl/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { routing } from '@/src/routing';

const intlMiddleware = createMiddleware({
  locales: routing.locales,
  defaultLocale: routing.defaultLocale,
  localePrefix: 'as-needed'
});

// Routes protégées qui nécessitent une authentification
const protectedRoutes = ['/candidats', '/moniteurs', '/planning-exams', '/rapports', '/settings'];

function getLocaleFromPathname(pathname: string) {
  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];

  if (firstSegment && routing.locales.includes(firstSegment as (typeof routing.locales)[number])) {
    return firstSegment;
  }

  return routing.defaultLocale;
}

function withLocale(pathname: string, locale: string) {
  return `/${locale}${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
}

export function middleware(request: NextRequest) {
  // D'abord appliquer le middleware i18n
  const response = intlMiddleware(request);

  const pathname = request.nextUrl.pathname;
  const locale = getLocaleFromPathname(pathname);

  // Présence du cookie HttpOnly posé par le backend (sa validité est vérifiée par l'API)
  const hasSession = Boolean(request.cookies.get('auth_token')?.value);

  const isProtectedRoute = protectedRoutes.some(route =>
    pathname.includes(route) && !pathname.includes('/auth')
  );

  if (isProtectedRoute && !hasSession) {
    const loginUrl = new URL(withLocale('/auth/login', locale), request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Déjà connecté : pas besoin de repasser par la page de login
  if (pathname.includes('/auth/login') && hasSession) {
    return NextResponse.redirect(new URL(withLocale('/candidats', locale), request.url));
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next|api|.*\\..*).*)']
};
