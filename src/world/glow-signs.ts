import { BoxGeometry, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { mix, vec3, vec4 } from 'three/tsl';
import { emitter } from '../core/lighting-contract.ts';
import { LOOK } from '../environment/api.ts';
import type { LocalXZ } from './appearance/profile.ts';
import { buildingWalls, nearestWall, resolveBuilding, toWorld, type Wall } from './appearance/walls.ts';
import type { PackBuilding } from './pack-format.ts';

// Glowing signs (design doc 5.18): plain lit boards without lettering, red for emergency, blue for the hospital mark,
// white for a name strip. One file per building under glow-signs/, found by import.meta.glob. Each board hangs on the
// wall nearest its `wall` point, faces out of it, and lights up as the street lamps do (LOOK.lamps). They light nothing
// round them: the bloom, the haze and the wet street's reflection come from the lighting.

export type GlowSignKind = 'emergency' | 'hospital' | 'name';
export interface GlowSignSpec {
  /** Building-local point (m, as in profiles); the board goes on the nearest wall, facing out of it. */
  wall: LocalXZ;
  /** The board's centre above the building's base (m). */
  y: number;
  width: number;
  height: number;
  kind: GlowSignKind;
}
export interface GlowSignFile { osm: string; signs: GlowSignSpec[] }
export interface LoadedGlowSigns { slug: string; file: GlowSignFile }

/** How far the board stands off its wall (m), and how thick it is. */
export const SIGN_OFFSET = 0.08;
export const SIGN_DEPTH = 0.15;
/** A `wall` point farther than this from every wall is a problem (m), as for profile points. */
export const SIGN_TOLERANCE = 3;

/** Day base colour and night glow (scene-linear HDR, below the street lamp heads' 20) per kind. */
export const SIGN_COLOURS: Record<GlowSignKind, { day: [number, number, number]; night: [number, number, number] }> = {
  emergency: { day: [0.55, 0.05, 0.04], night: [9, 0.5, 0.35] },
  hospital: { day: [0.04, 0.16, 0.5], night: [0.4, 1.6, 7] },
  name: { day: [0.75, 0.75, 0.72], night: [6, 6, 5.5] },
};
const KINDS = Object.keys(SIGN_COLOURS) as GlowSignKind[];

export function loadGlowSigns(): LoadedGlowSigns[] {
  const modules = import.meta.glob<GlowSignFile>('./glow-signs/*.ts', { eager: true, import: 'default' });
  return Object.entries(modules)
    .map(([path, file]) => ({ slug: path.replace(/^.*\/(.+)\.ts$/, '$1'), file }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

/** Where a board goes: its centre (world), the wall it hangs on, and the problems with it (empty when it is fine). */
export function placeSign(building: PackBuilding, walls: readonly Wall[], spec: GlowSignSpec): { centre: Vector3; wall: Wall } | { problem: string } {
  if (!(spec.width > 0 && spec.height > 0)) return { problem: `size ${spec.width} × ${spec.height} m is not positive` };
  if (!KINDS.includes(spec.kind)) return { problem: `kind "${String(spec.kind)}" is not one of ${KINDS.join(', ')}` };
  const rb = resolveBuilding(building);
  const p = toWorld(rb, spec.wall);
  const near = nearestWall(walls, p);
  if (!near || near.distance > SIGN_TOLERANCE) return { problem: `wall [${spec.wall.join(', ')}] is ${near ? near.distance.toFixed(1) : '∞'} m from the nearest wall` };
  const { wall } = near;
  const dx = wall.b[0] - wall.a[0], dz = wall.b[1] - wall.a[1];
  const t = Math.min(1, Math.max(0, ((p[0] - wall.a[0]) * dx + (p[1] - wall.a[1]) * dz) / (wall.length * wall.length)));
  const out = SIGN_OFFSET + SIGN_DEPTH / 2;
  const centre = new Vector3(wall.a[0] + dx * t + wall.normal[0] * out, rb.baseY + spec.y, wall.a[1] + dz * t + wall.normal[1] * out);
  return { centre, wall };
}

/** The problems with one building's signs (empty when all are fine). */
export function checkGlowSigns(file: GlowSignFile, building: PackBuilding | undefined): string[] {
  if (!building) return [`building ${file.osm} is not in the world pack`];
  const walls = buildingWalls(resolveBuilding(building));
  return file.signs.flatMap((spec, i) => {
    const placed = placeSign(building, walls, spec);
    return 'problem' in placed ? [`signs[${i}]: ${placed.problem}`] : [];
  });
}

function signMaterial(kind: GlowSignKind): MeshBasicNodeMaterial {
  const { day, night } = SIGN_COLOURS[kind];
  const m = new MeshBasicNodeMaterial();
  m.colorNode = vec4(mix(vec3(...day), vec3(...night), LOOK.lamps), 1);
  return m;
}

/**
 * All signs as one emitter group: one instanced box mesh per kind. Signs with problems are left out and reported.
 */
export function createGlowSigns(files: readonly LoadedGlowSigns[], buildings: ReadonlyMap<string, PackBuilding>): { group: Group; problems: string[]; count: number } {
  const group = new Group();
  group.name = 'glow-signs';
  const problems: string[] = [];
  const boards = new Map<GlowSignKind, Matrix4[]>();
  const up = new Vector3(0, 1, 0);
  for (const { slug, file } of files) {
    const building = buildings.get(file.osm);
    if (!building) { problems.push(`glow signs "${slug}": building ${file.osm} is not in the world pack`); continue; }
    const walls = buildingWalls(resolveBuilding(building));
    file.signs.forEach((spec, i) => {
      const placed = placeSign(building, walls, spec);
      if ('problem' in placed) { problems.push(`glow signs "${slug}" signs[${i}]: ${placed.problem}`); return; }
      const { centre, wall } = placed;
      // The box's x runs along the wall, its z out of it.
      const turn = new Quaternion().setFromAxisAngle(up, Math.atan2(-(wall.b[1] - wall.a[1]), wall.b[0] - wall.a[0]));
      const m = new Matrix4().compose(centre, turn, new Vector3(spec.width, spec.height, SIGN_DEPTH));
      (boards.get(spec.kind) ?? boards.set(spec.kind, []).get(spec.kind)!).push(m);
    });
  }
  const box = new BoxGeometry(1, 1, 1);
  let count = 0;
  for (const kind of KINDS) {
    const list = boards.get(kind);
    if (!list) continue;
    const mesh = new InstancedMesh(box, signMaterial(kind), list.length);
    mesh.name = `glow-signs-${kind}`;
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    group.add(mesh);
    count += list.length;
  }
  return { group: emitter(group), problems, count };
}
