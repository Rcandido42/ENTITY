import { BrowserWindow, globalShortcut, screen } from 'electron';
import type { OverlaySettings } from '../../shared/types';
import { EntityDatabase } from '../db/sqliteClient';

interface WindowBounds {
  x?: number;
  y?: number;
  width: number;
  height: number;
}

const COMPACT_BOUNDS_DEFAULT = (): WindowBounds => {
  const primary = screen.getPrimaryDisplay().workArea;
  return {
    width: 468,
    height: 174,
    x: primary.x + primary.width - 488,
    y: primary.y + 24,
  };
};

const EXPANDED_BOUNDS_DEFAULT = (): WindowBounds => ({
  width: 1360,
  height: 860,
});

export class OverlayWindowController {
  private win: BrowserWindow;
  private db: EntityDatabase;
  private expandedBounds: WindowBounds;
  private compactBounds: WindowBounds;
  private onNotifyRenderer: (settings: OverlaySettings) => void;

  constructor(
    win: BrowserWindow,
    db: EntityDatabase,
    onNotifyRenderer: (settings: OverlaySettings) => void
  ) {
    this.win = win;
    this.db = db;
    this.onNotifyRenderer = onNotifyRenderer;
    this.expandedBounds = this.db.getMeta<WindowBounds>('bounds_expanded', EXPANDED_BOUNDS_DEFAULT());
    this.compactBounds = this.db.getMeta<WindowBounds>('bounds_compact', COMPACT_BOUNDS_DEFAULT());

    this.win.on('moved', () => this.persistCurrentBounds());
    this.win.on('resized', () => this.persistCurrentBounds());
  }

  private persistCurrentBounds(): void {
    if (this.win.isDestroyed() || this.win.isMinimized() || this.win.isMaximized()) return;
    const settings = this.db.getOverlaySettings();
    const b = this.win.getBounds();
    if (settings.compactMode) {
      this.compactBounds = b;
      this.db.setMeta('bounds_compact', b);
    } else {
      this.expandedBounds = b;
      this.db.setMeta('bounds_expanded', b);
    }
  }

  public applySettings(nextPatch?: Partial<OverlaySettings>): OverlaySettings {
    const prev = this.db.getOverlaySettings();
    const settings = nextPatch ? this.db.saveOverlaySettings(nextPatch) : prev;
    const modeChanged = nextPatch?.compactMode !== undefined && nextPatch.compactMode !== prev.compactMode;

    if (this.win.isDestroyed()) return settings;

    // 1. Always-on-top using 'screen-saver' level for Windows Borderless Windowed game compatibility (100% EAC-safe standard Win32 z-order)
    if (settings.alwaysOnTop) {
      this.win.setAlwaysOnTop(true, 'screen-saver');
    } else {
      this.win.setAlwaysOnTop(false);
    }

    // 2. Configurable window opacity
    const clampedOpacity = Math.max(0.35, Math.min(1, settings.opacity));
    this.win.setOpacity(clampedOpacity);

    // 3. Compact vs Expanded window posture
    if (modeChanged) {
      if (settings.compactMode) {
        if (this.win.isMaximized()) this.win.unmaximize();
        this.win.setMinimumSize(380, 148);
        this.win.setBounds(this.compactBounds, true);
      } else {
        this.win.setMinimumSize(960, 640);
        this.win.setBounds(this.expandedBounds, true);
      }
    } else if (!nextPatch) {
      // Initial boot sizing
      if (settings.compactMode) {
        this.win.setMinimumSize(380, 148);
        this.win.setBounds(this.compactBounds, false);
      } else {
        this.win.setMinimumSize(960, 640);
      }
    }

    // 4. Lock Position & Optional Click-Through Ghost HUD
    this.win.setMovable(!settings.lockedPosition);
    this.win.setResizable(!settings.lockedPosition);

    const shouldClickThrough = settings.lockedPosition && settings.clickThroughWhenLocked;
    if (shouldClickThrough) {
      this.win.setIgnoreMouseEvents(true, { forward: true });
    } else {
      this.win.setIgnoreMouseEvents(false);
    }

    // 5. Re-register global hotkeys cleanly
    this.registerShortcuts(settings);

    this.onNotifyRenderer(settings);
    return settings;
  }

  public registerShortcuts(settings: OverlaySettings): void {
    globalShortcut.unregisterAll();

    const safeRegister = (accel: string, fn: () => void) => {
      if (!accel || accel.trim().length < 2) return;
      try {
        globalShortcut.register(accel, fn);
      } catch {
        // Ignore invalid accelerator syntax gracefully
      }
    };

    safeRegister(settings.toggleShortcut, () => {
      if (this.win.isDestroyed()) return;
      if (this.win.isVisible() && !this.win.isMinimized()) {
        this.win.hide();
      } else {
        this.win.showInactive();
        if (settings.alwaysOnTop) {
          this.win.setAlwaysOnTop(true, 'screen-saver');
        }
      }
    });

    safeRegister(settings.compactShortcut, () => {
      const cur = this.db.getOverlaySettings();
      this.applySettings({ compactMode: !cur.compactMode });
    });

    safeRegister(settings.lockShortcut, () => {
      const cur = this.db.getOverlaySettings();
      this.applySettings({ lockedPosition: !cur.lockedPosition });
    });
  }

  public dispose(): void {
    globalShortcut.unregisterAll();
  }
}
