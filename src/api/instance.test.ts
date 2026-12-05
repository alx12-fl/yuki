import { describe, expect, it } from 'vitest';
import { normalizeInstanceUrl } from './instance';

describe('normalizeInstanceUrl', () => {
  it('normalizes the configured instance origin', () => {
    expect(normalizeInstanceUrl('https://tidal.alx12.dpdns.org')).toBe('https://tidal.alx12.dpdns.org/');
  });
  it('rejects non-local insecure origins', () => {
    expect(() => normalizeInstanceUrl('http://example.com')).toThrow(/HTTPS/);
  });
  it('allows local development over HTTP', () => {
    expect(normalizeInstanceUrl('http://localhost:8787')).toBe('http://localhost:8787/');
  });
  it('rejects embedded credentials', () => {
    expect(() => normalizeInstanceUrl('https://user:pass@example.com')).toThrow(/credentials/);
  });
});
