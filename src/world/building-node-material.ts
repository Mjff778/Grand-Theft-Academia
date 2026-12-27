/**
 * The building material (TSL, for the WebGPU renderer, WebGL 2 fallback included): createBuildingNodeMaterial builds the
 * vertex-coloured standard (PBR) material and buildingColor is the per-fragment colour node, which also writes the
 * roughness. Texture reads and derivatives are
 * taken before the first branch (WGSL uniform control flow).
 */
import { Color, type DataArrayTexture } from 'three';
import { MeshStandardNodeMaterial, type Node } from 'three/webgpu';
import {
  Fn, If, abs, array, attribute, bool, cameraPosition, clamp, dot, float, floor, fract, fwidth, int, ivec2, length, max, min, mix,
  normalWorld, normalize, positionWorld, property, select, sin, smoothstep, sqrt, texture, textureLoad, uv, vec2, vec3, vec4, vertexColor,
} from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { LOOK } from '../environment/api.ts';
import { DEFAULT_GLASS } from './appearance/palette.ts';
import { AO_GROUND, AO_RISE } from './building-geometry.ts';
import type { FacadeGridTable } from './facade-grid.ts';
import type { FacadeStyle } from './appearance/palette.ts';
import { FACADE_MEAN, FACADE_STYLES } from './facade-texture.ts';
import { RECESS_SHADES, SHADER_REVEAL_DEPTH, WINDOW_HEADS, type RecessHit } from './facade-windows.ts';
import {
  FACADE_STYLE_ROUGHNESS, GLASS_DIFFUSE, GLASS_ROUGHNESS, SOLID_ROUGHNESS, SURFACE_KINDS, WALL_SURFACE_ROUGHNESS,
} from './surface-material.ts';
import { SURFACE_PATTERNS, WALL_SURFACES, type WallSurface } from './wall-surface.ts';

/**
 * A reveal's or sill's shade as a factor on the vertex colour: RECESS_SHADES of the textured wall (vertex colour ×
 * the style's FACADE_MEAN), since the recess is drawn without the facade texture.
 */
export function recessShade(style: FacadeStyle, hit: Exclude<RecessHit, 'wall' | 'glass'>): number {
  return RECESS_SHADES[hit] * FACADE_MEAN[style];
}

type F = Node<'float'>;
type I = Node<'int'>;
type B = Node<'bool'>;
type V2 = Node<'vec2'>;
type V3 = Node<'vec3'>;
type V4 = Node<'vec4'>;

/**
 * What the fake ambient occlusion leaves of a wall's colour `rise` metres above its ground, `shade` its darkness near a
 * concave corner. Where the light between the buildings is traced (LOOK.bounce) it leaves all of it.
 */
export const cornerShade = (shade: N, rise: N): N => mix(shade.mul(mix(float(AO_GROUND), float(1), smoothstep(0, AO_RISE, rise))), float(1), LOOK.bounce);

/** Per FACADE_STYLES entry: [reveal-left, reveal-right, reveal-top, sill], each recessShade(style, hit). */
export function recessShadeTable(): number[][] {
  return FACADE_STYLES.map((s) => (['reveal-left', 'reveal-right', 'reveal-top', 'sill'] as const).map((h) => recessShade(s, h)));
}

/** Per WALL_SURFACES entry, the four constant tables the shader uses. */
export function surfaceTables(): { smallest: number[]; mean: number[]; faceMean: number[]; jointShare: number[] } {
  return {
    smallest: WALL_SURFACES.map((s) => SURFACE_PATTERNS[s].smallest),
    mean: WALL_SURFACES.map((s) => SURFACE_PATTERNS[s].mean),
    faceMean: WALL_SURFACES.map((s) => SURFACE_PATTERNS[s].faceMean),
    jointShare: WALL_SURFACES.map((s) => SURFACE_PATTERNS[s].jointShare),
  };
}

/** The roughness tables in shader order: by WALL_SURFACES and by FACADE_STYLES. */
export function roughnessTables(): { surface: number[]; style: number[] } {
  return {
    surface: WALL_SURFACES.map((s) => WALL_SURFACE_ROUGHNESS[s]),
    style: FACADE_STYLES.map((s) => FACADE_STYLE_ROUGHNESS[s]),
  };
}

/** WindowHead as an int, numbered as WINDOW_HEADS: HEAD_FLAT = 0, HEAD_SEGMENT, HEAD_ROUND, HEAD_POINTED. */
const HEAD_SEGMENT = WINDOW_HEADS.indexOf('segment'), HEAD_ROUND = WINDOW_HEADS.indexOf('round'), HEAD_POINTED = WINDOW_HEADS.indexOf('pointed');

/** RecessHit as an int: 0 wall, 1 glass, 2 reveal-left, 3 reveal-right, 4 reveal-top, 5 sill. */
const HIT_WALL = 0, HIT_GLASS = 1, HIT_REVEAL_LEFT = 2, HIT_REVEAL_RIGHT = 3, HIT_REVEAL_TOP = 4, HIT_SILL = 5;

/** A surface's int constant, its index in WALL_SURFACES. */
const surfaceId = (surface: WallSurface): number => WALL_SURFACES.indexOf(surface);
const SURFACE_NONE = surfaceId('none');

const f = (v: number): F => float(v);

/** SurfaceKind as an int, its index in SURFACE_KINDS (the `surface` attribute's x). */
const KIND_WALL = SURFACE_KINDS.indexOf('wall'), KIND_GLASS = SURFACE_KINDS.indexOf('glass');

const ROUGHNESS = roughnessTables();
const SURFACE_ROUGHNESS = () => array(ROUGHNESS.surface.map(f));
const STYLE_ROUGHNESS = () => array(ROUGHNESS.style.map(f));

/** The fragment's roughness, written by buildingColor (setupDiffuseColor runs before setupVariants reads it). */
const buildingRoughness = property('float', 'BuildingRoughness');

/** recessSample: which part of a recessed window (or the wall) the pixel at p in the tile shows. */
function recessSample(p: V2, view: V3, rect: V4, tile: V2, depth: number, head: I): I {
  const hit = int(HIT_WALL).toVar();
  const x0 = rect.x.mul(tile.x).toVar(), x1 = rect.z.mul(tile.x).toVar();
  const y0 = rect.y.mul(tile.y).toVar(), y1 = rect.w.mul(tile.y).toVar();
  If(p.x.lessThan(x0).or(p.x.greaterThanEqual(x1)).or(p.y.lessThan(y0)).or(p.y.greaterThanEqual(y1)).not(), () => {
    const w = x1.sub(x0).toVar(), cx = x0.add(w.div(2)).toVar();
    const cut = bool(false).toVar();
    If(head.equal(HEAD_ROUND), () => {
      const r = w.div(2).toVar(), cy = y1.sub(r).toVar();
      cut.assign(p.y.greaterThan(cy).and(p.x.sub(cx).mul(p.x.sub(cx)).add(p.y.sub(cy).mul(p.y.sub(cy))).greaterThan(r.mul(r))));
    }).ElseIf(head.equal(HEAD_SEGMENT), () => {
      const s = w.div(6).toVar();
      const r = w.mul(w).div(4).add(s.mul(s)).div(f(2).mul(s)).toVar();
      const cy = y1.sub(r).toVar();
      cut.assign(p.y.greaterThan(cy).and(p.x.sub(cx).mul(p.x.sub(cx)).add(p.y.sub(cy).mul(p.y.sub(cy))).greaterThan(r.mul(r))));
    }).ElseIf(head.equal(HEAD_POINTED), () => {
      const ys = y1.sub(w.mul(sqrt(f(3))).div(2)).toVar();
      cut.assign(p.y.greaterThan(ys).and(
        p.x.sub(x1).mul(p.x.sub(x1)).add(p.y.sub(ys).mul(p.y.sub(ys))).greaterThan(w.mul(w))
          .or(p.x.sub(x0).mul(p.x.sub(x0)).add(p.y.sub(ys).mul(p.y.sub(ys))).greaterThan(w.mul(w))),
      ));
    });
    If(cut.not(), () => {
      const dx = view.x.negate().mul(depth).div(view.z).toVar();
      const dy = view.y.negate().mul(depth).div(view.z).toVar();
      const qx = p.x.add(dx).toVar(), qy = p.y.add(dy).toVar();
      const tx = select(qx.lessThan(x0), x0.sub(p.x).div(dx), select(qx.greaterThan(x1), x1.sub(p.x).div(dx), f(1))).toVar();
      const ty = select(qy.lessThan(y0), y0.sub(p.y).div(dy), select(qy.greaterThan(y1), y1.sub(p.y).div(dy), f(1))).toVar();
      If(tx.greaterThanEqual(1).and(ty.greaterThanEqual(1)), () => {
        hit.assign(HIT_GLASS);
      }).ElseIf(tx.lessThanEqual(ty), () => {
        hit.assign(select(qx.lessThan(x0), int(HIT_REVEAL_LEFT), int(HIT_REVEAL_RIGHT)));
      }).Else(() => {
        hit.assign(select(qy.lessThan(y0), int(HIT_SILL), int(HIT_REVEAL_TOP)));
      });
    });
  });
  return hit;
}

const P = SURFACE_PATTERNS;
const TABLES = surfaceTables();
const SURFACE_SMALLEST = () => array(TABLES.smallest.map(f));
const SURFACE_MEAN = () => array(TABLES.mean.map(f));
const SURFACE_FACE_MEAN = () => array(TABLES.faceMean.map(f));
const SURFACE_JOINT_SHARE = () => array(TABLES.jointShare.map(f));

function surfaceHash(i: V2): F {
  return fract(sin(dot(i, vec2(12.9898, 78.233))).mul(43758.5453));
}

function valueNoise(p: V2): F {
  const i = floor(p).toVar();
  const fr = p.sub(i).toVar();
  const w = fr.mul(fr).mul(f(3).sub(f(2).mul(fr))).toVar();
  const a = surfaceHash(i).toVar(), b = surfaceHash(i.add(vec2(1, 0))).toVar(), c = surfaceHash(i.add(vec2(0, 1))).toVar(), d = surfaceHash(i.add(vec2(1, 1))).toVar();
  return mix(mix(a, b, w.x), mix(c, d, w.x), w.y);
}

function bondCell(s: F, y: F, len: F, course: F, shift: F): V4 {
  const row = floor(y.div(course)).toVar();
  const u = s.add(row.mul(shift).mul(len)).toVar();
  const col = floor(u.div(len)).toVar();
  return vec4(col, row, u.sub(col.mul(len)), y.sub(row.mul(course)));
}

function stripeIntegral(t: F, width: F, period: F): F {
  const k = floor(t.div(period)).toVar();
  return k.mul(width).add(min(t.sub(k.mul(period)), width));
}

function stripeCover(x: F, width: F, period: F, pixel: F): F {
  const h = max(pixel, 1e-6).mul(0.5).toVar();
  return stripeIntegral(x.add(h), width, period).sub(stripeIntegral(x.sub(h), width, period)).div(f(2).mul(h));
}

function bandCover(d: F, lo: F, hi: F, pixel: F): F {
  const h = max(pixel, 1e-6).mul(0.5).toVar();
  return clamp(d.add(h), lo, hi).sub(clamp(d.sub(h), lo, hi)).div(f(2).mul(h));
}

function headCover(c: V4, width: F, len: F, course: F, shift: F, pixel: F): F {
  const h = max(pixel, 1e-6).mul(0.5).toVar();
  const below = clamp(h.sub(c.w).div(f(2).mul(h)), 0, 1).toVar();
  const above = clamp(c.w.add(h).sub(course).div(f(2).mul(h)), 0, 1).toVar();
  const own = stripeCover(c.z, width, len, pixel).toVar();
  const down = stripeCover(c.z.sub(shift.mul(len)), width, len, pixel).toVar();
  const up = stripeCover(c.z.add(shift.mul(len)), width, len, pixel).toVar();
  return own.mul(f(1).sub(below).sub(above)).add(down.mul(below)).add(up.mul(above));
}

type Masonry = (typeof P)['brick' | 'painted-brick' | 'stone' | 'rough-stone'];

/** masonryRaw with one masonry surface's arguments; `noise > 0.0` is decided here, so the branch folds away. */
function masonryRaw(s: F, y: F, pixel: F, m: Masonry): V3 {
  const course = f(m.course), len = f(m.length), joint = f(m.joint);
  const c = bondCell(s, y, len, course, f(0.5)).toVar();
  const j = f(1).sub(f(1).sub(stripeCover(c.w, joint, course, pixel)).mul(f(1).sub(headCover(c, joint, len, course, f(0.5), pixel)))).toVar();
  const t = f(1).add(f(m.tone).mul(f(2).mul(surfaceHash(c.xy)).sub(1))).toVar();
  if (m.noise > 0) t.addAssign(f(m.noise).mul(f(2).mul(valueNoise(vec2(s, y).div(m.noiseScale))).sub(1)));
  return vec3(t, m.jointShade, j);
}

function surfaceRaw(surface: I, s: F, y: F, pixel: F): V3 {
  const raw = vec3(1, 1, 0).toVar();
  If(surface.equal(surfaceId('brick')), () => {
    raw.assign(masonryRaw(s, y, pixel, P.brick));
  }).ElseIf(surface.equal(surfaceId('painted-brick')), () => {
    raw.assign(masonryRaw(s, y, pixel, P['painted-brick']));
  }).ElseIf(surface.equal(surfaceId('stone')), () => {
    raw.assign(masonryRaw(s, y, pixel, P.stone));
  }).ElseIf(surface.equal(surfaceId('rough-stone')), () => {
    raw.assign(masonryRaw(s, y, pixel, P['rough-stone']));
  }).ElseIf(surface.equal(surfaceId('stucco')), () => {
    const fine = valueNoise(vec2(s, y).div(P.stucco.scales[0])).toVar(), coarse = valueNoise(vec2(s, y).div(P.stucco.scales[1]).add(17)).toVar();
    raw.assign(vec3(f(1).add(f(P.stucco.amp).mul(f(2).mul(fine).sub(1))).add(f(P.stucco.amp).mul(f(2).mul(coarse).sub(1))), 1, 0));
  }).ElseIf(surface.equal(surfaceId('siding')), () => {
    const S = P.siding;
    const fy = y.sub(floor(y.div(S.course)).mul(S.course)).toVar();
    const shadow = stripeCover(fy, f(S.shadow), f(S.course), pixel).toVar();
    const strip = f(1).add(f(S.top).sub(1).mul(clamp(fy.sub(S.shadow).div(f(S.course).sub(S.shadow)), 0, 1))).toVar();
    raw.assign(vec3(strip.add(f(S.shadowShade).sub(strip).mul(shadow)), 1, 0));
  }).ElseIf(surface.equal(surfaceId('shingle')), () => {
    const S = P.shingle;
    const c = bondCell(s, y, f(S.length), f(S.course), f(0.5)).toVar();
    const gap = headCover(c, f(S.gap), f(S.length), f(S.course), f(0.5), pixel).toVar();
    const tone = f(1).add(f(S.tone).mul(f(2).mul(surfaceHash(c.xy)).sub(1))).toVar();
    const tile = tone.mul(f(1).add(f(S.shadowShade).sub(1).mul(stripeCover(c.w, f(S.shadow), f(S.course), pixel)))).toVar();
    raw.assign(vec3(tile.add(f(S.gapShade).sub(tile).mul(gap)), 1, 0));
  }).ElseIf(surface.equal(surfaceId('fishscale')), () => {
    const S = P.fishscale;
    const c = bondCell(s, y, f(S.length), f(S.course), f(0.5)).toVar();
    const h = max(pixel, 1e-6).mul(0.5).toVar();
    const w = f(S.length).toVar(), r = f(S.radius).toVar();
    const low = clamp(r.sub(c.w).add(h).div(f(2).mul(h)), 0, 1).toVar();
    const lo = () => r.sub(S.shadow);
    const rim = low.mul(
      bandCover(length(vec2(c.z.add(w.div(2)), c.w.sub(r))), lo(), r, pixel)
        .add(bandCover(length(vec2(c.z.sub(w.div(2)), c.w.sub(r))), lo(), r, pixel))
        .add(bandCover(length(vec2(c.z.sub(f(1.5).mul(w)), c.w.sub(r))), lo(), r, pixel)),
    )
      .add(bandCover(length(vec2(c.z, c.w.sub(S.course).sub(r))), lo(), r, pixel))
      .add(bandCover(length(vec2(c.z.sub(w), c.w.sub(S.course).sub(r))), lo(), r, pixel))
      .toVar();
    If(c.w.lessThan(r).and(length(vec2(c.z.sub(w.div(2)), c.w.sub(r))).greaterThan(r)), () => {
      const row = c.y.sub(1).toVar();
      const u = s.add(row.mul(0.5).mul(w)).toVar();
      const col = floor(u.div(w)).toVar();
      c.assign(vec4(col, row, u.sub(col.mul(w)), c.w.add(S.course)));
    });
    const tone = f(1).add(f(S.tone).mul(f(2).mul(surfaceHash(c.xy)).sub(1))).toVar();
    const gap = clamp(c.w.sub(r).add(h).div(f(2).mul(h)), 0, 1).mul(stripeCover(c.z, f(S.gap), w, pixel)).toVar();
    const tile = tone.mul(f(1).add(f(S.shadowShade).sub(1).mul(rim))).toVar();
    raw.assign(vec3(tile.add(f(S.gapShade).sub(tile).mul(gap)), 1, 0));
  }).ElseIf(surface.equal(surfaceId('panel')), () => {
    const S = P.panel;
    const c = bondCell(s, y, f(S.length), f(S.course), f(0)).toVar();
    const j = f(1).sub(f(1).sub(stripeCover(c.w, f(S.joint), f(S.course), pixel)).mul(f(1).sub(headCover(c, f(S.joint), f(S.length), f(S.course), f(0), pixel)))).toVar();
    raw.assign(vec3(1, S.jointShade, j));
  }).ElseIf(surface.equal(surfaceId('metal')), () => {
    const S = P.metal;
    const fx = s.sub(floor(s.div(S.pitch)).mul(S.pitch)).toVar();
    const rib = stripeCover(fx, f(S.rib), f(S.pitch), pixel).toVar();
    const groove = stripeCover(fx.sub(S.rib), f(S.groove), f(S.pitch), pixel).add(stripeCover(fx.add(S.groove), f(S.groove), f(S.pitch), pixel)).toVar();
    raw.assign(vec3(f(1).add(f(S.ribShade).sub(1).mul(rib)).add(f(S.grooveShade).sub(1).mul(groove)), 1, 0));
  });
  return raw;
}

function surfaceFade(surface: I, pixel: F): F {
  return clamp(SURFACE_SMALLEST().element(surface).div(max(pixel, 1e-6)).sub(1), 0, 1);
}

function surfaceShade(surface: I, s: F, y: F, pixel: F, mortar: B): V2 {
  const result = vec2(0, 0).toVar();
  const fade = surfaceFade(surface, pixel).toVar();
  If(surface.equal(SURFACE_NONE).or(fade.lessThanEqual(0)), () => {
    result.assign(vec2(1, SURFACE_JOINT_SHARE().element(surface)));
  }).Else(() => {
    const raw = surfaceRaw(surface, s, y, pixel).toVar();
    const share = SURFACE_JOINT_SHARE().element(surface).toVar();
    const joint = share.add(raw.z.sub(share).mul(fade)).toVar();
    If(mortar, () => {
      result.assign(vec2(
        f(1).sub(fade).mul(f(1).sub(share)).add(fade.mul(f(1).sub(raw.z)).mul(raw.x).div(SURFACE_FACE_MEAN().element(surface))).div(max(f(1).sub(joint), 1e-6)),
        joint,
      ));
    }).Else(() => {
      result.assign(vec2(f(1).add(f(1).sub(raw.z).mul(raw.x).add(raw.z.mul(raw.y)).div(SURFACE_MEAN().element(surface)).sub(1).mul(fade)), joint));
    });
  });
  return result;
}

const glass = new Color(DEFAULT_GLASS);   // linear, like the vertex colours

/**
 * The per-fragment colour node of the building material. Walls take the facade layer; windows (facade-windows.ts) are
 * drawn recessed behind them, in the window grid the vertex names: row facadeGrid of the grid table, (bay, floor, head, 0), the window rect and (surface, mortar r, g, b). The wall (only: not the reveals, sills or
 * glass, nor faces facing up or down such as roofs) takes its surface pattern at true scale (wall-surface.ts), s along the
 * wall and the world y; thin lines blend by their pixel coverage; joints take the mortar colour by their coverage when the
 * grid has one (× the layer, like the wall), and the whole fades to the mean colour as the pattern shrinks below 2 px, wall
 * and mortar mixed by the joints' share. Then the fake ambient occlusion.
 * Roughness (into buildingRoughness) by the vertex's surface kind: glass GLASS_ROUGHNESS, its colour × GLASS_DIFFUSE;
 * solid SOLID_ROUGHNESS; wall per pixel: the drawn glass as glass, the wall by its surface pattern
 * (WALL_SURFACE_ROUGHNESS) or, with none, by its facade style (FACADE_STYLE_ROUGHNESS), reveals and sills by the style.
 */
function buildingColor(facades: DataArrayTexture, grids: FacadeGridTable): V4 {
  return Fn(() => {
    const color = vertexColor().rgb.toVar();
    const facadeLayer = int(floor(attribute<'float'>('facadeLayer', 'float').add(0.5))).toVar();
    const facadeGrid = int(floor(attribute<'float'>('facadeGrid', 'float').add(0.5))).toVar();
    const surfaceKind = int(floor(attribute<'vec3'>('surface', 'vec3').x.add(0.5))).toVar();
    const isWall = surfaceKind.equal(KIND_WALL).toVar();
    const isGlass = surfaceKind.equal(KIND_GLASS).toVar();
    buildingRoughness.assign(select(isGlass, f(GLASS_ROUGHNESS), f(SOLID_ROUGHNESS)));
    // Every texture read and derivative before the first branch: WGSL needs them in uniform control flow.
    const gridTile = textureLoad(grids.texture, ivec2(0, facadeGrid)).toVar();
    const windowRect = textureLoad(grids.texture, ivec2(1, facadeGrid)).toVar();
    const gridSurface = textureLoad(grids.texture, ivec2(2, facadeGrid)).toVar();
    const tileSize = gridTile.xy.toVar();
    const wallTexel = texture(facades, uv()).depth(facadeLayer).toVar();
    const wallNormal = normalize(normalWorld).toVar();
    const wallAlong = vec2(wallNormal.z.negate(), wallNormal.x).toVar();
    const worldPos = positionWorld.toVar();
    const surfaceS = dot(worldPos.xz, wallAlong).div(max(length(wallAlong), 1e-4)).toVar();
    const surfacePixel = length(fwidth(vec2(surfaceS, worldPos.y))).toVar();
    const hit = int(HIT_WALL).toVar();
    const tileP = fract(uv()).mul(tileSize).toVar();
    If(windowRect.x.greaterThanEqual(0), () => {
      const wallTangent = vec3(wallNormal.z.negate(), 0, wallNormal.x).toVar();
      const toEye = normalize(cameraPosition.sub(worldPos)).toVar();
      const view = vec3(dot(toEye, wallTangent), toEye.y, max(dot(toEye, wallNormal), 1e-3)).toVar();
      hit.assign(recessSample(tileP, view, windowRect, tileSize, SHADER_REVEAL_DEPTH, int(floor(gridTile.z.add(0.5)))));
    });
    If(hit.equal(HIT_WALL), () => {
      color.mulAssign(wallTexel.rgb);
      const rawSurface = int(floor(gridSurface.x.add(0.5))).toVar();
      // clamp(rawSurface, 0, WALL_SURFACES.length - 1) on ints.
      const surfaceIdx = select(rawSurface.lessThan(0), int(0), select(rawSurface.greaterThan(WALL_SURFACES.length - 1), int(WALL_SURFACES.length - 1), rawSurface)).toVar();
      If(isWall, () => {
        buildingRoughness.assign(select(surfaceIdx.notEqual(SURFACE_NONE), SURFACE_ROUGHNESS().element(surfaceIdx), STYLE_ROUGHNESS().element(facadeLayer)));
      });
      If(surfaceIdx.notEqual(SURFACE_NONE).and(abs(wallNormal.y).lessThanEqual(0.5)), () => {
        const hasMortar = gridSurface.y.greaterThanEqual(0).toVar();
        const surface = surfaceShade(surfaceIdx, surfaceS, worldPos.y, surfacePixel, hasMortar).toVar();
        // With a mortar colour (× the layer, like the wall), the joints' share of the pixel takes it (surfaceShade).
        If(hasMortar, () => {
          color.assign(mix(color.mul(surface.x), gridSurface.yzw.mul(wallTexel.rgb), surface.y));
        }).Else(() => {
          color.mulAssign(surface.x);
        });
      });
    }).ElseIf(hit.equal(HIT_GLASS), () => {
      const up = tileP.y.sub(windowRect.y.mul(tileSize.y)).div(windowRect.w.sub(windowRect.y).mul(tileSize.y)).toVar();
      color.assign(vec3(glass.r, glass.g, glass.b).mul(mix(0.9, 1.1, clamp(up, 0, 1))));
      If(isWall, () => {
        color.mulAssign(GLASS_DIFFUSE);
        buildingRoughness.assign(GLASS_ROUGHNESS);
      });
    }).Else(() => {
      const recessShades = array(recessShadeTable().map((row) => vec4(row[0]!, row[1]!, row[2]!, row[3]!))).element(facadeLayer).toVar();
      If(isWall, () => {
        buildingRoughness.assign(STYLE_ROUGHNESS().element(facadeLayer));
      });
      If(hit.equal(HIT_SILL), () => {
        color.mulAssign(recessShades.w);
      }).ElseIf(hit.equal(HIT_REVEAL_TOP), () => {
        color.mulAssign(recessShades.z);
      }).ElseIf(hit.equal(HIT_REVEAL_LEFT), () => {
        color.mulAssign(recessShades.x);
      }).Else(() => {
        color.mulAssign(recessShades.y);
      });
    });
    If(isGlass, () => {
      color.mulAssign(GLASS_DIFFUSE);
    });
    color.mulAssign(cornerShade(attribute<'float'>('aoShade', 'float'), worldPos.y.sub(attribute<'float'>('aoGround', 'float'))));
    return vec4(color, 1);
  })() as V4;
}

/**
 * The building material: vertex-coloured standard (PBR) material, metalness 0, that multiplies each
 * fragment by a layer of the facade array texture. The layer comes from the `facadeLayer` vertex attribute.
 * Window grids with a window get it drawn in the shader, recessed SHADER_REVEAL_DEPTH m: glass, shaded reveals and a
 * sill, chosen per pixel from the view direction. The grid is the `facadeGrid` vertex attribute's entry in `grids`
 * (the same table the geometry was built with); a style's default grid is FACADE_SCALE and FACADE_WINDOWS.
 * Profiled buildings draw their own windows and use 'blank'. Walls whose grid names a surface (wall-surface.ts) get it
 * drawn at true scale, fading to its mean below 2 px (see buildingColor).
 * It also darkens wall feet (from `aoGround` up AO_RISE m) and concave corners (`aoShade`), a fake ambient occlusion,
 * over wall, reveals and glass alike (cornerShade). The vertex colour is read by the colour node itself, so vertexColors stays false.
 * The roughness node is the BuildingRoughness property the colour node writes (by surface kind, see buildingColor).
 */
export function createBuildingNodeMaterial(facades: DataArrayTexture, grids: FacadeGridTable): MeshStandardNodeMaterial {
  const material = new MeshStandardNodeMaterial();
  material.vertexColors = false;
  material.metalness = 0;
  material.colorNode = buildingColor(facades, grids);
  material.roughnessNode = buildingRoughness;
  return material;
}
