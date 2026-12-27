/**
 * Puts an animal's meshes together: the skin of its flesh and the hard or thin parts laid on it (bill, toes, claws, long
 * feathers), every vertex coloured and hung on bones. Shapes are given on the right side (+z); `pair` lays them on both.
 */
import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Uint16BufferAttribute, Vector3 } from 'three';
import type { Flesh, Skin, SkinPoint, Vec3 } from './animal-flesh.ts';

/** How the coat looks at a point of the skin. */
export interface CoatPaint {
  colour: Color;
  /** A marking with a sharp edge: its colour, and how far the point is outside it (m, below 0 inside). */
  mark?: { colour: Color; outside: number };
  /** Shorter or longer than the muscles say (times). */
  trim?: number;
  /** Feathers: rows along the body, rows across it, how clearly they show (0–1), and how clearly fine bars cross them. */
  plume?: readonly [along: number, across: number, scales: number, bars: number];
}
export type CoatPainter = (p: Vec3, out: Vec3, skin: SkinPoint) => CoatPaint;

/** The bones one end of a part hangs on. */
export type Hold = readonly (readonly [bone: string, weight: number])[];
/** How a colour goes along a part, from its root (0) to its tip (1). */
export type PartPaint = Color | ((s: number) => Color);

const NO_MARK = { colour: new Color(0, 0, 0), outside: 1 };
const paintAt = (paint: PartPaint, s: number): Color => (paint instanceof Color ? paint : paint(s));

interface Vertex { p: Vec3; n: Vec3; colour: Color; hold: Hold; mark?: CoatPaint['mark']; lie?: Vec3; coat?: number; plume?: CoatPaint['plume'] }

export class AnimalMesh {
  private readonly bones: ReadonlyMap<string, number>;
  private side: 1 | -1 = 1;
  private count = 0;
  private readonly positions: number[] = [];
  private readonly normals: number[] = [];
  private readonly colours: number[] = [];
  private readonly marks: number[] = [];
  private readonly lies: number[] = [];
  private readonly plumes: number[] = [];
  private readonly boneIndex: number[] = [];
  private readonly boneWeight: number[] = [];
  private readonly index: number[] = [];

  /** `bones` in the order of the skeleton. */
  constructor(bones: readonly string[]) {
    this.bones = new Map(bones.map((name, i) => [name, i]));
  }

  /** Runs `lay` twice, the second time mirrored to the left; a bone ending in "$" is the right one's or the left one's. */
  pair(lay: () => void): void {
    lay();
    this.side = -1;
    lay();
    this.side = 1;
  }

  private add({ p, n, colour, hold, mark = NO_MARK, lie = [-1, 0, 0], coat = 0, plume = [0, 0, 0, 0] }: Vertex): number {
    const { side } = this;
    this.positions.push(p[0], p[1], p[2] * side);
    this.normals.push(n[0], n[1], n[2] * side);
    this.colours.push(colour.r, colour.g, colour.b);
    this.marks.push(mark.colour.r, mark.colour.g, mark.colour.b, mark.outside);
    this.lies.push(lie[0], lie[1], lie[2] * side, coat);
    this.plumes.push(...plume);
    for (let i = 0; i < 4; i++) {
      const held = hold[i];
      const name = held?.[0].replace('$', side > 0 ? 'R' : 'L');
      const bone = name === undefined ? 0 : this.bones.get(name);
      if (bone === undefined) throw new Error(`there is no bone ${name}`);
      this.boneIndex.push(bone);
      this.boneWeight.push(held?.[1] ?? 0);
    }
    return this.count++;
  }

  private face(a: number, b: number, c: number): void {
    if (this.side > 0) this.index.push(a, b, c);
    else this.index.push(a, c, b);
  }

  /** The skin of the flesh. */
  skin(flesh: Flesh, { positions, normals, index, swell }: Skin, paint: CoatPainter): void {
    const first = this.count;
    for (let i = 0; i < positions.length; i += 3) {
      const p: Vec3 = [positions[i]!, positions[i + 1]!, positions[i + 2]!], n: Vec3 = [normals[i]!, normals[i + 1]!, normals[i + 2]!];
      // Bones and colours belong to the flesh under it.
      const own: Vec3 = [p[0] - n[0] * swell, p[1] - n[1] * swell, p[2] - n[2] * swell];
      const described = flesh.describe(...own), { colour, mark, trim = 1, plume } = paint(own, n, described);
      // The coat lies along the skin.
      const [lx, ly, lz] = described.lie, up = lx * n[0] + ly * n[1] + lz * n[2];
      const l = new Vector3(lx - up * n[0], ly - up * n[1], lz - up * n[2]);
      if (l.lengthSq() < 1e-8) l.set(-n[1], n[0], 0);
      l.normalize();
      this.add({ p, n, colour, hold: described.bones, mark, lie: [l.x, l.y, l.z], coat: described.coat * trim, plume });
    }
    for (const i of index) this.index.push(first + i);
  }

  /**
   * A round limb along a smooth path: `radius(s)` gives how thick it is, upright and across, at the share `s` of its
   * length. Both ends are rounded off.
   */
  limb(path: readonly Vec3[], radius: (s: number) => number | readonly [up: number, across: number], paint: PartPaint, hold: Hold | ((s: number) => Hold), along = 10, round = 8): void {
    const curve = new CatmullRomCurve3(path.map((p) => new Vector3(...p)), false, 'centripetal');
    const rings: number[][] = [];
    const t = new Vector3(), up = new Vector3(), across = new Vector3(), n = new Vector3();
    /** Two rings at each end close it in a round cap: how far along the cap and how wide there. */
    const stations: { s: number; beyond: number; wide: number }[] = [
      { s: 0, beyond: -0.95, wide: 0.3 }, { s: 0, beyond: -0.6, wide: 0.8 },
      ...Array.from({ length: along + 1 }, (_, i) => ({ s: i / along, beyond: 0, wide: 1 })),
      { s: 1, beyond: 0.6, wide: 0.8 }, { s: 1, beyond: 0.95, wide: 0.3 },
    ];
    for (const { s, beyond, wide } of stations) {
      const r = radius(s), [ru, ra] = typeof r === 'number' ? [r, r] : r;
      const c = curve.getPoint(s);
      curve.getTangent(s, t);
      // Upright as far as the path lets it be; across is always to the side.
      across.set(0, 0, 1).addScaledVector(t, -t.z);
      if (across.lengthSq() < 0.05) across.set(1, 0, 0).addScaledVector(t, -t.x);
      across.normalize();
      up.crossVectors(across, t);
      c.addScaledVector(t, beyond * Math.min(ru, ra));
      const colour = paintAt(paint, s), held = typeof hold === 'function' ? hold(s) : hold;
      rings.push(Array.from({ length: round }, (_, k) => {
        const a = (k / round) * Math.PI * 2, cu = Math.cos(a), ca = Math.sin(a);
        n.set(0, 0, 0).addScaledVector(up, cu / ru).addScaledVector(across, ca / ra).normalize().multiplyScalar(Math.sqrt(Math.max(1 - beyond * beyond, 0)))
          .addScaledVector(t, beyond).normalize();
        const p = c.clone().addScaledVector(up, cu * ru * wide).addScaledVector(across, ca * ra * wide);
        return this.add({ p: [p.x, p.y, p.z], n: [n.x, n.y, n.z], colour, hold: held, lie: [t.x, t.y, t.z] });
      }));
    }
    this.tube(rings);
  }

  /** Joins rings that run along the part and closes both ends, or the far one alone. The rings go from up to across (z). */
  private tube(rings: readonly (readonly number[])[], open = false): void {
    const round = rings[0]!.length;
    for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < round; k++) {
      const a = rings[i]![k]!, b = rings[i]![(k + 1) % round]!, c = rings[i + 1]![(k + 1) % round]!, d = rings[i + 1]![k]!;
      this.face(a, b, c);
      this.face(a, c, d);
    }
    const start = rings[0]!, end = rings[rings.length - 1]!;
    for (let k = 1; k < round - 1; k++) {
      if (!open) this.face(start[0]!, start[k + 1]!, start[k]!);
      this.face(end[0]!, end[k]!, end[k + 1]!);
    }
  }

  /**
   * Cross-sections along x, given as points from the top round the right side to the bottom (z from 0 out and back to
   * 0); the left side is their mirror image. The first end is left open, inside the head. For the bill. `paint` is given each point.
   */
  loft(sections: readonly { x: number; half: readonly (readonly [y: number, z: number])[] }[], paint: (p: Vec3, out: Vec3) => Color, hold: Hold): void {
    const outline = sections.map(({ x, half }) => [...half.map(([y, z]) => new Vector3(x, y, z)), ...half.slice(1, -1).reverse().map(([y, z]) => new Vector3(x, y, -z))]);
    const round = outline[0]!.length, last = outline.length - 1;
    const n = new Vector3(), a = new Vector3(), b = new Vector3();
    const rings = outline.map((ring, i) => ring.map((p, k) => {
      a.copy(outline[Math.min(i + 1, last)]![k]!).sub(outline[Math.max(i - 1, 0)]![k]!);
      b.copy(ring[(k + 1) % round]!).sub(ring[(k + round - 1) % round]!);
      n.crossVectors(b, a).normalize();
      const out: Vec3 = [n.x, n.y, n.z], at: Vec3 = [p.x, p.y, p.z];
      return this.add({ p: at, n: out, colour: paint(at, out), hold });
    }));
    this.tube(rings, true);
  }

  /** An ellipsoid with its axes along x, y and z. */
  ball(at: Vec3, radii: Vec3, paint: Color | ((out: Vec3) => Color), bone: string, round = 12): void {
    const rows = Math.max(4, Math.round(round / 2));
    const rings: number[][] = [];
    for (let i = 0; i <= rows; i++) {
      const a = Math.PI * Math.min(Math.max(i / rows, 0.02), 0.98);
      rings.push(Array.from({ length: round }, (_, k) => {
        const b = (k / round) * Math.PI * 2, u: Vec3 = [-Math.cos(a), Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b)];
        const n = new Vector3(u[0] / radii[0], u[1] / radii[1], u[2] / radii[2]).normalize();
        const out: Vec3 = [n.x, n.y, n.z];
        return this.add({ p: [at[0] + u[0] * radii[0], at[1] + u[1] * radii[1], at[2] + u[2] * radii[2]], n: out, colour: paint instanceof Color ? paint : paint(out), hold: [[bone, 1]] });
      }));
    }
    this.tube(rings);
  }

  /**
   * A long feather or a web: a thin blade along `path`, `width(s)` to each side of it (m), `up` its upper side. It is
   * a closed sheet, a little thicker along the middle; `paint` is given how far along (0–1) and across (−1–1) it is.
   */
  blade(path: readonly Vec3[], width: (s: number) => number, up: Vec3, paint: (s: number, across: number) => Color, hold: Hold | ((s: number) => Hold), along = 8, thick = 0.0016): void {
    const curve = new CatmullRomCurve3(path.map((p) => new Vector3(...p)), false, 'centripetal');
    const t = new Vector3(), across = new Vector3(), top = new Vector3();
    /** Once round: across, and how far over or under the middle of the sheet. */
    const ring: readonly (readonly [across: number, over: number])[] = [[1, 0], [0.5, 0.75], [0, 1], [-0.5, 0.75], [-1, 0], [-0.5, -0.75], [0, -1], [0.5, -0.75]];
    const rings: number[][] = [];
    for (let i = 0; i <= along; i++) {
      const s = i / along, c = curve.getPoint(s), w = Math.max(width(s), 0.0004);
      curve.getTangent(s, t);
      top.set(...up).addScaledVector(t, -(up[0] * t.x + up[1] * t.y + up[2] * t.z)).normalize();
      across.crossVectors(t, top);
      const held = typeof hold === 'function' ? hold(s) : hold;
      rings.push(ring.map(([a, o]) => {
        const p = c.clone().addScaledVector(across, a * w).addScaledVector(top, o * thick);
        const n = top.clone().multiplyScalar(o === 0 ? 0 : Math.sign(o)).addScaledVector(across, a * (o === 0 ? 1 : 0.35)).normalize();
        return this.add({ p: [p.x, p.y, p.z], n: [n.x, n.y, n.z], colour: paint(s, a), hold: held, lie: [t.x, t.y, t.z] });
      }));
    }
    // The ring runs from across to over: the other way round than a limb's.
    this.tube(rings.map((r) => [...r].reverse()));
  }

  /** What was laid, as one indexed geometry with what its material reads: `bare` only colours, `far` those and the markings. */
  geometry(name: string, coat: 'fur' | 'feathers' | 'far' | 'bare'): BufferGeometry {
    const g = new BufferGeometry();
    g.name = name;
    g.setAttribute('position', new Float32BufferAttribute(this.positions, 3));
    g.setAttribute('normal', new Float32BufferAttribute(this.normals, 3));
    g.setAttribute('skinIndex', new Uint16BufferAttribute(this.boneIndex, 4));
    g.setAttribute('skinWeight', new Float32BufferAttribute(this.boneWeight, 4));
    g.setAttribute('color', new Float32BufferAttribute(this.colours, 3));
    if (coat !== 'bare') g.setAttribute('mark', new Float32BufferAttribute(this.marks, 4));
    // three skins the tangents with the normals: that is how the lie of the fur follows the bones.
    if (coat === 'fur') g.setAttribute('tangent', new Float32BufferAttribute(this.lies, 4));
    if (coat === 'feathers') g.setAttribute('plume', new Float32BufferAttribute(this.plumes, 4));
    g.setIndex(this.count > 65_535 ? this.index : new Uint16BufferAttribute(this.index, 1));
    return g;
  }
}
