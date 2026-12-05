import { getApiInstance } from './instance';
import { requireApiRoute, type ApiOperation } from './contract';

export interface ApiInfo { version?: string; Repo?: string; spec?: string; [key: string]: unknown }

export async function getApiInfo(signal?: AbortSignal): Promise<ApiInfo> {
  const response = await fetch(getApiInstance(), { signal, headers: { Accept: 'application/json' }, credentials: 'omit', redirect: 'error' });
  if (!response.ok) throw new Error(`HiFi API returned HTTP ${response.status}`);
  const data: unknown = await response.json();
  if (!data || typeof data !== 'object') throw new Error('The HiFi API root did not return a JSON object.');
  return data as ApiInfo;
}

export async function apiGet<T>(operation: ApiOperation, input = '', signal?: AbortSignal): Promise<T> {
  const route = requireApiRoute(operation);
  const url = new URL(route(input), getApiInstance());
  const base = new URL(getApiInstance());
  if (url.origin !== base.origin) throw new Error('Blocked API request outside the configured HiFi instance.');
  const response = await fetch(url, { signal, headers: { Accept: 'application/json' }, credentials: 'omit', redirect: 'error' });
  if (!response.ok) throw new Error(`HiFi API ${operation} failed: HTTP ${response.status}`);
  return response.json() as Promise<T>;
}
