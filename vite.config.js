/**
 * Vite-Konfiguration für das lokale CMS (npm run dev).
 * Der Build der eigentlichen Seite steht in scripts/build-site.js.
 *
 *   http://localhost:5173/           → CMS (src/cms/index.html)
 *   http://localhost:5173/assets/…   → Medien aus dem Ordner assets/
 */
import { defineConfig } from 'vite';
import { sharedConfig } from './scripts/vite-shared.js';
import cmsApi from './scripts/cms-api.js';

const shared = sharedConfig();

/** "/" auf das CMS umleiten, damit die Adresse kurz bleibt. */
const cmsEntry = () => ({
  name: 'pagebuilder-cms-entry',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/' || req.url === '/index.html') req.url = '/src/cms/index.html';
      next();
    });
  },
});

export default defineConfig({
  ...shared,
  plugins: [...shared.plugins, cmsEntry(), cmsApi()],
  // Medien liegen in assets/ und werden vom Dev-Server direkt unter /assets/ ausgeliefert
  publicDir: false,
  server: {
    port: 5173,
    watch: {
      // Speichern im CMS soll keinen Reload auslösen; Altlasten & Build ignorieren
      ignored: ['**/legacy/**', '**/dist/**', '**/.cache/**', '**/content/**', '**/graphify-out/**', '**/assets/**'],
    },
  },
  optimizeDeps: {
    // sonst durchsucht Vite auch die HTML-Dateien im legacy-Ordner
    entries: ['src/cms/index.html', 'src/cms/preview.html'],
  },
});
