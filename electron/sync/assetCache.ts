import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_IMAGE_HOSTS = new Set([
  'cdn.nightlight.gg',
  'deadbydaylight.wiki.gg',
  'clan.fastly.steamstatic.com',
]);

export class LocalAssetDiskCache {
  private cacheDir: string;

  constructor(baseDir: string) {
    this.cacheDir = path.join(baseDir, 'img-cache');
    fs.mkdirSync(this.cacheDir, { recursive: true });
  }

  private isAllowedUrl(raw: string): boolean {
    try {
      const u = new URL(raw);
      return u.protocol === 'https:' && ALLOWED_IMAGE_HOSTS.has(u.hostname);
    } catch {
      return false;
    }
  }

  public async resolveImage(
    primaryUrl: string,
    fallbackUrl?: string
  ): Promise<{ buffer: Buffer; contentType: string } | null> {
    const candidates = [primaryUrl, fallbackUrl].filter(
      (u): u is string => typeof u === 'string' && u.length > 0 && this.isAllowedUrl(u)
    );
    if (candidates.length === 0) return null;

    const cacheKey = crypto
      .createHash('sha1')
      .update(candidates.join('|'))
      .digest('hex');
    const binPath = path.join(this.cacheDir, `${cacheKey}.bin`);
    const metaPath = path.join(this.cacheDir, `${cacheKey}.json`);

    if (fs.existsSync(binPath) && fs.existsSync(metaPath)) {
      try {
        const meta = JSON.parse(fs.readFileSync(metaPath, 'utf-8')) as {
          contentType: string;
        };
        const buffer = fs.readFileSync(binPath);
        if (buffer.length > 64) {
          return { buffer, contentType: meta.contentType || 'image/png' };
        }
      } catch {
        // Re-fetch if corrupted
      }
    }

    for (const url of candidates) {
      try {
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'ENTITY-DBD-Companion/1.0',
            Accept: 'image/webp,image/png,image/*,*/*;q=0.8',
          },
          signal: AbortSignal.timeout(7000),
        });
        if (!res.ok) continue;
        const ct = res.headers.get('content-type') ?? 'image/png';
        if (!ct.startsWith('image/')) continue;
        const arr = await res.arrayBuffer();
        const buffer = Buffer.from(arr);
        if (buffer.length <= 64) continue;

        fs.writeFileSync(binPath, buffer);
        fs.writeFileSync(metaPath, JSON.stringify({ contentType: ct, source: url }));
        return { buffer, contentType: ct };
      } catch {
        // Try next candidate
      }
    }

    return null;
  }
}
