/** A person of the crowd: the files `npm run characters:convert` wrote, and one person of their own made from them (design doc 5.20.4). */
import {
  AnimationMixer, Bone, DoubleSide, Group, Matrix4, Mesh, MeshStandardMaterial, Skeleton, SkinnedMesh, SRGBColorSpace, TextureLoader, type AnimationClip, type BufferGeometry, type Material, type Texture,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { shadowed } from '../core/lighting-contract.ts';
import { BACKPACK_BONE, backpackFor } from './backpack.ts';

export type Level = 'near' | 'mid' | 'far';
export const LEVELS: readonly Level[] = ['near', 'mid', 'far'];

/**
 * One character, shared by everyone who looks like them. The levels share their vertices and the order of `bones`, which
 * stand in the rest pose, facing +x with the feet on the ground; `speed` is how fast `walk` goes (m/s), `hip` how high the
 * pelvis stands and `height` how tall they are (m).
 */
export interface Character { id: string; levels: Readonly<Record<Level, BufferGeometry>>; bones: readonly Bone[]; material: MeshStandardMaterial; walk: AnimationClip; speed: number; hip: number; height: number }

/** Where a character's files are, under the site's base. */
const FOLDER = 'data/characters/';
const ANISOTROPY = 8;

/** The one material of a person. The maps are laid out as glTF has them: the first row is the top. Hair cards are cut out by hashed alpha and shown from both sides. */
export function personMaterial({ colour, normal, rough }: { colour: Texture; normal: Texture; rough: Texture }, hair = false): MeshStandardMaterial {
  colour.colorSpace = SRGBColorSpace;
  for (const map of [colour, normal, rough]) {
    map.flipY = false;
    map.anisotropy = ANISOTROPY;
  }
  const material = new MeshStandardMaterial({ map: colour, normalMap: normal, roughnessMap: rough, metalness: 0 });
  // Body, head and hair cards lie side by side in the atlas, which shrinks the slope across by three; v runs down, so the slope along it turns round.
  material.normalScale.set(3, -1);
  if (hair) {
    material.alphaHash = true;
    material.side = DoubleSide;
  }
  return material;
}

export async function loadCharacter(baseUrl: string, id: string): Promise<Character> {
  const loader = new TextureLoader();
  const map = (name: 'colour' | 'normal' | 'rough') => loader.loadAsync(`${baseUrl}${FOLDER}${id}-${name}.webp`);
  const [gltf, colour, normal, rough] = await Promise.all([new GLTFLoader().loadAsync(`${baseUrl}${FOLDER}${id}.glb`), map('colour'), map('normal'), map('rough')]);
  const mesh = (level: Level): SkinnedMesh => {
    const found = gltf.scene.getObjectByName(level);
    if (!(found instanceof SkinnedMesh)) throw new Error(`${id}.glb has no level "${level}"`);
    return found;
  };
  const walk = gltf.animations.find((a) => a.name === 'walk');
  if (!walk) throw new Error(`${id}.glb has no walk`);
  const { speed, hip, height, hair } = gltf.scene.userData as { speed: number; hip: number; height: number; hair?: boolean };
  return {
    id, walk, speed, hip, height,
    levels: { near: mesh('near').geometry, mid: mesh('mid').geometry, far: mesh('far').geometry },
    bones: mesh('near').skeleton.bones,
    material: personMaterial({ colour, normal, rough }, hair === true),
  };
}

const BACKPACK_ROUGHNESS = 0.8;
/** One backpack to a character and one material to a colour, shared by everyone who wears them. */
const backpacks = new WeakMap<Character, BufferGeometry>();
const cloths = new Map<string, MeshStandardMaterial>();

function backpack(character: Character, colour: string): Mesh {
  let geometry = backpacks.get(character);
  if (!geometry) backpacks.set(character, geometry = backpackFor(character));
  let material = cloths.get(colour);
  if (!material) cloths.set(colour, material = new MeshStandardMaterial({ color: colour, vertexColors: true, roughness: BACKPACK_ROUGHNESS, metalness: 0 }));
  const mesh = shadowed(new Mesh(geometry, material));
  mesh.name = 'backpack';
  return mesh;
}

/** One person of their own, with a skeleton of their own. */
export interface PersonView {
  /** Named `person <id>`; stays at the origin. */
  group: Group;
  showLevel(level: Level): void;
  place(x: number, y: number, z: number, yaw: number): void;
  /** Advances the walk by `seconds`; 0 with `at` sets its phase (0–1). */
  step(seconds: number, at?: number): void;
  /** Puts the skeleton back in its rest pose; the next step() walks on from there. */
  stand(): void;
  bone(name: string): Bone;
  /** Puts a backpack of this cloth colour on them, or takes it off. */
  wearBackpack(colour: string | null): void;
}

/**
 * The skinned meshes stay at the origin and the skeleton moves: three (r187) takes a skinned mesh's own movement wrongly
 * into where its vertices were a frame ago, and the anti-aliasing would smear a person whose mesh moved. All three levels
 * hang on one skeleton, so that a change of level does not lose that either. `material` in place of the character's own puts them
 * in other clothes.
 */
export function createPerson(character: Character, material: Material = character.material): PersonView {
  const group = new Group();
  group.name = `person ${character.id}`;
  const carrier = new Group();
  carrier.name = 'skeleton';
  group.add(carrier);

  const copies = new Map(character.bones.map((bone) => [bone, bone.clone(false)]));
  for (const [bone, copy] of copies) (copies.get(bone.parent as Bone) ?? carrier).add(copy);
  const bones = [...copies.values()];
  group.updateMatrixWorld(true);
  const skeleton = new Skeleton(bones);

  const meshes = LEVELS.map((level) => {
    const mesh = new SkinnedMesh(character.levels[level], material);
    mesh.name = level;
    mesh.visible = level === 'near';
    // Its box is where it stands at the origin, not where the skeleton has gone.
    mesh.frustumCulled = false;
    mesh.bind(skeleton, new Matrix4());
    group.add(mesh);
    return mesh;
  });
  shadowed(group);

  const action = new AnimationMixer(carrier).clipAction(character.walk);
  let time = 0;
  let worn: Mesh | null = null;
  const bone = (name: string): Bone => {
    const found = bones.find((b) => b.name === name);
    if (!found) throw new Error(`person ${character.id} has no bone ${name}`);
    return found;
  };
  return {
    group,
    bone,
    showLevel(level) {
      for (const mesh of meshes) mesh.visible = mesh.name === level;
    },
    place(x, y, z, yaw) {
      carrier.position.set(x, y, z);
      carrier.rotation.y = yaw;
    },
    step(seconds, at) {
      const { duration } = character.walk;
      time = ((at === undefined ? time : at * duration) + seconds) % duration;
      action.play();
      action.time = time;
      action.getMixer().update(0);
    },
    stand() {
      // Stopping puts back what the bones were before the walk.
      action.stop();
    },
    wearBackpack(colour) {
      worn?.removeFromParent();
      worn = colour === null ? null : backpack(character, colour);
      if (worn) bone(BACKPACK_BONE).add(worn);
    },
  };
}
