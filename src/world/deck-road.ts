/**
 * The carriageway on the road bridges' decks (design doc 5.9), drawn with the look of the road-level ground so that the
 * asphalt runs on across the joint at each end. The deck itself (bridge-mesh.ts) is one flat colour under it.
 */
import { BufferAttribute, BufferGeometry, type Material } from 'three';
import { deckDirection, deckPoint, deckTopAt, type Deck } from './bridges.ts';
import { polygonDirection } from './ground-direction.ts';
import { GROUND_ATTRIBUTE, GROUND_EDGE_ATTRIBUTE, groundKindIndex } from './ground-kinds.ts';
import { createGroundLowMaterial } from './ground-material.ts';
import { ROAD_GRID_SNAP } from './ground-mesh.ts';
import { MARKING_OFFSET } from './road-markings.ts';
import { STREET_WEST } from './surface-nodes.ts';

/** The asphalt lies this far above the deck's top (metres): over the slab, under the paint (MARKING_LIFT). */
export const DECK_ROAD_LIFT = 0.005;

/** The deck's road as one sheet from edge to edge: two triangles for each piece of every deck's centreline. */
export function deckRoadGeometry(decks: readonly Deck[]): BufferGeometry {
  const positions: number[] = [], normals: number[] = [], ground: number[] = [], indices: number[] = [];
  const kind = groundKindIndex('road');
  decks.forEach((deck, n) => {
    const stations = [0];
    deck.centre.slice(1).forEach((p, i) => stations.push(stations[i]! + Math.hypot(p[0] - deck.centre[i]![0], p[1] - deck.centre[i]![1])));
    // As a street's own piece of road goes (ground-mesh.ts): a hair off the grid is the grid's.
    const [dx, dz] = deckDirection(deck, deck.length / 2);
    const own = polygonDirection([0, 0, dx, dz], [STREET_WEST.x, STREET_WEST.z]);
    const direction = Math.abs(own) < ROAD_GRID_SNAP ? 0 : own;
    const rise = (deck.ends[1] - deck.ends[0]) / deck.length, up = 1 / Math.hypot(rise, 1);
    stations.forEach((s, k) => {
      const first = positions.length / 3, [ux, uz] = deckDirection(deck, s), y = deckTopAt(deck, s) + DECK_ROAD_LIFT;
      for (const t of [-deck.left, deck.right]) {
        const [x, z] = deckPoint(deck, s, t);
        positions.push(x, y, z);
        normals.push(-ux * rise * up, up, -uz * rise * up);
        ground.push(kind, (n + 0.5) / decks.length, direction);
      }
      // Left then right of the line here, the same two a piece earlier: wound to face up.
      if (k > 0) indices.push(first - 2, first - 1, first, first - 1, first + 1, first);
    });
  });
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  g.setAttribute('normal', new BufferAttribute(new Float32Array(normals), 3));
  g.setAttribute(GROUND_ATTRIBUTE, new BufferAttribute(new Float32Array(ground), 3));
  g.setAttribute(GROUND_EDGE_ATTRIBUTE, new BufferAttribute(new Float32Array(positions.length / 3), 1));
  g.setIndex(indices);
  return g;
}

/**
 * The road-level material without the mirror image: that image is made for the street's own level and would lie shifted
 * on a deck above it. The offset draws the asphalt over the deck from far away too, and leaves it under the paint.
 */
export function createDeckRoadMaterial(): Material {
  const material = createGroundLowMaterial(null, true);
  material.polygonOffset = true;
  material.polygonOffsetFactor = MARKING_OFFSET.factor / 2;
  material.polygonOffsetUnits = MARKING_OFFSET.units / 2;
  return material;
}
