import { contextBridge, ipcRenderer } from 'electron';
import type {
  BuildGeneratorInput,
  EntityIpcApi,
  FavoriteRecord,
  MetaBuild,
  OverlaySettings,
  SyncSummary,
} from '../shared/types';

const api: EntityIpcApi = {
  bootstrap: () => ipcRenderer.invoke('entity:bootstrap'),
  triggerSync: () => ipcRenderer.invoke('entity:trigger-sync'),
  generateBuild: (input: BuildGeneratorInput) => ipcRenderer.invoke('entity:generate-build', input),
  saveCustomBuild: (build: Omit<MetaBuild, 'id' | 'updatedAt' | 'isUserCreated'>) =>
    ipcRenderer.invoke('entity:save-custom-build', build),
  deleteCustomBuild: (buildId: string) => ipcRenderer.invoke('entity:delete-custom-build', buildId),
  toggleFavorite: (itemType: FavoriteRecord['itemType'], targetId: string) =>
    ipcRenderer.invoke('entity:toggle-favorite', itemType, targetId),
  globalSearch: (query: string) => ipcRenderer.invoke('entity:global-search', query),
  updateOverlaySettings: (patch: Partial<OverlaySettings>) =>
    ipcRenderer.invoke('entity:update-overlay-settings', patch),
  windowControl: (action: 'minimize' | 'maximize' | 'close' | 'center') =>
    ipcRenderer.invoke('entity:window-control', action),
  openExternalUrl: (url: string) => ipcRenderer.invoke('entity:open-external-url', url),
  onOverlayStateChanged: (cb: (settings: OverlaySettings) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, settings: OverlaySettings) => cb(settings);
    ipcRenderer.on('entity:overlay-state-changed', handler);
    return () => ipcRenderer.removeListener('entity:overlay-state-changed', handler);
  },
  onSyncCompleted: (cb: (summary: SyncSummary) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, summary: SyncSummary) => cb(summary);
    ipcRenderer.on('entity:sync-completed', handler);
    return () => ipcRenderer.removeListener('entity:sync-completed', handler);
  },
};

contextBridge.exposeInMainWorld('entityApi', api);
