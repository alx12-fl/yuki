# Yuki

A Vite + React + TypeScript music PWA starter conforming to `AMP-STD-1.0`.

## Current state

This is the first project foundation, not a finished player. It includes:

- Canonical `/$/` PWA base and service-worker navigation isolation.
- Default HiFi API instance: `https://tidal.alx12.dpdns.org/`.
- Root instance identity check (the only HiFi endpoint currently called).
- Strict API-origin guard and a route registry that intentionally refuses unverified paths.
- Eclipse addon manifest inspection, local installation registry, capability-aware search/stream client foundations, and a dedicated management view.
- Native HTML audio engine foundation with opt-in Web Audio routing.
- Normalized provider-neutral music types.
- Responsive desktop/mobile shell and Lucide icons.

## Important API contract note

The configured HiFi instance root currently identifies itself as version `2.7` and links to `monochrome-music/hifi-api-workers`. Its `/docs` and `/openapi.json` routes were not retrievable during initial inspection. Therefore `src/api/contract.ts` is intentionally empty. Do not guess routes. Populate it only after confirming the actual v2.7 route contract from the instance operator or a working API specification. This prevents Yuki from silently calling unrelated or unsupported endpoints.

All TIDAL metadata/search/track-resolution API requests must go through `src/api/client.ts` and the configured instance. A resolved media URL may point to a media CDN; playback of that returned URL is distinct from calling another catalog/API service.

## Eclipse addon support

Yuki implements the documented Eclipse HTTP addon protocol as a separate provider family. It fetches `/manifest.json`, validates the required manifest fields, and then calls declared resources such as `/search` and `/stream/{id}`. Optional resource support is represented in the manifest types and can be enabled as each UI feature is implemented.

Addons are remote untrusted services. Yuki does not execute addon-supplied JavaScript. It stores the addon URL and settings locally, omits browser credentials, refuses redirects for JSON API calls, and only requests the installed addon's origin. The audio URL returned by an addon is then handed to the audio engine.

## Development

```sh
npm install
npm run dev
```

The Vite dev server serves the app at `http://localhost:5173/$/`.

```sh
npm run typecheck
npm run build
npm run preview
```

## AMP-STD-1.0

The original `SPEC.md` is included unchanged. The application exposes the spec identifier in its runtime settings UI. Keep the upstream specification and license notices intact.
