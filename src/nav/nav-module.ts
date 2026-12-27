/**
 * Loads the walk graph, the places to stand and sit and the lanes (public/data/world/nav.json, design doc 5.20.5, 5.20.7) and provides them as the `nav` service. Errors
 * carry messages a player can read: they end up on the fatal error screen.
 */
import type { GameModule } from '../core/module.ts';
import { fetchJson } from '../world/api.ts';
import type { NavService } from './api.ts';
import { DriveGraph } from './drive-graph.ts';
import { NAV_PACK_VERSION, type NavPack } from './nav-format.ts';
import { readSpots } from './spots.ts';
import { WalkGraph } from './walk-graph.ts';

const REBUILD = 'Rebuild it with "npm run world:nav".';

/** Fetch `${baseUrl}nav.json` and check it is a walk graph this game can read. */
export async function loadNavPack(baseUrl: string, fetchFn: (url: string) => Promise<Response> = fetch): Promise<NavPack> {
  const pack = await fetchJson(`${baseUrl}nav.json`, fetchFn, REBUILD) as NavPack | null;
  if (pack === null || typeof pack !== 'object' || pack.version !== NAV_PACK_VERSION) {
    const version = pack !== null && typeof pack === 'object' ? String(pack.version) : 'unknown';
    throw new Error(`Walk graph data is version ${version}, but this game needs version ${NAV_PACK_VERSION}. ${REBUILD}`);
  }
  if (!Array.isArray(pack.walk?.nodes) || !Array.isArray(pack.walk.edges)) throw new Error(`Walk graph data has no walk graph in it. ${REBUILD}`);
  if (!Array.isArray(pack.drive?.lanes) || !Array.isArray(pack.drive.turns)) throw new Error(`Walk graph data has no lanes in it. ${REBUILD}`);
  return pack;
}

/** After the world module. */
export function navModule(baseUrl: string): GameModule {
  return {
    id: 'nav',
    async init({ services }) {
      const pack = await loadNavPack(baseUrl);
      const service: NavService = { walk: new WalkGraph(pack), drive: new DriveGraph(pack.drive), spots: readSpots(pack.spots) };
      services.provide('nav', service);
    },
  };
}
