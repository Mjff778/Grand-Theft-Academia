/** Car colours: a model's bodywork is built in one placeholder colour, and each car swaps it for its own. Pure TypeScript. */
import { BufferAttribute, BufferGeometry, Color } from 'three';

/** The colour a model's bodywork is built in where it can be painted; it never reaches the screen. */
export const BODY_PAINT = '#ff00ff';

/** The colours a painted car comes in, the first the default. */
export const CAR_PAINTS = { white: '#e9eaea', black: '#141618', grey: '#55595e', silver: '#a9adb1', blue: '#1f3a5f', red: '#7d1a1e' } as const;
export type CarPaint = keyof typeof CAR_PAINTS;

/** Two colours closer than this, channel by channel, are the same. */
const SAME = 1e-4;

/** The placeholder as a colour attribute holds it: three numbers rounded to Float32. */
const placeholder = new Color(BODY_PAINT).toArray().map(Math.fround);

const made = new WeakMap<BufferGeometry, Map<string, BufferGeometry>>();

/** `g` with every vertex of BODY_PAINT in `hex` instead; everything but the colours is shared with `g`. The same geometry for the same g and hex. */
export function repainted(g: BufferGeometry, hex: string): BufferGeometry {
  let byHex = made.get(g);
  if (!byHex) made.set(g, byHex = new Map());
  let out = byHex.get(hex);
  if (out) return out;
  const colours = (g.getAttribute('color') as BufferAttribute).clone(), [r, gr, b] = new Color(hex).toArray();
  for (let k = 0; k < colours.count; k++) {
    if (Math.abs(colours.getX(k) - placeholder[0]!) < SAME && Math.abs(colours.getY(k) - placeholder[1]!) < SAME && Math.abs(colours.getZ(k) - placeholder[2]!) < SAME) colours.setXYZ(k, r!, gr!, b!);
  }
  out = new BufferGeometry();
  out.name = g.name;
  out.setIndex(g.index);
  for (const [name, attribute] of Object.entries(g.attributes)) out.setAttribute(name, name === 'color' ? colours : attribute);
  for (const group of g.groups) out.addGroup(group.start, group.count, group.materialIndex);
  out.boundingBox = g.boundingBox;
  out.boundingSphere = g.boundingSphere;
  byHex.set(hex, out);
  return out;
}
