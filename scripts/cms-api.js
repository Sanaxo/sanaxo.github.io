/**
 * Vite-Plugin: kleine lokale API für das CMS.
 * Läuft NUR im Dev-Server auf deinem PC – nichts davon landet auf GitHub Pages.
 *
 *   GET    /__cms/content          → { settings, pages }
 *   PUT    /__cms/content          ← { settings, pages }  (speichert alles)
 *   GET    /__cms/media            → [{ path, name, folder, size, kind }]
 *   POST   /__cms/media?path=x/y   ← Dateiinhalt (Upload)
 *   DELETE /__cms/media?path=x/y
 *   POST   /__cms/build            → { ok, log }  (führt npm run build aus)
 *   POST   /__cms/shutdown         → beendet das CMS (wartet ggf. auf einen laufenden Build)
 */
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { ROOT } from './vite-shared.js';
import { readContent, writeContent, listMedia, safeMediaPath } from './content-store.js';

const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });

const send = (res, status, data) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
};

let buildRunning = false;

function runBuild() {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(ROOT, 'scripts', 'build-site.js')], { cwd: ROOT });
    let log = '';
    child.stdout.on('data', (d) => (log += d));
    child.stderr.on('data', (d) => (log += d));
    child.on('close', (code) => resolve({ ok: code === 0, log }));
  });
}

export default function cmsApi() {
  return {
    name: 'pagebuilder-cms-api',
    configureServer(server) {
      server.middlewares.use('/__cms', async (req, res) => {
        const url = new URL(req.url, 'http://localhost');
        const route = url.pathname.replace(/\/$/, '');
        try {
          if (route === '/content' && req.method === 'GET') return send(res, 200, readContent());

          if (route === '/content' && req.method === 'PUT') {
            const body = JSON.parse((await readBody(req)).toString('utf8'));
            writeContent(body);
            return send(res, 200, { ok: true });
          }

          if (route === '/media' && req.method === 'GET') return send(res, 200, listMedia());

          if (route === '/media' && req.method === 'POST') {
            const target = safeMediaPath(url.searchParams.get('path'));
            fs.mkdirSync(path.dirname(target), { recursive: true });
            fs.writeFileSync(target, await readBody(req));
            const rel = '/' + path.relative(ROOT, target).replace(/\\/g, '/');
            return send(res, 200, { ok: true, path: rel });
          }

          if (route === '/media' && req.method === 'DELETE') {
            const target = safeMediaPath(url.searchParams.get('path'));
            if (fs.existsSync(target)) fs.unlinkSync(target);
            return send(res, 200, { ok: true });
          }

          if (route === '/build' && req.method === 'POST') {
            if (buildRunning) return send(res, 409, { ok: false, log: 'Es läuft bereits ein Build.' });
            buildRunning = true;
            try {
              return send(res, 200, await runBuild());
            } finally {
              buildRunning = false;
            }
          }

          if (route === '/shutdown' && req.method === 'POST') {
            // Einen laufenden Build noch fertig werden lassen (max. 2 Minuten)
            for (let i = 0; buildRunning && i < 600; i++) await new Promise((r) => setTimeout(r, 200));
            send(res, 200, { ok: true });
            console.log('\n  CMS über den „Beenden“-Knopf geschlossen. Bis bald!\n');
            setTimeout(async () => {
              await server.close().catch(() => {});
              process.exit(0);
            }, 150);
            return;
          }

          send(res, 404, { error: 'Unbekannte CMS-Route' });
        } catch (error) {
          send(res, 500, { error: error.message });
        }
      });
    },
  };
}
