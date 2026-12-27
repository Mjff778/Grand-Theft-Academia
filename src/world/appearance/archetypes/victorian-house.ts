import { Color } from 'three';
import type { ArchetypeDef } from '../archetype-registry.ts';
import { addEntryDoors, colourOr, footBand, isObject, mainWall, positiveOr, sideU, type Side } from '../archetype-kit.ts';
import { oneOf, positiveFields } from '../primitives.ts';
import { addBargeboard, addBayWindow, addCuboid, addPorch, addSteps, STEP_RISE, STEP_RUN } from '../street-parts.ts';
import type { BandSpec } from '../street-profile.ts';

declare module '../street-profile.ts' {
  interface ArchetypeTypes {
    /** A house with a bay window, a porch, steps and bargeboards: the street wall's parts stand in front of it, windows are the shader's. */
    'victorian-house': {
      /** `at` is seen from the street. width 2.6, depth 0.8 by default; the bay is cut short to the floors that fit under the eaves. */
      bayWindow?: { floors: 1 | 2 | 3; shape: 'box' | 'canted'; at: 'left' | 'centre' | 'right'; width?: number; depth?: number; colour?: string };
      /** width: the whole street wall; depth 1.8; 2 posts; a flat roof. colour: the entry's trim. */
      porch?: { width?: number; depth?: number; posts?: number; colour?: string; roof?: 'flat' | 'shed' };
      /** Steps up to the door (and the porch): 0.18 m each; none by default. */
      steps?: number;
      /** A colour: bargeboards along the gable ends of the street walls. */
      bargeboard?: string;
    };
  }
}

const defaultBands = (): BandSpec[] => [{ material: 'brick', window: { width: 0.9, height: 1.6 }, floor: 3.0, firstSill: 1.0 }];
const BAY_WIDTH = 2.6, BAY_DEPTH = 0.8, BAY_MARGIN = 0.3;
const PORCH_DEPTH = 1.8, PORCH_DECK = 0.2, PORCH_CLEARANCE = 2.5, PORCH_HEADROOM = 0.15, DEFAULT_POSTS = 2;
const DOOR = { width: 0.9, height: 2.1 };
const MAX_STEPS = 12;
const BAY_ROOF = 0.15;
const FLOORS = [1, 2, 3], SHAPES = ['box', 'canted'], SIDES = ['left', 'centre', 'right'], ROOFS = ['flat', 'shed'];

const def: ArchetypeDef<'victorian-house'> = {
  type: 'victorian-house',

  bands: defaultBands,

  details(spec, ctx, out) {
    const wall = mainWall(ctx);
    if (!wall) return;
    const b = out.builder;
    const ground = ctx.groundOf(wall);
    const look = ctx.look;
    const steps = Math.min(Math.max(0, Math.floor(positiveOr(spec.steps) ?? 0)), MAX_STEPS);
    const lift = steps * STEP_RISE;
    const bay = isObject(spec.bayWindow) ? spec.bayWindow : undefined;
    const porch = isObject(spec.porch) ? spec.porch : undefined;

    // The bay window, on its side; the door takes the other (the right of a centred one).
    const bayAt: Side | undefined = bay ? (SIDES.includes(bay.at as string) ? (bay.at as Side) : 'centre') : undefined;
    if (bay && bayAt) {
      const foot = footBand(spec as unknown as Record<string, unknown>, defaultBands()[0], ctx, ground, ground);
      const floorH = foot.grid.floor;
      const room = wall.top - ground - BAY_ROOF;
      const floors = Math.min(Math.floor(Number(bay.floors)) || 0, Math.floor(room / floorH + 1e-9));
      const width = Math.min(positiveOr(bay.width) ?? BAY_WIDTH, wall.length - 2 * BAY_MARGIN);
      const depth = positiveOr(bay.depth) ?? BAY_DEPTH;
      if (floors >= 1 && width >= 1) {
        addBayWindow(b, wall, {
          u: sideU(wall.length, bayAt, width, BAY_MARGIN), width, depth, floors, floor: floorH, ground,
          shape: bay.shape === 'canted' ? 'canted' : 'box', colour: colourOr(bay.colour, look.wall), roof: new Color(look.roof),
          band: { ...foot, y1: ground + floors * floorH },
        });
      }
    }
    const doorSide: Side = bayAt === 'left' ? 'right' : bayAt === 'right' ? 'left' : bayAt === 'centre' ? 'right' : 'centre';

    // The porch (its deck is the top step when there are steps) and the steps.
    const trim = look.trim;
    const deckTop = porch ? (steps > 0 ? ground + lift : ground + PORCH_DECK) : ground + lift;
    const door = addEntryDoors(b, ctx, wall, spec, { at: doorSide, width: DOOR.width, height: DOOR.height, colour: new Color(trim), shape: 'rect', ground: deckTop });
    const doorU = door?.u ?? wall.length / 2;
    if (porch) {
      const width = Math.min(positiveOr(porch.width) ?? wall.length, wall.length);
      const depth = positiveOr(porch.depth) ?? PORCH_DEPTH;
      const posts = typeof porch.posts === 'number' && Number.isFinite(porch.posts) && porch.posts >= 0 ? Math.floor(porch.posts) : DEFAULT_POSTS;
      const colour = colourOr(porch.colour, trim);
      const u = Math.min(Math.max(doorU, width / 2), wall.length - width / 2);
      const deck = steps > 0 ? ground + lift - PORCH_DECK : ground;   // with steps the deck is the top step, 0.2 m thick
      if (deck > ground) addCuboid(b, wall, [u - width / 2, u + width / 2], [0, depth], [ground, deck], colour, ['back', 'bottom', 'top']);
      // The roof's underside stands PORCH_CLEARANCE over the deck, or PORCH_HEADROOM over the top of the doors when they reach higher.
      const clearance = Math.max(PORCH_CLEARANCE, (door?.height ?? 0) + PORCH_HEADROOM);
      addPorch(b, wall, { u, width, depth, posts, height: PORCH_DECK + clearance, ground: deck, colour, roof: porch.roof === 'shed' ? 'shed' : 'flat', roofColour: new Color(look.roof) });
      if (steps > 0) {
        // The steps climb to the deck's front edge, in front of the porch.
        const stepsWidth = Math.max(1.4, (door?.width ?? DOOR.width) + 0.4);
        for (let j = 1; j <= steps; j++) {
          const o0 = depth + (steps - j) * STEP_RUN;
          addCuboid(b, wall, [doorU - stepsWidth / 2, doorU + stepsWidth / 2], [o0, o0 + STEP_RUN], [ground, ground + j * STEP_RISE], colour, ['back', 'bottom']);
        }
      }
    } else if (steps > 0) {
      addSteps(b, wall, { u: doorU, width: Math.max(1.4, (door?.width ?? DOOR.width) + 0.4), risers: steps, ground, colour: new Color(trim) });
    }

    // Bargeboards along the gable ends of the street walls.
    if (typeof spec.bargeboard === 'string') {
      const colour = colourOr(spec.bargeboard, trim);
      for (const w of ctx.front) {
        const roof = ctx.roofOf(w.part);
        const ring = ctx.rb.parts[w.part]?.ring;
        if (roof && ring) addBargeboard(b, w, roof, colour, ring, ctx.rb.baseY);
      }
    }
  },

  check(spec) {
    const problems: string[] = [];
    const s = spec as unknown as Record<string, unknown>;
    const HEX = /^#[0-9a-fA-F]{6}$/;
    const colour = (field: string, v: unknown) => {
      if (v !== undefined && !(typeof v === 'string' && HEX.test(v))) problems.push(`${field} ${typeof v === 'string' ? `"${v}"` : String(v)} must be #rrggbb`);
    };
    if (s.bayWindow !== undefined) {
      if (!isObject(s.bayWindow)) problems.push('bayWindow must be an object');
      else {
        const o = s.bayWindow;
        if (!FLOORS.includes(o.floors as number)) problems.push(`bayWindow.floors ${String(o.floors)} must be 1, 2 or 3`);
        problems.push(...oneOf(o, 'shape', SHAPES, true).map((m) => `bayWindow.${m}`));
        problems.push(...oneOf(o, 'at', SIDES, true).map((m) => `bayWindow.${m}`));
        problems.push(...positiveFields(o, ['width', 'depth'], 'bayWindow.'));
        colour('bayWindow.colour', o.colour);
      }
    }
    if (s.porch !== undefined) {
      if (!isObject(s.porch)) problems.push('porch must be an object');
      else {
        const o = s.porch;
        problems.push(...positiveFields(o, ['width', 'depth'], 'porch.'));
        if (o.posts !== undefined && !(typeof o.posts === 'number' && Number.isInteger(o.posts) && o.posts >= 0)) problems.push(`porch.posts ${String(o.posts)} must be a whole number, 0 or more`);
        colour('porch.colour', o.colour);
        problems.push(...oneOf(o, 'roof', ROOFS).map((m) => `porch.${m}`));
      }
    }
    if (s.steps !== undefined && !(typeof s.steps === 'number' && Number.isInteger(s.steps) && s.steps >= 0 && s.steps <= MAX_STEPS)) problems.push(`steps ${String(s.steps)} must be a whole number from 0 to ${MAX_STEPS}`);
    colour('bargeboard', s.bargeboard);
    return problems;
  },
};
export default def;
