import { Heightmap } from './heightmap.ts';
import { WORLD_PACK_VERSION, type WorldPack } from './pack-format.ts';

/** Just the part of fetch() this file uses, so tests can pass a plain function. */
export type FetchLike = (url: string) => Promise<Response>;

const RETRY_HINT = 'Check your connection and reload.';

/** `hint` ends the message of an HTTP error (a failed connection always asks to check it). */
async function get(url: string, fetchFn: FetchLike, hint = RETRY_HINT): Promise<Response> {
  let res: Response;
  try {
    res = await fetchFn(url);
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    throw new Error(`Couldn't load campus data (${url}: ${reason}). ${RETRY_HINT}`, { cause });
  }
  if (!res.ok) throw new Error(`Couldn't load campus data (${url}: HTTP ${res.status}). ${hint}`);
  return res;
}

/**
 * Fetch and parse one JSON file of campus data. `hint` ends the message when the server answers with an error or
 * with something that is not JSON (a dev server or host that answers a missing file with index.html).
 */
export async function fetchJson(url: string, fetchFn: FetchLike, hint = RETRY_HINT): Promise<unknown> {
  const text = await (await get(url, fetchFn, hint)).text();
  try {
    return JSON.parse(text) as unknown;
  } catch (cause) {
    throw new Error(`Couldn't load campus data (${url}: the server did not send campus data). ${hint}`, { cause });
  }
}

/**
 * Fetch `${baseUrl}world.json` and its height map. Errors carry messages a
 * player can read: they end up on the fatal error screen.
 */
export async function loadWorldPack(baseUrl: string, fetchFn: FetchLike = fetch): Promise<{ pack: WorldPack; heightmap: Heightmap }> {
  const url = `${baseUrl}world.json`;
  const pack = await fetchJson(url, fetchFn) as WorldPack;
  if (pack.version !== WORLD_PACK_VERSION) {
    throw new Error(`Campus data is version ${String(pack.version)}, but this game needs version ${WORLD_PACK_VERSION}. Rebuild it with "npm run world:build".`);
  }

  const { terrain } = pack;
  const buffer = await (await get(`${baseUrl}${terrain.file}`, fetchFn)).arrayBuffer();
  const expected = terrain.size * terrain.size * 2;
  if (buffer.byteLength !== expected) {
    throw new Error(`Campus height map is the wrong size (got ${buffer.byteLength} bytes, expected ${expected}).`);
  }
  const view = new DataView(buffer);
  const data = new Uint16Array(terrain.size * terrain.size);
  for (let k = 0; k < data.length; k++) data[k] = view.getUint16(k * 2, true); // stored little-endian
  return { pack, heightmap: Heightmap.fromEncoded(data, terrain) };
}
