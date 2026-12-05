/**
 * Deliberately empty until the deployed v2.7 instance contract is verified.
 * Do not add guessed routes here. Every provider request must be built from
 * this registry and sent to the configured instance only.
 */
export type ApiOperation = 'search' | 'track' | 'album' | 'artist' | 'lyrics' | 'charts';
export const API_ROUTES: Partial<Record<ApiOperation, (input: string) => string>> = {};

export function requireApiRoute(operation: ApiOperation): (input: string) => string {
  const route = API_ROUTES[operation];
  if (!route) throw new Error(`The configured HiFi API route for "${operation}" has not been verified yet.`);
  return route;
}
