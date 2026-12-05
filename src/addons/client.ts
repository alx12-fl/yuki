import type { EclipseManifest, EclipseSearchResponse, EclipseStreamResponse, InstalledAddon } from './types';

const ADDON_STORE = 'yuki.eclipse.addons.v1';
function normalizeAddonUrl(raw: string): string {
  const url = new URL(raw.trim());
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) throw new Error('Addons must use HTTPS (HTTP is allowed only on localhost).');
  if (url.username || url.password || url.search || url.hash) throw new Error('Addon URL cannot contain embedded credentials, a query, or a fragment.');
  url.pathname = url.pathname.replace(/manifest\.json\/?$/, '').replace(/\/$/, '') + '/';
  return url.toString();
}
function safeJson<T>(value: unknown): T {
  if (!value || typeof value !== 'object') throw new Error('Addon returned an invalid JSON response.');
  return value as T;
}
async function addonGet<T>(baseUrl: string, path: string, params?: Record<string, string | number | boolean>): Promise<T> {
  const url = new URL(path.replace(/^\//, ''), baseUrl);
  for (const [key, value] of Object.entries(params ?? {})) url.searchParams.set(key, String(value));
  const response = await fetch(url, { headers: { Accept: 'application/json' }, credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error(`Addon request failed: HTTP ${response.status}`);
  return safeJson<T>(await response.json());
}

export async function inspectAddon(rawUrl: string): Promise<{ baseUrl: string; manifest: EclipseManifest }> {
  const baseUrl = normalizeAddonUrl(rawUrl);
  const manifest = await addonGet<EclipseManifest>(baseUrl, 'manifest.json');
  if (!manifest.id || !manifest.name || !manifest.version || !Array.isArray(manifest.resources)) throw new Error('Manifest is missing required Eclipse fields.');
  if (!manifest.resources.every(x => ['search', 'stream', 'catalog', 'isrc', 'resolve', 'settings', 'notifications'].includes(x))) throw new Error('Manifest declares an unsupported resource.');
  return { baseUrl, manifest };
}

export function getInstalledAddons(): InstalledAddon[] {
  try { return JSON.parse(localStorage.getItem(ADDON_STORE) ?? '[]') as InstalledAddon[]; }
  catch { return []; }
}
export function saveAddon(addon: InstalledAddon): void {
  const current = getInstalledAddons().filter(x => x.manifest.id !== addon.manifest.id);
  localStorage.setItem(ADDON_STORE, JSON.stringify([...current, addon]));
}
export function removeAddon(id: string): void {
  localStorage.setItem(ADDON_STORE, JSON.stringify(getInstalledAddons().filter(x => x.manifest.id !== id)));
}
export async function searchAddon(addon: InstalledAddon, query: string): Promise<EclipseSearchResponse> {
  if (!addon.enabled || !addon.manifest.resources.includes('search')) throw new Error('This addon does not provide enabled search.');
  return addonGet<EclipseSearchResponse>(addon.baseUrl, 'search', { q: query, ...addon.settings });
}
export async function resolveAddonStream(addon: InstalledAddon, trackId: string): Promise<EclipseStreamResponse> {
  if (!addon.enabled || !addon.manifest.resources.includes('stream')) throw new Error('This addon does not provide enabled streaming.');
  return addonGet<EclipseStreamResponse>(addon.baseUrl, `stream/${encodeURIComponent(trackId)}`, addon.settings);
}
