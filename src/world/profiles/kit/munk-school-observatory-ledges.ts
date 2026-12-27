import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RunsFace } from '../../appearance/parts/brick-runs.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import type { Face } from './stonework.ts';

const TALL = 0.15;
export interface Ledges {
  lay(F: Face, s0: number, s1: number, y0: number, y1: number, out?: number): void;
  parts(): RoofPart[];
}
export function ledgeWork(tones: readonly string[], o: { seed?: number; share?: number; tall?: number } = {}): Ledges {
  const { share = 0.3, tall = 1.1 } = o, stones = new Map<string, CrystalPoint[][]>(), runs: RunsFace[] = [];
  let grain = o.seed ?? 11;
  const chance = (): number => { grain = (grain * 48271) % 2147483647; return grain / 2147483647; };
  return {
    lay(F, s0, s1, y0, y1, out = 0) {
      if (s1 - s0 > 0.25) runs.push({ left: F.at(s0, out), right: F.at(s1, out), y0, y1 });
      for (let y = Math.ceil(y0 / 0.075 - 0.01) * 0.075; y + TALL <= y1 + 0.01; y += TALL + (chance() < 0.55 ? 0.075 : 0)) {
        const odd = Math.round(y / 0.075) % 2;
        for (let s = s0 + chance(); s < s1 - 0.25;) {
          const w = Math.min(0.22 + chance() * 0.5, s1 - s), key = `${odd}${tones[Math.floor(chance() * tones.length)]!}`;
          if (w > 0.18) stones.set(key, [...(stones.get(key) ?? []), [F.at3(s, out, y), F.at3(s + w - 0.02, out, y), F.at3(s + w - 0.02, out, y + TALL), F.at3(s, out, y + TALL)]]);
          s += w + chance() * tall;
        }
      }
    },
    parts: () => [
      ...[...stones].map(([key, faces]): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: TALL, width: TALL - 0.022, start: key[0] === '1' ? 0 : TALL / 2, out: 0.02, colour: key.slice(1) })),
      { type: 'brickRuns', faces: runs, share, colours: [...tones], longest: 3, out: 0.014, seed: 5 },
    ],
  };
}
