import type { NextConfig } from 'next';

/** The shop's own Blob store. A new site puts its own store's address here. */
const BLOB = 'https://bv5xsq9cd3i59et9.public.blob.vercel-storage.com';
const dev = process.env.NODE_ENV !== 'production';

/** Where the browser may load things from. Anything not listed is blocked. */
const csp = [
  "default-src 'self'",
  // Next.js starts each page with small inline scripts; development also needs eval.
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${BLOB}`,
  `media-src 'self' blob: ${BLOB}`,
  "font-src 'self' data:",
  // vercel.com: uploads from the admin go straight to the store.
  `connect-src 'self' blob: data: https://vercel.com ${BLOB}${dev ? ' ws:' : ''}`,
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns: [new URL(`${BLOB}/**`)],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'private, no-store' }] },
    ];
  },
};

export default nextConfig;
