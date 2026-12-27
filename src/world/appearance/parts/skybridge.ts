import { Color } from 'three';
import type { PartDef } from '../part-registry.ts';
import type { LocalXZ } from '../profile.ts';
import { addPrism, nonNegativeFields, pointFields, positive, positiveFields } from '../primitives.ts';
import { isPoint } from '../walls.ts';
import type { XZ } from '../../ring.ts';

declare module '../profile.ts' {
  interface RoofPartTypes {
    /**
     * An enclosed footbridge in the air, from this building (`from`, inside or near it) straight to `to`, which
     * may lie inside a neighbour any distance away. `y` is its underside and `height` its depth, in metres above
     * the building base. With `band`, a strip of glass that high runs along it, `sill` (default 0.9) above the underside.
     */
    skybridge: { from: LocalXZ; to: LocalXZ; width: number; y: number; height: number; band?: number; sill?: number; glass?: string };
  }
}

const MIN_LENGTH = 0.5;          // m: shorter than this, from and to are the same point
const GLASS = '#38424b';         // the band's colour when the spec gives none
const DEFAULT_SILL = 0.9;

/** [underside, top] of each layer above y0, and whether it is the glass band; null when the band does not fit. */
function layers(height: number, band: number, sill: number): { from: number; to: number; glass: boolean }[] | null {
  if (band <= 0) return [{ from: 0, to: height, glass: false }];
  if (sill + band > height) return null;
  const out = [{ from: sill, to: sill + band, glass: true }];
  if (sill > 0) out.unshift({ from: 0, to: sill, glass: false });
  if (sill + band < height) out.push({ from: sill + band, to: height, glass: false });
  return out;
}

export default {
  type: 'skybridge',
  far: true,
  build(spec, ctx) {
    const { from, to, width, height } = spec;
    const band = spec.band ?? 0, sill = spec.sill ?? DEFAULT_SILL;
    if (!isPoint(from) || !isPoint(to) || !positive(width, height) || !(spec.y >= 0) || !(band >= 0) || !(sill >= 0)) return;
    const dx = to[0] - from[0], dz = to[1] - from[1];
    const length = Math.hypot(dx, dz);
    if (!(length >= MIN_LENGTH)) return;
    const stack = layers(height, band, sill);
    if (!stack) return;
    // Half the width, across the bridge.
    const nx = (-dz / length) * (width / 2), nz = (dx / length) * (width / 2);
    const outline: XZ[] = [
      ctx.at([from[0] + nx, from[1] + nz]), ctx.at([to[0] + nx, to[1] + nz]),
      ctx.at([to[0] - nx, to[1] - nz]), ctx.at([from[0] - nx, from[1] - nz]),
    ];
    const y0 = ctx.y(spec, from);
    const body = ctx.colour(spec, 'wall');
    const glass = new Color(spec.glass ?? GLASS);
    stack.forEach((l, i) => {
      // Only the top layer needs a roof and only the bottom one an underside; the joins between layers are hidden.
      const layer = () => addPrism(ctx.builder, outline, y0 + l.from, y0 + l.to, l.glass ? glass : body, i === stack.length - 1, i === 0);
      if (l.glass) ctx.builder.glass(layer); else layer();
    });
  },
  check(spec) {
    const out = [...positiveFields(spec, ['width', 'height']), ...nonNegativeFields(spec, ['y', 'band', 'sill']), ...pointFields(spec, ['from', 'to'])];
    if (typeof spec.y !== 'number') out.push('y must be the height of the underside above the base');
    if (isPoint(spec.from) && isPoint(spec.to) && Math.hypot(spec.to[0] - spec.from[0], spec.to[1] - spec.from[1]) < MIN_LENGTH) out.push('from and to must be at least 0.5 m apart');
    const band = spec.band ?? 0, sill = spec.sill ?? DEFAULT_SILL;
    if (positive(band, spec.height) && sill >= 0 && sill + band > spec.height) out.push(`sill ${sill} + band ${band} must fit in height ${spec.height}`);
    if (spec.glass !== undefined && !/^#[0-9a-f]{6}$/i.test(String(spec.glass))) out.push(`glass "${String(spec.glass)}" must be a '#rrggbb' colour`);
    return out;
  },
  // Only the end on this building is checked: the other end is inside a neighbour.
  points: (spec) => (isPoint(spec.from) ? [['from', spec.from, 'near']] : []),
} satisfies PartDef<'skybridge'>;
