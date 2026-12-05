# `AMP-STD-1.0` --- Alex Music PWA, Co-Hosted API & DSP Standard (Vite Edition)

**Specification ID:** `AMP-STD-1.0` (Short alias: `alx-amp-1.0`)\
**Conformance Keywords:** `MUST`, `MUST NOT`, `SHOULD`, `SHOULD NOT`,
`MAY` follow [IETF RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) and
[IETF RFC 8174](https://www.rfc-editor.org/rfc/rfc8174).\
**Build Target:** Modern [Vite](https://vite.dev/) Progressive Web App
([`vite-plugin-pwa`](https://www.npmjs.com/package/vite-plugin-pwa))
with optional path-prefixed co-hosting (`/$/*` UI vs. `/*` raw JSON
API).\
**Revision Date:** December 2026

------------------------------------------------------------------------

## 1. Licensing & Governance Constraints

Any project claiming conformance to `AMP-STD-1.0` (Vite PWA frontend,
DSP audio engine, or compatible streaming/JSON backend) `MUST` use an
OSI-approved open-source license or an open Creative Commons license for
specification and documentation assets.

-   **Permitted Software Licenses (Codebase & DSP Modules):**
    -   **Permissive BSD Family:** [BSD 3-Clause
        (`BSD-3-Clause`)](https://opensource.org/license/bsd-3-clause)
        or [BSD 2-Clause
        (`BSD-2-Clause`)](https://opensource.org/license/bsd-2-clause).
    -   **Strong Copyleft GPL Family:** [GNU GPL v3.0 (`GPL-3.0-only` /
        `GPL-3.0-or-later`)](https://www.gnu.org/licenses/gpl-3.0.html)
        or [GNU AGPL v3.0
        (`AGPL-3.0-only`)](https://www.gnu.org/licenses/agpl-3.0.html)
        (recommended for hosted streaming backends).
    -   **Weak Copyleft LGPL Family:** [GNU LGPL v3.0
        (`LGPL-3.0`)](https://www.gnu.org/licenses/lgpl-3.0.html)
        (permitted for standalone WebAssembly / `AudioWorklet` DSP
        packages).
-   **Permitted Specification & Documentation Licenses:**
    -   [Creative Commons Attribution 4.0
        (`CC-BY-4.0`)](https://creativecommons.org/licenses/by/4.0/)
    -   [Creative Commons Attribution-ShareAlike 4.0
        (`CC-BY-SA-4.0`)](https://creativecommons.org/licenses/by-sa/4.0/)
    -   [CC0 1.0 Universal
        (`CC0-1.0`)](https://creativecommons.org/publicdomain/zero/1.0/)
-   **Conformance Declaration:** Derivative projects `MUST` keep
    upstream license notices intact and expose `"spec": "AMP-STD-1.0"`
    in the PWA manifest or `/api/info` JSON response.

------------------------------------------------------------------------

## 2. Co-Hosted `/$/` Frontend vs. Raw JSON API Routing

When an `AMP-STD-1.0` PWA is co-hosted on or behind a JSON music API
service (for example, a hypothetical `binimum/hifi-api` deployment), the
**dollar-sign prefix `/$/`** separates the installable PWA frontend from
raw JSON endpoints:

-   **Frontend PWA Namespace (`/$/`):**
    -   All browser UI routes live under `/$/` (e.g., `/$/`,
        `/$/search?q=test`, `/$/album/:id`, `/$/artist/:id`,
        `/$/studio`, `/$/settings`).
    -   In `vite.config.ts`, set `base: "/$/"` and configure
        `vite-plugin-pwa` with `scope: "/$/"` and `start_url: "/$/"` so
        the Service Worker and Web App Manifest stay scoped to `/$/`
        without hijacking API routes.
    -   Client-side SPA routing `MUST` support deep links such as
        `/$/search?q=test` on page reload or offline boot via fallback
        to `/$/index.html`.
    -   The Service Worker `MUST` be registered with `/$/` as its scope.
        Its fetch handler `MUST` distinguish PWA navigation and asset
        requests from root-level API requests.
    -   The Service Worker `MUST NOT` return the PWA offline navigation
        fallback for raw API endpoints such as `/search`, `/stream/*`,
        `/track/*` or `/lyrics/*`.
    -   The Service Worker `SHOULD` pass API requests through to the
        network unless an explicitly configured API caching strategy
        applies.
-   **Raw JSON API Namespace (`/` without `/$/`):**
    -   Removing `/$/` targets the raw JSON/stream backend
        directly---for example, `/search?q=test` returns
        `application/json` (or `application/problem+json` per [RFC
        9457](https://www.rfc-editor.org/rfc/rfc9457) on errors).
    -   Edge/reverse-proxy rules (Cloudflare Workers, Nginx, Caddy)
        `MUST` route `/$/` and `/$/assets/*` to the Vite PWA bundle
        while forwarding `/search`, `/track/*`, `/album/*`, `/stream/*`,
        and `/lyrics/*` to the JSON/audio origin.
    -   When deployed standalone (without an API on `/`), the root `/`
        `MAY` serve `/$/` directly while still keeping `/$/` canonical
        for shareable UI links.

------------------------------------------------------------------------

## 3. Modern Vite PWA Architecture & File Trees

### 3.1 `AMP-STD-1.0` Vite PWA Project Tree

``` text
amp-pwa-starter/
├── LICENSE                         # BSD-3-Clause or GPL-3.0-or-later
├── SPEC.md                         # AMP-STD-1.0 conformance notes & changelog
├── index.html                      # Entry HTML with safe-area, theme-color & font preload hints
├── package.json                    # Scripts: dev, build, preview, typecheck, test:e2e
├── tsconfig.json                   # Strict TypeScript config (DOM, WebWorker, AudioWorklet)
├── vite.config.ts                  # Vite + VitePWA (base: '/$/', scope: '/$/') + Workbox config
├── public/
│   ├── favicon.ico
│   ├── pwa-192x192.png
│   ├── pwa-512x512.png
│   ├── pwa-maskable-512x512.png
│   └── ir/                         # Optional open-licensed impulse responses (BRIR / room IR)
└── src/
    ├── main.tsx                    # App mount, virtual:pwa-register setup, global keybindings
    ├── styles/
    │   ├── tokens.css              # 4px spacing grid, density tiers, contrast & surface vars
    │   ├── motion.css              # Spring curves + @media (prefers-reduced-motion)
    │   └── global.css              # Tabular numerals, focus rings, scrollbars
    ├── types/
    │   ├── api.ts                  # Track, Album, Artist, SearchResponse, ProblemDetail
    │   ├── dsp.ts                  # EQBand, AutoEQProfile, MSConfig, RoomCorrection, DSPState
    │   └── player.ts               # QueueItem, RepeatMode, PlaybackMetrics
    ├── api/
    │   ├── client.ts               # Typed fetch wrapper for raw JSON endpoints (/search, /track)
    │   ├── endpoints.ts            # Endpoint builders & URL helpers (strip /$/ for API calls)
    │   └── cache.ts                # Metadata stale-while-revalidate & ETag helpers
    ├── sw/
    │   └── sw.ts                   # Custom Workbox SW (injectManifest): app shell + audio cache
    ├── storage/
    │   ├── opfs.ts                 # Origin Private File System (OPFS) offline FLAC/Opus store
    │   ├── idb.ts                  # IndexedDB library, playlists, EQ presets & LRU quota tracker
    │   └── quota.ts                # navigator.storage.persist() & estimate() manager
    ├── audio/
    │   ├── engine.ts               # Dual-mode controller: Native OS <audio> vs. Web Audio DSP
    │   ├── gapless.ts              # MSE capability detection, pre-buffering & continuous scheduling
    │   ├── crossfade.ts            # Equal-power (sin/cos) crossfade & ReplayGain/LUFS gain stage
    │   ├── mediaSession.ts         # W3C Media Session metadata + lock-screen/car handlers
    │   ├── eq/
    │   │   ├── parametric.ts       # Multi-band BiquadFilterNode bank + frequency response curve
    │   │   ├── autoeq.ts           # AutoEQ ParametricEQ.txt parser & target-curve matcher
    │   │   ├── midSide.ts          # Mid/Side matrix splitter, M/S EQ & stereo width processor
    │   │   └── roomCorrection.ts   # REW filter/IR importer, L/R delay & room mode taming
    │   ├── spatial/
    │   │   ├── crossfeed.ts        # Headphone crossfeed (ITD delay + head-shadow filter)
    │   │   └── hrtfConvolver.ts    # ConvolverNode / PannerNode HRTF spatializer
    │   └── worklets/
    │       ├── pitchTempo.worklet.ts   # Pitch-preserving speed & varispeed processor
    │       ├── silenceMeter.worklet.ts # Lookahead RMS/dBFS silence & LUFS loudness meter
    │       └── msMatrix.worklet.ts     # Sample-accurate Mid/Side encode/decode worklet
    ├── shortcuts/
    │   ├── keymap.ts               # Default keybindings (Space, J/L, G+H, G+E, Shift+D, ?)
    │   ├── manager.ts              # Chord parser, input-focus guard & WCAG 2.1.4 overrides
    │   └── CheatSheetModal.tsx     # Accessible shortcut reference & customizer
    ├── components/
    │   ├── TransportBar.tsx        # Docked/desktop player, exponential volume, scrub & pitch/speed
    │   ├── MiniPlayer.tsx          # Compact mobile/tablet player bar
    │   ├── QueueDrawer.tsx         # Reorderable queue + gapless/crossfade indicators
    │   ├── SyncedLyrics.tsx        # Time-synced .lrc/.ttml lyrics with tap-to-seek
    │   └── dsp/
    │       ├── EqStudio.tsx        # Parametric curve editor, AutoEQ import, M/S & Room tab
    │       └── AudioStatsBadge.tsx # Codec, bit-depth, sample rate & buffer telemetry
    └── pages/
        ├── HomePage.tsx            # /$/
        ├── SearchPage.tsx          # /$/search?q=...
        ├── AlbumPage.tsx           # /$/album/:id
        ├── ArtistPage.tsx          # /$/artist/:id
        ├── LibraryPage.tsx         # /$/library
        └── StudioPage.tsx          # /$/studio
```

### 3.2 Proposed DSP Signal Chain

An `AMP-STD-1.0` compatible DSP implementation `SHOULD` follow a
predictable processing order to maintain consistency between
implementations.

The following chain is the proposed default processing topology.
Individual stages `MAY` be disabled, bypassed, or omitted when
unsupported.

#### Default Processing Order

1.  **Source Decoding**
    -   Decode incoming audio into PCM.
    -   Preserve source channel configuration where possible.
    -   Expose available source metadata.
2.  **Channel Mapping**
    -   Normalize channel layouts.
    -   Handle mono, stereo and supported multichannel configurations.
3.  **Input Gain & Headroom**
    -   Establish internal processing headroom.
    -   Prevent clipping during subsequent DSP operations.
    -   Apply preamp adjustments where necessary.
4.  **Loudness Normalization**
    -   Apply ReplayGain track or album gain.
    -   Support configurable loudness normalization.
    -   Respect user-selected normalization behavior.
5.  **Parametric EQ / AutoEQ**
    -   Apply user-defined parametric EQ.
    -   Support imported AutoEQ profiles.
    -   Apply frequency-response corrections.
6.  **Mid/Side Processing**
    -   Optional M/S encoding and decoding.
    -   Independent mid and side processing.
    -   Configurable stereo width.
7.  **Room Correction**
    -   Apply imported room correction filters.
    -   Support convolution-based impulse responses.
    -   Support channel-specific delay and correction.
8.  **Spatial Processing**
    -   Optional headphone crossfeed.
    -   Optional HRTF-based spatialization.
    -   Implementations `SHOULD` avoid stacking incompatible spatial
        processing modes unless explicitly configured.
9.  **Output Gain & Volume**
    -   Apply user-controlled volume.
    -   Support configurable output gain.
    -   Maintain predictable gain behavior across processing modes.
10. **Peak Protection**
    -   Optional true-peak limiting.
    -   Prevent unintended digital clipping.
    -   Preserve output headroom where possible.
11. **Output**
    -   Deliver processed PCM to the selected audio output.
    -   Expose available playback and processing telemetry.

#### Parallel Metering

Loudness and audio telemetry `SHOULD` operate as parallel analysis taps
rather than mandatory sequential processing stages.

Supported measurements `MAY` include:

-   RMS level.
-   Sample peak level.
-   True peak.
-   LUFS integrated loudness.
-   Short-term LUFS.
-   Momentary LUFS.
-   Clipping detection.

#### Processing Requirements

-   DSP stages `MUST` preserve audio continuity when enabled or disabled
    during playback, where technically possible.
-   DSP implementations `SHOULD` provide a bypass mechanism.
-   Processing stages `MUST` account for cumulative gain and available
    headroom.
-   DSP implementations `SHOULD` avoid unnecessary audio resampling.
-   Implementations `MUST` expose which DSP capabilities are available.
-   Unsupported DSP features `MUST NOT` be represented as active
    processing.
-   AudioWorklet-based processing `SHOULD` be preferred for
    computationally intensive real-time DSP.
-   Implementations `MAY` use WebAssembly for computationally intensive
    processing where appropriate.

This processing topology is a proposed default, not a requirement that
every implementation support every stage.

------------------------------------------------------------------------

## 4. Audio Playback, Streaming & DSP Behavior

### 4.1 Dual-Mode Playback Engine

The audio engine `MUST` support two playback paths:

-   **Native Playback Path:** Uses the browser's native HTML `<audio>`
    element for efficient playback with minimal processing overhead.
-   **Web Audio DSP Path:** Uses the Web Audio API and, where
    appropriate, `AudioWorklet` processors for DSP-enabled playback.

The engine `SHOULD` select the least complex path that satisfies the
active playback configuration. It `MUST` expose whether DSP processing
is active and `MUST NOT` imply that DSP is applied when the native path
is in use.

### 4.2 Gapless Playback

Implementations `SHOULD` support gapless transitions between consecutive
tracks.

-   Playback scheduling `SHOULD` pre-buffer the next track before the
    current track ends.
-   Where decoded audio is available, implementations `SHOULD` use
    continuous buffer scheduling or an equivalent mechanism to avoid
    avoidable gaps.
-   Media Source Extensions (MSE) `MAY` be used when supported and
    appropriate; implementations `MUST` detect required browser
    capabilities rather than assuming a particular MSE version.
-   Codec, container, decoder, browser and source limitations `MAY`
    prevent perfectly gapless playback. Implementations `MUST NOT` claim
    guaranteed gapless output in environments where it cannot be
    ensured.
-   Silence trimming `MAY` be offered as an optional feature and
    `MUST NOT` alter source files stored for offline playback.

### 4.3 Crossfade

Crossfade implementations `SHOULD` support equal-power mixing using
complementary gain curves, such as sine/cosine curves.

-   Crossfade duration `MUST` be configurable.
-   Crossfade `MUST` be disableable.
-   Implementations `SHOULD` coordinate crossfade gain with loudness
    normalization and output headroom.
-   Crossfade behavior `SHOULD` remain predictable when tracks have
    different source loudness levels.

### 4.4 AudioWorklet & WebAssembly

-   Real-time DSP that requires predictable scheduling `SHOULD` use
    `AudioWorklet` where available.
-   WebAssembly `MAY` be used for computationally intensive DSP
    routines.
-   Implementations `MUST` detect unsupported APIs and provide a
    fallback or disable the affected feature.
-   Heavy processing `MUST NOT` unnecessarily block the main UI thread.
-   Worklet processors `SHOULD` avoid dynamic allocation and other
    operations that can cause avoidable real-time audio glitches.

### 4.5 Audio Metadata & Telemetry

The player `SHOULD` expose available playback information, including:

-   Source codec and container, when known.
-   Source bit depth, when known.
-   Source sample rate, when known.
-   Source channel count, when known.
-   Decoded PCM characteristics, when observable.
-   Actual output sample rate, when observable.
-   Buffering and playback state.
-   Active DSP stages.

Implementations `MUST` distinguish source metadata from decoded PCM and
output characteristics. A source file's bit depth or sample rate
`MUST NOT` be presented as the actual hardware output format unless that
output format is independently known.

------------------------------------------------------------------------

## 5. Storage, Offline Playback & Caching

### 5.1 Origin Private File System (OPFS)

OPFS `SHOULD` be used for large offline audio assets where supported.

-   Implementations `MAY` store FLAC, Opus and other supported audio
    files in OPFS.
-   The application `MUST` verify that a stored asset is complete before
    marking it available for offline playback.
-   Implementations `SHOULD` use integrity checks, such as hashes or
    equivalent validation, when downloading or importing offline assets.
-   OPFS availability and storage limits `MUST` be detected at runtime.
-   Implementations `MUST` provide a fallback or clearly disable offline
    file storage when OPFS is unavailable.

### 5.2 IndexedDB

IndexedDB `SHOULD` store structured application data, including:

-   Library metadata.
-   Playlists and playlist ordering.
-   Queue state, where persistence is enabled.
-   EQ settings and presets.
-   AutoEQ profiles.
-   User preferences.
-   Download and cache indexes.

### 5.3 Storage Quotas

-   Implementations `SHOULD` use `navigator.storage.estimate()` to
    monitor available and used storage.
-   Implementations `SHOULD` request persistent storage using
    `navigator.storage.persist()` where appropriate.
-   Storage usage `MUST` be handled as quota-limited and subject to
    browser eviction policies.
-   An LRU or equivalent eviction strategy `SHOULD` be used for
    disposable cached content.
-   User-pinned offline assets `SHOULD NOT` be evicted without an
    explicit user action, except where the browser or operating system
    independently removes site data.

### 5.4 Service Worker Caching

-   The application shell and versioned static assets `SHOULD` be cached
    for offline startup.
-   Metadata responses `MAY` use stale-while-revalidate or conditional
    requests with ETags.
-   Stream URLs and expiring media URLs `MUST NOT` be cached beyond
    their validity.
-   Audio caching `MUST` respect source server headers, authorization
    requirements and applicable licensing restrictions.
-   The Service Worker `MUST NOT` substitute cached PWA HTML for raw API
    JSON responses.

------------------------------------------------------------------------

## 6. API & Metadata Interoperability

### 6.1 API Client

The frontend `SHOULD` use a typed API client for raw JSON endpoints.

-   API endpoint builders `MUST` distinguish the PWA base path from the
    API origin or root path.
-   The client `SHOULD` support request cancellation and timeouts.
-   The client `SHOULD` handle JSON content types and structured API
    errors.
-   API responses `MUST` use valid JSON when the endpoint advertises a
    JSON response.
-   Error responses `SHOULD` use `application/problem+json` following
    RFC 9457.

### 6.2 Normalized Music Metadata

Compatible implementations `SHOULD` normalize provider-specific metadata
into common track, album and artist representations.

Where available, track metadata `SHOULD` support:

-   Track identifier.
-   Provider identifier.
-   ISRC.
-   Title.
-   Artist and album artist.
-   Album title and album identifier.
-   Track and disc number.
-   Duration.
-   Artwork URL.
-   Release date.
-   Explicit-content indicator.
-   Codec, bitrate, bit depth and sample rate.
-   Version or edition information.

Missing or unknown metadata `MUST` be represented without inventing
values. Provider-specific fields `MAY` be retained as extension metadata
without breaking the normalized representation.

### 6.3 Search & Catalog Responses

Search endpoints `SHOULD` return a predictable response structure with
separate collections for tracks, albums, artists and other supported
result types.

Implementations `SHOULD` support pagination or continuation tokens for
large result sets. Empty result collections `MUST` be represented
consistently.

### 6.4 Stream Resolution

Stream resolution endpoints `SHOULD` return enough information for the
client to initiate playback without guessing the media format.

Where available, stream metadata `SHOULD` include:

-   Resolved stream URL.
-   MIME type.
-   Codec and container.
-   Source bitrate.
-   Source bit depth and sample rate.
-   Duration.
-   Expiration time or URL validity information.
-   HTTP range-request support.
-   Relevant request headers, if required and safe to expose to the
    client.

Implementations `MUST` accurately describe whether byte-range requests
are supported. Clients `SHOULD` handle redirects, expired URLs and
recoverable stream failures.

------------------------------------------------------------------------

## 7. Lyrics & Timed Text

### 7.1 Supported Formats

Lyrics implementations `SHOULD` support:

-   Plain synchronized LRC.
-   Enhanced LRC with word-level timestamps.
-   TTML timed text.
-   Unsynchronized plain-text lyrics.

### 7.2 Synchronization

-   Timed lyrics `SHOULD` synchronize against the active media playback
    clock.
-   Word-level timestamps `SHOULD` be used when available.
-   Implementations `MAY` fall back to line-level synchronization when
    word-level timing is unavailable.
-   Selecting a lyric line `SHOULD` seek to its associated timestamp
    when a valid timestamp exists.
-   Lyrics rendering `MUST NOT` assume that every source provides
    synchronized timing.

### 7.3 Metadata Association

Lyrics lookup `SHOULD` use stable identifiers such as ISRC where
available, with title and artist matching as a fallback. Implementations
`SHOULD` expose the source or provider of retrieved lyrics when known.

------------------------------------------------------------------------

## 8. Media Session, Controls & Accessibility

### 8.1 Media Session

Where the browser supports the W3C Media Session API, implementations
`SHOULD` provide:

-   Track title.
-   Artist.
-   Album.
-   Artwork.
-   Play and pause actions.
-   Previous and next track actions.
-   Seek actions where supported.
-   Playback position state where supported.

Implementations `SHOULD` integrate with supported lock-screen, headset,
keyboard and vehicle media controls.

### 8.2 Keyboard Shortcuts

-   Keyboard shortcuts `SHOULD` be configurable.
-   Shortcuts `MUST NOT` unexpectedly intercept normal text entry.
-   Implementations `MUST` provide a way to discover active shortcuts.
-   Shortcut handling `SHOULD` account for accessibility requirements,
    including WCAG 2.1.4.
-   Users `MUST` be able to disable or remap single-character shortcuts
    where required for accessibility.

### 8.3 Accessibility & Motion

-   Interactive controls `MUST` have accessible names and appropriate
    roles.
-   Keyboard focus `MUST` remain visible.
-   Implementations `SHOULD` respect `prefers-reduced-motion`.
-   Color contrast `SHOULD` meet applicable WCAG requirements.
-   Essential playback functionality `MUST NOT` depend exclusively on
    color, animation or hover.

------------------------------------------------------------------------

## 9. PWA Installation & Runtime Compatibility

### 9.1 Installability

The PWA `SHOULD` provide:

-   A valid Web App Manifest.
-   Application icons at appropriate sizes.
-   A maskable icon where supported.
-   A canonical `start_url` and `scope` under `/$/`.
-   Theme and background colors.
-   Appropriate display behavior.

### 9.2 Runtime Capability Detection

Implementations `MUST` detect browser capabilities at runtime rather
than assuming that a browser supports every API in this specification.

Capabilities that may require detection include:

-   OPFS.
-   IndexedDB.
-   Persistent storage.
-   Service Workers.
-   Web Audio API.
-   AudioWorklet.
-   Media Source Extensions.
-   Media Session API.
-   WebAssembly.
-   Supported audio codecs and containers.

Unsupported optional functionality `MUST` degrade gracefully without
preventing core playback where a compatible playback path remains
available.

### 9.3 Responsive Operation

The PWA `SHOULD` support mobile, tablet and desktop layouts. Playback
controls and core navigation `MUST` remain usable across supported
viewport sizes and input methods.

------------------------------------------------------------------------

## 10. Security & Privacy

-   Implementations `MUST` use HTTPS in production, except for localhost
    development environments.
-   API credentials `MUST NOT` be embedded in publicly distributed
    frontend bundles.
-   Sensitive credentials `SHOULD` be stored using appropriate
    platform-provided secure mechanisms.
-   Cross-origin access `MUST` be explicitly configured by the API
    operator.
-   Implementations `SHOULD` minimize collection and retention of user
    activity data.
-   User library and playback data `SHOULD` remain local unless
    synchronization is explicitly enabled.
-   Stream URLs and authorization headers `MUST NOT` be exposed in
    unnecessary logs or telemetry.
-   Third-party extensions and remote content `SHOULD` be treated as
    untrusted input.

------------------------------------------------------------------------

## 11. Conformance & Compatibility

A project claiming `AMP-STD-1.0` conformance `MUST`:

1.  Preserve applicable upstream license notices.
2.  Declare `"spec": "AMP-STD-1.0"` in the PWA manifest or `/api/info`
    response.
3.  Implement the applicable frontend/API routing behavior described in
    this specification.
4.  Avoid representing unsupported capabilities as available or active.
5.  Distinguish source audio metadata from decoded and output
    characteristics.
6.  Handle errors and unsupported browser capabilities without
    misrepresenting successful playback or processing.

Implementations `MAY` support optional features independently. A
conformance declaration `SHOULD` identify optional capabilities that are
implemented, especially DSP, offline storage, synchronized lyrics and
Media Session integration.

### 11.1 Capability Reporting

An implementation `SHOULD` expose a capability report through its
application settings or an API information endpoint.

The report `MAY` include:

-   Supported API endpoints.
-   Supported audio formats.
-   Range-request support.
-   DSP stages.
-   AudioWorklet availability.
-   Offline storage support.
-   Lyrics formats.
-   Media Session support.
-   Specification identifier and implementation version.

------------------------------------------------------------------------

## 12. References

-   [RFC 2119 --- Key words for use in RFCs to Indicate Requirement
    Levels](https://www.rfc-editor.org/rfc/rfc2119)
-   [RFC 8174 --- Ambiguity of Uppercase vs Lowercase in RFC 2119 Key
    Words](https://www.rfc-editor.org/rfc/rfc8174)
-   [RFC 9457 --- Problem Details for HTTP
    APIs](https://www.rfc-editor.org/rfc/rfc9457)
-   [Vite](https://vite.dev/)
-   [`vite-plugin-pwa`](https://www.npmjs.com/package/vite-plugin-pwa)
-   [Web Audio API](https://www.w3.org/TR/webaudio/)
-   [Media Source Extensions](https://www.w3.org/TR/media-source-2/)
-   [Media Session API](https://www.w3.org/TR/mediasession/)
-   [File System API](https://wicg.github.io/file-system-access/)
-   [Web App Manifest](https://www.w3.org/TR/appmanifest/)
-   [WCAG 2.1](https://www.w3.org/TR/WCAG21/)

------------------------------------------------------------------------

## Changelog

### AMP-STD-1.0

-   Initial unified Vite PWA, co-hosted API and DSP standard.
-   Defined the `/$/` frontend namespace and root-level raw API routing.
-   Added Service Worker isolation requirements for API routes.
-   Defined the Vite PWA project structure.
-   Added a proposed default DSP signal chain and processing
    requirements.
-   Clarified dual-mode native and Web Audio playback.
-   Clarified gapless playback behavior and MSE capability detection.
-   Corrected the HRTF worklet/module filename.
-   Distinguished source audio metadata from decoded PCM and output
    characteristics.
-   Added offline storage, API interoperability, lyrics, Media Session,
    accessibility, runtime compatibility, security and conformance
    guidance.
