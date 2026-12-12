import type {MetadataRoute} from 'next';

const BASE = 'https://melotik.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/fa/checkout',
          '/en/checkout',
          '/fa/book',
          '/en/book',
          '/fa/account',
          '/en/account',
          '/fa/login',
          '/en/login',
          '/fa/register',
          '/en/register',
          '/fa/organizer',
          '/en/organizer',
          '/fa/admin',
          '/en/admin',
          '/fa/scanner',
          '/en/scanner',
        ],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
    host: BASE,
  };
}
