export type ProviderKind = 'tidal-hifi' | 'eclipse-addon' | 'local';

export interface MusicTrack {
  id: string;
  provider: ProviderKind;
  providerId: string;
  title: string;
  artist: string;
  album?: string;
  albumId?: string;
  duration?: number;
  artworkUrl?: string;
  isrc?: string;
  releaseDate?: string;
  explicit?: boolean;
  audio?: {
    codec?: string;
    container?: string;
    bitrate?: number;
    bitDepth?: number;
    sampleRate?: number;
    channels?: number;
  };
}

export interface StreamResolution {
  url: string;
  mimeType?: string;
  codec?: string;
  container?: string;
  bitDepth?: number;
  sampleRate?: number;
  expiresAt?: number;
  rangeRequests?: boolean;
}

export interface SearchResults {
  tracks: MusicTrack[];
  albums: MusicAlbum[];
  artists: MusicArtist[];
  playlists: MusicPlaylist[];
}

export interface MusicAlbum {
  id: string; provider: ProviderKind; providerId: string; title: string;
  artist: string; artworkUrl?: string; year?: string | number; trackCount?: number;
}
export interface MusicArtist {
  id: string; provider: ProviderKind; providerId: string; name: string;
  artworkUrl?: string; genres?: string[];
}
export interface MusicPlaylist {
  id: string; provider: ProviderKind; providerId: string; title: string;
  creator?: string; artworkUrl?: string; trackCount?: number;
}
