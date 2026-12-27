import type { RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';

export function nearOnly(parts: readonly RoofPart[]): RoofPart[] {
  const kept: RoofPart[] = [], solids: { corners: CrystalPoint[]; colour: string }[] = [];
  for (const p of parts) {
    if (p.type === 'crystal' && !p.bands && p.colour) solids.push({ corners: p.corners, colour: p.colour });
    else if (p.type === 'block' && p.y !== undefined && p.colour) {
      const { outline, y, height, colour } = p;
      solids.push({ colour, corners: [y, y + height].flatMap((v) => outline.map(([x, z]): CrystalPoint => [x, v, z])) });
    } else kept.push(p);
  }
  return solids.length ? [...kept, { type: 'fineRelief', solids }] : kept;
}
