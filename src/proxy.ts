import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/** Hebrew lives under /he and English under /en. The root layout reads the language from x-lang. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // The live site has its own domain: the old vercel.app address sends visitors (and Google)
  // to the same page there, so there is one site, not two. Preview builds keep their own address.
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (site && process.env.VERCEL_ENV === 'production' && request.nextUrl.hostname.endsWith('.vercel.app')) {
    return NextResponse.redirect(new URL(pathname + request.nextUrl.search, site), 308);
  }

  if (pathname === '/') return NextResponse.redirect(new URL('/he', request.url), 308);

  const headers = new Headers(request.headers);
  headers.set('x-lang', pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'he');
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|hero/|brand/|api/).*)'],
};
