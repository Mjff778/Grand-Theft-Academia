import {
  BufferAttribute,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { TREE_FORMS, TREE_STRIDE, type TreeForm } from './pack-format.ts';
import { VEGETATION_ROUGHNESS } from './surface-material.ts';

const TRUNK_COLOR = '#5e4636';
/** Crown colour per form. */
export const CROWN_COLORS: Record<TreeForm, string> = {
  broad: '#5a8a3f',
  light: '#86a64a',
  dark: '#46733a',
  purple: '#6e3d42',
  conifer: '#3b5e3a',
  blue: '#5b7a76',
  columnar: '#55803d',
  small: '#6f9a48',
};
/** Trunk diameter assumed for a tree whose size is not recorded (OSM campus trees: a mix of mature and new plantings). */
export const DEFAULT_DBH = 28;
const UP = new Vector3(0, 1, 0);

/** Deterministic hash of an index to [0, 1) (integer mixing, no Math.random). */
function hash(i: number): number {
  let h = Math.imul(i + 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 2 ** 32;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Crown width and tree height in metres from the trunk diameter (cm), by
 * form: rough urban allometry (a 30 cm street tree is about 12 m tall with
 * an 8 m crown). Conifers are about half as wide as they are tall, columnar
 * trees 40% as wide as a broad tree of the same trunk, small ornamentals
 * stay under 9 m.
 */
export function treeSize(dbh: number, form: TreeForm): { width: number; height: number } {
  const d = dbh > 0 ? dbh : DEFAULT_DBH;
  switch (form) {
    case 'small': return { width: clamp(1.5 + 0.2 * d, 2, 8), height: clamp(2.5 + 0.18 * d, 2.5, 9) };
    case 'conifer': case 'blue': {
      const height = clamp(3 + 0.33 * d, 3, 22);
      return { width: height * 0.45, height };
    }
    case 'columnar': return { width: clamp(1.5 + 0.22 * d, 2, 17) * 0.4, height: clamp(3 + 0.3 * d, 3.5, 24) };
    default: return { width: clamp(1.5 + 0.22 * d, 2, 17), height: clamp(3 + 0.3 * d, 3.5, 24) };
  }
}

/** Instance matrices for the trees of one form; each stands on `groundAt`, turned and sized ±10% by its index. */
export function treeInstances(trees: readonly number[], form: TreeForm, groundAt: (x: number, z: number) => number): { matrices: Float32Array; count: number; indices: number[] } {
  const formIndex = TREE_FORMS.indexOf(form);
  const indices: number[] = [];
  for (let i = 0; i + TREE_STRIDE - 1 < trees.length; i += TREE_STRIDE) if (trees[i + 3] === formIndex) indices.push(i / TREE_STRIDE);
  const matrices = new Float32Array(indices.length * 16);
  const m = new Matrix4();
  const position = new Vector3();
  const rotation = new Quaternion();
  const scale = new Vector3();
  indices.forEach((t, k) => {
    const x = trees[t * TREE_STRIDE]! / 10;
    const z = trees[t * TREE_STRIDE + 1]! / 10;
    const { width, height } = treeSize(trees[t * TREE_STRIDE + 2]!, form);
    const r = hash(t);
    const v = 0.9 + hash(t + 7919) * 0.2;
    position.set(x, groundAt(x, z), z);
    rotation.setFromAxisAngle(UP, r * Math.PI * 2);
    scale.set(width * v, height * v, width * v);
    m.compose(position, rotation, scale).toArray(matrices, k * 16);
  });
  return { matrices, count: indices.length, indices };
}

function painted(geometry: BufferGeometry, hex: string): BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  g.deleteAttribute('uv');
  const c = new Color(hex);
  const colors = new Float32Array(g.getAttribute('position').count * 3);
  for (let k = 0; k < colors.length; k += 3) colors.set([c.r, c.g, c.b], k);
  g.setAttribute('color', new BufferAttribute(colors, 3));
  return g;
}

/**
 * A tree one unit wide and one unit tall (instances scale it to metres).
 * Round crowns are two lumps; conifers three stacked cones; columnar
 * crowns a tall ellipsoid. The trunk reaches into the crown.
 */
export function treeGeometry(form: TreeForm): BufferGeometry {
  const crown = CROWN_COLORS[form];
  const parts: BufferGeometry[] = [];
  if (form === 'conifer' || form === 'blue') {
    parts.push(painted(new CylinderGeometry(0.03, 0.045, 0.3, 5, 1, true).translate(0, 0.15, 0), TRUNK_COLOR));
    parts.push(painted(new ConeGeometry(0.5, 0.5, 7, 1, true).translate(0, 0.38, 0), crown));
    parts.push(painted(new ConeGeometry(0.37, 0.42, 7, 1, true).translate(0, 0.62, 0), crown));
    parts.push(painted(new ConeGeometry(0.22, 0.32, 7, 1, true).translate(0, 0.84, 0), crown));
  } else if (form === 'columnar') {
    parts.push(painted(new CylinderGeometry(0.05, 0.07, 0.3, 5, 1, true).translate(0, 0.15, 0), TRUNK_COLOR));
    parts.push(painted(new IcosahedronGeometry(0.5, 0).scale(1, 0.78, 1).translate(0, 0.6, 0), crown));
  } else {
    const trunkTop = form === 'small' ? 0.45 : 0.5;
    parts.push(painted(new CylinderGeometry(0.022, 0.032, trunkTop, 5, 1, true).translate(0, trunkTop / 2, 0), TRUNK_COLOR));
    parts.push(painted(new IcosahedronGeometry(0.5, 0).scale(1, 0.62, 1).translate(0, 0.66, 0), crown));
    parts.push(painted(new IcosahedronGeometry(0.3, 0).scale(1, 0.75, 1).translate(0.16, 0.8, -0.12), crown));
  }
  const geometry = mergeGeometries(parts);
  if (!geometry) throw new Error('Could not merge the tree geometry');
  return geometry;
}

/** One instanced mesh per tree form; each tree tinted ±8% so a row is not one flat colour. */
export function createTrees(trees: readonly number[], groundAt: (x: number, z: number) => number): Group {
  const group = new Group();
  group.name = 'trees';
  const material = new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: VEGETATION_ROUGHNESS, metalness: 0 });
  const tint = new Color();
  for (const form of TREE_FORMS) {
    const { matrices, count, indices } = treeInstances(trees, form, groundAt);
    if (count === 0) continue;
    const mesh = new InstancedMesh(treeGeometry(form), material, count);
    mesh.instanceMatrix.array.set(matrices);
    mesh.instanceMatrix.needsUpdate = true;
    indices.forEach((t, k) => {
      const v = 0.92 + hash(t + 104729) * 0.16;
      mesh.setColorAt(k, tint.setRGB(v, v, v));
    });
    mesh.computeBoundingSphere();
    mesh.name = `trees-${form}`;
    group.add(mesh);
  }
  return group;
}
