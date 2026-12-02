import type {
  BuildGeneratorInput,
  EntityIpcApi,
  FavoriteRecord,
  MetaBuild,
  OverlaySettings,
} from '@shared/types';

declare global {
  interface Window {
    entityApi?: EntityIpcApi;
  }
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Falha de comunicação (${res.status})`);
  return res.json() as Promise<T>;
}

const webBridgeFallback: EntityIpcApi = {
  bootstrap: async () => {
    const res = await fetch('/__entity_api/bootstrap');
    if (!res.ok) throw new Error('Falha ao carregar base de dados local');
    return res.json();
  },
  triggerSync: () => postJson('/__entity_api/sync', {}),
  generateBuild: (input: BuildGeneratorInput) => postJson('/__entity_api/generate-build', input),
  saveCustomBuild: (build: Omit<MetaBuild, 'id' | 'updatedAt' | 'isUserCreated'>) =>
    postJson('/__entity_api/save-build', build),
  deleteCustomBuild: (buildId: string) => postJson('/__entity_api/delete-build', { buildId }),
  toggleFavorite: (itemType: FavoriteRecord['itemType'], targetId: string) =>
    postJson('/__entity_api/favorite', { itemType, targetId }),
  globalSearch: async (query: string) => {
    const res = await fetch(`/__entity_api/search?q=${encodeURIComponent(query)}`);
    return res.json();
  },
  updateOverlaySettings: (patch: Partial<OverlaySettings>) => postJson('/__entity_api/overlay', patch),
  windowControl: async () => {},
  openExternalUrl: async (url: string) => {
    if (url.startsWith('https://')) {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  },
  onOverlayStateChanged: () => () => {},
  onSyncCompleted: () => () => {},
};

export function getEntityApi(): EntityIpcApi {
  return window.entityApi ?? webBridgeFallback;
}

export function isElectronRuntime(): boolean {
  return Boolean(window.entityApi);
}
