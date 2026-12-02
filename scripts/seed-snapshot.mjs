import fs from 'node:fs';
import path from 'node:path';

const HEADERS = {
  'User-Agent': 'ENTITY-DBD-Companion/1.0 (Windows Desktop Meta Overlay)',
  Accept: 'application/json',
};

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

const [rawPerks, rawCharacters, rawItems, rawAddons, rawSteamNews, rawShrine] = await Promise.all([
  fetchJson('https://dbd.tricky.lol/api/perks'),
  fetchJson('https://dbd.tricky.lol/api/characters'),
  fetchJson('https://dbd.tricky.lol/api/items'),
  fetchJson('https://dbd.tricky.lol/api/addons'),
  fetchJson(
    'https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=381210&feeds=steam_community_announcements&count=35&maxlength=0&format=json'
  ),
  fetchJson('https://api.nightlight.gg/v1/shrine'),
]);

const snapshot = {
  generatedAt: new Date().toISOString(),
  rawPerks,
  rawCharacters,
  rawItems,
  rawAddons,
  rawSteamNews,
  rawShrine,
};

fs.mkdirSync(path.resolve('electron/data'), { recursive: true });
const outPath = path.resolve('electron/data/seed-snapshot.json');
fs.writeFileSync(outPath, JSON.stringify(snapshot));

console.log(
  `[ENTITY] Verified seed snapshot saved (${(fs.statSync(outPath).size / 1024 / 1024).toFixed(2)} MB) -> perks=${Object.keys(rawPerks).length}, chars=${Object.keys(rawCharacters).length}, addons=${Object.keys(rawAddons).length}`
);
