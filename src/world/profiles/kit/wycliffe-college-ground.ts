import type { RoofPart } from '../../appearance/profile.ts';
import { PORCH, TOWER } from './wycliffe-college-plan.ts';
import { hull, IRON, nearOnly, range, slab, STONE, type P3 } from './wycliffe-college-pieces.ts';

const TREAD = '#7d7370', NOSE = '#8d827e';
export function ground(): RoofPart[] {
  const { mid, b, floor, n, tread, half } = PORCH, out: RoofPart[] = [], end = b - (n - 1) * tread;
  out.push(slab(mid - 1.7, b, mid + 1.7, TOWER.b + 0.2, 0, floor, TREAD));
  for (const i of range(n - 1)) { const y = (floor * (n - 1 - i)) / n; out.push(slab(mid - half, b - (i + 1) * tread, mid + half, b - i * tread, 0, y, TREAD), ...nearOnly([slab(mid - half, b - (i + 1) * tread - 0.02, mid + half, b - (i + 1) * tread + 0.06, y - 0.05, y + 0.004, NOSE)])); }
  for (const k of [-1, 1]) {
    const p = mid + k * half, q = mid + k * (half + 0.52), at = (x: number, y: number, z: number): P3 => [x, y, z];
    out.push(hull(STONE, ...[p, q].flatMap((x) => [at(x, b + 0.02, 0), at(x, end - 0.25, 0), at(x, b + 0.02, floor + 0.35), at(x, end - 0.25, 0.42)])), hull('#8f918a', ...[p - k * 0.03, q + k * 0.05].flatMap((x) => [at(x, b + 0.02, floor + 0.33), at(x, end - 0.3, 0.4), at(x, b + 0.02, floor + 0.47), at(x, end - 0.3, 0.54)])));
    out.push(...nearOnly([hull(IRON, ...[0, 0.05].flatMap((d) => [0, 0.05].flatMap((v): P3[] => [[p - k * (0.1 + d), b + 0.1, floor + 0.88 + v], [p - k * (0.1 + d), end, floor / n + 0.88 + v]]))), ...[b - 0.1, (b + end) / 2, end + 0.1].map((y) => { const h = floor * (1 - (b - y) / (n * tread)); return slab(p - k * 0.125 - 0.022, y - 0.022, p - k * 0.125 + 0.022, y + 0.022, Math.max(0, h - 0.3), h + 0.92, IRON); })]));
  }
  return out;
}
