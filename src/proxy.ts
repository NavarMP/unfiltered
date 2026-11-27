import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

const intlMiddleware = createMiddleware(routing);

const secret =
  process.env.NEXTAUTH_SECRET ||
  process.env.BETTER_AUTH_SECRET ||
  process.env.AUTH_SECRET ||
  'temporary-build-time-secret-key-32-characters-minimum';

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // 1. Admin route protection & i18n bypass
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    // Whitelist public admin routes
    if (pathname === '/admin/login' || pathname.startsWith('/admin/setup')) {
      return NextResponse.next();
    }

    // Protect all other /admin routes with NextAuth JWT
    const token = await getToken({ req, secret });
    if (!token) {
      const loginUrl = new URL('/admin/login', req.url);
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // 2. Bilingual public routing (localePrefix: 'as-needed')
  return intlMiddleware(req);
}

export const config = {
  // Match all request paths except:
  // - api routes (/api/*)
  // - Next.js internals (/_next/*, /_vercel/*)
  // - static files (favicon.ico, images, fonts, etc.)
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
