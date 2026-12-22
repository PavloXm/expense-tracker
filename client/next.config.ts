import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  turbopack: { root: import.meta.dirname },
  // Сторінки входу більше немає, але посилання на неї могли залишитися в закладках.
  redirects: async () => [
    { source: '/login', destination: '/', permanent: false },
    // Раніше календар був на головній сторінці.
    {
      source: '/',
      has: [{ type: 'query', key: 'day' }],
      destination: '/transactions',
      permanent: false,
    },
  ],
};

export default nextConfig;
