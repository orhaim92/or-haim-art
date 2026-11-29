import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/** Hebrew lives under /he and English under /en. The root layout reads the language from x-lang. */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/') return NextResponse.redirect(new URL('/he', request.url), 308);

  const headers = new Headers(request.headers);
  headers.set('x-lang', pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'he');
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|hero/|brand/|api/).*)'],
};
