/**
 * The track crew in front of the streetcars that have broken down (design doc 5.20.3): two people to a car, standing.
 * They are few and each in a pose of their own, so they are people with a skeleton each (character.ts), not walkers of
 * the crowd. Nothing is loaded until the camera first comes within LOAD of a streetcar; without the characters the
 * streetcars stand there alone.
 */
import { debugHooks } from '../core/debug-hooks.ts';
import { MAX_FRAME_DT } from '../core/loop.ts';
import type { GameModule } from '../core/module.ts';
import { STALLED_STREETCARS, streetcarCrew } from '../world/api.ts';
import { loadCharacter, createPerson, type Character, type Level } from './character.ts';
import { CROWD_LEVELS } from './crowd-draw.ts';
import { crewMaterial } from './crew-material.ts';
import { CrewMember } from './crew-pose.ts';
import { standingAt } from './solid-people.ts';

export const CREW_CHARACTERS = ['construction-male-07', 'construction-male-08'] as const;
/** Metres from the camera: the characters are loaded, people are drawn, and they move. */
const LOAD = 260, SHOWN = 220, MOVES = 60;

export interface CrewOptions {
  /** loadCharacter when not given (tests give their own). */
  load?: (baseUrl: string, id: string) => Promise<Character>;
}

/** The crew's module. `arrived` resolves once they are in the scene, or once it is clear that they will not come. */
export interface CrewModule extends GameModule { readonly arrived: Promise<void> }

/** After the world module: they stand on its ground. */
export function crewModule(baseUrl: string, options: CrewOptions = {}): CrewModule {
  const spots = STALLED_STREETCARS.flatMap((s, car) => streetcarCrew(s).map((spot) => ({ ...spot, car })));
  let crew: { member: CrewMember; x: number; y: number; z: number; offset: number }[] = [];
  let asked = false, clock = 0;
  let frame: (dt: number) => void = () => {};
  let settle: () => void = () => {};
  const arrived = new Promise<void>((resolve) => { settle = resolve; });

  return {
    id: 'crew',
    arrived,
    init({ services, stage }) {
      debugHooks.crew = () => crew.map(({ member, x, y, z }) => ({ x, y, z, shown: member.view.group.visible }));

      const bring = async (): Promise<void> => {
        try {
          const characters = await Promise.all(CREW_CHARACTERS.map(async (id) => {
            const character = await (options.load ?? loadCharacter)(baseUrl, id);
            return { character, clothes: crewMaterial(character.material) };
          }));
          const world = services.get('world'), scenery = services.get('scenery');
          crew = spots.map(({ job, x, z, yaw, car }, i) => {
            const { character, clothes } = characters[i % characters.length]!;
            const view = createPerson(character, clothes), member = new CrewMember(view, job);
            const y = world.heightAt(x, z), offset = car * 5.3;
            view.group.name = `crew ${i}`;
            view.place(x, y, z, yaw);
            member.pose(offset);
            scenery.addCrowd(view.group);
            return { member, x, y, z, offset };
          });
          if (services.has('solids')) services.get('solids').add('person', crew.map(({ x, y, z }) => standingAt(x, y, z)));
        } catch (err) {
          console.error(`The streetcars' crews are left out: characters "${CREW_CHARACTERS.join(', ')}" could not be loaded.`, err);
        } finally {
          settle();
        }
      };

      frame = (dt) => {
        const { x, y, z } = stage.camera.position;
        if (!asked) {
          if (!spots.some((s) => Math.hypot(s.x - x, s.z - z) < LOAD)) return;
          asked = true;
          void bring();
          return;
        }
        clock += dt;
        for (const { member, offset, ...at } of crew) {
          const away = Math.hypot(at.x - x, at.y + 0.9 - y, at.z - z);
          const { group } = member.view;
          group.visible = away < SHOWN;
          if (!group.visible) continue;
          const level: Level = away < CROWD_LEVELS.near ? 'near' : away < CROWD_LEVELS.mid ? 'mid' : 'far';
          member.view.showLevel(level);
          if (away < MOVES) member.pose(clock + offset);
        }
      };
    },
    frame(frameDt) { frame(Math.min(Math.max(frameDt, 0), MAX_FRAME_DT)); },
  };
}
