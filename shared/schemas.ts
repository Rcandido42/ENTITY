import { z } from 'zod';

export const TrickyPerkSchema = z.object({
  name: z.string(),
  description: z.string().default(''),
  role: z.enum(['survivor', 'killer']),
  categories: z.array(z.string()).nullable().optional(),
  character: z.union([z.number(), z.string()]).nullable().optional(),
  tunables: z
    .record(z.string(), z.array(z.union([z.string(), z.number()])))
    .nullable()
    .optional(),
  teachable: z.number().nullable().optional(),
  image: z.string().nullable().optional(),
});

export const TrickyCharacterSchema = z.object({
  id: z.string(),
  name: z.string(),
  role: z.enum(['survivor', 'killer']),
  difficulty: z.string().nullable().optional(),
  gender: z.string().nullable().optional(),
  height: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  story: z.string().nullable().optional(),
  image: z.string().nullable().optional(),
  tunables: z.record(z.string(), z.union([z.number(), z.string()])).nullable().optional(),
  item: z.string().nullable().optional(),
  perks: z.array(z.string()).nullable().optional(),
});

export const TrickyAddonSchema = z.object({
  type: z.string().nullable().optional(),
  item_type: z.string().nullable().optional(),
  parents: z.array(z.string()).nullable().optional(),
  name: z.string(),
  description: z.string().nullable().optional(),
  role: z.enum(['survivor', 'killer']).nullable().optional(),
  bloodweb: z.number().nullable().optional(),
  rarity: z.string().nullable().optional(),
  image: z.string().nullable().optional(),
});

export const TrickyItemSchema = z.object({
  type: z.string().nullable().optional(),
  item_type: z.string().nullable().optional(),
  name: z.string(),
  description: z.string().nullable().optional(),
  role: z.string().nullable().optional(),
  rarity: z.string().nullable().optional(),
  image: z.string().nullable().optional(),
});

export const NightlightShrineSchema = z.object({
  status: z.string(),
  data: z.object({
    start: z.string(),
    end: z.string(),
    week: z.number(),
    perks: z.array(
      z.object({
        id: z.number(),
        bloodpoints: z.number(),
        shards: z.number(),
        name: z.string(),
        image: z.string().optional().default(''),
        character: z.string().optional().default(''),
        usage_tier: z.string().optional().default('average'),
      })
    ),
  }),
});

export const SteamNewsSchema = z.object({
  appnews: z.object({
    appid: z.number(),
    newsitems: z.array(
      z.object({
        gid: z.string(),
        title: z.string(),
        url: z.string(),
        date: z.number(),
        contents: z.string().default(''),
      })
    ),
  }),
});

export const OverlaySettingsSchema = z.object({
  alwaysOnTop: z.boolean(),
  compactMode: z.boolean(),
  lockedPosition: z.boolean(),
  clickThroughWhenLocked: z.boolean(),
  opacity: z.number().min(0.35).max(1),
  toggleShortcut: z.string().min(2),
  compactShortcut: z.string().min(2),
  lockShortcut: z.string().min(2),
  autoSyncIntervalMinutes: z.number().min(5).max(360),
  activeHudBuildId: z.string().nullable(),
  activeHudKillerId: z.string().nullable(),
});
