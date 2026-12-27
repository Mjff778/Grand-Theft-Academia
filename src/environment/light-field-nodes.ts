/**
 * The light between the buildings as the materials take it (design doc 5.16.5, the ultra tier). three adds the
 * environment map's light to every physically based material in one place, through `scene.environmentNode` when there is
 * one: here that is the map's light times what the probes (light-field.ts) say reaches this spot, as a share of what
 * would in the open. So the open stays exactly as the sky lights it, and only what stands between the buildings, under
 * the trees and beside a sunlit wall is lit otherwise.
 */
import { ExternalTexture, HalfFloatType, LinearFilter, RGBAFormat, Vector3, Vector4, type Material, type Texture } from 'three';
import { Fn, If, cameraPosition, clamp, dot, float, length, max, min, mix, normalWorld, pmremTexture, positionWorld, smoothstep, texture3D, uniform, vec3, vec4 } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { FIELD_TEXTURE, GRID, OFF_SURFACE, SLABS } from './light-field-shaders.ts';
import type { LightField } from './light-field.ts';
import { LOOK } from './look-uniforms.ts';
import { allFaces, mirrors, type MirrorNodes } from './mirror-nodes.ts';
import { movingNoise } from './shadow-filter.ts';

/** Cells from a grid's outermost probes over which the next takes over, by lot. */
export const RIM = 6;
/** Of the light from all round, the least a surface gets where the probes' mean and slope alone would leave it none. */
const LEAST = 0.15;
/** A surface as smooth as this shows the sky as a mirror does, one as rough as that gathers it from all round. */
const MIRROR = 0.15, MATT = 0.5;
/** Light that a matt surface gathers follows the slope of the light round it this much. */
const GATHERED = 2 / 3;
/** Of the light in the open, what a place beyond the grids is taken to have. */
const BEYOND = 0.7;
/** A surface this rough no longer mirrors anything, and glass this far off is too small to see anything in: over the last part of either the mirror gives way to the open sky. */
const SMOOTH = 0.2, FAR_GLASS = [450, 650] as const;

/** The probes' texture, at coordinates from 0 to 1. */
export interface ProbeTexture { read(uvw: N): N }
/** The moment, as uniforms: the grids' least cells; the light in the open (a mean and a slope for each colour); whether the probes have looked. */
export interface FieldUniforms { corners: readonly N[]; open: readonly N[]; there: N }
/** A place on a surface; the direction light comes from and how much it counts (`slope`: 1 for a mirror); and this pixel's lot, from 0 to 1. */
export interface FieldPlace { at: N; normal: N; toward: N; slope: N; lot: N }

/** Asks the probes about a place: whether they know it, 0 or 1, and the light that comes to it in each colour. */
function ask(probes: ProbeTexture, u: FieldUniforms, { at, normal, toward, slope, lot }: FieldPlace): { known: N; light: N; open: N } {
  const [width, , layers] = FIELD_TEXTURE, known: N = float(0).toVar(), light: N = vec3(0, 0, 0).toVar();
  /** The grid this pixel asks, and its place there in cells; one past the last for none. */
  const grid: N = float(GRID.cells.length).toVar(), cell: N = vec3(0, 0, 0).toVar();
  // The finest last, so that it has the last word.
  for (let g = GRID.cells.length - 1; g >= 0; g--) {
    const size = GRID.cells[g]!, p: N = at.div(size).add(normal.mul(OFF_SURFACE)).sub(u.corners[g]!).toVar();
    const inward: N = min(p, vec3(GRID.x, GRID.y, GRID.z).sub(p)).toVar();
    const inside = min(min(inward.x, inward.z).sub(1).div(RIM), inward.y.sub(1));
    If(inside.greaterThan(lot), () => {
      grid.assign(float(g));
      cell.assign(p);
    });
  }
  const m: N = vec4(1, toward.mul(slope)).toVar();
  /** Light over a mean and a slope: along `m`, but never less than a little of the mean. */
  const along = (part: N): N => max(dot(part, m), part.x.mul(LEAST));
  const three = (part: (k: number) => N): N => vec3(along(part(0)), along(part(1)), along(part(2)));
  If(grid.lessThan(GRID.cells.length).and(u.there.greaterThan(0)), () => {
    /** The k-th of the grid's slabs: a colour's mean and slope. */
    const slab = (k: number): N => probes.read(vec3(cell.x.div(width), cell.z.div(width), grid.mul(SLABS).add(k).mul(GRID.y).add(clamp(cell.y, 0.5, GRID.y - 0.5)).div(layers)));
    known.assign(float(1));
    light.assign(three(slab));
  });
  return { known, light, open: three((k) => u.open[k]!) };
}

/** The light that comes to a surface, in each colour as a share of what would come to it in the open. */
export function shareOfOpen(probes: ProbeTexture, u: FieldUniforms, place: FieldPlace): N {
  const { known, light, open } = ask(probes, u, place), share: N = vec3(1, 1, 1).toVar();
  If(known.greaterThan(0), () => { share.assign(light.div(max(open, vec3(1e-5, 1e-5, 1e-5)))); });
  return share;
}

/** The light itself, for what a mirror shows; beyond the grids most of what comes in the open. */
export function lightThere(probes: ProbeTexture, u: FieldUniforms, place: FieldPlace): N {
  const { known, light, open } = ask(probes, u, place);
  If(known.lessThan(1), () => { light.assign(open.mul(BEYOND)); });
  return light;
}

export interface FieldNodes {
  /** For scene.environmentNode: the environment map's light as it gets to each spot. */
  readonly environment: N;
  /** Every frame, after the field's: the grids as they are shown, and the light in the open now. */
  follow(field: LightField): void;
  dispose(): void;
}

/** `map` is the environment map (env-light.ts), the sky's light in the open. With `mirror`, the smooth parts of the materials that ask for it show the campus. */
export function createFieldNodes(field: LightField, map: Texture, mirror: MirrorNodes | null = null): FieldNodes {
  const texture: Texture = new ExternalTexture(field.texture);
  // three tells a texture's shape by this mark (r187, WGSLNodeBuilder); its typings lack it here.
  (texture as { is3DTexture?: boolean }).is3DTexture = true;
  texture.format = RGBAFormat;
  texture.type = HalfFloatType;
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.image = { width: FIELD_TEXTURE[0], height: FIELD_TEXTURE[1], depth: FIELD_TEXTURE[2] };
  texture.needsUpdate = true;

  const probes: N = texture3D(texture as Parameters<typeof texture3D>[0]);
  const corners = GRID.cells.map(() => uniform(new Vector3())), open = [0, 1, 2].map(() => uniform(new Vector4(1, 0, 0, 0)));
  const there = uniform(0);

  const read: ProbeTexture = { read: (uvw) => probes.sample(uvw).level(0) }, now = { corners, open, there };
  const environment: N = Fn((builder: N) => {
    // Which way the material looks into the map, and how blurred: three asks once for what the surface mirrors, once for what it gathers.
    const { context } = builder, toward: N = context.getUV(null, builder), rough: N = context.getTextureLevel(null), lot: N = movingNoise(2).toVar();
    const light: N = (pmremTexture(map) as N).rgb.toVar();
    // What it gathers comes from all round, at a roughness that is a plain number.
    const faces = mirrors(builder.material as Material);
    if (mirror && faces > 0 && !rough.isConstNode) {
      const shown = smoothstep(SMOOTH, MIRROR, rough).mul(smoothstep(FAR_GLASS[1], FAR_GLASS[0], length(positionWorld.sub(cameraPosition)))).mul(LOOK.bounce).mul(mirror.there).toVar();
      If(shown.greaterThan(0), () => {
        const seen = mirror.seen({ at: positionWorld, toward, sky: light.mul(LOOK.skyLevel), lightAt: (place) => lightThere(read, now, { ...place, lot }) });
        // three multiplies all of it by how light the sky is; what stands there has its own light.
        light.assign(mix(light, seen.mul(allFaces(faces, dot(normalWorld, toward))).div(LOOK.skyLevel), shown));
      });
    }
    const matt = smoothstep(MIRROR, MATT, rough);
    const share = shareOfOpen(read, now, { at: positionWorld, normal: normalWorld, toward, slope: mix(float(1), float(GATHERED), matt), lot });
    return light.mul(mix(vec3(1), share, matt.mul(LOOK.bounce)));
  })();

  return {
    environment,
    follow({ shown, open: now, ready }) {
      shown.forEach(({ corner }, g) => corners[g]!.value.set(...corner));
      open.forEach((o, k) => o.value.set(now[k * 4]!, now[k * 4 + 1]!, now[k * 4 + 2]!, now[k * 4 + 3]!));
      there.value = ready ? 1 : 0;
    },
    dispose() { texture.dispose(); },
  };
}
