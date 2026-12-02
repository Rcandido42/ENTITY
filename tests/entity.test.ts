import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { EntityDatabase } from '../electron/db/sqliteClient';
import { MetaSyncEngine } from '../electron/sync/syncEngine';
import { generateCoherentBuild } from '../electron/generator/buildGenerator';
import { OverlaySettingsSchema } from '../shared/schemas';

describe('ENTITY Core Architecture & Meta System', () => {
  let tmpDir: string;
  let db: EntityDatabase;
  let sync: MetaSyncEngine;

  beforeAll(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'entity-test-'));
    db = new EntityDatabase(tmpDir);
    sync = new MetaSyncEngine(db, path.resolve('electron/data/seed-snapshot.json'));
    sync.ensureSeededFromSnapshot();
  });

  afterAll(() => {
    db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('seeds full verified Dead by Daylight catalog into SQLite', () => {
    const payload = sync.getBootstrapPayload();
    expect(payload.perks.length).toBeGreaterThanOrEqual(300);
    expect(payload.killers.length).toBeGreaterThanOrEqual(40);
    expect(payload.survivors.length).toBeGreaterThanOrEqual(50);
    expect(payload.addons.length).toBeGreaterThanOrEqual(900);
    expect(payload.shrine).not.toBeNull();
    expect(payload.patches.length).toBeGreaterThan(5);
  });

  it('interpolates all {Tunable...}, {Keyword...}, and {Input...} placeholders in perk descriptions', () => {
    const perks = db.getAllPerks();
    const rawLeftovers = perks.filter((p) => /\{(Tunable|Keyword|Input)\./i.test(p.descriptionHtml));
    expect(rawLeftovers.length).toBe(0);
  });

  it('validates that every curated Meta Build references 4 valid existing perks', () => {
    const perkIds = new Set(db.getAllPerks().map((p) => p.id));
    const builds = db.getAllBuilds();
    expect(builds.length).toBeGreaterThanOrEqual(12);

    for (const b of builds) {
      expect(b.perkIds).toHaveLength(4);
      const unique = new Set(b.perkIds);
      expect(unique.size).toBe(4);
      for (const pid of b.perkIds) {
        expect(perkIds.has(pid), `Missing perkId "${pid}" in build "${b.id}"`).toBe(true);
      }
    }
  });

  it('generates coherent Survivor builds without stacking incompatible Exhaustion perks', () => {
    const perks = db.getAllPerks();
    const killers = db.getAllKillers();
    const survivors = db.getAllSurvivors();

    for (let seed = 0; seed < 6; seed++) {
      const generated = generateCoherentBuild(
        {
          role: 'survivor',
          characterId: 'Feng_Min',
          playstyle: 'chase',
          objective: 'looping fast vaults exhaustion',
          seedOffset: seed,
        },
        perks,
        killers,
        survivors
      );

      expect(generated.perks).toHaveLength(4);
      expect(new Set(generated.perks.map((p) => p.id)).size).toBe(4);

      const exhaustionActivators = generated.perks.filter(
        (p) =>
          p.isExhaustion &&
          p.id !== 'Vigil' &&
          !p.descriptionText.toLowerCase().includes('recover from the exhausted')
      );
      expect(exhaustionActivators.length).toBeLessThanOrEqual(1);
    }
  });

  it('avoids M1-only perks when generating a Killer build for The Nurse', () => {
    const perks = db.getAllPerks();
    const killers = db.getAllKillers();
    const survivors = db.getAllSurvivors();

    const nurseBuild = generateCoherentBuild(
      {
        role: 'killer',
        characterId: 'The_Nurse',
        playstyle: 'aura_snowball',
        objective: 'aura reading blink pressure',
        seedOffset: 0,
      },
      perks,
      killers,
      survivors
    );

    const ids = nurseBuild.perks.map((p) => p.id);
    expect(ids).not.toContain('Bamboozle');
    expect(ids).not.toContain('Surge');
  });

  it('persists custom builds, favorites, global search, and overlay settings cleanly', () => {
    const created = db.saveCustomBuild({
      name: 'Teste Tático SQLite',
      role: 'survivor',
      categories: ['survivor', 'specialized'],
      perkIds: ['WindowsOfOpportunity', 'Lithe', 'Resilience', 'Deja_Vu'],
      recommendedCharacterIds: ['Feng_Min'],
      playstyle: 'Chase',
      objective: 'Test',
      rating: 4.8,
      tier: 'S',
      synergyBreakdown: 'Sinergia validada.',
      perkRoles: ['Info', 'Exhaustion', 'Vault', 'Gen'],
      sourceName: 'Teste',
      classification: 'editorial',
      patchTarget: '10.3.1',
    });

    expect(db.getFavorites().some((f) => f.targetId === created.id)).toBe(true);

    const searchRes = db.globalSearch('Pain Resonance');
    expect(searchRes.perks.some((p) => p.id === 'K26P02')).toBe(true);

    const updatedSettings = db.saveOverlaySettings({ opacity: 0.85, compactMode: true });
    expect(OverlaySettingsSchema.safeParse(updatedSettings).success).toBe(true);
    expect(updatedSettings.opacity).toBe(0.85);
    expect(updatedSettings.compactMode).toBe(true);

    expect(db.deleteCustomBuild(created.id)).toBe(true);
  });
});
