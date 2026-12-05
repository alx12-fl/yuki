export type EclipseResource = 'search' | 'stream' | 'catalog' | 'isrc' | 'resolve' | 'settings' | 'notifications';
export interface EclipseSettingOption { value: string | number | boolean; label: string }
export interface EclipseSetting {
  key: string; type: 'text' | 'password' | 'select' | 'toggle' | 'number'; label: string;
  help?: string; default?: string | number | boolean; perNetwork?: boolean; options?: EclipseSettingOption[];
}
export interface EclipseManifest {
  id: string; name: string; version: string; description?: string; icon?: string;
  resources: EclipseResource[]; types?: Array<'track' | 'album' | 'artist' | 'playlist' | 'file'>;
  contentType?: 'music' | 'audiobook' | 'podcast'; settings?: EclipseSetting[];
  catalogs?: Array<{ id: string; title: string; [key: string]: unknown }>;
}
export interface EclipseTrack {
  id: string; title: string; artist: string; album?: string; duration?: number;
  artworkURL?: string; isrc?: string; format?: string; streamURL?: string;
}
export interface EclipseSearchResponse { tracks?: EclipseTrack[]; albums?: unknown[]; artists?: unknown[]; playlists?: unknown[]; notice?: EclipseNotice }
export interface EclipseStreamResponse { url: string; format?: string; quality?: string; expiresAt?: number; codec?: string; container?: string; sampleRate?: number; bitDepth?: number; notice?: EclipseNotice }
export interface EclipseNotice { level?: 'info' | 'success' | 'warning' | 'error'; title?: string; message: string; id?: string; progress?: number; duration?: number }
export interface InstalledAddon { baseUrl: string; manifest: EclipseManifest; enabled: boolean; installedAt: number; settings: Record<string, string | number | boolean> }
