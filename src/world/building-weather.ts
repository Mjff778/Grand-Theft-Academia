/**
 * Weather, relief and lit windows on the building material (design doc 5.16.4, 5.16.6).
 */
import type { MeshStandardNodeMaterial } from 'three/webgpu';
import { Fn, If, abs, attribute, cameraViewMatrix, dot, float, floor, fract, luminance, mix, normalWorld, normalWorldGeometry, normalize, positionWorld, property, smoothstep, step, uv, vec2, vec3, vec4 } from 'three/tsl';
import { fbm, vnoise, type N } from '../core/noise-nodes.ts';
import { builtWindowLot, drawnWindowLot, LOOK, mirrorsTheCampus, WINDOW_FACES, windowLight } from '../environment/api.ts';
import { bumpedNormal, distantLampLight, eyeDistance } from './surface-nodes.ts';

/**
 * How far out of true a pane hangs, and how wavy its glass is, radians, where it mirrors more than the sky: so every
 * window breaks what it shows a little otherwise than the next.
 */
export const PANE = { tilt: 0.007, wave: 0.004, waveLength: 0.8 } as const;

/** How far the glass leans along the wall and up, radians: `lot` is its window's, `at` the place on the wall, metres along it and up. */
export function paneLean(lot: N, at: N): N {
  const p: N = at.div(PANE.waveLength).toVar();
  const hung = vec2(fract(lot.mul(91.7)), fract(lot.mul(47.9))).sub(0.5).mul(2 * PANE.tilt);
  return hung.add(vec2(vnoise(p), vnoise(p.add(37.7))).sub(0.5).mul(2 * PANE.wave));
}

/** This pixel's window by its lot, from 0 to 1. */
const windowLot = (): N => {
  const surface = attribute('surface', 'vec3');
  return mix(drawnWindowLot(floor(uv()).toVar(), surface.y), builtWindowLot(surface.z, surface.y), step(1.5, surface.x));
};

/**
 * Dresses the building material (building-node-material.ts) in place: its own colour and roughness nodes keep
 * deciding walls, windows and glass; this adds on top
 * - rain streaks, damp patches and a splashed foot on walls, wet roofs and sills (scaled by LOOK.weathering and LOOK.wet),
 * - relief from the wall's own pattern, near the camera,
 * - light in some windows (LOOK.windowsLit of them, chosen by building and pane, the same every time), and the street
 *   lamps' light on the lower storeys in the distance,
 * - at the ultra tier, what stands opposite in the glass, each pane hanging a little out of true.
 * Call once per material.
 */
export function weatherBuildingMaterial(material: MeshStandardNodeMaterial): void {
  const base = material.colorNode as N;
  const baseRoughness = material.roughnessNode as N;
  if (!base || !baseRoughness) throw new Error('weatherBuildingMaterial: the building material has no colour or roughness node');
  const relief = property('float', 'WallRelief');
  const glassHere = property('float', 'WallGlass');
  const wallColour = property('vec3', 'WallColour');
  const wallRise = property('float', 'WallRise');

  material.colorNode = Fn(() => {
    const colour = base.rgb.toVar();
    const p = positionWorld.toVar();
    const n = normalize(normalWorld).toVar();
    const upright = smoothstep(0.75, 0.35, abs(n.y)).toVar();
    const isGlass = step(baseRoughness, 0.1).toVar();
    glassHere.assign(isGlass);
    relief.assign(luminance(colour));
    const s = dot(p.xz, vec2(n.z.negate(), n.x)).toVar();
    // Rain runs down walls in streaks and leaves broad damp patches; the foot of the wall is splashed dark.
    const streak = fbm(vec2(s.mul(1.1), p.y.mul(0.06)), 3).toVar();
    const patch = fbm(vec2(s, p.y).mul(0.2).add(13), 3).toVar();
    const rise = p.y.sub(attribute('aoGround', 'float')).toVar();
    const foot = smoothstep(1.8, 0.0, rise).mul(upright).toVar();
    const weather = float(1).sub(smoothstep(0.45, 0.8, streak).mul(0.24).mul(upright)).sub(patch.sub(0.5).mul(0.2)).sub(foot.mul(0.22));
    const soak = LOOK.wet.mul(mix(float(0.55), streak.mul(0.5).add(0.2), upright));
    const weathered = mix(float(1), weather, LOOK.weathering).mul(mix(float(1), float(0.72), soak));
    colour.mulAssign(mix(weathered, float(1), isGlass));
    wallColour.assign(colour);
    wallRise.assign(rise);
    return vec4(colour, 1);
  })();
  material.roughnessNode = Fn(() => {
    const flat = smoothstep(0.4, 0.9, normalize(normalWorld).y);
    const wet = baseRoughness.mul(mix(float(1), mix(float(0.72), float(0.3), flat), LOOK.wet));
    return mix(wet, baseRoughness, glassHere);
  })();
  material.normalNode = Fn(() => {
    const fade = smoothstep(40, 6, eyeDistance()).mul(glassHere.oneMinus());
    // Brighter is proud, darker (joints, grooves) is recessed: a centimetre or so across the full range.
    const n: N = bumpedNormal(relief.mul(0.02), fade).toVar();
    const mirrored: N = glassHere.mul(LOOK.bounce).toVar();
    If(mirrored.greaterThan(0), () => {
      const wall = normalize(normalWorldGeometry), across: N = normalize(vec3(wall.z.negate(), 0, wall.x.add(1e-6))).toVar();
      const lean: N = paneLean(windowLot().toVar(), vec2(dot(positionWorld, across), positionWorld.y)).toVar();
      n.assign(normalize(n.add(cameraViewMatrix.mul(vec4(across.mul(lean.x).add(vec3(0, lean.y, 0)), 0)).xyz.mul(mirrored))));
    });
    return n;
  })();
  material.emissiveNode = Fn(() => {
    const id: N = windowLot().toVar();
    const within = fract(uv()).toVar();
    // A room, roughly: brighter toward the ceiling, uneven, and a blind drawn part of the way down in some.
    const room = vnoise(within.mul(vec2(3.5, 2.5)).add(id.mul(31))).mul(0.75).add(0.3).mul(mix(float(0.45), float(1.2), smoothstep(0.1, 0.95, within.y))).toVar();
    const blind = step(fract(id.mul(7.13)).mul(1.3), within.y).mul(step(0.45, fract(id.mul(3.7))));
    room.assign(mix(room, float(0.5), blind.mul(0.7)));
    const windows = windowLight(id).mul(room).mul(glassHere);
    // Far off, the street lamps' light on the lower storeys (see distantLampLight).
    const lampLit = distantLampLight(wallColour, float(0)).mul(smoothstep(12, 1, wallRise)).mul(1.1);
    return windows.add(lampLit);
  })();
  mirrorsTheCampus(material, WINDOW_FACES);
  material.needsUpdate = true;
}
