import { isElectronRuntime } from './ipc';

export function buildProxiedImageUrl(primaryUrl: string, fallbackUrl?: string): string {
  if (!primaryUrl && !fallbackUrl) return '';
  const params = new URLSearchParams();
  if (primaryUrl) params.set('u', primaryUrl);
  if (fallbackUrl) params.set('f', fallbackUrl);
  const qs = params.toString();

  if (isElectronRuntime()) {
    return `entity-asset://img?${qs}`;
  }
  return `/__entity_asset?${qs}`;
}
