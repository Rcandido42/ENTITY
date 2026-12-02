---
name: ENTITY — Dead by Daylight Meta Companion
description: Forensic dark-mode tactical telemetry instrument and Windows overlay for Dead by Daylight.
colors:
  crimson-core: "#A61B26"
  crimson-bright: "#CE2835"
  steel-broad: "#5C7E9E"
  amber-shrine: "#D48A29"
  emerald-ok: "#2E9E6B"
  bg-void: "#09090C"
  bg-rail: "#0E0E13"
  bg-surface: "#121218"
  bg-elevated: "#181820"
  ink-primary: "#E8E8EC"
  ink-secondary: "#A0A0AE"
  ink-tertiary: "#7D7D8C"
typography:
  headline:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
  subhead:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.35
  body:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.55
  caption:
    fontFamily: "Archivo, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Chivo Mono, ui-monospace, Cascadia Code, monospace"
    fontSize: "0.625rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.04em"
  micro:
    fontFamily: "Chivo Mono, ui-monospace, Cascadia Code, monospace"
    fontSize: "9px"
    fontWeight: 600
    lineHeight: 1.15
rounded:
  sm: "4px"
  md: "6px"
spacing:
  xs: "6px"
  sm: "10px"
  md: "16px"
  lg: "24px"
components:
  button-primary:
    backgroundColor: "{colors.crimson-core}"
    textColor: "#FFFFFF"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
  button-primary-hover:
    backgroundColor: "{colors.crimson-bright}"
  button-ghost:
    backgroundColor: "{colors.bg-surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.sm}"
    padding: "6px 12px"
---

# Design System: ENTITY — Dead by Daylight Meta Companion

## Overview

**Creative North Star: "The Forensic Trial Instrument"**

ENTITY treats *Dead by Daylight* meta analysis as a high-precision darkroom instrument rather than a distressed horror fan site. Operating in dimly lit gaming rooms alongside Borderless Windowed trials, the interface prioritizes low-glare obsidian and cold charcoal layers, 1px structural hairlines, tabular numerical discipline, and immediate master-detail inspection without modal clutter.

Every visual element carries operational meaning: provenance badges explicitly separate Behaviour Interactive official statistical telemetry from NightLight community Shrine tiers and editorial curation, while the signature 45-degree rotated Diamond Crucible mirrors Dead by Daylight's native perk lattice without imitating the game's grunge UI textures.

**Key Characteristics:**
- Off-black obsidian ground (`#09090C`) paired with stepped cold charcoal panes and 1px translucent hairlines.
- Restrained dried-crimson accent (`#A61B26` / `#CE2835`) reserved strictly for active states, S-Tier rings, and lethal kill-rate bars.
- Self-hosted variable `Archivo` + `Chivo Mono` pairing with tabular numerals across all telemetry.
- Ruled master-detail workspaces and a collapsible Compact In-Game HUD (`468x174`) over Borderless Windowed gameplay.

## Colors

A restrained darkroom palette anchored in cool obsidian neutrals with dried crimson as the primary operational signal and calibrated analytical series colors for MMR and source differentiation.

### Primary
- **Dried Sacrificial Crimson** (`#A61B26` core / `#CE2835` active highlight): Used exclusively for primary actions, active navigation indicators, S-Tier diamond borders, and High MMR Kill Rate bars.

### Secondary
- **Broad MMR Steel** (`#5C7E9E`): Differentiates Broad MMR (`500+`) series bars and editorial provenance markers from High MMR crimson data.

### Tertiary
- **Shrine Amber** (`#D48A29`): Marks NightLight Shrine of Secrets rotation telemetry and active sync states.
- **Verification Emerald** (`#2E9E6B`): Confirms passive EAC-safe status, online source health, and positive escape-rate deltas.

### Neutral
- **Obsidian Void** (`#09090C`): Primary canvas background, avoiding pure `#000000` halation.
- **Cold Rail Charcoal** (`#0E0E13`): Frameless window titlebar and left navigation rail.
- **Inspection Surface** (`#121218`) & **Elevated Row** (`#181820`): Analytical panes and active master-list selections.
- **Ash Primary Ink** (`#E8E8EC`), **Fog Secondary Ink** (`#A0A0AE`), & **Slate Metadata Ink** (`#7D7D8C`): Calibrated text hierarchy meeting WCAG AA contrast on obsidian surfaces.

### Named Rules
**The Restrained Crimson Rule.** Crimson occupies less than 8% of any screen; using red for large container fills or decorative background gradients is prohibited.

**The Honest Provenance Rule.** Official Behaviour Interactive statistics, NightLight community tiers, and editorial recommendations never share an unlabeled badge color.

## Typography

**Display & Body Font:** Archivo Variable (with system sans fallback)
**Label/Mono Font:** Chivo Mono Variable (with Cascadia Code / monospace fallback)

**Character:** Crisp neo-grotesque geometry for dense perk mechanics paired with a disciplined technical monospace that keeps percentages, patch numbers, speeds (`4.6 m/s`), and hotkeys (`Alt+E`) vertically aligned.

### Hierarchy
- **Headline** (`600`, `1.125rem–1.25rem`, `1.25`): View titles and inspected Killer/Survivor/Perk names.
- **Title** (`600`, `0.8125rem–0.875rem`, `1.4`): Section headers and build row titles.
- **Body** (`400`, `0.75rem`, `1.55`, max `70ch`): Interpolated perk descriptions, tactical strategies, and methodology disclosures.
- **Label** (`500`, `0.625rem–0.6875rem`, `0.04em` tracking): Tabular percentages, patch identifiers, rarity badges, and keyboard accelerators.

### Named Rules
**The Tabular Telemetry Rule.** Every metric, percentage, movement speed, terror radius, and patch code sets `font-variant-numeric: tabular-nums` in `Chivo Mono`.

## Layout

ENTITY operates in two window postures:
1. **Expanded Workspace (`1360x860`, min `960x640`):** Frameless `44px` top titlebar, fixed `208px` left vertical navigation rail (9 routes), and 12-column master-detail workspace split by `1px` hairlines (`5/7` or `4/8` column ratios).
2. **Compact Overlay HUD (`468x174`):** Single frameless strip showing the active 4-perk diamond row or opponent Killer counter-intel (`m/s`, Terror Radius, primary counterplay) for mid-trial Borderless Windowed reference.

## Elevation & Depth

Depth is communicated primarily through stepped tonal charcoal surfaces (`#09090C` → `#0E0E13` → `#121218` → `#181820`) and `1px` translucent hairlines (`rgba(255,255,255,0.075)`), reserving soft dark shadows strictly for floating overlays (`GlobalSearchDialog` and `CompactOverlayHud`).

### Shadow Vocabulary
- **Floating Command Dialog** (`box-shadow: 0 24px 64px rgba(0,0,0,0.78)`): Separates the `Ctrl+K` global search dialog from the underlying workspace.
- **Selected Diamond Focus** (`box-shadow: 0 4px 16px rgba(166,27,38,0.32)`): Highlights the currently inspected perk inside the 45-degree Diamond Crucible.

### Named Rules
**The Hairline Division Rule.** Adjacent panes divide via `1px` structural borders rather than nested drop-shadowed cards.

## Shapes

- **Tight Technical Corners (`4px`–`6px`):** Controls, badges, portraits, and panels use crisp `4px` radii suited to a desktop analytical tool.
- **45-Degree Rotated Perk Diamonds:** Perk icons sit inside `45deg` rotated square frames with counter-rotated (`-45deg`) artwork, honoring Dead by Daylight's unmistakable perk silhouette.

## Components

### Buttons
- **Shape:** Crisp technical corners (`4px`).
- **Primary:** Dried Crimson (`#A61B26`) fill with white label and `1px` crimson border; shifts to `#CE2835` on hover and `scale(0.97)` on `:active` (`140ms cubic-bezier(0.23, 1, 0.32, 1)`).
- **Secondary / Ghost:** Charcoal surface (`#121218`) with `1px` hairline border and `#E8E8EC` text.

### Chips & Provenance Badges
- **Style:** Compact inline pill (`4px` radius, `2px 8px` padding) in `Chivo Mono` (`10px`) with a `6px` status dot indicating `TELEMETRIA OFICIAL BHVR`, `COMUNIDADE NIGHTLIGHT`, or `RECOMENDAÇÃO EDITORIAL`.

### Inputs & Selects
- **Style:** Obsidian ground (`#09090C`), `1px` hairline border, `32px`–`36px` height, shifting border to `#CE2835` on focus.

### Navigation Rail
- **Style:** `208px` vertical rail with Phosphor icons (`16px`, regular weight), `13px` label, right-aligned monospace count/code, and a `1px` vertical crimson edge marker on the active route.

### Diamond Loadout Crucible (Signature Component)
- **Behavior:** Arranges 4 `PerkDiamond` nodes in a `220x220` SVG coordinate lattice with vector synergy filaments connecting mechanically linked perks, revealing the focused perk's role and description underneath without opening a modal.

## Do's and Don'ts

### Do:
- **Do** pair every statistical chart or usage claim with a `ProvenanceBadge` and exact observation window.
- **Do** keep UI transitions under `220ms` using `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) and zero animation on `Ctrl+K` / global hotkey triggers.
- **Do** use consistent `@phosphor-icons/react` strokes and SVG emblems across every control.

### Don't:
- **Don't** invent pick rates, win rates, or escape percentages for perks or characters outside published official datasets.
- **Don't** use emojis, uppercase kicker eyebrows above headings, neon purple/blue glows, or uniform 3-column feature card grids.
- **Don't** inject into the game process, read memory, or claim Exclusive Fullscreen hooking.
