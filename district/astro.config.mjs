import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://urrigroup.com',
  output: 'static',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never', format: 'file' },
  vite: {
    // While developing, pass form posts to the forms service (server/).
    server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
    // Never inline scripts: the page's Content-Security-Policy only allows files we serve.
    build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
  },
});
