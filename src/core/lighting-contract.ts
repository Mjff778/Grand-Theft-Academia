/**
 * The lighting contract (design doc 5.16.13; docs/superpowers/specs/2026-12-10-lighting-implementation.md, section 11):
 * what anything drawn in the game's scene does so that the lighting carries it without knowing what it is.
 * - Surfaces are physically based (MeshStandardMaterial, MeshStandardNodeMaterial or the physical ones), with the
 *   colour of the material itself; they take the key light's shadow and, unless they lie flat on the ground, cast one.
 * - What gives light off on purpose (the sky, a lamp's lens, a glow, a debug helper) is marked with `emitter`.
 *   A glow blended additively takes `LIGHT_ONLY` (glow-nodes.ts) as its `mrtNode`: its light alone goes into the scene.
 * - Lights are the lighting's own (`ownLight`): the key light, and the few real lamp lights the quality tier allows.
 *   Anything else that should light the street registers lamps with the `scenery` service (world/api.ts).
 * `auditLighting` lists what in a scene breaks this; the smoke test fails on any.
 */
import { AdditiveBlending, type Light, type Material, type Mesh, type Object3D } from 'three';

const isMesh = (o: Object3D): o is Mesh => 'isMesh' in o && o.isMesh === true;
const isLight = (o: Object3D): o is Light => 'isLight' in o && o.isLight === true;
const isEmitter = (o: Object3D): boolean => o.userData.lighting === 'emitter';

/**
 * Every mesh under `object` receives the key light's shadow and, unless `cast` is false, casts one
 * (design doc 5.16.5). Flat things lying on the ground (the terrain, road paint) do not cast. Meshes marked with
 * `emitter` are left alone. Returns `object`.
 */
export function shadowed<T extends Object3D>(object: T, cast = true): T {
  object.traverse((o) => {
    if (!isMesh(o) || isEmitter(o)) return;
    o.receiveShadow = true;
    o.castShadow = cast;
  });
  return object;
}

/**
 * Marks every mesh under `object` as giving light off, or as drawn unlit on purpose: the sky, a lamp's lens, a glow,
 * a helper. It takes and casts no shadow and may use an unlit material. Returns `object`.
 */
export function emitter<T extends Object3D>(object: T): T {
  object.traverse((o) => {
    if (!isMesh(o)) return;
    o.userData.lighting = 'emitter';
    o.receiveShadow = false;
    o.castShadow = false;
  });
  return object;
}

/** Marks a light as one the lighting itself owns and counts (the key light, the real lamp lights). Returns `light`. */
export function ownLight<T extends Light>(light: T): T {
  light.userData.lighting = 'own';
  return light;
}

const PHYSICALLY_BASED = /^Mesh(Standard|Physical)(Node)?Material$/;

function pathOf(o: Object3D): string {
  const names: string[] = [];
  for (let at: Object3D | null = o; at && at.parent; at = at.parent) names.unshift(at.name || at.type);
  return names.join(' > ');
}

/** The most problems `auditLighting` lists; one more line says how many were left out. */
export const AUDIT_LIMIT = 20;

/**
 * What under `root` breaks the lighting contract, one line each; empty when everything fits. Meshes that are not
 * marked as emitters must receive shadows and be physically based; additive glows must be light only; lights must be
 * the lighting's own.
 */
export function auditLighting(root: Object3D): string[] {
  const problems: string[] = [];
  root.traverse((o) => {
    if (isLight(o)) {
      if (o.userData.lighting !== 'own') {
        problems.push(`light "${pathOf(o)}" is not the lighting's own: register lamps with the scenery service (addLamps) instead of adding lights`);
      }
      return;
    }
    if (!isMesh(o)) return;
    const materials: readonly Material[] = Array.isArray(o.material) ? o.material : [o.material];
    if (isEmitter(o)) {
      for (const material of materials) {
        if (material.blending === AdditiveBlending && !('mrtNode' in material && material.mrtNode)) {
          problems.push(`glow "${pathOf(o)}" blends additively without LIGHT_ONLY: its square would be drawn into the scene's normals and motion and show as a dark frame; set material.mrtNode = LIGHT_ONLY (core/glow-nodes.ts)`);
        }
      }
      return;
    }
    if (!o.receiveShadow) {
      problems.push(`mesh "${pathOf(o)}" takes no shadow: add it through the scenery service or shadowed(); mark light sources with emitter()`);
    }
    for (const material of materials) {
      if (!PHYSICALLY_BASED.test(material.type)) {
        problems.push(`mesh "${pathOf(o)}" uses ${material.type}: surfaces are physically based (MeshStandardMaterial or MeshStandardNodeMaterial); mark light sources with emitter()`);
      }
    }
  });
  if (problems.length <= AUDIT_LIMIT) return problems;
  return [...problems.slice(0, AUDIT_LIMIT), `and ${problems.length - AUDIT_LIMIT} more`];
}
