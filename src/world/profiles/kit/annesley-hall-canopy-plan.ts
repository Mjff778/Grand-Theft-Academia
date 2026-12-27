import type { LocalXZ } from '../../appearance/profile.ts';
import { ab, DOOR } from './annesley-hall-plan.ts';

const HALL = [221.41003, -546.73834] as const, OWN = [210.2152, -539.88002] as const;
export const place = (d: number, t: number): LocalXZ => { const p = ab(-11.2 - t, DOOR.b + d); return [p[0] + HALL[0] - OWN[0], p[1] + HALL[1] - OWN[1]]; };
export const HOOD = { half: 1.95, front: 2.75, back: 0.6, inner: 1.22, under: 5.2, top: 5.42 } as const;
