import { app, BrowserWindow, ipcMain, protocol, shell } from 'electron';
import path from 'node:path';
import type {
  BuildGeneratorInput,
  FavoriteRecord,
  MetaBuild,
  OverlaySettings,
} from '../shared/types';
import { OverlaySettingsSchema } from '../shared/schemas';
import { EntityDatabase } from './db/sqliteClient';
import { MetaSyncEngine } from './sync/syncEngine';
import { LocalAssetDiskCache } from './sync/assetCache';
import { generateCoherentBuild } from './generator/buildGenerator';
import { OverlayWindowController } from './overlay/overlayController';

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'entity-asset',
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true },
  },
]);

let mainWindow: BrowserWindow | null = null;
let database: EntityDatabase | null = null;
let syncEngine: MetaSyncEngine | null = null;
let assetCache: LocalAssetDiskCache | null = null;
let overlayController: OverlayWindowController | null = null;

function resolveSeedPath(): string {
  const candidates = [
    path.join(app.getAppPath(), 'electron', 'data', 'seed-snapshot.json'),
    path.join(__dirname, '..', 'electron', 'data', 'seed-snapshot.json'),
    path.resolve('electron/data/seed-snapshot.json'),
  ];
  return candidates[0];
}

function createWindow(): void {
  const storageDir = path.join(app.getPath('userData'), 'entity-data');
  database = new EntityDatabase(storageDir);
  syncEngine = new MetaSyncEngine(database, resolveSeedPath(), (summary) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('entity:sync-completed', summary);
    }
  });
  syncEngine.ensureSeededFromSnapshot();

  const initialSettings = database.getOverlaySettings();

  mainWindow = new BrowserWindow({
    width: initialSettings.compactMode ? 468 : 1360,
    height: initialSettings.compactMode ? 174 : 860,
    minWidth: initialSettings.compactMode ? 380 : 960,
    minHeight: initialSettings.compactMode ? 148 : 640,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: true,
    show: false,
    title: 'ENTITY — Dead by Daylight Meta Companion',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
    },
  });

  overlayController = new OverlayWindowController(mainWindow, database, (updated) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('entity:overlay-state-changed', updated);
    }
  });

  overlayController.applySettings();
  syncEngine.configureAutoSync(initialSettings.autoSyncIntervalMinutes);

  const devUrl = process.env.ENTITY_DEV_URL;
  if (devUrl) {
    void mainWindow.loadURL(devUrl);
  } else {
    void mainWindow.loadFile(path.join(app.getAppPath(), 'dist', 'index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
    if (initialSettings.alwaysOnTop) {
      mainWindow?.setAlwaysOnTop(true, 'screen-saver');
    }
    if (process.env.ENTITY_SELF_TEST === '1') {
      setTimeout(() => {
        try {
          const payload = syncEngine?.getBootstrapPayload();
          overlayController?.applySettings({ compactMode: true });
          overlayController?.applySettings({ compactMode: false });
          console.log(
            '[ENTITY_SELF_TEST_OK]',
            JSON.stringify({
              isAlwaysOnTop: mainWindow?.isAlwaysOnTop(),
              perks: payload?.perks.length,
              killers: payload?.killers.length,
              survivors: payload?.survivors.length,
              builds: payload?.builds.length,
            })
          );
          app.quit();
        } catch (err) {
          console.error('[ENTITY_SELF_TEST_ERR]', err);
          app.exit(1);
        }
      }, 1500);
      return;
    }
    // Kick off non-blocking background delta sync 2.5s after launch
    setTimeout(() => {
      void syncEngine?.runSync();
    }, 2500);
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });
}

function registerIpcHandlers(): void {
  ipcMain.handle('entity:bootstrap', () => {
    if (!syncEngine) throw new Error('SyncEngine not initialized');
    return syncEngine.getBootstrapPayload();
  });

  ipcMain.handle('entity:trigger-sync', async () => {
    if (!syncEngine) throw new Error('SyncEngine not initialized');
    return syncEngine.runSync();
  });

  ipcMain.handle('entity:generate-build', (_event, input: BuildGeneratorInput) => {
    if (!database) throw new Error('Database not initialized');
    return generateCoherentBuild(
      input,
      database.getAllPerks(),
      database.getAllKillers(),
      database.getAllSurvivors()
    );
  });

  ipcMain.handle(
    'entity:save-custom-build',
    (_event, build: Omit<MetaBuild, 'id' | 'updatedAt' | 'isUserCreated'>) => {
      if (!database) throw new Error('Database not initialized');
      return database.saveCustomBuild(build);
    }
  );

  ipcMain.handle('entity:delete-custom-build', (_event, buildId: string) => {
    if (!database) throw new Error('Database not initialized');
    return database.deleteCustomBuild(buildId);
  });

  ipcMain.handle(
    'entity:toggle-favorite',
    (_event, itemType: FavoriteRecord['itemType'], targetId: string) => {
      if (!database) throw new Error('Database not initialized');
      return database.toggleFavorite(itemType, targetId);
    }
  );

  ipcMain.handle('entity:global-search', (_event, query: string) => {
    if (!database) throw new Error('Database not initialized');
    return database.globalSearch(query);
  });

  ipcMain.handle('entity:update-overlay-settings', (_event, patch: Partial<OverlaySettings>) => {
    if (!database || !overlayController || !syncEngine) {
      throw new Error('Overlay controller not initialized');
    }
    const mergedCandidate = { ...database.getOverlaySettings(), ...patch };
    const validated = OverlaySettingsSchema.parse(mergedCandidate);
    const applied = overlayController.applySettings(validated);
    if (patch.autoSyncIntervalMinutes !== undefined) {
      syncEngine.configureAutoSync(applied.autoSyncIntervalMinutes);
    }
    return applied;
  });

  ipcMain.handle(
    'entity:window-control',
    (_event, action: 'minimize' | 'maximize' | 'close' | 'center') => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      if (action === 'minimize') mainWindow.minimize();
      else if (action === 'maximize') {
        if (mainWindow.isMaximized()) mainWindow.unmaximize();
        else mainWindow.maximize();
      } else if (action === 'center') mainWindow.center();
      else if (action === 'close') mainWindow.close();
    }
  );

  ipcMain.handle('entity:open-external-url', async (_event, url: string) => {
    if (typeof url === 'string' && url.startsWith('https://')) {
      await shell.openExternal(url);
    }
  });
}

const singleLock = app.requestSingleInstanceLock();
if (!singleLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    const storageDir = path.join(app.getPath('userData'), 'entity-data');
    assetCache = new LocalAssetDiskCache(storageDir);
    protocol.handle('entity-asset', async (request) => {
      const u = new URL(request.url);
      const primary = u.searchParams.get('u') ?? '';
      const fallback = u.searchParams.get('f') ?? undefined;
      const resolved = await assetCache?.resolveImage(primary, fallback);
      if (!resolved) {
        return new Response('Not found', { status: 404 });
      }
      return new Response(new Uint8Array(resolved.buffer), {
        status: 200,
        headers: {
          'Content-Type': resolved.contentType,
          'Cache-Control': 'public, max-age=604800',
        },
      });
    });

    registerIpcHandlers();
    createWindow();
  });

  app.on('will-quit', () => {
    overlayController?.dispose();
    syncEngine?.stopAutoSync();
    database?.close();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
