import { Color, Group, Mesh, Vector3, type Camera, type Object3D } from 'three';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { FLY } from '../camera/api.ts';
import { debugHooks } from '../core/debug-hooks.ts';
import type { GameModule } from '../core/module.ts';
import { shadowed } from '../core/lighting-contract.ts';
import { DEFAULT_QUALITY, QUALITY_SETTINGS } from '../core/quality.ts';
import { beginUpload } from '../core/upload.ts';
import { LOOK, type EnvironmentQuery } from '../environment/api.ts';
import type { BuildingInfo, LightMesh, WorldQuery } from './api.ts';
import { createFleet, VEHICLE_DIMS } from '../vehicle-models/api.ts';
import { BARRIER_RANGE, createBarriers, FENCE_HEIGHT, parkedVehicles, parkVehicle } from './barriers.ts';
import { createSiteFences, SITE_FENCE_HEIGHT } from './site-fences.ts';
import { createGlowSigns, loadGlowSigns } from './glow-signs.ts';
import { createBeacons, vehicleBeacons } from './beacons.ts';
import { footprintRings, placeClosures } from './closure-layout.ts';
import { createBridges } from './bridge-mesh.ts';
import { createDeckRoadMaterial, deckRoadGeometry } from './deck-road.ts';
import { deckFromPack, deckSurfaceHeight, deckTopsAt, pickSurface } from './bridges.ts';
import { createBuildingNodeMaterial } from './building-node-material.ts';
import { weatherBuildingMaterial } from './building-weather.ts';
import { FacadeGridTable, GRID_CAPACITY } from './facade-grid.ts';
import { resolveLook } from './appearance/look.ts';
import { profileBuildOptions } from './appearance/decorate.ts';
import { loadProfiles, matchProfiles } from './appearance/profiles.ts';
import { streetBuildOptions } from './appearance/street-build.ts';
import { loadStreetEntries, matchStreetEntries } from './appearance/street-profiles.ts';
import { BlockPool, workerCount, workersInTurn } from './block-pool.ts';
import { createBuildingLookup } from './building-lookup.ts';
import { BuildingBlocks } from './building-blocks.ts';
import { GeometryBuilder } from './building-geometry.ts';
import { FADE_KEY, FLIP_KEY, fadeMask } from './detail-fade.ts';
import { createCnTower } from './cn-tower.ts';
import { createFacadeTextures } from './facade-texture.ts';
import { createFineCasters, type FineCasters } from './fine-casters.ts';
import { LAMP_POWER } from './lamp-pools.ts';
import { LAMP_VIEW } from './lamp-shadow-filter.ts';
import { LampShadows } from './lamp-shadows.ts';
import { COARSE_GROUND_SIZE, createGroundTexture } from './ground-texture.ts';
import type { GroundFrame } from './ground-texture.ts';
import { GroundIndex } from './ground-index.ts';
import { ROAD_DROP } from './ground-kinds.ts';
import { createGroundHighMaterial, createGroundLowMaterial } from './ground-material.ts';
import { buildGroundGeometry } from './ground-mesh.ts';
import { checkGroundFrame, loadGroundPack } from './ground-pack.ts';
import { loadWorldPack, type FetchLike } from './pack.ts';
import { fromFlat } from './pack-format.ts';
import { inPolygon } from './play-area.ts';
import type { Bounds } from './play-area.ts';
import { centroid } from './ring.ts';
import { createSkyline, skylineDistance } from './skyline.ts';
import { buildLevelRingGeometry, buildMergedTerrainGeometry, buildTerrainGeometry, levelOutside, TERRAIN_MESH_STEP, TERRAIN_TILE } from './terrain-mesh.ts';
import { createGreenery } from './greenery.ts';
import { addRaisedAreas, RaisedIndex, TriangleSink } from './raised-areas.ts';
import { FOLLOWER_LAYER, MOVER_LAYER } from './layers.ts';
import { buildingBody, groundBody, lampLights, plainBody, treeCrowns, treeTrunks } from './light-bodies.ts';
import { createMirror, MIRRORED_LAYER } from './mirror.ts';
import { createRoadMarkings, MARKING_LIFT, MARKING_OFFSET } from './road-markings.ts';
import { createScenery } from './scenery.ts';
import { shareVertices } from './share-vertices.ts';
import { SightMap } from './sight-map.ts';
import { drawnParts } from './solid-heights.ts';
import { SolidRegistry } from './solids.ts';
import { boundaryFenceBoxes, boundaryWalls, closureBoxes, furnitureSolids, geometriesIn, groundChunks, meshChunk, siteFenceBoxes, treePosts, vehicleChunks } from './solids-build.ts';
import { createStreetLights, MAX_REAL_LIGHTS } from './street-lights.ts';
import { placeFurniture } from './street-furniture.ts';
import { doorsOf, entryDoorsOf, groundPartsOf } from './street-walk-doors.ts';
import { createStreetFurniture, furnitureLampSites } from './furniture-mesh.ts';
import { STREET_VEHICLES } from './street-vehicles.ts';
import { STALLED_STREETCARS } from './streetcars.ts';
import { createHazardLights, hazardSites } from './hazard-lights.ts';
import { TerrainSurface } from './terrain-surface.ts';
import { createTreeField } from './tree-field.ts';
import { treePits } from './tree-pits.ts';
import { loadTrees } from './tree-pack.ts';
import { loadTreeModels } from './tree-registry.ts';
import { DistanceCuller, tiledMeshes, tileOf } from './tiles.ts';
import { createGroundMaterial, createPaintMaterial, createSidewalkMaterial } from './wet-surfaces.ts';

/** Kerbs: sidewalks on a bridge deck stand this far above its road (on the ground, the kerb is ROAD_DROP). */
export const SIDEWALK_LIFT = 0.15;
/** The plain surface under the ground meshes lies this far below road level; it shows only through hairline seams. */
const UNDERLAY_DROP = 0.5;
const UNDERLAY_COLOUR = '#3e3f41';
/** A streetcar is 30 m long and shows from much farther down a street than a car does: drawn up to this far (metres). */
const STREETCAR_RANGE = 500;
/** Kerbs are drawn up to this far (metres, horizontally) from the camera to their streetscape tile. */
const KERB_RANGE = 120;
/** The gutters along the kerbs are drawn as far as the kerbs. */
const GUTTER_RANGE = KERB_RANGE;
/**
 * The fringes along the lawns' edges are drawn up to this far (metres, horizontally) from the camera to their
 * streetscape tile. What shows of a fringe is a quarter of a metre wide: farther off it is under two pixels seen from
 * straight above and far less from eye height.
 */
const FRINGE_RANGE = 80;
/** Ground that fallen leaves are drawn on, round a tree. */
const LEAF_GROUND: ReadonlySet<string> = new Set(['grass', 'garden', 'yard', 'wood', 'bed']);
const SIDEWALK = { lift: SIDEWALK_LIFT, top: '#c9c5bc', side: '#b3aea3' };
/** People and vehicles throw shadows in the light of this many of the lamps, the nearest; farther off nobody sees them. */
const MOVER_LAMPS = 6;
/** What the bridges and the roads on them send back of the light, for tracing it (light-bodies.ts). */
const BRIDGE_ALBEDO = [0.36, 0.35, 0.32] as const, DECK_ROAD_ALBEDO = [0.07, 0.07, 0.075] as const, HEDGE_ALBEDO = [0.06, 0.1, 0.03] as const;

/** A worker that builds blocks of buildings. */
const startBlockWorker = (): Worker => new Worker(new URL('./block-worker.ts', import.meta.url), { type: 'module', name: 'buildings' });

/** Loads the campus pack from `baseUrl`, builds the scene and provides the `world` service. */
export function worldModule(baseUrl: string): GameModule {
  let cull = () => {};
  let perFrame = () => {};
  let showBlocks = (_dt: number) => {};
  return {
    id: 'world',
    frame(frameDt) {
      cull();
      showBlocks(frameDt);
      perFrame();
    },
    async init({ stage, services, events }) {
      // The workers that build the buildings (design doc 5.16.7) load their script while the packs come in. One window
      // grid table for them all and for the building materials: the geometry's grid ids index it.
      const grids = new FacadeGridTable();
      const count = workerCount(navigator.hardwareConcurrency);
      const pool = new BlockPool(import.meta.env.DEV ? workersInTurn(count, startBlockWorker) : Array.from({ length: count }, startBlockWorker), grids);
      const files = new Map<string, ArrayBuffer>();
      /** fetch that keeps the bytes: the workers read the world pack too, without fetching it again. */
      const keeping: FetchLike = async (url) => {
        const response = await fetch(url);
        if (!response.ok) return response;
        const bytes = await response.arrayBuffer();
        files.set(url, bytes);
        return new Response(bytes);
      };
      const [{ pack, heightmap }, groundPack, trees] = await Promise.all([loadWorldPack(baseUrl, keeping), loadGroundPack(baseUrl), loadTrees(baseUrl), pool.ready]);
      checkGroundFrame(groundPack, pack.ground);
      const quality = services.has('quality') ? services.get('quality') : null;
      const settings = () => quality?.settings ?? QUALITY_SETTINGS[DEFAULT_QUALITY];
      // Wet ground shows the scene mirrored in it (design doc 5.16.4). Not on the WebGL 2 fallback: a second drawing
      // of the scene is more than it should carry.
      const mirror = stage.backend === 'webgpu' ? createMirror(0) : null;
      if (mirror) stage.scene.add(mirror.target);
      // The tier decides how sharp the mirror image is; subscribe calls at once. (Dropped: lives as long as the page.)
      if (mirror && quality) {
        quality.subscribe((_tier, tier) => {
          mirror.setResolutionScale(tier.mirrorScale);
          mirror.setFine(tier.fineMirror);
        });
      }
      // Everything drawn joins the scene through the scenery (design doc 5.16.13): shadows on, left out of the mirror
      // image when far from the camera. Other modules get the same through the `scenery` service.
      // The real lamps throw shadows at the tier that asks for it. Round each stands what is listed for the wider still
      // map (castFinely below): a lamp whose light reaches beyond that list is drawn again when the list has moved on.
      const lampShadows = stage.backend === 'webgpu' ? new LampShadows({
        lamps: MAX_REAL_LIGHTS, movers: MOVER_LAMPS, whoMoves: () => scenery.movers(),
        whole(at, tall) {
          const map = services.has('environment') ? services.get('environment').stillMaps.at(-1) : undefined;
          const reach = LAMP_VIEW.spread * (tall ? LAMP_POWER.tall : LAMP_POWER.post).height;
          return map !== undefined && map.drawn > 0 && Math.hypot(at.x - map.centre.x, at.z - map.centre.z) + reach < map.span / 2;
        },
      }) : null;
      if (quality) quality.subscribe((_tier, tier) => { lampShadows?.resize(tier.lampShadows); });
      const lights = createStreetLights([], lampShadows);
      stage.scene.add(lights.group);
      // People and vehicles cast into the environment's near shadow map, drawn every frame; the cached map does
      // without them, so nothing that moves makes it draw again.
      const scenery = createScenery({ scene: stage.scene, lights });
      services.provide('scenery', { add: scenery.add, addLamps: scenery.addLamps, addCrowd: scenery.addCrowd });
      // What people bump into (design doc 5.22): everything below that stands in the way is put here as it is built.
      const solids = new SolidRegistry();
      services.provide('solids', solids);
      /** Adds to the scene with shadows on; `parts` true counts each child as its own unit for the mirror image. */
      const add = (object: Object3D, parts = false): void => {
        if (parts) scenery.addParts(object);
        else scenery.add(object);
      };

      // The buildings. The workers start on them here, before this thread is busy with the ground and all that stands on
      // it; what they have built joins the scene at the end.
      const maxAnisotropy = stage.maxAnisotropy();
      const facades = createFacadeTextures(maxAnisotropy);
      const buildingMaterial = createBuildingNodeMaterial(facades, grids);
      weatherBuildingMaterial(buildingMaterial);
      // The same material with the dither mask, worn only by meshes in the middle of a change between bodies.
      const fadingMaterial = createBuildingNodeMaterial(facades, grids);
      weatherBuildingMaterial(fadingMaterial);
      fadeMask(fadingMaterial);
      const { matched, warnings } = matchProfiles(loadProfiles(), new Set(pack.buildings.map((b) => b.id)));
      for (const w of warnings) console.warn(w);
      // Street profiles (spec 5.15). A profile or an entry with mistakes only costs its own building's details: it is
      // reported, and the game carries on. The workers look for them once they have nothing to build.
      const streets = matchStreetEntries(loadStreetEntries(), pack.buildings, new Set(matched.keys()));
      const streetProblems: string[] = [...streets.warnings];
      for (const w of streets.warnings) console.warn(w);
      const blocks = new BuildingBlocks(pack.buildings, matched, pool, {
        add: scenery.add, material: buildingMaterial, fadingMaterial, maxAnisotropy,
        upload: (geometry) => beginUpload(stage.renderer, geometry),
        castersMoved: () => {
          if (services.has('environment')) services.get('environment').shadowCastersMoved();
          lampShadows?.plan.changed();
        },
        onProblem: (kind, line) => {
          if (kind === 'streets') streetProblems.push(line);
          console.warn(line);
        },
      });
      debugHooks.blocks = () => blocks.counts();
      debugHooks.streets = () => ({ entries: streets.matched.size, problems: [...streetProblems], ...blocks.streetCounts(), grids: grids.size, gridCapacity: GRID_CAPACITY });
      for (const chunk of blocks.solidChunks()) solids.addChunk(chunk);
      blocks.begin(baseUrl, files, stage.camera.position, settings().detailRange);
      files.clear();
      // The street profiles' options as the workers resolve them; what cannot be resolved is theirs to report.
      const terrainAt = (x: number, z: number): number => heightmap.heightAt(x, z);
      const { lookFor, roofFor } = streetBuildOptions(streets.matched, profileBuildOptions(matched, terrainAt, () => {}, grids), terrainAt, grids, () => {});
      // What the camera cannot see for the buildings before it (design doc 5.16.7).
      const sight = new SightMap(drawnParts(pack.buildings, (b) => matched.has(b.id), roofFor));
      blocks.hideBy(sight);

      // The play area's ground is geometry built from the ground pack (design doc 5.19); the backdrop out to the pack's
      // edge is the coarse painted texture on the terrain grid, with a hole exactly the play area's ground frame.
      const anisotropy = stage.maxAnisotropy();
      const coarseFrame: GroundFrame = { cx: 0, cz: 0, halfSize: pack.halfSize, size: COARSE_GROUND_SIZE };
      const fineBox: Bounds = {
        minX: pack.ground.cx - pack.ground.halfSize, minZ: pack.ground.cz - pack.ground.halfSize,
        maxX: pack.ground.cx + pack.ground.halfSize, maxZ: pack.ground.cz + pack.ground.halfSize,
      };
      // The coarse mesh leaves a hole exactly the fine frame's size; off its grid, the two would not meet.
      for (const edge of [fineBox.minX, fineBox.minZ, fineBox.maxX, fineBox.maxZ]) {
        if ((edge + pack.halfSize) % TERRAIN_MESH_STEP !== 0) {
          throw new Error(`World pack: fine ground edge ${edge} m is off the ${TERRAIN_MESH_STEP} m terrain grid`);
        }
      }
      const worldBox: Bounds = { minX: -pack.halfSize, minZ: -pack.halfSize, maxX: pack.halfSize, maxZ: pack.halfSize };
      const backdropLevel = levelOutside(heightmap, worldBox, TERRAIN_MESH_STEP, fineBox);
      // The backdrop is wet without the mirror image.
      const backdrop = new Mesh(backdropLevel === null
        ? buildTerrainGeometry(heightmap, worldBox, TERRAIN_MESH_STEP, coarseFrame, fineBox)
        : buildLevelRingGeometry(worldBox, fineBox, TERRAIN_MESH_STEP, backdropLevel, coarseFrame),
      createGroundMaterial(createGroundTexture(pack, coarseFrame, anisotropy), null));
      backdrop.name = 'terrain-backdrop';
      scenery.addUnmirrored(backdrop, { cast: false });

      const surface = TerrainSurface.fromHeightmap(heightmap, pack.halfSize, TERRAIN_MESH_STEP);
      const groundIndex = new GroundIndex(groundPack);
      const footprints = footprintRings(pack.buildings);
      // Per ground tile, one mesh at road level and one on the terrain; the kerbs per streetscape tile. Every ground mesh
      // is named 'terrain': what treats the ground specially (no shadow cast) finds it by that name.
      const ground = buildGroundGeometry(groundPack, surface, { footprints, index: groundIndex });
      for (const chunk of groundChunks(ground)) solids.addChunk(chunk);
      const lowMaterial = createGroundLowMaterial(mirror);
      const highMaterial = createGroundHighMaterial();
      for (const tile of ground.tiles) {
        if (tile.low) {
          const mesh = new Mesh(tile.low, lowMaterial);
          mesh.name = 'terrain';
          if (mirror) {
            // Road level shows the mirror image, so it is on the mirrored layer, which the image itself leaves out.
            mesh.layers.set(MIRRORED_LAYER);
            stage.scene.add(shadowed(mesh, false));
          } else scenery.addUnmirrored(mesh, { cast: false });
        }
        if (tile.high) {
          // Lies flat on the terrain: seen from the mirror image's camera, under the road, it would be its back.
          const mesh = new Mesh(tile.high, highMaterial);
          mesh.name = 'terrain';
          scenery.addUnmirrored(mesh, { cast: false });
        }
      }
      // Paint, furniture and kerbs are tiled; far tiles are hidden every frame.
      const culler = new DistanceCuller();
      // A kerb is 17 cm high: farther off it is under a pixel, and the step shows without it. Kerbs stay in the mirror
      // image, where a puddle shows the kerb's face under it. Each mesh is wrapped in a group for the culler, so what
      // hides the ground by its meshes (the bench) and the culler do not undo each other.
      for (const kerb of ground.kerbs) {
        const mesh = new Mesh(kerb.geometry, highMaterial);
        mesh.name = 'terrain';
        const group = new Group();
        group.name = 'kerbs';
        group.add(mesh);
        culler.add(group, kerb.tile, KERB_RANGE);
        scenery.add(group, { cast: false });
      }
      // The strips along kerbs and lawn edges are tiled and hidden with distance as the kerbs are, each mesh in a group
      // for the culler. They join the scene as the ground they lie on does. A gutter is road-level ground: it wears
      // that material, shows the mirror image and so sits on the mirrored layer.
      for (const gutter of ground.gutters) {
        const mesh = new Mesh(gutter.geometry, lowMaterial);
        mesh.name = 'terrain';
        const group = new Group();
        group.name = 'gutters';
        group.add(mesh);
        culler.add(group, gutter.tile, GUTTER_RANGE);
        if (mirror) {
          mesh.layers.set(MIRRORED_LAYER);
          stage.scene.add(shadowed(group, false));
        } else scenery.addUnmirrored(group, { cast: false });
      }
      // A fringe is ground on the terrain: never in the mirror image, which would see its back.
      for (const fringe of ground.fringes) {
        const mesh = new Mesh(fringe.geometry, highMaterial);
        mesh.name = 'terrain';
        const group = new Group();
        group.name = 'fringes';
        group.add(mesh);
        culler.add(group, fringe.tile, FRINGE_RANGE);
        scenery.addUnmirrored(group, { cast: false });
      }
      debugHooks.ground = () => ({
        tiles: ground.tiles.length, triangles: ground.triangles, kerbTriangles: ground.kerbTriangles,
        gutterTriangles: ground.gutterTriangles, fringeTriangles: ground.fringeTriangles, bytes: ground.bytes, dips: ground.dips,
        areaByKind: ground.areaByKind,
      });
      // Under the ground meshes, a plain surface well below road level, drawn after them: it fills the hairline seams
      // centimetre rounding leaves between polygons and the holes at the ends of bridge decks. Most of it is level, so
      // it is merged tile by tile (buildMergedTerrainGeometry).
      const wholeTiles = (fineBox.maxX - fineBox.minX) % TERRAIN_TILE === 0 && (fineBox.maxZ - fineBox.minZ) % TERRAIN_TILE === 0;
      const underlayFrame: GroundFrame = { ...pack.ground, size: 1 };
      const underlayGeometry = wholeTiles
        ? buildMergedTerrainGeometry(heightmap, fineBox, TERRAIN_MESH_STEP, TERRAIN_TILE, underlayFrame)
        : buildTerrainGeometry(heightmap, fineBox, TERRAIN_MESH_STEP, underlayFrame);
      underlayGeometry.translate(0, -ROAD_DROP - UNDERLAY_DROP, 0);
      const underlay = new Mesh(underlayGeometry, new MeshStandardNodeMaterial({ color: new Color(UNDERLAY_COLOUR), roughness: 0.95, metalness: 0 }));
      underlay.name = 'terrain';
      underlay.renderOrder = 1;
      scenery.addUnmirrored(underlay, { cast: false });

      /** What light bounces off besides the buildings (WorldQuery.lightBodies). */
      const lit: (() => LightMesh)[] = ground.tiles.flatMap(({ low, high }) => [low, high]).flatMap((g) => (g ? [() => groundBody(g)] : []));

      // Streetscape: road paint, hedges and beds, bridges and the sidewalks on them.
      // Bridge decks (spec 5.9): their ends sit at road level; what lies on a deck is laid on its own surface.
      const decks = pack.bridges.map((b) => deckFromPack(b, (x, z) => surface.heightAt(x, z) - ROAD_DROP));
      const deckSurface = decks.length > 0
        ? new TerrainSurface(deckSurfaceHeight(decks, (x, z) => surface.heightAt(x, z)), pack.halfSize, TERRAIN_MESH_STEP)
        : surface;
      const deckRaised = new RaisedIndex(deckSurface);
      if (decks.length > 0) {
        const bridges = createBridges(decks, (x, z) => surface.heightAt(x, z));
        add(bridges, true);
        solids.addChunk(meshChunk('bridges', 'bridge', geometriesIn(bridges)));
        const deckRoad = new Mesh(deckRoadGeometry(decks), createDeckRoadMaterial());
        deckRoad.name = 'deck-road';
        scenery.addUnmirrored(deckRoad, { cast: false });
        lit.push(...geometriesIn(bridges).map((g) => () => plainBody(g, BRIDGE_ALBEDO)), () => plainBody(deckRoad.geometry, DECK_ROAD_ALBEDO));
      }
      // On the ground the sidewalks are ground polygons; on a deck they are slabs with kerbs.
      const deckSidewalks = pack.areas.filter((a) => a.kind === 'sidewalk' && a.bridge !== undefined)
        .map((a) => ({ ring: fromFlat(a.ring), holes: a.holes.map(fromFlat) }));
      const sidewalkSink = new TriangleSink();
      addRaisedAreas(sidewalkSink, deckSidewalks, SIDEWALK, deckSurface, deckRaised);
      if (sidewalkSink.triangleCount > 0) {
        const sidewalkMaterial = createSidewalkMaterial();
        solids.addChunk(meshChunk('bridge sidewalks', 'bridge', [sidewalkSink.geometry()]));
        for (const { mesh } of tiledMeshes(sidewalkSink, sidewalkMaterial, 'sidewalks')) add(mesh);
      }
      // Paint is wet like the road under it and shows the same mirror image, so it sits on the mirrored layer too.
      const paint = createPaintMaterial(mirror, MARKING_OFFSET);
      const addMarkings = (group: Object3D): void => {
        if (mirror) group.traverse((o) => o.layers.set(MIRRORED_LAYER));
        stage.scene.add(shadowed(group, false));
      };
      // On the ground the paint lies on road level; a deck's surface is already its road.
      addMarkings(createRoadMarkings(pack.markings.filter((m) => m.bridge === undefined), surface, culler, paint, MARKING_LIFT - ROAD_DROP, groundIndex));
      const deckMarkings = pack.markings.filter((m) => m.bridge !== undefined);
      if (deckMarkings.length > 0) addMarkings(createRoadMarkings(deckMarkings, deckSurface, culler, paint));
      const greenery = createGreenery(pack.areas, pack.hedges, surface);
      add(greenery, true);
      lit.push(() => plainBody(greenery.geometry, HEDGE_ALBEDO));
      solids.addChunk(meshChunk('greenery', 'prop', [greenery.geometry]));
      /**
       * Every surface stacked at a point: the ground (road level, on the terrain, or on the slope to a dropped kerb),
       * then each deck over it. Under a deck's ends, where the pack leaves a hole, the deck alone.
       */
      const levelsAt = (terrain: number, x: number, z: number) =>
        groundIndex.levelsAt(terrain, x, z, deckTopsAt(decks, x, z).map((y) => y + deckRaised.liftAt(x, z)));
      /** The rendered ground, road level and decks included: what furniture stands on. */
      const groundAt = (x: number, z: number) => pickSurface(levelsAt(surface.heightAt(x, z), x, z));
      // The trees (design doc 5.21). What the camera sees of them follows it; their shadows and mirror image are still.
      const treeModels = loadTreeModels();
      solids.add('prop', treePosts(trees, treeModels, groundAt));
      const treeField = createTreeField(trees, treeModels, {
        heightAt: groundAt,
        soft: (x, z) => LEAF_GROUND.has(groundIndex.kindAt(x, z) ?? ''),
      });
      scenery.add(treeField.group, { cast: false });
      scenery.addParts(treeField.casters);
      debugHooks.trees = () => treeField.counts();
      // Closed exits (spec 5.10): laid out clear of buildings, furniture and each other; the closing line takes the furniture it covers.
      const closures = placeClosures(pack.barriers, footprints, pack.props);
      // The closures and the fence along the play area's edge.
      // The emergency vehicles' light bars flash and, at night, light the street round them.
      const beaconSites = vehicleBeacons(closures.placed, groundAt);
      const beacons = createBeacons(beaconSites);
      debugHooks.beacons = () => beaconSites.map((b) => ({ x: (b.red.x + b.blue.x) / 2, z: (b.red.z + b.blue.z) / 2, ground: b.ground }));
      stage.scene.add(beacons.group);
      add(createBarriers(closures.placed, pack.fences, groundAt, culler), true);
      solids.add('prop', [...closureBoxes(closures.placed, groundAt), ...boundaryFenceBoxes(pack.fences, FENCE_HEIGHT, groundAt)]);
      // The vehicles (design doc 5.20), the closures' and those parked along the streets, one object each: they come and
      // go with the cones and tape of the closures, and each counts on its own for the mirror image.
      const parked = [
        ...parkedVehicles(closures.placed, groundAt),
        ...STREET_VEHICLES.map((v) => parkVehicle(v.kind, v.x, v.z, v.yaw, groundAt)),
      ];
      for (const chunk of vehicleChunks(parked, 'parked')) solids.addChunk(chunk);
      const fleet = createFleet(parked, beacons.lensMaterial);
      scenery.addParts(fleet.group, { nearShadow: true });
      fleet.views.forEach((view, i) => {
        const at = new Vector3().setFromMatrixPosition(parked[i]!.matrix);
        culler.add(view, tileOf(at.x, at.z), BARRIER_RANGE);
      });
      // The streetcars broken down on their tracks: vehicles like the others, but their lenses are hazard lamps.
      const stalled = STALLED_STREETCARS.map((v) => parkVehicle(v.kind, v.x, v.z, v.yaw, groundAt));
      for (const chunk of vehicleChunks(stalled, 'stalled')) solids.addChunk(chunk);
      const hazards = createHazardLights(hazardSites(stalled, groundAt));
      stage.scene.add(hazards.group);
      const streetcars = createFleet(stalled, hazards.lensMaterial);
      streetcars.group.name = 'streetcars';
      scenery.addParts(streetcars.group, { nearShadow: true });
      streetcars.views.forEach((view, i) => culler.add(view, tileOf(STALLED_STREETCARS[i]!.x, STALLED_STREETCARS[i]!.z), STREETCAR_RANGE));
      /** Each vehicle's body for its distance. Its shadow is in the near map, drawn every frame. */
      const showVehicles = (eye: Vector3, range: number): void => {
        fleet.update(eye, range);
        // Measured from the middle: the nose and the tail are half a streetcar nearer.
        streetcars.update(eye, range + VEHICLE_DIMS.streetcar.length / 2);
      };
      debugHooks.vehicles = () => ({ ...fleet.counts(), total: fleet.views.length });
      debugHooks.streetcars = () => ({ ...streetcars.counts(), total: streetcars.views.length });
      // Construction-site fences (spec 5.17). The chain-link sheets take shadows but cast none: a sheet's shadow would
      // be one solid dark band; the posts, rails and feet cast theirs.
      const siteFences = createSiteFences(pack.siteFences ?? [], groundAt, culler);
      add(siteFences, true);
      solids.add('prop', siteFenceBoxes(pack.siteFences ?? [], SITE_FENCE_HEIGHT, groundAt));
      siteFences.traverse((o) => { if (o.name === 'site-fence-mesh') o.castShadow = false; });
      // Glowing signs on buildings (spec 5.18): emitters, lit by LOOK.lamps; they light nothing round them.
      const glowSigns = createGlowSigns(loadGlowSigns(), new Map(pack.buildings.map((b) => [b.id, b])));
      for (const problem of glowSigns.problems) console.warn(problem);
      debugHooks.glowSigns = () => ({ signs: glowSigns.count, problems: glowSigns.problems });
      add(glowSigns.group);
      cull = () => culler.update(stage.camera.position.x, stage.camera.position.z);

      // Street furniture (design doc 5.21): lamps, benches, bins, bike racks and rings with bikes, and the tree pits, laid
      // out by rule clear of the trees, the closures, the doors and what the profiles build on the ground.
      // The pack's own benches and bins are not drawn: placeClosures still keeps clear of them.
      const profiles = [...matched.values()].map((lp) => lp.profile);
      const entries = [...streets.matched.values()].map((le) => le.entry);
      const furnitureItems = placeFurniture({
        ground: groundPack, index: groundIndex, world: pack, trees,
        closures: closures.placed.map((p) => p.rect),
        doors: doorsOf(profiles, pack.buildings), entries: entryDoorsOf(entries, pack.buildings),
        parts: groundPartsOf([...profiles, ...entries], pack.buildings),
      });
      const furniture = createStreetFurniture(furnitureItems, treePits(trees), groundAt);
      solids.add('prop', furnitureSolids(furnitureItems, groundAt));
      scenery.add(furniture.group, { cast: false });
      scenery.addParts(furniture.casters);
      scenery.addLamps(furnitureLampSites(furnitureItems, groundAt));
      debugHooks.furniture = () => furniture.counts();
      // Whole trees and furniture for the near shadow maps of the ultra tier, made when it is first chosen. Not through
      // the scenery: they are on layers that neither the camera nor the mirror image sees.
      let fineCasters: FineCasters | null = null, listed = 0;
      debugHooks.fineCasters = () => fineCasters?.counts() ?? null;
      const castFinely = (environment: EnvironmentQuery): void => {
        const maps = environment.stillMaps;
        if (!fineCasters && maps.length > 0) {
          fineCasters = createFineCasters(treeField.source(), furniture);
          stage.scene.add(fineCasters.group);
        }
        if (fineCasters?.update(maps)) environment.shadowCastersMoved();
        const lists = maps.at(-1)?.drawn ?? 0;
        if (lists !== listed) lampShadows?.plan.relisted();
        listed = lists;
      };
      // One hidden triangle wears the fading material from the start, so its pipelines compile with everything else's
      // and the first change between bodies does not stall.
      const warmupShape = new GeometryBuilder();
      warmupShape.addTriangle([0, -1000, 0], [0.001, -1000, 0], [0, -1000, 0.001], new Color(1, 1, 1));
      const warmup = new Mesh(shareVertices(warmupShape.build()), fadingMaterial);
      warmup.name = 'buildings-fade-warmup';
      // The first thing drawn that the light falls on: three draws the shadow maps just before it. Left to whichever
      // surface is farthest behind the camera, that is now and then the wet ground, whose mirror image is drawn before it:
      // the maps were then drawn in the middle of the mirror image, without what it leaves out for the distance, and each
      // time that changed everything was made ready anew for them, a frame of 40 ms.
      warmup.renderOrder = -900;
      warmup.frustumCulled = false;
      warmup.userData[FADE_KEY] = 0;
      warmup.userData[FLIP_KEY] = 0;
      add(warmup);
      // What the workers have built meanwhile joins the scene; what the game opens with is waited for.
      await blocks.open();
      // Only from frame(), never at init: each block snaps to its body on the first frame, from where the camera then stands.
      showBlocks = (frameDt) => {
        const { position } = stage.camera;
        sight.follow(position.x, position.y, position.z, frameDt, !services.has('camera') || services.get('camera').active === FLY);
        blocks.frame(position, settings().detailRange, Math.min(frameDt, 0.1), settings().wholeRange);
        blocks.aim(stage.camera);
      };
      // Beyond the pack: the downtown towers and the tall tower, hazed by the scene's fog (the environment module sets it).
      // The far skyline and its tower are always in the mirror image: they are what a wet road shows at its far end.
      if (pack.skyline.length > 0) stage.scene.add(shadowed(createSkyline(pack.skyline)));
      for (const landmark of pack.farLandmarks) {
        let model: Object3D;
        switch (landmark.id) {
          case 'cn-tower':
            model = createCnTower(landmark.base / 10);
            break;
          default:
            throw new Error(`World pack: unknown far landmark ${String((landmark as { id: unknown }).id)}`);
        }
        model.position.x = landmark.x / 10;
        model.position.z = landmark.z / 10;
        stage.scene.add(shadowed(model));
      }

      if (mirror) {
        // The mirror image is a second drawing of the scene, and most of its cost is the number of triangles in
        // it, not its size. It needs only what can be seen in a wet road: what stands within the quality tier's
        // mirrorRange of the camera, the far skyline and the sky.
        mirror.around.before = (camera: Camera) => scenery.beforeMirror(camera, settings().mirrorRange);
        mirror.around.after = () => scenery.afterMirror();
      }
      perFrame = () => {
        const camera = stage.camera;
        // A camera module may replace the camera: whichever draws must see what the mirror image leaves out, and
        // the people and vehicles.
        camera.layers.enable(MIRRORED_LAYER);
        camera.layers.enable(MOVER_LAYER);
        camera.layers.enable(FOLLOWER_LAYER);
        // One plane stands for the whole ground: it is kept at road level under the camera, whatever lies there.
        const mirrorAt = surface.heightAt(camera.position.x, camera.position.z) - ROAD_DROP + 0.01;
        mirror?.setHeight(mirrorAt);
        // Real lamp light near the camera; farther off the ground takes the lamps' light directly, from where the
        // tier's real lights give out.
        const tier = settings();
        lights.update(camera, tier.pointLights);
        beacons.update(camera, tier.beaconLights, performance.now() / 1000);
        hazards.update(performance.now() / 1000);
        showVehicles(camera.position, tier.vehicleRange);
        treeField.update(camera, tier.treeDetail, mirror && tier.fineMirror ? mirrorAt : undefined);
        furniture.update(camera, tier.furniture);
        if (services.has('environment')) castFinely(services.get('environment'));
        LOOK.lampFade.value.set(tier.lampFade[0], tier.lampFade[1]);
      };
      perFrame();

      const buildings: BuildingInfo[] = pack.buildings.map((b) => {
        const footprint = fromFlat(b.footprint);
        const { wall, source } = resolveLook(b, lookFor(b));
        return { id: b.id, name: b.name, kind: b.kind, core: b.core, centroid: centroid(footprint), footprint, look: { wall, source } };
      });
      const playArea = fromFlat(pack.play);
      solids.add('boundary', boundaryWalls(playArea));
      const lookup = createBuildingLookup(buildings);
      const query: WorldQuery = {
        heightAt: (x, z, fromY) => pickSurface(levelsAt(surface.heightAt(x, z), x, z), fromY),
        buildings,
        buildingAt: (x, z) => lookup.at(x, z),
        buildingsIn: (minX, minZ, maxX, maxZ) => lookup.in(minX, minZ, maxX, maxZ),
        attribution: pack.attribution,
        playArea,
        inPlayArea: (x, z) => inPolygon([x, z], playArea),
        holdDetail: () => blocks.hold(),
        lightBodies: () => ({
          meshes: [...blocks.farBodies().map((mesh) => () => buildingBody(mesh.geometry, grids)), ...lit, () => treeTrunks(treeField.source())],
          crowns: () => treeCrowns(treeField.source()),
          lamps: () => lampLights(lights.sites),
        }),
      };
      services.provide('world', query);
      /** The world's heightAt, for the smoke test and debugging tools. */
      debugHooks.heightAt = (x = 0, z = 0, fromY?: number) => query.heightAt(x, z, fromY);
      events.emit('world:ready', { buildingCount: pack.buildings.length, skylineDistance: skylineDistance(pack.skyline) });
      debugHooks.world = () => ({ buildings: pack.buildings.length, bridges: decks.length });
    },
  };
}
