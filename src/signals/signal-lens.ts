/**
 * What shines in the traffic lights (design doc 5.23): every lens of every head as one square, drawn in one go. A lens
 * knows which lamp of which channel it is; what the channels show just now is a short list the shader looks up, so that a
 * change of light uploads a few numbers and no instances. The rest of a square is the black inside of the hood.
 */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, PlaneGeometry, RedFormat, UnsignedByteType, Vector4, type BufferGeometry } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { attribute, cameraPosition, cos, float, floor, Fn, If, int, length, mix, mod, normalLocal, positionGeometry, positionPrevious, sin, smoothstep, step, texture, uniformArray, uv, varying, vec2, vec3 } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import { POST_GROWTH } from '../world/draw-api.ts';
import { SIGNAL_DIMS } from './signal-dims.ts';
import { SYMBOL, SYMBOL_GRID, symbolPicture } from './signal-symbols.ts';
import type { Light, WalkLight } from './timing.ts';

/** Which lamp a lens is: a head for cars has the first three, one for people the other two. */
export const LENS = { red: 0, amber: 1, green: 2, symbol: 3, count: 4 } as const;

/** What a channel for cars shows, as the shader reads it: how far each of its three lamps is on. */
export const carsState = (light: Light): [number, number, number, number] => [light === 'red' ? 1 : 0, light === 'amber' ? 1 : 0, light === 'green' ? 1 : 0, 0];

/** What a channel for people shows: which symbol, and the countdown's two digits; -1 for none. The hand flashes while it counts, half a second on, half a second off. */
export function peopleState({ show, left }: WalkLight, seconds: number): [number, number, number, number] {
  if (show === 'walk') return [SYMBOL.walker, -1, -1, 0];
  if (show === 'hand') return [SYMBOL.hand, -1, -1, 0];
  const on = seconds - Math.floor(seconds) < 0.5;
  return [on ? SYMBOL.hand : -1, left >= 10 ? Math.floor(left / 10) % 10 : -1, left % 10, 0];
}

/** Scene-linear. The hand is Portland orange, the walker lunar white. */
const COLOUR = { red: [1, 0.012, 0.004], amber: [1, 0.3, 0.004], green: [0.004, 1, 0.3], orange: [1, 0.14, 0.002], white: [0.82, 0.92, 1] } as const;
/** How bright a lit lamp is, by day and once the street lamps are on: at night less light does, but it still blooms. */
const GLOW = { cars: { day: 5.5, night: 3 }, people: { day: 4, night: 2 } } as const;

/** People's two lamps grow no larger than this, or the digits would cover the hand: they touch then. */
const PEOPLE_GROW = (() => {
  const [upper, lower] = SIGNAL_DIMS.people.lens;
  return (upper.y - lower.y) / upper.size;
})();

/** The lenses' square, a metre a side about the origin and facing -z; a copy's size makes it a lens. */
export const lensGeometry = (): BufferGeometry => new PlaneGeometry(1, 1).rotateY(Math.PI);

/**
 * `states`: one vector a channel, changed in place. A copy's `tint` is (which lamp, which channel, its size in metres), its
 * `tint.w` how much larger it is drawn far off: only while it is lit, or the dark ones would cover it; and then only what
 * shines of it, not the black round that, which would cover the head.
 */
export function lensMaterial(states: readonly Vector4[]): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial({ metalness: 1 });
  material.name = 'signal-lens';
  // Two centimetres in front of the housing: from far off that is less than the depth buffer tells apart.
  material.polygonOffset = true;
  material.polygonOffsetFactor = -2;
  material.polygonOffsetUnits = -2;
  const { data, width, height } = symbolPicture();
  const picture = new DataTexture(data, width, height, RedFormat, UnsignedByteType);
  picture.minFilter = LinearMipmapLinearFilter;
  picture.magFilter = LinearFilter;
  picture.generateMipmaps = true;
  picture.needsUpdate = true;

  const tint: N = attribute('tint', 'vec4'), channel: N = (uniformArray(states as Vector4[], 'vec4') as N).element(int(tint.y.add(0.5)));
  const lamp: N = varying(tint.x), state: N = varying(channel);
  /** How far this lamp is on: of a head for people, whether anything shows in it. */
  const lit: N = Fn(() => {
    const k: N = tint.x, on: N = float(0).toVar();
    If(k.lessThan(0.5), () => { on.assign(channel.x); })
      .ElseIf(k.lessThan(1.5), () => { on.assign(channel.y); })
      .ElseIf(k.lessThan(2.5), () => { on.assign(channel.z); })
      .Else(() => { on.assign(step(-0.5, k.lessThan(3.5).select(channel.x, channel.z))); });
    return on;
  })();
  const grown: N = mix(float(1), (tint.x as N).greaterThan(2.5).select((tint.w as N).min(PEOPLE_GROW), tint.w), lit);
  material.positionNode = Fn((builder: N) => {
    const place: N = attribute('place', 'vec4'), c: N = cos(place.w), s: N = sin(place.w);
    const g: N = positionGeometry.mul(tint.z).mul(grown);
    const at: N = vec3(g.x.mul(c).add(g.z.mul(s)), g.y, g.z.mul(c).sub(g.x.mul(s))).add(place.xyz).toVar();
    const n: N = normalLocal;
    n.assign(vec3(n.x.mul(c).add(n.z.mul(s)), n.y, n.z.mul(c).sub(n.x.mul(s))));
    // The housing's faces come forward far off; the lens keeps before them.
    at.addAssign(n.mul(length(at.sub(cameraPosition)).sub(POST_GROWTH.from).max(0).mul(POST_GROWTH.rate)));
    if (builder.needsPreviousData()) (positionPrevious as N).assign(at);
    return at;
  })();

  /** Whether the pixel lies on a symbol's shape, 0 to 1, at `p` of its cell; nothing outside the cell or for symbol -1. */
  const shape = (symbol: N, p: N): N => {
    const k: N = symbol.max(0), cell: N = vec2(mod(k, SYMBOL_GRID.across), floor(k.add(0.01).div(SYMBOL_GRID.across)));
    // Kept half a pixel off the neighbours.
    const inner: N = p.clamp(0.5 / SYMBOL_GRID.cell, 1 - 0.5 / SYMBOL_GRID.cell);
    const d: N = (texture(picture, cell.add(inner).div(vec2(SYMBOL_GRID.across, SYMBOL_GRID.up))) as N).r;
    const within: N = step(0, p.x).mul(step(p.x, 1)).mul(step(0, p.y)).mul(step(p.y, 1));
    return smoothstep(0.42, 0.58, d).mul(within).mul(step(-0.5, symbol));
  };
  const digits = (p: N): N => {
    // Two side by side, each half the square wide and a little taller than half of it.
    const y: N = p.y.sub(0.5).div(0.82).add(0.5);
    const tens: N = shape(state.y.add(SYMBOL.digit).mul(step(-0.5, state.y)).sub(step(state.y, -0.5)), vec2(p.x.mul(1.72).add(0.06), y));
    return tens.max(shape(state.z.add(SYMBOL.digit).mul(step(-0.5, state.z)).sub(step(state.z, -0.5)), vec2(p.x.sub(0.5).mul(1.72).add(0.08), y)));
  };
  /** Where the square is larger than the lens, only what shines is there. */
  const growth: N = varying(grown);
  material.maskNode = Fn(() => {
    const off: N = uv().sub(0.5), shines: N = float(0).toVar();
    If(lamp.lessThan(2.5), () => { shines.assign(step(length(off), 0.48)); })
      .ElseIf(lamp.lessThan(3.5), () => { shines.assign(shape(state.x, uv())); })
      .Else(() => { shines.assign(digits(uv())); });
    return off.x.abs().max(off.y.abs()).mul(growth).lessThanEqual(0.5).or(shines.greaterThan(0.5));
  })() as never;
  /** Colour and light: xyz the surface's own colour, and the light it gives. */
  const face = (what: 'surface' | 'light'): N => Fn(() => {
    const p: N = uv(), r: N = length(p.sub(0.5).mul(2)).toVar(), out: N = vec3(0.004).toVar();
    const night: N = LOOK.lamps;
    If(lamp.lessThan(2.5), () => {
      const hue: N = lamp.lessThan(0.5).select(vec3(...COLOUR.red), lamp.lessThan(1.5).select(vec3(...COLOUR.amber), vec3(...COLOUR.green)));
      const on: N = lamp.lessThan(0.5).select(state.x, lamp.lessThan(1.5).select(state.y, state.z)), disc: N = smoothstep(1, 0.93, r);
      if (what === 'surface') out.assign(mix(vec3(0.004), hue.mul(0.035).add(0.012), disc));
      // A little brighter toward the middle.
      else out.assign(hue.mul(on).mul(disc).mul(mix(float(1.15), float(0.75), r)).mul(mix(float(GLOW.cars.day), float(GLOW.cars.night), night)));
    }).ElseIf(lamp.lessThan(3.5), () => {
      const hue: N = state.x.greaterThan(0.5).select(vec3(...COLOUR.white), vec3(...COLOUR.orange));
      if (what === 'light') out.assign(hue.mul(shape(state.x, p)).mul(mix(float(GLOW.people.day), float(GLOW.people.night), night)));
    }).Else(() => {
      if (what === 'light') out.assign(vec3(...COLOUR.orange).mul(digits(p)).mul(mix(float(GLOW.people.day), float(GLOW.people.night), night)));
    });
    if (what === 'light') return out.mul(step(0.005, out.r.max(out.g).max(out.b)));
    return out;
  })();
  material.colorNode = face('surface');
  // Dark as metal is: only what they mirror shows, so that sun on a lamp that is off does not make it look lit.
  material.roughnessNode = float(0.85) as never;
  // Drawn larger far off, a lamp is a little dimmer for it.
  material.emissiveNode = face('light').mul(growth.pow(-0.5)) as never;
  return material;
}
