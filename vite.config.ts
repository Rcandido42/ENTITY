import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { EntityDatabase } from './electron/db/sqliteClient';
import { MetaSyncEngine } from './electron/sync/syncEngine';
import { LocalAssetDiskCache } from './electron/sync/assetCache';
import { generateCoherentBuild } from './electron/generator/buildGenerator';

function entityLocalBackendPlugin(): Plugin {
  let db: EntityDatabase | null = null;
  let sync: MetaSyncEngine | null = null;
  let assetCache: LocalAssetDiskCache | null = null;

  const ensureReady = () => {
    if (!db || !sync || !assetCache) {
      const cacheRoot = path.resolve('.entity-cache');
      db = new EntityDatabase(cacheRoot);
      sync = new MetaSyncEngine(db, path.resolve('electron/data/seed-snapshot.json'));
      sync.ensureSeededFromSnapshot();
      assetCache = new LocalAssetDiskCache(cacheRoot);
    }
    return { db, sync, assetCache };
  };

  const readJsonBody = (req: IncomingMessage): Promise<Record<string, unknown>> =>
    new Promise((resolve) => {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk;
      });
      req.on('end', () => {
        try {
          resolve(body ? JSON.parse(body) : {});
        } catch {
          resolve({});
        }
      });
    });

  const attachMiddleware = (middlewares: {
    use: (fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void) => void;
  }) => {
    middlewares.use(async (req, res, next) => {
      const url = req.url ?? '';
      if (url.startsWith('/__entity_asset')) {
        const { assetCache: imgCache } = ensureReady();
        const u = new URL(url, 'http://localhost');
        const primary = u.searchParams.get('u') ?? '';
        const fallback = u.searchParams.get('f') ?? undefined;
        const resolved = await imgCache.resolveImage(primary, fallback);
        if (!resolved) {
          res.statusCode = 404;
          res.end();
          return;
        }
        res.setHeader('Content-Type', resolved.contentType);
        res.setHeader('Cache-Control', 'public, max-age=604800');
        res.end(resolved.buffer);
        return;
      }

      if (!url.startsWith('/__entity_api/')) {
        next();
        return;
      }

      const { db: database, sync: syncEngine } = ensureReady();
      res.setHeader('Content-Type', 'application/json; charset=utf-8');

      try {
        if (url.startsWith('/__entity_api/bootstrap')) {
          res.end(JSON.stringify(syncEngine.getBootstrapPayload()));
          return;
        }
        if (url.startsWith('/__entity_api/sync') && req.method === 'POST') {
          const out = await syncEngine.runSync();
          res.end(JSON.stringify(out));
          return;
        }
        if (url.startsWith('/__entity_api/generate-build') && req.method === 'POST') {
          const body = await readJsonBody(req);
          const out = generateCoherentBuild(
            body as never,
            database.getAllPerks(),
            database.getAllKillers(),
            database.getAllSurvivors()
          );
          res.end(JSON.stringify(out));
          return;
        }
        if (url.startsWith('/__entity_api/save-build') && req.method === 'POST') {
          const body = await readJsonBody(req);
          res.end(JSON.stringify(database.saveCustomBuild(body as never)));
          return;
        }
        if (url.startsWith('/__entity_api/delete-build') && req.method === 'POST') {
          const body = await readJsonBody(req);
          res.end(JSON.stringify(database.deleteCustomBuild(String(body.buildId ?? ''))));
          return;
        }
        if (url.startsWith('/__entity_api/favorite') && req.method === 'POST') {
          const body = await readJsonBody(req);
          res.end(
            JSON.stringify(
              database.toggleFavorite(body.itemType as never, String(body.targetId ?? ''))
            )
          );
          return;
        }
        if (url.startsWith('/__entity_api/search')) {
          const u = new URL(url, 'http://localhost');
          res.end(JSON.stringify(database.globalSearch(u.searchParams.get('q') ?? '')));
          return;
        }
        if (url.startsWith('/__entity_api/overlay') && req.method === 'POST') {
          const body = await readJsonBody(req);
          res.end(JSON.stringify(database.saveOverlaySettings(body as never)));
          return;
        }
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Unknown endpoint' }));
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: (err as Error).message }));
      }
    });
  };

  return {
    name: 'entity-local-backend',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), entityLocalBackendPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@shared': path.resolve(__dirname, 'shared'),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'chrome132',
  },
  server: {
    port: 5179,
    strictPort: true,
  },
});
