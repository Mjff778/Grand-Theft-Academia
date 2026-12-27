import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { crown } from './baldwin-north-gables.ts';
import { GLASS, houseKit, LINING, nearOnly, range, type P3 } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { BOARD_WHITE as WHITE, framed, half, lattice, PANES, stair } from './beverley-cecil-baldwin-pieces.ts';
import { HOODS as H } from './beverley-cecil-baldwin-plan.ts';
import { yards } from './beverley-west-pieces.ts';
import { canted, pent } from './cecil-south-row.ts';
import { deck } from './spadina-willcocks-bays.ts';

const BROWN = '#5f4033', SEAM = '#73594b', TILES = '#5a554e', LINE = '#47433e', STONE = '#93897a', FRAME = '#c3c1b8', PAINT = '#4a5059', SKIRT = '#3b4048', PIER = '#6f4234';
export function hoodedHalf(house: House, k: 1 | -1, name: string, door: string): BuildingProfile {
  const K = houseKit(house, { brick: BROWN, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#3a271f' }), h = half(K, H.party, k), { X, span, slab, hull } = h, e = H.ends[k > 0 ? 1 : 0], F = h.front(0, e, H.wall, 0.09), P = H.porch, f = P.floor, bay = h.ring(H.oriel), { near, mid, far } = canted(K, bay, 0.1);
  const roof = (): RoofPart[] => {
    const out = e + 0.02, b1 = H.wall + 0.6, y1 = H.eave, c = 2.15, w = 1.12, face = -5.45, arc = (r: number, y: number, b: number): P3[] => range(9).map((i): P3 => { const t = (i * Math.PI) / 8; return [c - r * Math.cos(t), b, y + r * 0.62 * Math.sin(t)]; });
    return [
      ...K.slope([[X(0), b1, y1], [X(out), b1, y1], [X(out), H.attic, H.top + 0.05], [X(0), H.attic, H.top + 0.05]], TILES, LINE, 0.16), ...deck(K, ...([span(0, e)[0], H.flat, span(0, e)[1], H.attic - 0.02, H.top] as const), '#a7a69f', '#77736c', 0.1),
      slab(0, H.wall - 0.05, out, b1 - 0.04, y1 - 0.36, y1 - 0.28, LINING), slab(0, b1 - 0.06, out, b1 + 0.01, y1 - 0.3, y1 - 0.02, WHITE), K.gutter(...span(0, out), b1, y1 + 0.02, '#b3ad9a'), slab(0, H.wall - 0.02, out, H.wall + 0.06, y1 - 0.62, y1 - 0.3, WHITE),
      hull(BROWN, ...[e + 0.03, e - 0.2].flatMap((d): P3[] => [[d, H.wall, 6.5], [d, H.attic, 6.5], [d, H.attic, H.top + 0.36], [d, H.attic + 0.35, H.top + 0.34], [d, H.wall + 0.1, 7.2]])), hull('#8c8579', ...[e + 0.06, e - 0.24].flatMap((d): P3[] => [[d, H.wall + 0.15, 7.2], [d, H.attic + 0.35, H.top + 0.34], [d, H.attic + 0.35, H.top + 0.44], [d, H.wall + 0.15, 7.3]])),
      hull('#3b3a39', ...[face, -7.3].flatMap((b): P3[] => [[c - w, b, 7.55], [c + w, b, 7.55], [c - w, b, 9.05], [c + w, b, 9.05]])), slab(c - w - 0.02, face - 0.02, c + w + 0.02, face + 0.05, 7.62, 9.0, '#bdbcb5'), framed(K, h.front(c - w, c + w, face + 0.05), X(c - 0.86), X(c + 0.86), 7.95, 8.82, WHITE, 3), ...[-1, 1].map((j) => slab(c + j * (w - 0.02) - 0.07, face, c + j * (w - 0.02) + 0.07, face + 0.17, 7.75, 9.0, WHITE)), slab(c - w - 0.05, face, c + w + 0.05, face + 0.2, 7.62, 7.76, WHITE),
      slab(c - w - 0.36, -7.4, c + w + 0.36, face + 0.42, 9.0, 9.07, LINING), slab(c - w - 0.4, -7.4, c + w + 0.4, face + 0.46, 9.06, 9.2, WHITE), hull('#c6c4ba', ...arc(w + 0.26, 9.18, face + 0.36), ...arc(w + 0.26, 9.18, -7.6)), hull(TILES, ...arc(w + 0.33, 9.2, face + 0.28), ...arc(w + 0.33, 9.2, -8.6)),
    ];
  };
  const front = (): RoofPart[] => {
    K.sash(F, X(3.66), X(4.52), 4.62, 6.02, { rail: 0.5 }); K.sash(mid, X(1.28), X(2.22), 4.6, 6.05, { sill: false }); K.sash(near, 0.17, 0.76, 4.6, 6.05, { sill: false }); K.sash(far, 0.17, 0.76, 4.6, 6.05, { sill: false });
    K.sash(F, X(0.8), X(2.95), 1.5, 3.02, { rail: 0, lights: 3 });
    return [
      hull(WHITE, ...[3.72, 6.5].flatMap((y) => [...H.oriel, [3.05, -4.8] as const, [0.45, -4.8] as const].map(([d, b]): P3 => [d, b, y]))), K.course(bay, 4.4, 4.52, 0.07, WHITE), K.course(bay, 6.15, 6.24, 0.03, '#b2b1ab'), ...crown(F, X(3.66), X(4.52), 6.02, 0.1, FRAME, '#6a4839', { deep: 0.22, shade: '#3a271f' }),
      ...K.door(F, X(3.62), X(4.55), f, 3.1, { frame: FRAME, leaf: door, panes: PANES.top }), ...K.pipe(F, X(e - 0.14), 3.6, 6.3, '#b3ad9a', 0.4), K.course([[span(0, e)[0], H.wall], [span(0, e)[1], H.wall]], 0, 0.9, 0.04, '#6b6258', 'rough-stone'),
    ];
  };
  const porch = (): RoofPart[] => {
    const S = h.front(0, e, P.b), g = 0.24, s0 = 3.02, s1 = 4.02, [l, r] = span(0, e + 0.12), pier = (d: number, w0: number, w1: number): RoofPart[] => [K.block4(...([span(d - w0, d + w1)[0], P.b - 0.44, span(d - w0, d + w1)[1], P.b] as const), 0, 2.1, PIER, 'brick', '#8a6a5b'), slab(d - w0 - (w0 ? 0.05 : 0), P.b - 0.49, d + w1 + 0.05, P.b + 0.05, 2.1, 2.24, '#8b8578')];
    return [
      slab(0, H.wall, e, P.b, f - 0.12, f, '#6b6e70'), slab(0, P.b - 0.12, s0, P.b + 0.03, f - 0.3, f - 0.02, PAINT), ...lattice(S, X(g), X(s0), 0.03, f - 0.28, SKIRT, '#666c76'), slab(e - 0.08, H.wall, e, P.b - 0.4, 0, f - 0.1, SKIRT),
      ...pier(0, 0, g), ...pier(e - 0.3, 0.24, 0.24), slab(0, P.b - 0.29, 0.09, P.b - 0.13, 2.24, 3.2, WHITE), slab(e - 0.38, P.b - 0.29, e - 0.22, P.b - 0.13, 2.24, 3.2, WHITE), ...pent(K, l, r, H.wall, P.b, P.low, P.high, { tiles: '#474747', line: '#38393a' }, WHITE),
      ...K.fence([[X(g), P.b - 0.12, f], [X(s0 - 0.06), P.b - 0.12, f]], 0.93, PAINT, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 }), ...K.fence([[X(e - 0.05), P.b - 0.45, f], [X(e - 0.05), H.wall + 0.1, f]], 0.93, PAINT, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 }),
      ...stair(K, ...([span(s0, s1)[0], span(s0, s1)[1], P.b, f, 7, 0.27] as const), { step: '#77766f', worn: '#a19f96', rail: PAINT }),
    ];
  };
  const back = (): RoofPart[] => {
    const w = k > 0 ? 4.0 : e, B = K.lift(K.back(...span(0, w), H.back), 0.09), O = K.lift(k > 0 ? K.east(X(e), H.flat, H.wall) : K.west(X(e), H.flat, H.wall), 0.12);
    for (const d of [0.75, 2.9]) for (const [y0, y1] of [[1.2, 2.7], [4.3, 5.8]] as const) K.sash(B, X(d - 0.42), X(d + 0.42), y0, y1); if (k > 0) for (const b of [-8.6, -12.4]) K.sash(O, b - 0.35, b + 0.35, 4.5, 5.9);
    return [...deck(K, ...([span(0, w)[0], H.back, span(0, w)[1], H.flat, H.rear] as const), k > 0 ? '#5a5a58' : '#6e5a50', '#77736c', 0.1), ...K.door(B, X(1.45), X(2.3), 0.05, 2.15, { frame: FRAME, leaf: '#6b6a62', panes: PANES.top }), ...nearOnly([slab(1.2, H.flat + 3.4, 1.8, H.flat + 4.0, H.top, H.top + 0.35, '#7d7c76')])];
  };
  return {
    osm: house.osm, name, style: 'blank', wall: BROWN, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM, doors: [{ wall: K.ab(X(4.08), H.wall), width: 0.9, height: 3.1, shape: 'rect' }],
    roofParts: [...roof(), ...front(), ...porch(), ...back(), K.paving(...([span(3.0, 4.1)[0], -2.4, span(3.0, 4.1)[1], 0.35] as const), '#8f8b82'), ...yards(K, house, ['#57523f', '#8f8b82']), ...K.joinery()],
  };
}
