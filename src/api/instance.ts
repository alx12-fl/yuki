export const DEFAULT_API_INSTANCE = 'https://tidal.alx12.dpdns.org/';
const STORAGE_KEY = 'yuki.api.instance';

export function normalizeInstanceUrl(input: string): string {
  const url = new URL(input.trim());
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))) {
    throw new Error('The API instance must use HTTPS (HTTP is allowed only on localhost).');
  }
  if (url.username || url.password || url.search || url.hash) throw new Error('Enter an API origin or base path without credentials, query strings, or fragments.');
  return url.toString().replace(/\/$/, '') + '/';
}

export function getApiInstance(): string {
  return localStorage.getItem(STORAGE_KEY) ?? DEFAULT_API_INSTANCE;
}

export function setApiInstance(input: string): string {
  const normalized = normalizeInstanceUrl(input);
  localStorage.setItem(STORAGE_KEY, normalized);
  return normalized;
}
