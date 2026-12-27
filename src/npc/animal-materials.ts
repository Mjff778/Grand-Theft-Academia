/**
 * What animals are made of, shared by every animal. Fur stands in shells over the skin: the same body drawn again and
 * again a little further out, each with only the hairs that reach that far. Feathers are drawn on the skin. Both are
 * computed from where a point is in the rest pose, so they move with the skin and need no texture.
 */
import { MeshPhysicalMaterial } from 'three';
import { MeshPhysicalNodeMaterial, type MeshStandardNodeMaterial } from 'three/webgpu';
import {
  abs, attribute, dot, float, floor, Fn, fract, fwidth, instanceIndex, mix, normalLocal, positionGeometry, positionLocal, positionPrevious, smoothstep,
  tangentLocal, varying, vec2, vec3, vec4,
} from 'three/tsl';
import { hash12, vnoise3, type N } from '../core/noise-nodes.ts';

/** How many shells the fur is drawn in. */
export const FUR_SHELLS = 14;
/** A coat reflects less than a solid surface does: at full strength the sky in it turns black fur and feathers grey. */
const SHINE = 0.3;

/** The hairs at a point of the skin: 0–1 how far each reaches, in strands lying along the coat and gathered in tufts. */
function strands(): { reach: N; tone: N } {
  const lie: N = attribute('tangent', 'vec4');
  const way: N = lie.xyz.normalize();
  const p: N = positionGeometry;
  // Drawn out along the lie of the coat, so that the hairs read as strokes and not as dots.
  const fine: N = p.sub(way.mul(dot(p, way).mul(0.88))).mul(620).toVar();
  const tuft: N = p.sub(way.mul(dot(p, way).mul(0.8))).mul(210).toVar();
  // A hair narrower than a pixel only flickers: from there on the tufts carry the coat.
  const seen: N = smoothstep(1.4, 0.5, fwidth(fine).length()).toVar();
  const hair: N = mix(float(0.5), vnoise3(fine), seen).toVar();
  const lock: N = vnoise3(tuft.add(7.7)).toVar();
  return { reach: hair.mul(0.74).add(lock.mul(0.34)).toVar(), tone: hair.mul(0.6).add(lock.mul(0.4)).toVar() };
}

/** The coat's colour with its marking, whose edge the hairs break up by `ragged` metres. */
function marked(tone: N, ragged: number, soft: number): N {
  const mark: N = attribute('mark', 'vec4');
  return mix(attribute('color', 'vec3'), mark.rgb, smoothstep(float(soft), float(-soft), mark.a.add(tone.sub(0.5).mul(ragged))));
}

/** The skin under the fur, dark between the roots of the hairs; with `shell` the hairs at each shell's height. */
function furMaterial(shell: boolean): MeshStandardNodeMaterial {
  const material = new MeshPhysicalNodeMaterial({ roughness: 0.92, metalness: 0, specularIntensity: SHINE });
  material.name = shell ? 'fur' : 'fur skin';
  const height: N = shell ? varying(float(instanceIndex).add(1).div(FUR_SHELLS)) : float(0);
  if (shell) {
    material.positionNode = Fn((builder: N) => {
      const h: N = float(instanceIndex).add(1).div(FUR_SHELLS);
      const long: N = attribute('tangent', 'vec4').w;
      // Hairs rise from the skin and then lie over.
      const off: N = normalLocal.mul(h.mul(float(1).sub(h.mul(0.45)))).add((tangentLocal as N).mul(h.mul(h).mul(0.95))).mul(long).toVar();
      if (builder.needsPreviousData()) (positionPrevious as N).addAssign(off);
      return (positionLocal as N).add(off);
    })();
    // Where the coat is too short to see, no shell is worth its pixels.
    material.maskNode = Fn(() => {
      const { reach } = strands();
      return reach.greaterThan(height.mul(0.66).add(0.12)).and(attribute('tangent', 'vec4').w.greaterThan(0.0012));
    })();
  }
  material.colorNode = Fn(() => {
    const { tone } = strands();
    const own: N = marked(tone, 0.012, 0.0035).toVar();
    // Light reaches the tips; each hair is a little lighter or darker than the next.
    const long: N = attribute('tangent', 'vec4').w;
    const deep: N = smoothstep(0.002, 0.012, long);
    const lit: N = mix(float(1), mix(float(0.34), float(1.16), smoothstep(0.0, 0.85, height)), deep);
    // Guard hairs: some end pale, some dark, which gives a wild coat its salt and pepper.
    const pepper: N = smoothstep(0.35, 0.75, height).mul(deep).mul(tone.sub(0.47).mul(2.6).clamp(-0.62, 0.95));
    return vec4(own.mul(lit).mul(tone.mul(0.8).add(0.6)).mul(pepper.add(1)), 1);
  })();
  return material;
}

/** Feathers laid like shingles, pale along their edges, and fine bars across the flank. */
function featherMaterial(): MeshStandardNodeMaterial {
  const material = new MeshPhysicalNodeMaterial({ roughness: 0.78, metalness: 0, specularIntensity: SHINE });
  material.name = 'feathers';
  material.colorNode = Fn(() => {
    const plume: N = attribute('plume', 'vec4');
    const p: N = positionGeometry;
    const grain: N = vnoise3(p.mul(vec3(160, 420, 420))).toVar();
    const colour: N = marked(grain, 0.0022, 0.0009).toVar();

    // Not quite in line: no bird's feathers are.
    const at: N = plume.xy.add(vec2(vnoise3(p.mul(38)).sub(0.5).mul(0.4), vnoise3(p.mul(31).add(9)).sub(0.5).mul(0.35))).toVar(), pixel: N = fwidth(at).length().toVar();
    /** How far a point is from the tip of the feather of `row` (in rows, above 0 on the feather), and which feather it is. */
    const feather = (row: N): { tip: N; which: N; off: N } => {
      const shifted: N = at.y.add(fract(row.mul(0.5)).mul(1));
      const off: N = fract(shifted).sub(0.5).mul(2).toVar();
      return { tip: row.add(1).sub(off.mul(off).mul(0.42)).sub(at.x), which: hash12(vec2(row.add(40), floor(shifted).add(70))), off };
    };
    const row: N = floor(at.x).toVar();
    const front = feather(row), back = feather(row.add(1));
    const onFront: N = front.tip.greaterThan(0);
    const tip: N = onFront.select(front.tip, back.tip).toVar(), which: N = onFront.select(front.which, back.which).toVar(), off: N = onFront.select(front.off, back.off).toVar();
    const soft: N = pixel.mul(0.7).add(0.02);
    const edge: N = smoothstep(float(0.3).add(soft), float(0.08).sub(soft.mul(0.5)), tip).mul(float(1).sub(off.mul(off).mul(0.55))).toVar();
    // Under the feather in front of it, and down its own middle, a feather is darker.
    const under: N = onFront.select(float(0), smoothstep(0.28, 0, abs(front.tip))).toVar();
    const shaft: N = smoothstep(float(0.07).add(soft), 0, abs(off)).mul(0.14);
    const scale: N = float(0.86).add(which.mul(0.2)).sub(smoothstep(0.7, 0.2, tip).mul(0.16)).sub(shaft).mul(float(1).sub(under.mul(0.3)));
    // Feathers smaller than a couple of pixels turn into their own average.
    const clear: N = plume.z.mul(smoothstep(0.75, 0.3, pixel));
    const pale: N = colour.mul(1.45).add(vec3(0.045, 0.036, 0.027));
    const laid: N = mix(colour.mul(scale), pale, edge.mul(0.62));
    colour.assign(mix(colour, laid, clear));

    const wave: N = fract(p.x.mul(0.9).add(p.y.mul(-0.5)).add(p.z.mul(0.2)).mul(62).add(grain.mul(0.35)));
    const bar: N = smoothstep(0.25, 0.5, wave).mul(smoothstep(1, 0.75, wave));
    const barsSeen: N = plume.w.mul(smoothstep(0.5, 0.2, fwidth(p.x.mul(62))));
    colour.mulAssign(float(1).add(bar.sub(0.4).mul(0.34).mul(barsSeen)));
    return vec4(colour.mul(grain.mul(0.16).add(0.92)), 1);
  })();
  return material;
}

/** The whole animal from afar: plain colours, its markings as sharp as they are near. */
function farMaterial(): MeshStandardNodeMaterial {
  const material = new MeshPhysicalNodeMaterial({ roughness: 0.88, metalness: 0, specularIntensity: SHINE });
  material.name = 'animal from afar';
  material.colorNode = Fn(() => vec4(marked(float(0.5), 0, 0.003), 1))();
  return material;
}

export interface AnimalMaterials {
  fur: MeshStandardNodeMaterial;
  furSkin: MeshStandardNodeMaterial;
  feathers: MeshStandardNodeMaterial;
  /** Bills, noses, toes and claws. */
  skin: MeshPhysicalMaterial;
  eye: MeshPhysicalMaterial;
  far: MeshStandardNodeMaterial;
}

let cached: Readonly<AnimalMaterials> | null = null;

export function animalMaterials(): Readonly<AnimalMaterials> {
  return cached ??= {
    fur: furMaterial(true),
    furSkin: furMaterial(false),
    feathers: featherMaterial(),
    skin: new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, specularIntensity: 0.6 }),
    eye: new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 }),
    far: farMaterial(),
  };
}
