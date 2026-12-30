import { NextRequest, NextResponse } from 'next/server';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { defaultLocale, isValidLocale, LOCALE_COOKIE } from '@/lib/i18n/config';

const PUBLIC_FILE = /\.(.*)$/;
const ADMIN_EMAILS = new Set(['youneshallab@gmail.com', 'kapsyshop@gmail.com']);

function detectLocale(request: NextRequest): string {
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
  if (cookieLocale && isValidLocale(cookieLocale)) {
    return cookieLocale;
  }

  const acceptLanguage = request.headers.get('accept-language');
  if (acceptLanguage) {
    const preferred = acceptLanguage
      .split(',')
      .map((part) => part.split(';')[0].trim().toLowerCase().slice(0, 2));
    for (const lang of preferred) {
      if (isValidLocale(lang)) {
        return lang;
      }
    }
  }

  return defaultLocale;
}

async function handleAdminRoute(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // Use getSession() in middleware for instant client-side navigation (0ms when token is valid);
  // every admin page and API route still verifies with supabase.auth.getUser() + Postgres RLS.
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user ?? null;

  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === '/admin/login';
  const isAdmin = Boolean(user?.email && ADMIN_EMAILS.has(user.email.toLowerCase()));

  if (!isAdmin && !isLoginPage) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/admin/login';
    return NextResponse.redirect(loginUrl);
  }

  if (isAdmin && isLoginPage) {
    const dashUrl = request.nextUrl.clone();
    dashUrl.pathname = '/admin';
    return NextResponse.redirect(dashUrl);
  }

  return response;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    PUBLIC_FILE.test(pathname)
  ) {
    return NextResponse.next();
  }

  // Redirect locale-prefixed admin paths (e.g. /fr/admin -> /admin)
  const localeAdminMatch = pathname.match(/^\/(fr|en|ar)(\/admin(?:\/.*)?)$/);
  if (localeAdminMatch) {
    const url = request.nextUrl.clone();
    url.pathname = localeAdminMatch[2];
    return NextResponse.redirect(url);
  }

  // Dedicated back-office routes (not locale-prefixed)
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return handleAdminRoute(request);
  }

  const firstSegment = pathname.split('/')[1];
  if (isValidLocale(firstSegment)) {
    return NextResponse.next();
  }

  const locale = detectLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!api|_next|favicon.ico|.*\\..*).*)'],
};
