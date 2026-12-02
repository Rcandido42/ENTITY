import React, { useCallback, useEffect, useState } from 'react';
import type {
  AppRoute,
  BuildGeneratorInput,
  FavoriteRecord,
  InitialBootstrapPayload,
  MetaBuild,
  OverlaySettings,
} from '@shared/types';
import { getEntityApi } from './lib/ipc';
import { TitleBar } from './components/layout/TitleBar';
import { NavRail } from './components/layout/NavRail';
import { GlobalSearchDialog } from './components/ui/GlobalSearchDialog';
import { CompactOverlayHud } from './components/overlay/CompactOverlayHud';
import { HomeView } from './views/HomeView';
import { MetaBuildsView } from './views/MetaBuildsView';
import { PerksView } from './views/PerksView';
import { KillersView } from './views/KillersView';
import { SurvivorsView } from './views/SurvivorsView';
import { StatisticsView } from './views/StatisticsView';
import { BuildGeneratorView } from './views/BuildGeneratorView';
import { FavoritesView } from './views/FavoritesView';
import { SettingsView } from './views/SettingsView';

export function App() {
  const api = getEntityApi();
  const [data, setData] = useState<InitialBootstrapPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [route, setRoute] = useState<AppRoute>('home');
  const [focusedEntityId, setFocusedEntityId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const loadBootstrap = useCallback(async () => {
    setLoadError(null);
    try {
      const payload = await api.bootstrap();
      setData(payload);
    } catch (err) {
      setLoadError((err as Error).message || 'Não foi possível inicializar a base SQLite local.');
    }
  }, [api]);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  // Listen to Electron Main Process push events
  useEffect(() => {
    const offOverlay = api.onOverlayStateChanged((nextSettings) => {
      setData((prev) => (prev ? { ...prev, overlaySettings: nextSettings } : prev));
    });
    const offSync = api.onSyncCompleted(() => {
      void loadBootstrap();
    });
    return () => {
      offOverlay();
      offSync();
    };
  }, [api, loadBootstrap]);

  // Instant Ctrl+K / Cmd+K Global Search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavigate = useCallback((nextRoute: AppRoute, entityId?: string) => {
    setRoute(nextRoute);
    setFocusedEntityId(entityId ?? null);
  }, []);

  const handleTriggerSync = async () => {
    setData((prev) =>
      prev ? { ...prev, syncSummary: { ...prev.syncSummary, isSyncing: true } } : prev
    );
    try {
      const fresh = await api.triggerSync();
      setData(fresh);
    } catch {
      setData((prev) =>
        prev ? { ...prev, syncSummary: { ...prev.syncSummary, isSyncing: false } } : prev
      );
    }
  };

  const handleUpdateOverlay = async (patch: Partial<OverlaySettings>) => {
    const updated = await api.updateOverlaySettings(patch);
    setData((prev) => (prev ? { ...prev, overlaySettings: updated } : prev));
  };

  const handleToggleFavorite = async (
    itemType: FavoriteRecord['itemType'],
    targetId: string
  ) => {
    const nextFavs = await api.toggleFavorite(itemType, targetId);
    setData((prev) => (prev ? { ...prev, favorites: nextFavs } : prev));
  };

  const handleSaveCustomBuild = async (
    input: Omit<MetaBuild, 'id' | 'updatedAt' | 'isUserCreated'>
  ) => {
    const created = await api.saveCustomBuild(input);
    const refreshed = await api.bootstrap();
    setData(refreshed);
    return created;
  };

  const handleDeleteCustomBuild = async (buildId: string) => {
    await api.deleteCustomBuild(buildId);
    const refreshed = await api.bootstrap();
    setData(refreshed);
  };

  const handleGenerateBuild = (input: BuildGeneratorInput) => api.generateBuild(input);

  // Error Recovery State
  if (loadError) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg-void)] p-8">
        <div className="max-w-md space-y-3 rounded border border-[var(--border-crimson)] bg-[var(--bg-surface)] p-6">
          <h1 className="text-base font-semibold text-[var(--ink-primary)]">
            Falha ao inicializar dados da ENTITY
          </h1>
          <p className="text-xs leading-relaxed text-[var(--ink-secondary)]">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadBootstrap()}
            className="pressable rounded border border-[var(--border-crimson)] bg-[var(--crimson-core)] px-4 py-1.5 text-xs font-medium text-white"
          >
            Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  // Structural Skeleton State (No generic spinner)
  if (!data) {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden rounded-md border border-[var(--border-hairline)] bg-[var(--bg-void)]">
        <div className="h-11 border-b border-[var(--border-hairline)] bg-[var(--bg-rail)]" />
        <div className="flex flex-1">
          <div className="w-52 border-r border-[var(--border-hairline)] bg-[var(--bg-rail)] p-3 space-y-2">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div
                key={idx}
                className="h-8 animate-pulse rounded bg-[var(--bg-surface)]"
              />
            ))}
          </div>
          <div className="flex-1 p-6 space-y-4">
            <div className="h-8 w-64 animate-pulse rounded bg-[var(--bg-surface)]" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-56 animate-pulse rounded bg-[var(--bg-surface)]" />
              <div className="h-56 animate-pulse rounded bg-[var(--bg-surface)]" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Compact In-Game Floating Overlay Mode
  if (data.overlaySettings.compactMode) {
    return (
      <CompactOverlayHud
        overlay={data.overlaySettings}
        builds={data.builds}
        perks={data.perks}
        killers={data.killers}
        onUpdateOverlay={(patch) => void handleUpdateOverlay(patch)}
      />
    );
  }

  return (
    <div
      style={{ opacity: data.overlaySettings.opacity }}
      className="fog-grain relative flex h-full w-full flex-col overflow-hidden rounded-md border border-[var(--border-strong)] bg-[var(--bg-void)]"
    >
      <TitleBar
        overlay={data.overlaySettings}
        sync={data.syncSummary}
        onOpenSearch={() => setSearchOpen(true)}
        onTriggerSync={() => void handleTriggerSync()}
        onUpdateOverlay={(patch) => void handleUpdateOverlay(patch)}
        onWindowControl={(action) => void api.windowControl(action)}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <NavRail
          activeRoute={route}
          favoritesCount={data.favorites.length}
          perksCount={data.perks.length}
          onSelectRoute={(r) => handleNavigate(r)}
        />

        <main className="min-w-0 flex-1 overflow-hidden bg-[var(--bg-void)]/90">
          {route === 'home' && (
            <HomeView
              perks={data.perks}
              builds={data.builds}
              shrine={data.shrine}
              patches={data.patches}
              statsPeriods={data.statsPeriods}
              syncSummary={data.syncSummary}
              overlay={data.overlaySettings}
              onNavigate={handleNavigate}
              onPinHudBuild={(buildId) =>
                void handleUpdateOverlay({ activeHudBuildId: buildId })
              }
              onOpenExternal={(url) => void api.openExternalUrl(url)}
            />
          )}

          {route === 'builds' && (
            <MetaBuildsView
              builds={data.builds}
              perks={data.perks}
              killers={data.killers}
              survivors={data.survivors}
              favorites={data.favorites}
              overlay={data.overlaySettings}
              focusedEntityId={focusedEntityId}
              onToggleFavorite={(t, id) => void handleToggleFavorite(t, id)}
              onDeleteCustomBuild={(id) => void handleDeleteCustomBuild(id)}
              onPinHudBuild={(buildId) =>
                void handleUpdateOverlay({ activeHudBuildId: buildId })
              }
              onNavigate={handleNavigate}
            />
          )}

          {route === 'perks' && (
            <PerksView
              perks={data.perks}
              favorites={data.favorites}
              focusedEntityId={focusedEntityId}
              onToggleFavorite={(t, id) => void handleToggleFavorite(t, id)}
              onNavigate={handleNavigate}
              onOpenExternal={(url) => void api.openExternalUrl(url)}
            />
          )}

          {route === 'killers' && (
            <KillersView
              killers={data.killers}
              perks={data.perks}
              addons={data.addons}
              builds={data.builds}
              favorites={data.favorites}
              overlay={data.overlaySettings}
              focusedEntityId={focusedEntityId}
              onToggleFavorite={(t, id) => void handleToggleFavorite(t, id)}
              onPinHudKiller={(killerId) =>
                void handleUpdateOverlay({ activeHudKillerId: killerId })
              }
              onNavigate={handleNavigate}
            />
          )}

          {route === 'survivors' && (
            <SurvivorsView
              survivors={data.survivors}
              perks={data.perks}
              builds={data.builds}
              favorites={data.favorites}
              focusedEntityId={focusedEntityId}
              onToggleFavorite={(t, id) => void handleToggleFavorite(t, id)}
              onNavigate={handleNavigate}
            />
          )}

          {route === 'statistics' && (
            <StatisticsView
              periods={data.statsPeriods}
              shrine={data.shrine}
              onNavigate={handleNavigate}
              onOpenExternal={(url) => void api.openExternalUrl(url)}
            />
          )}

          {route === 'generator' && (
            <BuildGeneratorView
              perks={data.perks}
              killers={data.killers}
              survivors={data.survivors}
              onGenerate={handleGenerateBuild}
              onSaveBuild={handleSaveCustomBuild}
              onPinHudBuild={(buildId) =>
                void handleUpdateOverlay({ activeHudBuildId: buildId })
              }
              onNavigate={handleNavigate}
            />
          )}

          {route === 'favorites' && (
            <FavoritesView
              favorites={data.favorites}
              builds={data.builds}
              perks={data.perks}
              killers={data.killers}
              survivors={data.survivors}
              overlay={data.overlaySettings}
              onToggleFavorite={(t, id) => void handleToggleFavorite(t, id)}
              onPinHudBuild={(buildId) =>
                void handleUpdateOverlay({ activeHudBuildId: buildId })
              }
              onPinHudKiller={(killerId) =>
                void handleUpdateOverlay({ activeHudKillerId: killerId })
              }
              onNavigate={handleNavigate}
            />
          )}

          {route === 'settings' && (
            <SettingsView
              overlay={data.overlaySettings}
              syncSummary={data.syncSummary}
              onUpdateOverlay={(patch) => void handleUpdateOverlay(patch)}
              onTriggerSync={() => void handleTriggerSync()}
            />
          )}
        </main>
      </div>

      <GlobalSearchDialog
        open={searchOpen}
        perks={data.perks}
        killers={data.killers}
        survivors={data.survivors}
        builds={data.builds}
        onClose={() => setSearchOpen(false)}
        onNavigateEntity={handleNavigate}
      />
    </div>
  );
}
