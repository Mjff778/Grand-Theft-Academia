import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, type BufferGeometry, type Object3D } from 'three';
import { STRUCTURE_ROUGHNESS } from './surface-material.ts';

/** Metres from the foot to the antenna tip. */
export const CN_TOWER_HEIGHT = 553.3;

const CONCRETE = '#b9b6ae';
const GLASS = '#2b333a';
const RED = '#c4402f';
const WHITE = '#f1efea';

/** Heights (m above the foot) and radii (m) of the tower's parts. */
const WING_TOP = 330;
const WING_REACH = { bottom: 15, top: 4.5 };
const WING_THICKNESS = { bottom: 5, top: 3 };
const CORE = { bottom: 7, top: 4 };
const POD = { from: 342, to: 368, radius: 18, glass: 4 };
const SKYPOD = { from: 446, to: 451, radius: 6 };
const ANTENNA = { from: 457, bottom: 1.3, top: 0.3, striped: 20, stripe: 4 };

/** A wing reaching from the axis along +x, tapering in reach and thickness from foot to WING_TOP. */
function wingGeometry(): BufferGeometry {
  const g = new BoxGeometry(1, 1, 1);
  const pos = g.getAttribute('position');
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getY(i) + 0.5;
    const reach = WING_REACH.bottom + (WING_REACH.top - WING_REACH.bottom) * t;
    const thickness = WING_THICKNESS.bottom + (WING_THICKNESS.top - WING_THICKNESS.bottom) * t;
    pos.setXYZ(i, (pos.getX(i) + 0.5) * reach, t * WING_TOP, pos.getZ(i) * thickness);
  }
  g.computeVertexNormals();
  return g;
}

/** A tapering cylinder from y0 to y1 (m above the foot). */
function drum(y0: number, y1: number, r0: number, r1: number, segments: number, material: MeshStandardMaterial): Mesh {
  const mesh = new Mesh(new CylinderGeometry(r1, r0, y1 - y0, segments), material);
  mesh.position.y = (y0 + y1) / 2;
  return mesh;
}

/**
 * The tall tower, foot at world y `baseY` and on the group's x/z (the caller places it):
 * three Y wings round a hexagonal core, the main pod, the upper pod and a striped antenna.
 * Plain colours; the scene's fog hazes it with distance, like the skyline.
 */
export function createCnTower(baseY: number): Object3D {
  const material = (color: string) => new MeshStandardMaterial({ color, roughness: STRUCTURE_ROUGHNESS, metalness: 0 });
  const concrete = material(CONCRETE);
  const glass = material(GLASS);
  const red = material(RED);
  const white = material(WHITE);
  const tower = new Group();
  tower.name = 'cn-tower';
  tower.position.y = baseY;

  const wing = wingGeometry();
  for (let k = 0; k < 3; k++) {
    const mesh = new Mesh(wing, concrete);
    mesh.rotation.y = Math.PI / 2 + (k * 2 * Math.PI) / 3;
    tower.add(mesh);
  }
  // The core runs on up through both pods to the antenna's foot.
  tower.add(drum(0, ANTENNA.from, CORE.bottom, CORE.top, 6, concrete));
  const glassFrom = (POD.from + POD.to - POD.glass) / 2;
  const glassTo = glassFrom + POD.glass;
  tower.add(
    drum(POD.from, glassFrom, POD.radius, POD.radius, 32, concrete),
    drum(glassFrom, glassTo, POD.radius, POD.radius, 32, glass),
    drum(glassTo, POD.to, POD.radius, POD.radius, 32, concrete),
    drum(SKYPOD.from, SKYPOD.to, SKYPOD.radius, SKYPOD.radius, 24, concrete),
  );
  const radiusAt = (y: number) =>
    ANTENNA.bottom + ((ANTENNA.top - ANTENNA.bottom) * (y - ANTENNA.from)) / (CN_TOWER_HEIGHT - ANTENNA.from);
  const stripesFrom = CN_TOWER_HEIGHT - ANTENNA.striped;
  tower.add(drum(ANTENNA.from, stripesFrom, ANTENNA.bottom, radiusAt(stripesFrom), 8, concrete));
  for (let k = 0; k * ANTENNA.stripe < ANTENNA.striped; k++) {
    const y0 = stripesFrom + k * ANTENNA.stripe;
    const y1 = Math.min(CN_TOWER_HEIGHT, y0 + ANTENNA.stripe);
    tower.add(drum(y0, y1, radiusAt(y0), radiusAt(y1), 8, k % 2 === 0 ? red : white));
  }
  return tower;
}
