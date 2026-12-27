import { styleGrid } from '../../facade-grid.ts';
import { WINDOW_HEADS, type WindowHead } from '../../facade-windows.ts';
import type { XZ } from '../../ring.ts';
import { WALL_SURFACES, type WallSurface } from '../../wall-surface.ts';
import type { PartDef, PointCheck } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { positive, positiveFields } from '../primitives.ts';
import { isPoint } from '../walls.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * A sheet of wall with the wall shader's own windows in it, laid in front of one stretch of a building's wall: for a
     * tower whose sides, or whose bays, have rows of windows of their own, which one rule for all its walls cannot give.
     * It runs from `left` to `right` (building-local points, as seen from outside), from `y` metres above the building's
     * base up `height`, and costs two triangles however many windows it holds. The windows are `width` × `tall`, one every
     * `spacing` metres with the first one's middle `start` metres from the left end (by default as many as fit, centred),
     * one row every `floor` metres with the first sill `sill` above the sheet's foot. The part's colour (the wall's by
     * default) is the wall between them; `surface` and `mortar` draw its pattern. Seen from its front only.
     */
    windowGrid: {
      left: LocalXZ; right: LocalXZ; y: number; height: number;
      width: number; tall: number; spacing: number; floor: number; sill: number; start?: number;
      head?: WindowHead; surface?: WallSurface; mortar?: string;
    };
  }
}

/** The wall shader darkens the foot of a wall; a sheet hangs on one, so its own ground lies far below. */
const NO_FOOT = -1e4;
/** How deep (m) the thin box is whose front alone is drawn. */
const THIN = 0.1;
const REQUIRED = ['height', 'width', 'tall', 'spacing', 'floor'] as const;

export default {
  type: 'windowGrid',
  far: true,
  solid: false,
  build(spec, ctx) {
    if (!isPoint(spec.left) || !isPoint(spec.right) || !positive(spec.height, spec.width, spec.tall, spec.spacing, spec.floor) || !Number.isFinite(spec.y) || !Number.isFinite(spec.sill)) return;
    const l = ctx.at(spec.left), r = ctx.at(spec.right), length = Math.hypot(r[0] - l[0], r[1] - l[1]);
    if (length < 0.1) return;
    const ux = (r[0] - l[0]) / length, uz = (r[1] - l[1]) / length, back = (p: XZ): XZ => [p[0] + uz * THIN, p[1] - ux * THIN];
    const { spacing, floor } = spec, w = Math.min(spec.width, spacing), h = Math.min(spec.tall, floor), side = (spacing - w) / 2 / spacing, foot = (floor - h) / 2;
    const count = Math.max(1, Math.floor(length / spacing + 1e-9)), start = spec.start ?? (length - (count - 1) * spacing) / 2;
    const y0 = ctx.rb.baseY + spec.y, y1 = y0 + spec.height, colour = ctx.colour(spec, 'wall');
    const grid = {
      ...styleGrid('concrete'), bay: spacing, floor, window: { x0: side, y0: foot / floor, x1: 1 - side, y1: (foot + h) / floor }, head: WINDOW_HEADS.find((x) => x === spec.head) ?? 'flat',
      surface: WALL_SURFACES.find((s) => s === spec.surface) ?? 'none', mortar: typeof spec.mortar === 'string' && /^#[0-9a-f]{6}$/i.test(spec.mortar) ? spec.mortar : null,
    };
    // An outer ring runs with its outside on the right: along this face from its right end to its left.
    ctx.builder.addWalls([r, l, back(l), back(r)], y0, y1, ctx.rb.baseY, colour, 'blank', undefined, NO_FOOT, undefined,
      () => [{ y0, y1, style: 'concrete', colour, grid, originU: length - start - spacing / 2, originY: y0 + spec.sill - foot }], (a, b) => !(a[0] === r[0] && a[1] === r[1] && b[0] === l[0] && b[1] === l[1]));
  },
  check: (spec) => {
    const out = positiveFields(spec, [...REQUIRED]);
    for (const name of REQUIRED) if (spec[name] === undefined) out.push(`${name} is required`);
    for (const name of ['y', 'sill'] as const) if (!Number.isFinite(spec[name])) out.push(`${name} must be a number`);
    for (const name of ['left', 'right'] as const) if (!isPoint(spec[name])) out.push(`${name} must be an [x, z] point`);
    if (spec.start !== undefined && !Number.isFinite(spec.start)) out.push('start must be a number');
    if (positive(spec.width, spec.spacing) && spec.width > spec.spacing) out.push(`width ${spec.width} must not be more than spacing ${spec.spacing}`);
    if (positive(spec.tall, spec.floor) && spec.tall > spec.floor) out.push(`tall ${spec.tall} must not be more than floor ${spec.floor}`);
    if (spec.head !== undefined && !WINDOW_HEADS.includes(spec.head)) out.push(`head "${String(spec.head)}" must be one of ${WINDOW_HEADS.join(', ')}`);
    if (spec.surface !== undefined && !WALL_SURFACES.includes(spec.surface)) out.push(`surface "${String(spec.surface)}" must be one of ${WALL_SURFACES.join(', ')}`);
    if (spec.mortar !== undefined && !(typeof spec.mortar === 'string' && /^#[0-9a-f]{6}$/i.test(spec.mortar))) out.push(`mortar "${String(spec.mortar)}" must be #rrggbb`);
    return out;
  },
  points: (spec) => (['left', 'right'] as const).flatMap((name): PointCheck[] => (isPoint(spec[name]) ? [[name, spec[name], 'near']] : [])),
} satisfies PartDef<'windowGrid'>;
