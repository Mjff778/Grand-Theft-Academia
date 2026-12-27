import type { Color } from 'three';
import { standsOut, type PartContext, type PartDef } from '../part-registry.ts';
import type { Vec3 } from '../../building-geometry.ts';
import type { Datum, RoofPartBase, RoofPartTypes, WallSelector } from '../profile.ts';
import { MAX_REPEAT, addOutward, nonNegativeFields, positive, positiveFields } from '../primitives.ts';
import { addRelief, coveredTo, datumField, datumY, selectorFields, selectorPoints, wallFrame, wallsOf } from '../wall-features.ts';
import { columnCentres } from '../windows.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * Deep frames standing out of the walls round each window, as on precast concrete facades: in rows and
     * columns like a facade rule (`spacing`, `margin` default 0.5, `firstSill` above `datum` (default the wall's ground; 'base' counts from the part's base),
     * `floorHeight`, `rows`, default as many as fit). Each frame is `width` across at the top and
     * `bottomWidth` (default `width`) at the bottom, `height` tall, and stands `depth` out at the top and
     * `bottomDepth` (default `depth`) at the bottom; the pane inside is `opening` wide, set back on the wall.
     * The sill is `sill` high (default as thick as the jambs at the bottom; 0 leaves the frame open below, on
     * two legs) and the head 1.5 times that; the pane runs `pane` metres down from the head (default to the sill).
     * The frame takes the part's colour (default the wall's), the pane `glass` (default the trim colour).
     * Frames another part of the building covers are left out.
     */
    windowHoods: WallSelector & {
      width: number; bottomWidth?: number; height: number; depth: number; bottomDepth?: number; opening: number;
      sill?: number; pane?: number; spacing: number; margin?: number; firstSill: number; floorHeight: number; rows?: number; glass?: string; datum?: Datum;
    };
  }
}

const GLASS_OFFSET = 0.02;   // m, the pane in front of the wall plane
const HEAD = 1.5;            // the head is this many times as deep as the sill

/** Sill height and head height of a frame: by default the sill is as thick as the jambs at the bottom; the head is HEAD times the jambs. */
function frameSizes(bottomWidth: number, opening: number, sill?: number): { sill: number; head: number } {
  const jamb = (bottomWidth - opening) / 2;
  return { sill: sill ?? jamb, head: HEAD * jamb };
}

/** What every hood of one windowHoods part shares, and where one hood stands. */
interface Hood {
  /** (u across the hood from its centre, v up from its foot, d out of the wall) → world. */
  at(u: number, v: number, d: number): Vec3;
  tw: number; bw: number; iw: number; h: number; sill: number; head: number; paneBottom: number;
  /** Metres the hood stands out of the wall at height v (from `bottomDepth` at the foot to `depth` at the top). */
  depthAt(v: number): number;
  frame: Color; glass: Color;
}

/**
 * Calls `draw` for each hood the part has, in order: the walls the selector picks, then each column, then each row up
 * from the lowest, leaving out rows above the wall's top and those another part covers. `build` and `buildFar` both
 * walk the hoods through here, so their glass() calls, one per hood, come in the same order.
 */
function eachHood(spec: RoofPartTypes['windowHoods'] & RoofPartBase, ctx: PartContext, draw: (hood: Hood) => void): void {
  const tw = spec.width / 2;
  const bw = (spec.bottomWidth ?? spec.width) / 2;
  const iw = spec.opening / 2;
  const h = spec.height;
  const td = spec.depth;
  const bd = spec.bottomDepth ?? spec.depth;
  if (!positive(tw, bw, iw, h, td, bd, spec.spacing, spec.floorHeight) || !(spec.firstSill >= 0) || !(iw < bw && iw < tw)) return;
  const { sill, head } = frameSizes(2 * bw, spec.opening, spec.sill);
  if (!(sill >= 0) || !(sill + head < h)) return;
  const paneBottom = spec.pane === undefined ? sill : Math.max(sill, h - head - spec.pane);
  if (!(paneBottom < h - head)) return;
  const frame = ctx.colour(spec, 'wall');
  const glass = ctx.colour({ colour: spec.glass }, 'trim');
  const rows = Math.min(MAX_REPEAT, spec.rows ?? MAX_REPEAT);
  const depthAt = (v: number) => bd + ((td - bd) * v) / h;

  for (const wall of wallsOf(ctx.rb, spec)) {
    const datum = datumY(ctx, wall, spec.datum);
    for (const centre of columnCentres(wall.length, 2 * Math.max(tw, bw), spec.spacing, spec.margin ?? 0.5)) {
      const onWall = wallFrame(wall, centre);
      const cover = coveredTo(ctx.rb, wall, centre);
      for (let r = 0; r < rows; r++) {
        const y0 = datum + spec.firstSill + r * spec.floorHeight;
        if (y0 + h > wall.top + 1e-9) break;
        if (cover > y0) continue;
        draw({ at: (u, v, d) => onWall(u, y0 + v, d), tw, bw, iw, h, sill, head, paneBottom, depthAt, frame, glass });
      }
    }
  }
}

/** The frame's four outlines (u, v) round the pane: two jambs, the sill (when there is one) and the head. */
function frameOutlines({ tw, bw, iw, h, sill, head }: Hood): [number, number][][] {
  const out: [number, number][][] = [
    [[-bw, 0], [-iw, 0], [-iw, h], [-tw, h]],     // jamb
    [[iw, 0], [bw, 0], [tw, h], [iw, h]],         // jamb
  ];
  if (sill > 0) out.push([[-iw, 0], [iw, 0], [iw, sill], [-iw, sill]]);   // sill
  out.push([[-iw, h - head], [iw, h - head], [iw, h], [-iw, h]]);        // head
  return out;
}

/** A hood standing out more than this (m) keeps its sides in the simplified body, so a deep bay keeps its bulk. */
const FAR_SIDES_DEPTH = 0.5;

export default {
  type: 'windowHoods',
  solid: (spec) => standsOut(Math.max(spec.depth, spec.bottomDepth ?? 0)),
  build(spec, ctx) {
    eachHood(spec, ctx, (hood) => {
      const { at, iw, h, head, paneBottom, depthAt } = hood;
      for (const uv of frameOutlines(hood)) {
        const back: Vec3[] = uv.map(([u, v]) => at(u, v, 0));
        const front: Vec3[] = uv.map(([u, v]) => at(u, v, depthAt(v)));
        addRelief(ctx.builder, back, front, hood.frame);
      }
      const behind = at(0, h / 2, -1);
      const p = (u: number, v: number) => at(u, v, GLASS_OFFSET);
      ctx.builder.glass(() => {
        addOutward(ctx.builder, p(-iw, paneBottom), p(iw, paneBottom), p(iw, h - head), hood.glass, behind);
        addOutward(ctx.builder, p(-iw, paneBottom), p(iw, h - head), p(-iw, h - head), hood.glass, behind);
      });
    });
  },
  /**
   * The simplified body: each hood as its front face alone, in the plane the real hood's front stands in (so nothing
   * lies in the wall's plane): the frame as one flat quad per outline and the pane between them, 10 triangles a hood.
   * A hood deeper than FAR_SIDES_DEPTH adds its four sides, one quad each from the wall to the front: 18 triangles.
   */
  buildFar(spec, ctx) {
    eachHood(spec, ctx, (hood) => {
      const { at, tw, bw, iw, h, head, paneBottom, depthAt } = hood;
      const front = (u: number, v: number) => at(u, v, depthAt(v));
      const behind = at(0, h / 2, -1);
      const quad = (q: readonly Vec3[], colour: Color, inside: Vec3) => {
        addOutward(ctx.builder, q[0]!, q[1]!, q[2]!, colour, inside);
        addOutward(ctx.builder, q[0]!, q[2]!, q[3]!, colour, inside);
      };
      for (const uv of frameOutlines(hood)) quad(uv.map(([u, v]) => front(u, v)), hood.frame, behind);
      ctx.builder.glass(() => {
        quad([front(-iw, paneBottom), front(iw, paneBottom), front(iw, h - head), front(-iw, h - head)], hood.glass, behind);
      });
      if (Math.max(depthAt(0), depthAt(h)) > FAR_SIDES_DEPTH) {
        const inside = at(0, h / 2, depthAt(h / 2) / 2);
        const outline: [number, number][] = [[-bw, 0], [bw, 0], [tw, h], [-tw, h]];
        outline.forEach(([u, v], i) => {
          const [u2, v2] = outline[(i + 1) % outline.length]!;
          quad([at(u, v, 0), at(u2, v2, 0), front(u2, v2), front(u, v)], hood.frame, inside);
        });
      }
    });
  },
  check: (spec) => {
    const out = [
      ...selectorFields(spec),
      ...datumField(spec),
      ...positiveFields(spec, ['width', 'bottomWidth', 'height', 'depth', 'bottomDepth', 'opening', 'pane', 'spacing', 'floorHeight', 'rows']),
      ...nonNegativeFields(spec, ['firstSill', 'margin', 'sill']),
    ];
    for (const name of ['width', 'height', 'depth', 'opening', 'spacing', 'firstSill', 'floorHeight'] as const) {
      if (spec[name] === undefined) out.push(`${name} is required`);
    }
    const bottom = spec.bottomWidth ?? spec.width;
    if (positive(spec.opening, bottom, spec.width, spec.height)) {
      if (spec.opening >= Math.min(bottom, spec.width)) out.push(`opening ${spec.opening} must be narrower than the frame (${Math.min(bottom, spec.width)} m)`);
      else {
        const { sill, head } = frameSizes(bottom, spec.opening, typeof spec.sill === 'number' && spec.sill >= 0 ? spec.sill : undefined);
        if (sill + head >= spec.height) out.push(`height ${spec.height} leaves no room for the pane between the sill and the head (${+(sill + head).toFixed(2)} m)`);
      }
    }
    if (spec.glass !== undefined && !(typeof spec.glass === 'string' && /^#[0-9a-f]{6}$/i.test(spec.glass))) out.push(`glass "${String(spec.glass)}" must be #rrggbb`);
    return out;
  },
  points: (spec) => selectorPoints(spec),
} satisfies PartDef<'windowHoods'>;
