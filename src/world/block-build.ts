/**
 * Builds the buildings one 128 m block at a time (design doc 5.16.7), each block on its own and in any order: what the
 * worker runs (block-worker.ts). No DOM and no renderer: the result is plain arrays.
 */
import { MeshBasicMaterial } from 'three';
import { profileBuildOptions, profileErrorLine } from './appearance/decorate.ts';
import { checkProfile, matchProfiles, type LoadedProfile } from './appearance/profiles.ts';
import { streetBuildOptions } from './appearance/street-build.ts';
import { SignCollector, type SignRequest } from './appearance/street-details.ts';
import { checkStreetEntry, matchStreetEntries, type LoadedEntry } from './appearance/street-profiles.ts';
import { resolveBuilding } from './appearance/walls.ts';
import { packGeometry, type PackedGeometry } from './block-geometry.ts';
import { piecesOf, type BlockPiece } from './block-pieces.ts';
import { buildBuildingMeshes, chunkKey, type BuildOptions } from './buildings.ts';
import { FacadeGridTable, type FacadeGrid } from './facade-grid.ts';
import { fromFlat, type PackBuilding } from './pack-format.ts';
import { centroid } from './ring.ts';
import { shareVertices } from './share-vertices.ts';
import { weldTriangles } from './weld-triangles.ts';

/**
 * A block's bodies: the two that are drawn, in full near the camera and simplified far from it, and the one people bump
 * into (design doc 5.22), of which only the triangles are kept.
 */
export type BlockBody = 'full' | 'far' | 'solid';

/** What is wrong with the profiles and with the street entries, a line each. */
export interface BlockProblems { profiles: string[]; streets: string[] }

export interface BuiltBlock {
  key: string;
  body: BlockBody;
  /** Its window grid ids are the builder's own: `grids` are the ones with ids from `gridsFrom` on, new since the last block built. */
  geometry: PackedGeometry;
  /** Its buildings one by one, for the picture to draw only those that show (none for the solid one). */
  pieces: BlockPiece[];
  gridsFrom: number;
  grids: FacadeGrid[];
  /** The shop signs, the same for both drawn bodies (none for the solid one), and the place in the pack of the first building that has one (-1 without signs). */
  signs: SignRequest[];
  firstSign: number;
  /** Triangles of the street entries' details, the same for both drawn bodies. */
  detailTriangles: number;
  problems: BlockProblems;
}

/** The buildings of each block, by chunk key, in the order of the pack. */
export function blocksOf(buildings: readonly PackBuilding[]): Map<string, PackBuilding[]> {
  const blocks = new Map<string, PackBuilding[]>();
  for (const b of buildings) {
    const key = chunkKey(...centroid(fromFlat(b.footprint)));
    const block = blocks.get(key);
    if (block) block.push(b);
    else blocks.set(key, [b]);
  }
  return blocks;
}

const streetLine = (file: string, osm: string, problem: string): string => `street "${file}" ${osm}: ${problem}`;
const messageOf = (err: unknown): string => (err instanceof Error ? err.message : String(err));

export class BlockBuilder {
  private readonly buildings: readonly PackBuilding[];
  private readonly blocks: ReadonlyMap<string, PackBuilding[]>;
  private readonly places: ReadonlyMap<string, number>;
  private readonly matched: ReadonlyMap<string, LoadedProfile>;
  private readonly streets: ReadonlyMap<string, LoadedEntry>;
  private readonly grids = new FacadeGridTable();
  private readonly signs = new SignCollector();
  private readonly options: Readonly<Record<BlockBody, BuildOptions>>;
  /** The meshes are taken apart at once: they need some material, and nothing draws it. */
  private readonly material = new MeshBasicMaterial();
  private gridsSent = 0;
  private problems: BlockProblems = { profiles: [], streets: [] };
  private firstSign = -1;

  constructor(buildings: readonly PackBuilding[], groundAt: (x: number, z: number) => number, profiles: ReadonlyMap<string, LoadedProfile>, entries: ReadonlyMap<string, LoadedEntry>) {
    this.buildings = buildings;
    this.blocks = blocksOf(buildings);
    this.places = new Map(buildings.map((b, i) => [b.id, i]));
    this.matched = matchProfiles(profiles, new Set(buildings.map((b) => b.id))).matched;
    this.streets = matchStreetEntries(entries, buildings, new Set(this.matched.keys())).matched;
    const optionsFor = (body: BlockBody): BuildOptions => {
      // A profile or an entry that cannot be drawn is reported; its building keeps its walls and roof.
      const base = profileBuildOptions(this.matched, groundAt, (...error) => { this.problems.profiles.push(profileErrorLine(...error)); }, this.grids, body === 'far', body === 'solid');
      const options = streetBuildOptions(this.streets, base, groundAt, this.grids, (file, osm, err) => {
        this.problems.streets.push(streetLine(file, osm, `could not be drawn (${messageOf(err)}); the building keeps the baseline`));
      }, this.signs);
      return {
        ...options,
        decorate: (b, builder, look) => {
          const before = this.signs.count;
          options.decorate(b, builder, look);
          if (this.signs.count > before && this.firstSign < 0) this.firstSign = this.places.get(b.id)!;
        },
      };
    };
    this.options = { full: optionsFor('full'), far: optionsFor('far'), solid: optionsFor('solid') };
  }

  build(key: string, body: BlockBody): BuiltBlock {
    const buildings = this.blocks.get(key);
    if (!buildings) throw new Error(`There is no block of buildings "${key}"`);
    this.problems = { profiles: [], streets: [] };
    this.firstSign = -1;
    const details = this.signs.detailTriangles;
    const [mesh] = buildBuildingMeshes(buildings, this.material, this.options[body]);
    // The builder gives every triangle three vertices of its own; drawn, the triangles share them.
    const geometry = packGeometry(body === 'solid' ? weldTriangles(mesh!.geometry) : shareVertices(mesh!.geometry));
    const pieces = body === 'solid' ? [] : piecesOf(mesh!.geometry.groups.map((g) => g.start + g.count), geometry.channels[0]!.array, geometry.index);
    const gridsFrom = this.gridsSent, grids = this.grids.from(gridsFrom);
    this.gridsSent = this.grids.size;
    const signs = this.signs.take(key);
    return {
      key, body, geometry, pieces, gridsFrom, grids, ...(body === 'solid' ? { signs: [], firstSign: -1 } : { signs, firstSign: this.firstSign }),
      detailTriangles: this.signs.detailTriangles - details, problems: this.problems,
    };
  }

  /** What is written wrongly in the profiles and the street entries of the pack's buildings `from` up to `to`. */
  check(from: number, to: number): BlockProblems {
    const problems: BlockProblems = { profiles: [], streets: [] };
    for (const b of this.buildings.slice(from, to)) {
      const lp = this.matched.get(b.id);
      if (lp) {
        try {
          for (const problem of checkProfile(lp.profile, resolveBuilding(b))) problems.profiles.push(`profile "${lp.slug}": ${problem}`);
        } catch (err) {
          problems.profiles.push(`profile "${lp.slug}": could not be checked (${messageOf(err)})`);
        }
      }
      const le = this.streets.get(b.id);
      if (le) {
        try {
          for (const problem of checkStreetEntry(le.entry, resolveBuilding(b), b.parts.map((p) => p.roof))) problems.streets.push(streetLine(le.file, b.id, problem));
        } catch (err) {
          problems.streets.push(streetLine(le.file, b.id, `could not be checked (${messageOf(err)})`));
        }
      }
    }
    return problems;
  }
}
