# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Electron 35 + React 19 + TypeScript + Vite + Tailwind CSS v4 + GSAP (`@gsap/react`) + Node built-in SQLite (`node:sqlite` in Electron Main Process) — chosen from the brief's Electron vs Tauri evaluation for reliable Windows Borderless Windowed overlay z-order (`screen-saver` level), native OS click-through (`setIgnoreMouseEvents` with `forward: true`), global hotkeys, frameless opacity control, and zero anti-cheat intrusion.

## Users

Windows PC *Dead by Daylight* players (both Survivor — Solo Queue and SWF — and Killer players across beginner to high-MMR competitive play) who need instant, mid-session access to meta builds, perk synergies, killer powers/add-ons, patch changes, and verified meta statistics without alt-tabbing out of the trial or lobby.

## Product Purpose

ENTITY is a desktop companion and non-intrusive floating Windows overlay for *Dead by Daylight*. It unifies live game catalog data, verified official statistics, patch balance tracking, curated meta builds, and a synergy-aware build generator into one fast, trustworthy analytical instrument usable both as a full desktop workspace and as a compact/locked HUD over Borderless Windowed gameplay.

## Positioning

Unlike static community wikis or ad-heavy web tier lists, ENTITY pairs a native Windows always-on-top / click-through overlay with an automated multi-source sync engine that strictly separates verified statistical telemetry (Behaviour Interactive official data releases and NightLight live Shrine tiers) from editorial meta recommendations — never fabricating pick or win rates when public data is absent.

## Operating Context

- Runs alongside *Dead by Daylight* on Windows in **Borderless Windowed** mode (standard Win32 DWM topmost composition; never hooks DXGI, never reads game memory, never modifies game files, and never interferes with Easy Anti-Cheat).
- Operated in two physical postures: **Expanded Workspace** between trials/in lobby (deep filtering, charts, build generation, killer/survivor study) and **Compact Overlay / Locked HUD** mid-trial (glanceable 4-perk strip, active killer counter-intel, global hotkey toggle, adjustable opacity, click-through lock).
- Ambient lighting: dim or dark gaming rooms where high-glare white surfaces or neon outer glows cause eye strain over multi-hour sessions.

## Capabilities and Constraints

- **Nine Core Surfaces:** Home, Meta Builds (Survivor, Killer, Solo Queue, SWF, Competitive, Beginner, Specialized), Perk Database (327+ perks), Killer Database (45+ killers with powers, add-ons, strategies, strengths/weaknesses), Survivor Database (55+ survivors with teachables, Solo/SWF builds), Meta Statistics (period comparisons, MMR splits), Build Generator (synergy-scored 4-perk loadouts with explanations), Favorites, and Settings, plus Global Search (`Ctrl+K`).
- **Automated Meta Sync & Local Cache:** Background and manual synchronization against verified public endpoints (`dbd.tricky.lol/api` for live perks/characters/powers/add-ons, Steam `ISteamNews` official Behaviour Interactive feed for patch notes and balance mentions, `api.nightlight.gg/v1/shrine` for live Shrine & usage tiers, and Behaviour Interactive official published statistical releases), persisted in local SQLite with offline fallback and explicit source provenance.
- **Strict Terms & Anti-Fabrication Policy:** Respects `robots.txt` (`dbdvault.com` `/api/` disallow and `nightlight.gg` `/api/v1/user/` disallow — zero prohibited scraping). Never invents statistics; clearly communicates coverage boundaries when individual perk/character telemetry is unpublished.
- **Anti-Cheat Safety:** Zero DLL injection, zero process inspection, zero game file modification; honest disclosure regarding Exclusive Fullscreen limitations.

## Brand Commitments

- **Name:** ENTITY.
- **Palette & Atmosphere:** Deep obsidian/off-black (`#09090B`) and charcoal (`#111115`) surfaces, restrained dried-crimson accent (`#9F1D24`), ash-white typography (`#E4E4E8`). Minimalist, forensic, sophisticated, and subtly eerie — an analytical instrument forged inside The Fog rather than a copy of Dead by Daylight's distressed grunge menus.
- **Explicit Visual Bans:** No excessive red, no gratuitous gradients, no heavy glassmorphism, no emoji substitutes for icons, no generic uniform card grids, no placeholder text, and no dead/non-functional buttons.

## Evidence on Hand

- Live verified public JSON endpoints:
  - `https://dbd.tricky.lol/api/perks` (327 perks with tunables, categories, teachables)
  - `https://dbd.tricky.lol/api/characters` (100 characters — Survivors & Killers up to Chapter 43 / Terrifier)
  - `https://dbd.tricky.lol/api/items` (45 Killer powers + Survivor items)
  - `https://dbd.tricky.lol/api/addons` (966 Killer power & Survivor item add-ons)
  - `https://api.nightlight.gg/v1/shrine` (Live Shrine of Secrets Week 633+ with usage tiers)
  - `https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=381210&feeds=steam_community_announcements` (Official Behaviour Interactive Patch Notes & Developer Updates through 10.3.1)
  - Official Behaviour Interactive Statistical Releases (`Jan–Mar 2025`, `Sep 2025–Feb 2026`, `Jan–Jun 2026 Regional Global`) verified directly from official BHVR announcements.
  - Official high-DPI artwork via `https://deadbydaylight.wiki.gg/images/` and `https://cdn.nightlight.gg/img/` with local asset caching and bespoke geometric diamond/portrait fallbacks.

## Product Principles

1. **Forensic Honesty Over Fabricated Precision:** Every metric displays its exact source, date window, and classification (`Official BHVR Telemetry`, `Live NightLight Shrine`, or `Editorial Meta Analysis`). Missing public numbers are stated plainly, never invented.
2. **Zero-Friction Mid-Trial Operation:** Global hotkeys, instant search, compact HUD mode, and click-through position locking ensure the tool serves gameplay without stealing focus or violating anti-cheat boundaries.
3. **Restrained Tactical Craft:** Hierarchy comes from typographic precision, hairlines, tabular numerals, and deliberate negative space — reserving crimson strictly for active state, lethal thresholds, and high-priority signals.
4. **Offline-Resilient Architecture:** Local SQLite persistence and background delta synchronization keep the entire database instantaneous even when external endpoints are unreachable.
