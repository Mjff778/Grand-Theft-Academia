import { Group, Matrix4, Skeleton, SkinnedMesh, type BufferGeometry, type Material } from 'three';
import { animalMaterials, FUR_SHELLS } from './animal-materials.ts';
import { animalModel } from './animal-registry.ts';
import { BLEND, bonesOf, Pose } from './animal-rig.ts';

export interface AnimalView extends Group {
  readonly near: Group;
  readonly far: SkinnedMesh;
  /** What it is doing; `stand` to begin with. */
  readonly motion: string;
  /** Exactly one body is visible; starts far. */
  showNear(near: boolean): void;
  /** Puts it on the ground at x, y, z, turned by `yaw` about y (0 faces +x). Move it by this and not by its position. */
  place(x: number, y: number, z: number, yaw: number): void;
  /** Changes over to another of its motions, at once when `now`. */
  play(motion: string, now?: boolean): void;
  /** Goes on by `seconds`. A walking animal's feet keep up with `speed` (m/s), its own pace if none is given. */
  step(seconds: number, speed?: number): void;
}

/**
 * The skinned meshes stay at the origin and the skeleton moves, as for people (character.ts): three takes a skinned
 * mesh's own movement wrongly into where its vertices were a frame ago. Both bodies hang on the one skeleton.
 */
class View extends Group implements AnimalView {
  readonly near = new Group();
  readonly far: SkinnedMesh;
  motion = 'stand';
  private readonly model;
  private readonly carrier = new Group();
  private readonly skeleton: Skeleton;
  private readonly pose: Pose;
  private readonly last: Pose;
  private time = 0;
  private round = 0;
  private before: string | null = null;
  private changed = 0;

  constructor(species: string) {
    super();
    const model = this.model = animalModel(species), materials = animalMaterials();
    this.name = `animal ${species}`;
    this.near.name = 'near';
    this.carrier.name = 'skeleton';
    const bones = bonesOf(model.rig);
    this.carrier.add(bones[0]!);
    this.add(this.carrier);
    this.updateMatrixWorld(true);
    this.skeleton = new Skeleton(bones);
    this.pose = new Pose(model.rig);
    this.last = new Pose(model.rig);

    const fur = model.coat === 'fur';
    this.near.add(this.hang('coat', model.near.coat, fur ? materials.furSkin : materials.feathers));
    if (fur) {
      // One draw of the coat for every shell. The skin under it casts the shadow.
      const shells = this.hang('fur', model.near.coat, materials.fur);
      shells.count = FUR_SHELLS;
      // Whoever puts the animal in the scene switches shadows on for all of it; for the shells it stays off.
      Object.defineProperty(shells, 'castShadow', { get: () => false, set: () => {} });
      this.near.add(shells);
    }
    this.near.add(this.hang('skin', model.near.skin, materials.skin), this.hang('eye', model.near.eye, materials.eye));
    this.far = this.hang('far', model.far, materials.far);
    this.add(this.near, this.far);
    this.showNear(false);
    this.step(0);
  }

  private hang(name: string, geometry: BufferGeometry, material: Material): SkinnedMesh & { count?: number } {
    const mesh: SkinnedMesh & { count?: number } = new SkinnedMesh(geometry, material);
    mesh.name = `body ${name}`;
    mesh.castShadow = mesh.receiveShadow = true;
    // Its box is where it stands at the origin, not where the skeleton has gone.
    mesh.frustumCulled = false;
    mesh.bind(this.skeleton, new Matrix4());
    return mesh;
  }

  showNear(near: boolean): void {
    this.near.visible = near;
    this.far.visible = !near;
  }

  place(x: number, y: number, z: number, yaw: number): void {
    this.carrier.position.set(x, y, z);
    this.carrier.rotation.y = yaw;
  }

  play(motion: string, now = false): void {
    if (!(motion in this.model.motions)) throw new Error(`the ${this.model.species} cannot ${motion}: ${Object.keys(this.model.motions).join(', ')}`);
    if (motion === this.motion) return;
    this.before = now ? null : this.motion;
    this.motion = motion;
    this.changed = 0;
  }

  step(seconds: number, speed?: number): void {
    this.time += seconds;
    this.changed += seconds;
    const { motions } = this.model, motion = motions[this.motion]!;
    const gait = motion.gait ?? (this.before === null ? undefined : motions[this.before]!.gait);
    if (gait) this.round = (this.round + ((speed ?? gait.speed) * seconds) / gait.stride) % 1;
    this.pose.rest();
    motion.pose(this.pose, this.time, this.round);
    if (this.before !== null) {
      const share = this.changed / BLEND;
      if (share >= 1) this.before = null;
      else {
        this.last.rest();
        motions[this.before]!.pose(this.last, this.time, this.round);
        this.pose.towards(this.last, 1 - share * share * (3 - 2 * share));
      }
    }
    this.pose.apply(this.skeleton.bones);
  }
}

/** One animal to put in a scene, named `animal <species>`, standing at the origin and showing its far body. */
export function createAnimal(species: string): AnimalView {
  return new View(species);
}
