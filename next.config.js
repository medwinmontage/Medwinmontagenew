/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig = {
  reactStrictMode: true,
  serverExternalPackages: ['web-push'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' } // tighten to your real asset host(s) before production
    ]
  },
  async headers() {
    return [
      { source: '/(.*)', headers: securityHeaders },
      // The service worker must always be re-checked so updates reach everyone.
      { source: '/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache, max-age=0' }, { key: 'Service-Worker-Allowed', value: '/' }] },
    ];
  },
};
module.exports = nextConfig;
