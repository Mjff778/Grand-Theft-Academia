/**
 * Which windows are lit at night, and in what light (design doc 5.16.6). The building material lights its panes by it
 * (src/world/building-weather.ts), and what glass mirrors of the windows opposite goes by the same (mirror-nodes.ts), so
 * that both show the same ones.
 */
import { clamp, fract, mix, step, vec2, vec3 } from 'three/tsl';
import { hash12, type N } from '../core/noise-nodes.ts';
import { LOOK } from './look-uniforms.ts';

/** The lot of a window drawn on a wall, from 0 to 1: by its place in the wall's grid and its building's seed. */
export const drawnWindowLot = (pane: N, seed: N): N => hash12(pane.add(vec2(seed.mul(0.0137), seed.mul(0.0071))));

/** The lot of a window that was built, from 0 to 1: by its number in its building and the building's seed. */
export const builtWindowLot = (number: N, seed: N): N => hash12(vec2(number.mul(1.37).add(seed.mul(0.011)), seed.mul(0.0053)));

/** The light of the window with this lot: none when it is dark at this hour. The room behind makes it uneven, which is for whoever shows it near. */
export function windowLight(lot: N): N {
  const on = step(LOOK.windowsLit.oneMinus(), lot), kind: N = fract(lot.mul(57.31)).toVar();
  const tint = mix(mix(vec3(1.0, 0.58, 0.26), vec3(1.0, 0.78, 0.5), clamp(kind.mul(1.6), 0, 1)), vec3(0.72, 0.88, 1.0), step(0.82, kind));
  return tint.mul(on).mul(LOOK.windowGlow).mul(fract(lot.mul(13.7)).mul(0.8).add(0.35));
}
