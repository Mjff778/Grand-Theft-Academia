/**
 * Loads the ground pack (ground-format.ts; design doc 5.19). Errors carry messages a player can read: they end up on
 * the fatal error screen. There is no fallback: a missing or stale pack is a build mistake to fix, not to hide.
 */
import { GROUND_PACK_VERSION, GROUND_TILE, type GroundPack, type GroundTile } from './ground-format.ts';
import { PACK_GROUND_KINDS } from './ground-kinds.ts';
import { fetchJson, type FetchLike } from './pack.ts';

const REBUILD = 'Rebuild it with "npm run world:ground".';

/** Fetch `${baseUrl}ground.json` and check it is a pack this game can draw. */
export async function loadGroundPack(baseUrl: string, fetchFn: FetchLike = fetch): Promise<GroundPack> {
  const url = `${baseUrl}ground.json`;
  const pack = await fetchJson(url, fetchFn, REBUILD) as GroundPack;
  if (pack === null || typeof pack !== 'object' || pack.version !== GROUND_PACK_VERSION) {
    const version = pack !== null && typeof pack === 'object' ? String(pack.version) : 'unknown';
    throw new Error(`Ground data is version ${version}, but this game needs version ${GROUND_PACK_VERSION}. ${REBUILD}`);
  }
  if (pack.tileSize !== GROUND_TILE) {
    throw new Error(`Ground data has ${String(pack.tileSize)} m tiles, but this game draws ${GROUND_TILE} m tiles. ${REBUILD}`);
  }
  const known = new Set<string>(PACK_GROUND_KINDS);
  for (const kind of pack.kinds) {
    if (!known.has(kind)) throw new Error(`Ground data has a kind of ground this game does not know ("${kind}"). ${REBUILD}`);
  }
  for (const tile of pack.tiles) {
    // A pack built before lawn edges and dropped kerbs were added to the format has neither: it loads with none.
    const stored: Partial<GroundTile> = tile;
    tile.edges = stored.edges ?? [];
    tile.dips = stored.dips ?? [];
    if (!Array.isArray(tile.edges) || !tile.edges.every(isLine)) {
      throw new Error(`Ground data has lawn edges this game cannot read (tile ${tile.x}, ${tile.z}). ${REBUILD}`);
    }
    if (!isPoints(tile.dips)) {
      throw new Error(`Ground data has dropped kerbs this game cannot read (tile ${tile.x}, ${tile.z}). ${REBUILD}`);
    }
  }
  return pack;
}

/** A flat list of whole points in integer centimetres. */
function isPoints(value: unknown): value is number[] {
  return Array.isArray(value) && value.length % 2 === 0 && value.every((v) => Number.isInteger(v));
}

/** A line of two points at least. */
function isLine(value: unknown): value is number[] {
  return isPoints(value) && value.length >= 4;
}

/** Throws unless the ground pack covers exactly the world pack's fine ground frame (`pack.ground`). */
export function checkGroundFrame(ground: GroundPack, frame: { cx: number; cz: number; halfSize: number }): void {
  const f = ground.frame;
  if (f.cx !== frame.cx || f.cz !== frame.cz || f.halfSize !== frame.halfSize) {
    throw new Error(
      `Ground data covers ${f.halfSize * 2} m round (${f.cx}, ${f.cz}), but the campus data's ground is ${frame.halfSize * 2} m round (${frame.cx}, ${frame.cz}). ${REBUILD}`,
    );
  }
}
