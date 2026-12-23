import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://urrigroup.com',
  output: 'static',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
  vite: {
    // Never inline scripts: the page's Content-Security-Policy only allows files we serve.
    build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
  },
});
