/** What the box-bodied vehicles are put together from: bodies with a wheel arch in their side, upright columns, tyres. Vehicle frame as in shapes.ts. */
import { CircleGeometry, CylinderGeometry, Shape, type BufferGeometry } from 'three';
import type { SurfaceName, VehicleParts } from './model.ts';
import { lathe, merged, mirrored, outlineOf, painted, prism, split, tube } from './shapes.ts';

export const RUBBER = '#1b1c1e';
/** Under the arches and beneath. */
const DARK = '#0c0d0e';

/** Parts by what they are made of. */
export type Lists = Record<SurfaceName, BufferGeometry[]>;
export const lists = (): Lists => ({ paint: [], glass: [], chrome: [], trim: [], lamp: [] });

/** One geometry a surface: the parts as they are, `right` on both sides, the right-hand one as given and mirrored. */
export function surfacesOf(parts: Lists, right: Lists, name: string): VehicleParts {
  const out: VehicleParts = {};
  for (const surface of Object.keys(parts) as SurfaceName[]) {
    const all = [...parts[surface], ...right[surface], ...right[surface].map(mirrored)];
    if (all.length > 0) out[surface] = merged(all, `${name} ${surface}`);
  }
  return out;
}

/** A wheel arch: a half circle of radius r about (x, y), its ends straight down to the foot of the body it is cut in. */
export interface Arch { x: number; y: number; r: number }

export const rect = (x0: number, x1: number, y0: number, y1: number): Shape => outlineOf([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);

/** A side outline with a wheel arch in its foot: the foot from `back` to `front`, then the rest of the points. */
export function arched(back: number, front: number, foot: number, arch: Arch, rest: readonly (readonly [number, number])[]): Shape {
  const s = new Shape();
  s.moveTo(back, foot);
  s.lineTo(arch.x - arch.r, foot);
  s.absarc(arch.x, arch.y, arch.r, Math.PI, 0, true);
  s.lineTo(arch.x + arch.r, foot);
  s.lineTo(front, foot);
  for (const [x, y] of rest) s.lineTo(x, y);
  s.closePath();
  return s;
}

/** A body with an arch in it, as a prism of its side outline: its paint, and what lies under the arch and beneath, dark and dull. */
export function shell(parts: Lists, outline: Shape, width: number, radius: number, foot: number, arch: Arch, hex: string): void {
  const [under, outside] = split(prism(outline, width, radius, hex),
    (x, y, z) => y < foot + 0.005 || (Math.abs(z) < width / 2 - radius && y < arch.y + arch.r + 0.002 && Math.hypot(x - arch.x, Math.max(y - arch.y, 0)) < arch.r + 0.002));
  parts.trim.push(painted(under, DARK));
  parts.paint.push(outside);
}

/** A plan outline (x, z) given height, its edges rounded. */
export const column = (points: readonly (readonly [x: number, z: number])[], y0: number, y1: number, radius: number, hex?: string): BufferGeometry =>
  prism(outlineOf(points), y1 - y0, radius, hex).rotateX(Math.PI / 2).translate(0, (y0 + y1) / 2, 0);

/** The trim round an arch, a bar of radius `thick` standing out of the side at z = `half`. */
export function archTrim(arch: Arch, foot: number, half: number, thick: number, hex?: string): BufferGeometry {
  const r = arch.r + thick * 0.35;
  const ring = Array.from({ length: 9 }, (_, k) => (k * Math.PI) / 8).map((a) => [arch.x + r * Math.cos(a), arch.y + r * Math.sin(a), half] as const);
  return tube([[arch.x + r, foot, half], ...ring, [arch.x - r, foot, half]], thick, hex, 22, 6);
}

/** A tyre `radius` high on a rim, `half` its half width, its middle at z = `at`. */
export function tyre(radius: number, rim: number, half: number, at = 0): BufferGeometry {
  const wall = rim + (radius - rim) * 0.5, shoulder = radius - (radius - rim) * 0.17;
  const outer = [[rim, half - 0.01], [wall, half], [shoulder, half - 0.012], [radius - 0.008, half - 0.045], [radius, half - 0.08]] as const;
  return lathe([...outer.map(([r, z]) => [r, at - z] as const), ...[...outer].reverse().map(([r, z]) => [r, at + z] as const)], 28, RUBBER);
}

/** Hand holes round a wheel's disc, near black, lying on it at z: `count` of radius `r`, `from` the middle; `long` stretches them along the rim. */
export const handHoles = (count: number, r: number, from: number, z: number, long = 1): BufferGeometry[] =>
  Array.from({ length: count }, (_, k) => painted(new CircleGeometry(r, 8).scale(1, long, 1).translate(from, 0, z).rotateZ((k * 2 * Math.PI) / count), '#040405'));

/** A steel wheel's colour and how many long openings its disc has. */
interface Rim { hex: string; holes: number }
/** Its rim out to z = `lip`, its disc at z = `disc`. */
const rimOf = (lip: number, disc: number, hex: string): BufferGeometry => lathe([
  [0.225, lip - 0.012], [0.228, lip], [0.215, lip + 0.003], [0.205, lip - 0.02], [0.198, disc], [0.19, disc], [0.19, disc], [0.06, disc + 0.012],
], 26, hex);
const capOf = (disc: number): BufferGeometry => lathe([[0.085, disc + 0.008], [0.083, disc + 0.035], [0.07, disc + 0.045], [0.07, disc + 0.045], [0.045, disc + 0.05], [0.04, disc + 0.07], [0, disc + 0.074]], 16);
const openings = (count: number, disc: number): BufferGeometry[] => handHoles(count, 0.021, 0.152, disc + 0.0085, count > 6 ? 1.7 : 2.3);

/** A light truck's front wheel: a steel disc near the outer face, a chrome cap. */
export function steelWheel(radius: number, { hex, holes }: Rim): VehicleParts {
  return {
    trim: merged([tyre(radius, 0.225, 0.12), rimOf(0.112, 0.075, hex), painted(new CircleGeometry(0.235, 14).rotateY(Math.PI).translate(0, 0, -0.105), DARK), ...openings(holes, 0.075)], 'front wheel'),
    chrome: capOf(0.075),
  };
}

/** Its rear pair: the outer wheel's disc lies deep inside the rim. */
export function steelDual(radius: number, { hex, holes }: Rim): VehicleParts {
  const at = 0.13, out = at + 0.11, disc = out - 0.12;
  return {
    trim: merged([
      tyre(radius, 0.225, 0.11, -at), tyre(radius, 0.225, 0.11, at), rimOf(out - 0.008, disc, hex), painted(new CylinderGeometry(0.21, 0.21, 0.1, 14, 1, true).rotateX(Math.PI / 2), DARK),
      painted(new CircleGeometry(0.235, 14).rotateY(Math.PI).translate(0, 0, -out + 0.015), DARK), ...openings(holes, disc),
    ], 'dual wheel'),
    chrome: capOf(disc),
  };
}
