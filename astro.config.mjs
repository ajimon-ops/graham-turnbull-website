// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import vercel from '@astrojs/vercel';

const STATIC = !!process.env.STATIC_PREVIEW;

/** Server API routes live in src/server/api and are injected only for server builds. */
const apiRoutes = {
  name: 'gt-api-routes',
  hooks: {
    'astro:config:setup': ({ injectRoute }) => {
      if (STATIC) return;
      for (const r of ['availability', 'book', 'contact', 'sms-reply', 'chat', 'rebook', 'request']) injectRoute({ pattern: `/api/${r}`, entrypoint: `./src/server/api/${r}.ts` });
    },
  },
};

const SITE = process.env.PUBLIC_SITE_URL || 'https://gtfinancialservices.com.au';

// Pages are pre-rendered static HTML. Only /api/* routes run on the server
// (booking, availability and contact), deployed as Vercel serverless functions.
export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  output: 'static',
  adapter: STATIC ? undefined : vercel(),
  integrations: [apiRoutes, sitemap({ filter: (page) => !page.includes('/api/') && !page.includes('/thank-you') })],
  build: { inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  image: { responsiveStyles: false },
  devToolbar: { enabled: false },
  // Listen on the local network too, so the dev site opens on a phone on the same Wi-Fi
  server: { host: true },
});
