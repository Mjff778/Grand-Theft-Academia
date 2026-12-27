/**
 * The materials of people drawn in batches (design doc 5.20.4): skinned in the vertex shader from the baked motions
 * (motions.ts), placed by their instance's attributes, and faded in and out by a dither. Each instance takes
 * CROWD_FLOATS numbers (crowd-draw.ts) in five attributes:
 * - `crowdPlace` (x, y, z, yaw) and `crowdBefore`, the same a frame ago;
 * - `crowdPose` (the row of the motion they are in, the row of the one they go over to, how far over they are, fade) and
 *   `crowdPoseBefore` (the same three a frame ago, seed);
 * - `crowdBag` (backpack colour or −1).
 * The previous position is worked out from last frame's rows, place and yaw, so the anti-aliasing's motion vectors
 * follow the person and not the mesh, which never moves (src/world/near-instances.ts does the same for still things).
 */
import { Color, DataTexture, FloatType, NearestFilter, RGBAFormat, type MeshStandardMaterial } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  array, attribute, cos, dot, float, floor, Fn, If, int, ivec2, mix, normalGeometry, normalLocal, positionGeometry, positionPrevious, screenCoordinate, sin,
  texture, vec2, vec3, vec4,
} from 'three/tsl';
import { hash12, type N } from '../core/noise-nodes.ts';
import { BACKPACK_BONE, BACKPACK_COLOURS } from './backpack.ts';
import type { Character } from './character.ts';
import type { BakedMotions } from './motions.ts';
import { PHONE_BONE } from './phone.ts';

/** As the backpacks of people of their own (character.ts). */
const BACKPACK_ROUGHNESS = 0.8, PHONE_ROUGHNESS = 0.25;
/** Vertex colours brighter than this in every channel are the bag's cloth, which takes the colour; the rest is dark trim. */
const CLOTH_LEVEL = 0.5;

/** The baked motions as a texture, shared by every character of the build: read texel by texel, never filtered. */
export interface MotionMap { baked: BakedMotions; texture: DataTexture }

export function motionMap(baked: BakedMotions): MotionMap {
  const map = new DataTexture(baked.data, baked.width, baked.height, RGBAFormat, FloatType);
  map.minFilter = map.magFilter = NearestFilter;
  map.generateMipmaps = false;
  map.needsUpdate = true;
  return { baked, texture: map };
}

/** Turns `v` by `yaw` about y, as Object3D.rotation.y does: +x towards −z. */
const turn = (v: N, c: N, s: N): N => vec3(v.x.mul(c).add(v.z.mul(s)), v.y, v.z.mul(c).sub(v.x.mul(s)));

/**
 * The position node: the vertex skinned as the instance's motions have it, turned by its yaw and put at its place; the
 * normal turned with it. `slot` set: every vertex hangs on that bone alone; with `worn` it is drawn only for a person
 * whose `crowdBag` is not below 0. Matches sampleBaked: a row and the next blended linearly, then summed by the skin's
 * weights; and the two motions blended the same way while somebody goes over from one to the other.
 */
function crowdPosition(map: DataTexture, slot: number | null, worn = false): N {
  const rows: N = texture(map);
  return Fn((builder: N) => {
    const place: N = attribute('crowdPlace', 'vec4'), before: N = attribute('crowdBefore', 'vec4');
    const pose: N = attribute('crowdPose', 'vec4'), poseBefore: N = attribute('crowdPoseBefore', 'vec4');
    const shown: N = !worn ? float(1) : attribute('crowdBag', 'float').greaterThanEqual(0).select(float(1), float(0));
    const index: N = slot === null ? attribute('skinIndex', 'uvec4') : null;
    const weight: N = slot === null ? attribute('skinWeight', 'vec4') : null;

    /** Rows 0–2 of the skinning matrix in one motion. */
    const inMotion = (at: N): [N, N, N] => {
      const f: N = floor(at).toVar(), t: N = at.sub(f).toVar();
      const y: N = int(f).toVar();
      const row = (b: N, r: number): N => {
        const x = b.mul(3).add(r);
        return mix(rows.load(ivec2(x, y)), rows.load(ivec2(x, y.add(1))), t);
      };
      if (slot !== null) return [0, 1, 2].map((r) => row(int(slot), r)) as [N, N, N];
      const bones: N[] = [int(index.x), int(index.y), int(index.z), int(index.w)];
      const weights: N[] = [weight.x, weight.y, weight.z, weight.w];
      return [0, 1, 2].map((r) => bones.reduce((sum: N, b, k) => {
        const term = row(b, r).mul(weights[k]);
        return sum === null ? term : sum.add(term);
      }, null)) as [N, N, N];
    };
    /** The same with both motions; the second is read only by those who are going over to it. */
    const skinning = (at: N): [N, N, N] => {
      const m = inMotion(at.x).map((row) => row.toVar()) as [N, N, N];
      If(at.z.greaterThan(0), () => {
        inMotion(at.y).forEach((row, r) => m[r]!.assign(mix(m[r]!, row, at.z)));
      });
      return m;
    };
    /** The geometry's point posed by `m`, shrunk to nothing for a backpack nobody wears, turned and placed by `at`. */
    const posed = (m: [N, N, N], at: N): N => {
      const p: N = vec4(positionGeometry, 1);
      const own: N = vec3(dot(m[0], p), dot(m[1], p), dot(m[2], p)).mul(shown);
      return turn(own, cos(at.w), sin(at.w)).add(at.xyz);
    };

    const now = skinning(pose);
    const at: N = posed(now, place).toVar();
    const n: N = normalGeometry;
    // The upper left 3×3 of the skinning matrix, as three's own skinning turns normals.
    const bent: N = vec3(dot(now[0].xyz, n), dot(now[1].xyz, n), dot(now[2].xyz, n));
    (normalLocal as N).assign(turn(bent, cos(place.w), sin(place.w)).normalize());
    if (builder.needsPreviousData()) (positionPrevious as N).assign(posed(skinning(poseBefore), before));
    return at;
  })();
}

/** Drawn where a hash of the pixel and the person's seed is below their fade: 0 draws nothing, 1 all of them. Their shadow fades with them. */
function fadeIn(material: MeshStandardNodeMaterial): void {
  const keep: N = Fn(() => {
    const seed: N = attribute('crowdPoseBefore', 'vec4').w;
    return hash12(screenCoordinate.add(vec2(seed.mul(173.3), seed.mul(311.7)))).lessThan(attribute('crowdPose', 'vec4').w);
  })();
  material.maskNode = keep;
  material.maskShadowNode = keep;
}

/** The people's material: the character's maps, skinned by the baked motions. */
export function crowdMaterial(character: Character, { texture: map }: MotionMap): MeshStandardNodeMaterial {
  const own: MeshStandardMaterial = character.material;
  const material = new MeshStandardNodeMaterial({ map: own.map, normalMap: own.normalMap, roughnessMap: own.roughnessMap, metalness: 0 });
  material.name = `crowd ${character.id}`;
  // As personMaterial: the atlas's two halves side by side, v running down.
  material.normalScale.copy(own.normalScale);
  material.positionNode = crowdPosition(map, null);
  fadeIn(material);
  return material;
}

/** The backpacks' material: hung on `Bip01_Spine2`, the cloth in the wearer's colour, the trim as it is. */
export function crowdBackpackMaterial(character: Character, { baked, texture: map }: MotionMap): MeshStandardNodeMaterial {
  const bone = baked.bones.indexOf(BACKPACK_BONE);
  if (bone < 0) throw new Error(`${character.id} has no bone ${BACKPACK_BONE}`);
  const material = new MeshStandardNodeMaterial({ roughness: BACKPACK_ROUGHNESS, metalness: 0 });
  material.name = `crowd ${character.id} backpacks`;
  material.positionNode = crowdPosition(map, bone, true);
  const colours: N = array(BACKPACK_COLOURS.map((c) => vec3(...new Color(c).toArray())));
  material.colorNode = Fn(() => {
    const trim: N = attribute('color', 'vec3');
    const bag: N = attribute('crowdBag', 'float');
    const cloth: N = trim.r.min(trim.g).min(trim.b).greaterThan(CLOTH_LEVEL);
    return vec4(cloth.select(colours.element(int(bag.max(0))), trim), 1);
  })();
  fadeIn(material);
  return material;
}

/** The phones' material: in the right hand, as dark as they are made. */
export function crowdPhoneMaterial(character: Character, { baked, texture: map }: MotionMap): MeshStandardNodeMaterial {
  const bone = baked.bones.indexOf(PHONE_BONE);
  if (bone < 0) throw new Error(`${character.id} has no bone ${PHONE_BONE}`);
  const material = new MeshStandardNodeMaterial({ roughness: PHONE_ROUGHNESS, metalness: 0, vertexColors: true });
  material.name = `crowd ${character.id} phones`;
  material.positionNode = crowdPosition(map, bone);
  fadeIn(material);
  return material;
}
