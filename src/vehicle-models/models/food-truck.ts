/**
 * A step-van food truck of no make in particular, open for business: 9.2 m long, a riveted white box 3.04 m high under a
 * rounded roof cap, a raked flat front with two windscreen panes, a short hood whose nose stands out between the
 * headlamps, a serving hatch in the right side with its lid propped open, a menu board, and dual wheels behind.
 *
 * Measured off the user's photograph (2026-12-18). The one size taken as known is the tyre, 0.82 m high. The height of
 * the body along its flat side gives the distance of each place on it, and the roof's front edge the camera's focal
 * length: that makes the body 2.39 m wide and the wheelbase 4.83 m, both sizes such trucks are really built in. Guessed:
 * the left side, the back, the underside and the inside beyond what the hatch shows. The photograph's name, number and
 * social marks are not copied (see food-truck-print.ts).
 *
 * The sides are flat sheets with openings cut in them, not a loft: a real step van's are, and the hatch is a hole one
 * looks into. Nose toward +x, right side +z, the ground at y = 0.
 */
import {
  CircleGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, BufferGeometry, Matrix4, Path, Shape, ShapeGeometry, Vector3,
} from 'three';
import { pair, SIDES, wheelWell, type Arches } from '../car-parts.ts';
import { FOOD_TRUCK_SHEET, printed, RED, WHITE, type RegionName } from '../food-truck-print.ts';
import type { Axle, Lettering, VehicleModel, VehicleParts } from '../model.ts';
import { box, lathe, merged, mirrored, outlineOf, painted, panel, plate, roundedBox, roundedRect, tube, wordPatch } from '../shapes.ts';
import { strokeWord } from '../stroke-word.ts';
import { column, handHoles, lists, rect, RUBBER, surfacesOf, tyre } from '../truck-parts.ts';

const BLACK = '#15171a';
const DARK = '#0c0d0e';
const SEAM = '#6f7579';
const ALLOY = '#aeb2b5';
/** Brushed sheet: the fan, the grille's plate, the shelf. Dull, so painted: the mirror-like chrome would only show the sky. */
const ALUMINIUM = '#b3b7b9';
const STEEL = '#8e9498';
const GLASS_FAR = '#0b0f13';
const AMBER = '#c8650e';
const TAIL = '#a3161b';
const LENS = '#dfe4e7';
const LED = '#cfc8b2';

// ---- The truck's measurements (m) ---------------------------------------------------------------

/** Half the body's width. */
const W = 1.19;
const BACK = -4.54;
const SKIRT = 0.36;
/** The top of the side sheets, under the roof cap. */
const EAVE = 2.92;
const ROOF = 3.04;
const FRONT_AXLE: Arches = { axles: [3.21], y: 0.44, r: 0.6 };
const REAR_AXLE: Arches = { axles: [-1.62], y: 0.46, r: 0.52 };
const FRONT = FRONT_AXLE.axles[0]!, REAR = REAR_AXLE.axles[0]!;
const WHEEL_R = 0.41;
const TRACK = 1.04;
const DUAL_TRACK = 0.91;

/** The cab's front leans back: where its plane is at height y. The hood begins at its foot. */
const COWL = 3.45;
const COWL_Y = 1.72;
const RAKE = 0.46;
const frontX = (y: number): number => COWL - RAKE * (y - COWL_Y);
/** The rounding of the box's upright corners. */
const CORNER = 0.07;

const HATCH = { x0: -2.08, x1: 0.57, y0: 1.62, y1: 2.84 } as const;
const INSIDE = 0.15;
const LID = { hinge: 2.885, edge: 2.83, z: 1.78 } as const;
const SHELF = { x0: -2.47, x1: 0.55, y: 1.335, z: 1.47 } as const;
const BELT = 1.42;
const DOOR = { back: 1.68, front: 2.75, top: 2.54, knee: 1.22, foot: 2.42 } as const;
const DOOR_GLASS = { x0: 1.80, x1: 2.64, y0: 1.65, y1: 2.45 } as const;
const VENT_X = -1.06;

type P2 = readonly [number, number];

// ---- Sheets and skins ----------------------------------------------------------------------------

/**
 * A smooth skin over a grid of points, its normals taken from its neighbours; `out` says which way is outside at a point.
 * A point on the centre line has a normal without a sideways part, so that the mirrored half meets it smoothly.
 */
function skin(rows: readonly (readonly Vector3[])[], out: (p: Vector3) => Vector3, hexOf?: (row: number, column: number) => string): BufferGeometry {
  const normals = rows.map((row, i) => row.map((p, k) => {
    const across = row[Math.min(k + 1, row.length - 1)]!.clone().sub(row[Math.max(k - 1, 0)]!);
    const up = rows[Math.min(i + 1, rows.length - 1)]![k]!.clone().sub(rows[Math.max(i - 1, 0)]![k]!);
    const n = across.cross(up);
    if (Math.abs(p.z) < 1e-6) n.z = 0;
    if (n.length() < 1e-9) n.copy(out(p));
    if (n.dot(out(p)) < 0) n.negate();
    return n.normalize();
  }));
  const parts: BufferGeometry[] = [];
  const byColour = new Map<string | undefined, { position: number[]; normal: number[] }>();
  for (let i = 0; i + 1 < rows.length; i++) {
    for (let k = 0; k + 1 < rows[i]!.length; k++) {
      const hex = hexOf?.(i, k), list = byColour.get(hex) ?? { position: [], normal: [] };
      byColour.set(hex, list);
      for (const tri of [[[i, k], [i, k + 1], [i + 1, k + 1]], [[i, k], [i + 1, k + 1], [i + 1, k]]] as const) {
        const p = tri.map(([r, c]) => rows[r]![c]!), n = tri.map(([r, c]) => normals[r]![c]!);
        const face = p[1]!.clone().sub(p[0]!).cross(p[2]!.clone().sub(p[0]!));
        if (face.length() < 1e-9) continue;
        for (const j of face.dot(n[0]!.clone().add(n[1]!).add(n[2]!)) >= 0 ? [0, 1, 2] : [0, 2, 1]) {
          list.position.push(...p[j]!.toArray());
          list.normal.push(...n[j]!.toArray());
        }
      }
    }
  }
  for (const [hex, { position, normal }] of byColour) {
    parts.push(painted(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(position, 3)).setAttribute('normal', new Float32BufferAttribute(normal, 3)), hex));
  }
  return parts.length === 1 ? parts[0]! : merged(parts, 'skin').toNonIndexed();
}

/** A shape given thickness, its back at z = 0: frames and raised panels. */
const raised = (shape: Shape, depth: number, hex?: string, segments = 3): BufferGeometry =>
  painted(new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: segments }), hex);
const flat = (shape: Shape, hex?: string): BufferGeometry => painted(new ShapeGeometry(shape, 3), hex);

/** An outline with its corners rounded, as a Shape or a hole. */
function rounded<T extends Path>(into: T, points: readonly P2[], radius: number): T {
  const n = points.length;
  points.forEach((p, i) => {
    const before = points[(i + n - 1) % n]!, after = points[(i + 1) % n]!;
    const toward = (q: P2): [number, number] => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]), r = Math.min(radius, d / 2);
      return [p[0] + ((q[0] - p[0]) * r) / d, p[1] + ((q[1] - p[1]) * r) / d];
    };
    const a = toward(before), b = toward(after);
    if (i === 0) into.moveTo(...a);
    else into.lineTo(...a);
    into.quadraticCurveTo(p[0], p[1], b[0], b[1]);
  });
  into.closePath();
  return into;
}

/** The outline grown by d (a convex one, anticlockwise), for frames round panes. */
function grown(points: readonly P2[], d: number): P2[] {
  const n = points.length;
  return points.map((p, i) => {
    const a = points[(i + n - 1) % n]!, b = points[(i + 1) % n]!;
    const normal = (u: P2, v: P2): [number, number] => {
      const l = Math.hypot(v[0] - u[0], v[1] - u[1]);
      return [(v[1] - u[1]) / l, -(v[0] - u[0]) / l];
    };
    const [ax, ay] = normal(a, p), [bx, by] = normal(p, b), k = d / (1 + ax * bx + ay * by);
    return [p[0] + (ax + bx) * k, p[1] + (ay + by) * k] as const;
  });
}
const frame = (points: readonly P2[], wide: number, radius: number): Shape => {
  const s = rounded(new Shape(), grown(points, wide), radius + wide);
  s.holes.push(rounded(new Path(), points, radius));
  return s;
};

/** From a drawing (a to the viewer's right, b up the slope from the cowl) onto the cab's leaning front. */
const onFront = (g: BufferGeometry, lift: number): BufferGeometry => {
  const l = Math.hypot(1, RAKE), up = new Vector3(-RAKE / l, 1 / l, 0), right = new Vector3(0, 0, -1), out = right.clone().cross(up);
  const m = new Matrix4().makeBasis(right, up, out).setPosition(COWL + out.x * lift, COWL_Y + out.y * lift, 0);
  return g.applyMatrix4(m);
};
/** The place on the front at z and height y as the drawing has it. */
const slope = (y: number): number => (y - COWL_Y) * Math.hypot(1, RAKE);

/** The height of the body's foot at x: over the wheels, else the skirt. */
function arc(into: Shape, a: Arches, from: number, to: number, steps: number): void {
  const x = a.axles[0]!;
  for (let k = 0; k <= steps; k++) {
    const angle = from + ((to - from) * k) / steps;
    into.lineTo(x + a.r * Math.cos(angle), a.y + a.r * Math.sin(angle));
  }
}

/** One side sheet, its edges short of the rounded corners; the right-hand one has the hatch cut out. */
function sideSheet(hatch: boolean, steps: number): Shape {
  const s = new Shape(), seamAngle = Math.acos((COWL - FRONT) / FRONT_AXLE.r);
  s.moveTo(BACK + CORNER, SKIRT);
  s.lineTo(REAR - REAR_AXLE.r, SKIRT);
  arc(s, REAR_AXLE, Math.PI, 0, steps);
  s.lineTo(REAR + REAR_AXLE.r, SKIRT);
  s.lineTo(FRONT - FRONT_AXLE.r, SKIRT);
  arc(s, FRONT_AXLE, Math.PI, seamAngle, steps);
  s.lineTo(COWL, COWL_Y - CORNER_RUN / RAKE);
  s.lineTo(frontX(EAVE) - CORNER_RUN, EAVE);
  s.lineTo(BACK + CORNER, EAVE);
  s.closePath();
  if (hatch) s.holes.push(outlineOf([[HATCH.x0, HATCH.y0], [HATCH.x0, HATCH.y1], [HATCH.x1, HATCH.y1], [HATCH.x1, HATCH.y0]]));
  return s;
}
/** How far back along x the front corner's rounding begins on the side. */
const CORNER_RUN = CORNER * Math.hypot(1, RAKE);

/** A quarter round along a straight edge between the side and a face whose normal is `face`; the edge is where the two planes would meet. */
function cornerRound(from: Vector3, to: Vector3, face: Vector3, radius: number, steps: number): BufferGeometry {
  const side = new Vector3(0, 0, 1);
  const rows = [from, to].map((p) => Array.from({ length: steps + 1 }, (_, k) => {
    const a = (k / steps) * (Math.PI / 2);
    return p.clone().addScaledVector(side, -radius * (1 - Math.cos(a))).addScaledVector(face, -radius * (1 - Math.sin(a)));
  }));
  return skin(rows, () => side.clone().add(face));
}

// ---- The hood --------------------------------------------------------------------------------------

/** The hood's outline from above, from the cab round the fender's front to the middle of the nose: [x, z]. */
function hoodPlan(u: number): P2 {
  // Straight along the side, a wide sweep across the headlamp, then the nearly flat nose.
  const bezier = (p: readonly P2[], t: number): P2 => {
    const v = 1 - t, w = [v * v * v, 3 * v * v * t, 3 * v * t * t, t * t * t];
    return [0, 1].map((k) => p.reduce((sum, q, i) => sum + q[k]! * w[i]!, 0)) as unknown as P2;
  };
  if (u < 0.25) return [COWL - 0.06 + (u / 0.25) * 0.54, W];
  if (u < 0.75) return bezier([[COWL + 0.48, W], [COWL + 0.62, W], [COWL + 0.71, 0.95], [COWL + 0.96, 0.67]], (u - 0.25) / 0.5);
  return bezier([[COWL + 0.96, 0.67], [COWL + 1.025, 0.60], [COWL + 1.05, 0.48], [COWL + 1.05, 0]], (u - 0.75) / 0.25);
}
const NOSE = COWL + 1.05;
/** The direction out of the outline at u, in the plan. */
function planOut(u: number): P2 {
  const a = hoodPlan(Math.max(0, u - 1e-3)), b = hoodPlan(Math.min(1, u + 1e-3)), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return u >= 1 ? [1, 0] : [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
}
/** A point standing `lift` m off the hood's wall. */
const onHood = (u: number, y: number, lift: number): Vector3 => {
  const [x, z] = hoodPlan(u), [nx, nz] = planOut(u);
  return new Vector3(x + nx * lift, y, z + nz * lift);
};
const HOOD_FOOT = 0.88;
const hoodFoot = (x: number): number => {
  const d = x - FRONT;
  return d < FRONT_AXLE.r ? Math.max(HOOD_FOOT, FRONT_AXLE.y + Math.sqrt(FRONT_AXLE.r ** 2 - d ** 2)) : HOOD_FOOT;
};
const SHOULDER = 0.11;
/** The hood's height over its edge at x: sloping down to the nose, a little faster at the end. */
const hoodEdge = (x: number): number => {
  const t = Math.max(0, (x - COWL) / (NOSE - COWL));
  return 1.71 - 0.13 * t - 0.05 * t ** 4;
};

/** The right half of the hood: an upright wall, a rounded shoulder and a top that rises a little to the middle. */
function hood(us: readonly number[], round: number, hex: string): BufferGeometry {
  const rows: Vector3[][] = [];
  const at = us.map((u) => ({ plan: hoodPlan(u), out: planOut(u) }));
  rows.push(at.map(({ plan: [x, z] }) => new Vector3(x, hoodFoot(x), z)));
  for (let k = 0; k <= round; k++) {
    const a = (k / round) * (Math.PI / 2), inward = SHOULDER * (1 - Math.cos(a)), drop = SHOULDER * (1 - Math.sin(a));
    rows.push(at.map(({ plan: [x, z], out: [nx, nz] }) => new Vector3(x - nx * inward, hoodEdge(x) - drop, Math.max(0, z - nz * inward))));
  }
  // Round the nose's corner the shoulder is wider than the bend: places that would run back past the one before stay with it.
  for (const row of rows) row.forEach((p, i) => { if (i > 0) p.set(Math.max(p.x, row[i - 1]!.x), p.y, Math.min(p.z, row[i - 1]!.z)); });
  const edge = rows.at(-1)!;
  // The crown along the middle dies away toward the nose, where the top is as level as its edge.
  const front = edge.at(-1)!.x, crown = (x: number): number => 0.035 * (1 - Math.min(1, Math.max(0, (x - COWL) / (front - COWL))) ** 2);
  for (const w of [0.4, 1]) rows.push(edge.map((p) => new Vector3(p.x, p.y + crown(p.x) * (1 - (1 - w) ** 2), p.z * (1 - w))));
  return skin(rows, (p) => new Vector3(Math.max(0, p.x - COWL), Math.max(0, p.y - 1.3), p.z), () => hex);
}
const HOOD_US = [0, 0.18, 0.25, 0.31, 0.37, 0.43, 0.5, 0.57, 0.64, 0.7, 0.75, 0.8, 0.86, 0.93, 1] as const;

/** A patch on the hood's wall between two places along it. */
const hoodPatch = (u0: number, u1: number, y0: number, y1: number, lift: number, steps: number, hex?: string, lean = 0): BufferGeometry =>
  skin([y0, y1].map((y) => Array.from({ length: steps + 1 }, (_, k) => onHood(u0 + (y === y1 ? lean : 0) + ((u1 - u0 - (y === y1 ? lean : 0)) * k) / steps, y, lift))),
    (p) => new Vector3(p.x - COWL, 0, p.z), hex === undefined ? undefined : () => hex);

/** A turned part, its axis pointing out of the hood's wall. */
const turnedOnHood = (g: BufferGeometry, u: number, y: number, lift: number): BufferGeometry => {
  const [nx, nz] = planOut(u);
  return g.rotateY(Math.atan2(nx, nz)).translate(...onHood(u, y, lift).toArray());
};

// ---- The bumper ------------------------------------------------------------------------------------

/** How far the front bumper stands off the hood's outline, and where along it its ends are. */
const BUMPER = { off: 0.07, end: 0.262 } as const;

/** The front bumper follows the nose from above, its ends swept back with the headlamps. Levels are [height, inset]. */
function bumper(us: readonly number[], levels: readonly P2[], hex?: string): BufferGeometry {
  return skin(levels.map(([y, inset]) => us.map((u) => {
    const p = onHood(u, y, BUMPER.off - inset);
    return u >= 1 ? p.setZ(0) : p;
  })), (p) => new Vector3(p.x - COWL, (p.y - 0.61) * 0.5, p.z), hex === undefined ? undefined : () => hex);
}

// ---- Small parts -----------------------------------------------------------------------------------

/** The floor: full width before, between and behind the wheels, narrow where they stand. */
const floor = (): BufferGeometry[] => ([
  [BACK + 0.04, REAR - REAR_AXLE.r - 0.03, 2 * W - 0.1], [REAR - REAR_AXLE.r - 0.03, REAR + REAR_AXLE.r + 0.03, 1], [REAR + REAR_AXLE.r + 0.03, FRONT - FRONT_AXLE.r - 0.03, 2 * W - 0.1], [FRONT - FRONT_AXLE.r - 0.03, 3.9, 1.2],
] as const).map(([from, to, wide]) => box([(from + to) / 2, SKIRT + 0.04, 0], [to - from, 0.04, wide], DARK));

/** A row of rivet heads on the right side between two places. */
function rivets(from: P2, to: P2, step = 0.16): BufferGeometry[] {
  const n = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / step));
  return Array.from({ length: n + 1 }, (_, k) => painted(new ConeGeometry(0.0085, 0.005, 5, 1, true), WHITE).rotateX(Math.PI / 2)
    .translate(from[0] + ((to[0] - from[0]) * k) / n, from[1] + ((to[1] - from[1]) * k) / n, W + 0.0025));
}

/** A seam or a flat moulding along the right side. */
function sideLine(points: readonly P2[], wide: number, lift: number, hex: string): BufferGeometry[] {
  return points.slice(1).map((b, i) => {
    const a = points[i]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = ((b[0] - a[0]) / l) * (wide / 2), dy = ((b[1] - a[1]) / l) * (wide / 2);
    return panel(outlineOf([[a[0] - dx + dy, a[1] - dy - dx], [b[0] + dx + dy, b[1] + dy - dx], [b[0] + dx - dy, b[1] + dy + dx], [a[0] - dx - dy, a[1] - dy + dx]]), W + lift, hex);
  });
}

/** The galley fan on the roof: a wide drum that flares to a rolled rim, open at the top. */
function galleyFan(round: number, hex?: string): BufferGeometry[] {
  const turned = lathe([
    [0.33, -0.03], [0.33, 0.10], [0.33, 0.10], [0.345, 0.11], [0.355, 0.28], [0.355, 0.28], [0.375, 0.295], [0.385, 0.52], [0.395, 0.54], [0.385, 0.555], [0.37, 0.54], [0.37, 0.54], [0.36, 0.32], [0, 0.32],
  ], round, hex).rotateX(-Math.PI / 2);
  return [turned.translate(VENT_X, ROOF, 0)];
}

/** A pane's corners in the windscreen's drawing: a little narrower at the top on its outer edge. `side` 1 is the truck's right, the viewer's left. */
const screenPane = (side: 1 | -1): P2[] => {
  const p: P2[] = [[0.055, slope(1.80)], [1.05, slope(1.80)], [0.97, slope(2.58)], [0.055, slope(2.58)]];
  return side === -1 ? p : p.map(([a, b]) => [-a, b] as const).reverse();
};
/** The small window between the door and the screen; its front edge follows the front's lean. */
const QUARTER: readonly P2[] = [[2.87, 1.70], [frontX(1.70) - 0.15, 1.70], [frontX(2.56) - 0.15, 2.56], [2.87, 2.56]];

// ---- The near body ---------------------------------------------------------------------------------

function nearBody(): VehicleParts {
  const parts = lists(), right = lists();

  // 1. The box: flat side sheets, rounded upright corners, flat front and back, and the roof cap with its rolled edge.
  parts.paint.push(flat(sideSheet(true, 20), WHITE).translate(0, 0, W), mirrored(flat(sideSheet(false, 20), WHITE).translate(0, 0, W)));
  const l = Math.hypot(1, RAKE), out = new Vector3(1 / l, RAKE / l, 0);
  const low = COWL_Y - 0.16;
  right.paint.push(
    painted(cornerRound(new Vector3(frontX(low), low, W), new Vector3(frontX(EAVE), EAVE, W), out, CORNER, 5), WHITE),
    painted(cornerRound(new Vector3(BACK, SKIRT, W), new Vector3(BACK, EAVE, W), new Vector3(-1, 0, 0), CORNER, 5), WHITE),
  );
  parts.paint.push(
    onFront(flat(rect(-(W - CORNER), W - CORNER, slope(low), slope(EAVE)), WHITE), 0),
    plate([[-(W - CORNER), SKIRT], [W - CORNER, SKIRT], [W - CORNER, EAVE], [-(W - CORNER), EAVE]], BACK, -1, WHITE),
  );
  const cap = (grow: number): P2[] => {
    const x0 = BACK - grow, x1 = frontX(EAVE) + grow, z = W + grow, r = 0.1;
    const points: P2[] = [];
    for (const [cx, cz, a0] of [[x1 - r, z - r, 0], [x0 + r, z - r, 1], [x0 + r, -z + r, 2], [x1 - r, -z + r, 3]] as const) {
      for (let k = 0; k <= 4; k++) { const a = (a0 + k / 4) * (Math.PI / 2); points.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
    }
    return points;
  };
  parts.paint.push(column(cap(0.022), EAVE - 0.03, ROOF, 0.045, WHITE));

  // 2. The hood and what stands on its wall.
  right.paint.push(hood(HOOD_US, 4, WHITE));
  right.trim.push(...sideLine([[COWL, 1.0], [COWL, 1.62]], 0.012, 0.002, SEAM));
  headlamp(right);
  for (let k = 0; k < 4; k++) right.paint.push(hoodPatch(0.45, 0.72, 0.965 + k * 0.034, 0.982 + k * 0.034, 0.007, 4, WHITE));
  for (let k = 0; k < 4; k++) right.trim.push(hoodPatch(0.45, 0.72, 0.957 + k * 0.034, 0.965 + k * 0.034, 0.004, 4, '#9a9fa2'));
  // The rubber latch across the seam to the cab.
  right.trim.push(roundedBox([COWL - 0.1, 1.07, W + 0.012], [0.12, 0.045, 0.03], 0.012, BLACK), roundedBox([COWL + 0.07, 1.07, W + 0.012], [0.12, 0.045, 0.03], 0.012, BLACK), box([COWL, 1.07, W + 0.012], [0.12, 0.022, 0.016], BLACK));
  grille(parts);

  // 3. Glass: two panes in the leaning front, the door's sliding window and the quarter window.
  for (const side of SIDES) {
    const pane = screenPane(side);
    parts.trim.push(onFront(raised(frame(pane, 0.035, 0.07), 0.014, BLACK), 0));
    parts.glass.push(onFront(flat(rounded(new Shape(), grown(pane, 0.004), 0.07)), 0.006));
  }
  const doorGlass: P2[] = [[DOOR_GLASS.x0, DOOR_GLASS.y0], [DOOR_GLASS.x1, DOOR_GLASS.y0], [DOOR_GLASS.x1, DOOR_GLASS.y1], [DOOR_GLASS.x0, DOOR_GLASS.y1]];
  for (const pane of [doorGlass, QUARTER]) {
    right.trim.push(raised(frame(pane, 0.035, 0.07), 0.016, BLACK).translate(0, 0, W));
    right.glass.push(flat(rounded(new Shape(), grown(pane, 0.004), 0.07)).translate(0, 0, W + 0.006));
  }
  const slider = (DOOR_GLASS.x0 + DOOR_GLASS.x1) / 2 + 0.03;
  right.trim.push(box([slider, (DOOR_GLASS.y0 + DOOR_GLASS.y1) / 2, W + 0.008], [0.035, DOOR_GLASS.y1 - DOOR_GLASS.y0, 0.014], BLACK));

  // 4. The door, its drip rail, its handle; the markers and louvres ahead of it.
  right.trim.push(...sideLine([[DOOR.back, SKIRT + 0.01], [DOOR.back, DOOR.top], [DOOR.front, DOOR.top], [DOOR.front, DOOR.knee], [DOOR.foot, SKIRT + 0.01]], 0.012, 0.002, SEAM));
  right.paint.push(
    box([(DOOR.back + DOOR.front) / 2 + 0.02, 2.66, W + 0.012], [DOOR.front - DOOR.back + 0.16, 0.022, 0.03], WHITE),
    ...sideLine([[DOOR.front + 0.035, DOOR.top + 0.02], [DOOR.front + 0.035, DOOR.knee - 0.01], [DOOR.foot + 0.035, SKIRT + 0.01]], 0.035, 0.006, WHITE),
  );
  right.trim.push(panel(roundedRect(1.79, 1.94, 1.05, 1.20, 0.02), W + 0.003, BLACK));
  right.chrome.push(raised(frame([[1.795, 1.055], [1.935, 1.055], [1.935, 1.195], [1.795, 1.195]], 0.012, 0.015), 0.008).translate(0, 0, W), box([1.88, 1.125, W + 0.012], [0.05, 0.11, 0.014]));
  right.lamp.push(roundedBox([3.09, 1.31, W + 0.018], [0.10, 0.045, 0.04], 0.018, LENS), box([3.05, 1.17, W + 0.006], [0.12, 0.028, 0.014], AMBER), box([-2.30, 1.06, W + 0.006], [0.08, 0.028, 0.014], AMBER));
  right.lamp.push(painted(new CylinderGeometry(0.026, 0.028, 0.014, 12).rotateX(Math.PI / 2), TAIL).translate(-4.40, 0.80, W + 0.006));
  for (let k = 0; k < 9; k++) right.trim.push(panel(rect(3.31, 3.40, 1.185 + k * 0.029, 1.195 + k * 0.029), W + 0.002, SEAM));

  // 5. The belt moulding, the flood lamps, rivets, the panel seams.
  right.paint.push(painted(new CylinderGeometry(0.038, 0.038, DOOR.back - 0.05 - BACK - 0.06, 10).rotateZ(Math.PI / 2), WHITE).translate((DOOR.back - 0.05 + BACK + 0.06) / 2, BELT, W));
  for (const x of [-3.38, 1.14]) {
    right.trim.push(roundedBox([x, 2.80, W + 0.03], [0.28, 0.075, 0.06], 0.012, '#c3c7c9'));
    right.lamp.push(box([x, 2.785, W + 0.06], [0.24, 0.045, 0.008], LED));
  }
  right.paint.push(
    ...rivets([BACK + 0.12, 2.87], [2.75, 2.87]), ...rivets([BACK + 0.12, 1.50], [1.60, 1.50]), ...rivets([BACK + 0.12, 1.345], [-2.55, 1.345]), ...rivets([0.65, 1.345], [1.60, 1.345]),
    ...rivets([DOOR.back - 0.04, 0.42], [DOOR.back - 0.04, 2.75]), ...rivets([0.65, 1.62], [0.65, 2.78]), ...rivets([BACK + 0.12, 0.42], [-2.25, 0.42]), ...rivets([DOOR.back + 0.06, 2.60], [DOOR.front - 0.02, 2.60]), ...rivets([2.83, 1.30], [2.83, 2.66]),
  );
  right.trim.push(...sideLine([[-2.16, 1.02], [-2.16, 1.38]], 0.006, 0.0015, SEAM));

  // 6. The gas locker behind the door, right only.
  parts.trim.push(...sideLine([[0.72, 0.45], [1.10, 0.45], [1.10, 0.74], [0.72, 0.74], [0.72, 0.45]], 0.008, 0.002, SEAM), box([0.78, 0.77, W + 0.008], [0.018, 0.10, 0.016], STEEL), box([1.04, 0.77, W + 0.008], [0.018, 0.10, 0.016], STEEL));
  parts.trim.push(box([1.55, 1.56, W + 0.004], [0.10, 0.06, 0.012], BLACK), box([1.54, 1.30, W + 0.003], [0.10, 0.045, 0.008], '#27478a'));

  hatch(parts);
  front(parts, right);
  rear(parts, right);

  // 7. On the roof: the galley fan, two small stacks.
  parts.trim.push(...galleyFan(28, ALUMINIUM));
  parts.chrome.push(lathe([[0.05, 0], [0.05, 0.14], [0.05, 0.14], [0.085, 0.15], [0.085, 0.19], [0, 0.21]], 12).rotateX(-Math.PI / 2).translate(-2.7, ROOF - 0.01, 0.55));
  parts.paint.push(roundedBox([-3.4, ROOF + 0.04, -0.25], [0.42, 0.1, 0.42], 0.03, WHITE));

  // 8. Underneath: the floor, the wheel wells, what is seen between the hood and the bumper, the tank behind the rear wheel.
  parts.trim.push(
    ...floor(), box([3.90, 0.72, 0], [0.12, 0.44, 2.1], DARK), box([4.15, 0.86, 0], [0.50, 0.04, 1.3], DARK),
    box([-0.2, 0.31, 0.42], [8.0, 0.12, 0.09], DARK), box([-0.2, 0.31, -0.42], [8.0, 0.12, 0.09], DARK), box([-3.1, 0.30, 0], [0.9, 0.2, 1.5], DARK),
  );
  parts.trim.push(...wheelWell(FRONT_AXLE, FRONT, 0.6, W - 0.004, SKIRT, DARK).flatMap(pair), ...wheelWell(REAR_AXLE, REAR, 0.5, W - 0.004, SKIRT, DARK).flatMap(pair));
  return surfacesOf(parts, right, 'food-truck');
}

/** The headlamp in the sweep beside the nose: a clear lens with two round lamps and an amber end. */
function headlamp(right: ReturnType<typeof lists>): void {
  const y0 = 1.13, y1 = 1.37;
  right.trim.push(hoodPatch(0.285, 0.715, y0 - 0.012, y1 + 0.012, 0.005, 7, BLACK));
  right.lamp.push(
    skin([y0, 1.17, 1.25, 1.33, y1].map((y) => [0.295, 0.33, 0.38, 0.41, 0.48, 0.55, 0.62, 0.705].map((u) => onHood(u, y, 0.012))), (p) => new Vector3(p.x - COWL, 0, p.z),
      (_, k) => (k < 2 ? AMBER : '#7f888e')),
  );
  // Each round lamp: a bright rim, a bowl shaded toward its middle, a small bulb.
  for (const [u, r] of [[0.487, 0.1], [0.628, 0.104]] as const) {
    for (const [profile, hex] of [
      [[[r, 0.004], [r, 0.018], [r * 0.94, 0.022], [r * 0.9, 0.016]], '#d3d9dc'], [[[r * 0.9, 0.016], [r * 0.62, 0.009]], '#adb5bb'],
      [[[r * 0.62, 0.009], [r * 0.22, 0.006]], '#868f96'], [[[r * 0.22, 0.006], [r * 0.18, 0.014], [0, 0.018]], '#f3efe0'],
    ] as const) right.lamp.push(turnedOnHood(lathe(profile, 20, hex), u, 1.25, 0.010));
  }
}

/** The stainless plate on the nose with two openings of brick-pattern mesh. */
function grille(parts: ReturnType<typeof lists>): void {
  const x = NOSE - 0.03, half = 0.56;
  const outline: P2[] = [[-half, 0.97], [half, 0.97], [half, 1.46], [0.38, 1.46], [0.34, 1.43], [-0.34, 1.43], [-0.38, 1.46], [-half, 1.46]];
  const openings = [[1.03, 1.18], [1.25, 1.39]] as const;
  const s = rounded(new Shape(), outline, 0.05);
  for (const [y0, y1] of openings) s.holes.push(rounded(new Path(), [[-0.47, y0], [0.47, y0], [0.47, y1], [-0.47, y1]], 0.03));
  // Drawn looking at the nose (a to the viewer's right), then turned to face forward.
  parts.paint.push(raised(s, 0.11, ALUMINIUM).rotateY(Math.PI / 2).translate(x - 0.062, 0, 0));
  for (const [y0, y1] of openings) {
    parts.trim.push(plate([[-0.48, y0 - 0.01], [0.48, y0 - 0.01], [0.48, y1 + 0.01], [-0.48, y1 + 0.01]], x + 0.034, 1, '#08090a'));
    const rows = 4, high = (y1 - y0) / rows;
    for (let r = 0; r <= rows; r++) parts.trim.push(plate([[-0.48, y0 + r * high - 0.004], [0.48, y0 + r * high - 0.004], [0.48, y0 + r * high + 0.004], [-0.48, y0 + r * high + 0.004]], x + 0.040, 1, STEEL));
    for (let r = 0; r < rows; r++) for (let k = 0; k < 13; k++) {
      const z = -0.44 + k * 0.073 + (r % 2) * 0.0365;
      if (z > 0.47) continue;
      parts.trim.push(plate([[z - 0.004, y0 + r * high], [z + 0.004, y0 + r * high], [z + 0.004, y0 + (r + 1) * high], [z - 0.004, y0 + (r + 1) * high]], x + 0.038, 1, STEEL));
    }
  }
}

/** The open hatch, right side only: its aluminium frame and panes, the galley behind, the lid on its struts, the shelf. */
function hatch(parts: ReturnType<typeof lists>): void {
  const { x0, x1, y0, y1 } = HATCH, mid = (x0 + x1) / 2, wide = x1 - x0, deep = W - INSIDE, zMid = (W + INSIDE) / 2;
  // The galley: five dull walls, then what stands in it.
  parts.trim.push(
    box([mid, 2.2, INSIDE - 0.02], [wide + 0.6, 1.34, 0.04], '#4a4f52'),
    box([mid, y0 - 0.12, zMid], [wide + 0.6, 0.04, deep - 0.02], '#54595c'), box([mid, y1 + 0.03, zMid - 0.02], [wide + 0.6, 0.02, deep - 0.08], '#5b6063'),
    box([x0 - 0.3, 2.2, zMid - 0.02], [0.04, 1.34, deep - 0.06], '#3c4144'), box([x1 + 0.3, 2.2, zMid - 0.02], [0.04, 1.34, deep - 0.06], '#3c4144'),
  );
  // The hood over the grill, a shelf of tins and bottles, the counter with its till, cups and squeeze bottles.
  parts.trim.push(
    box([-0.95, 2.58, 0.42], [1.2, 0.34, 0.5], '#878d90'), box([-0.95, 2.405, 0.42], [1.16, 0.02, 0.46], '#2a2d2f'), box([-0.95, 1.74, 0.42], [1.2, 0.46, 0.5], '#6d7376'), box([-0.95, 1.985, 0.42], [1.1, 0.03, 0.42], '#1d1f21'),
    box([0.15, 2.28, 0.3], [0.9, 0.03, 0.26], '#858b8e'), box([mid, y0 - 0.075, W - 0.16], [wide + 0.02, 0.05, 0.3], '#9aa0a3'),
  );
  [['#b3372c', 0.07], ['#d9b23a', 0.06], ['#5b7f3a', 0.07], ['#d8d4c8', 0.08], ['#7b4a2a', 0.06], ['#b3372c', 0.06]].forEach(([hex, r], k) => {
    const h = k % 2 ? 0.22 : 0.16;
    parts.trim.push(painted(new CylinderGeometry(r as number, r as number, h, 10), hex as string).translate(-0.2 + k * 0.145, 2.295 + h / 2, 0.3));
  });
  for (const [x, hex] of [[0.02, '#c23a2c'], [0.10, '#d9b23a'], [0.18, '#aba79b']] as const) parts.trim.push(painted(new CylinderGeometry(0.012, 0.028, 0.2, 8), hex).translate(x, y0 + 0.05, W - 0.14));
  parts.trim.push(
    roundedBox([-0.62, y0 + 0.11, W - 0.22], [0.30, 0.24, 0.05], 0.02, '#8d908e'), box([-0.62, y0 - 0.03, W - 0.24], [0.14, 0.05, 0.12], '#b9bdbb'), box([-0.28, y0 + 0.05, W - 0.15], [0.2, 0.2, 0.14], '#b87843'),
    painted(new CylinderGeometry(0.045, 0.035, 0.26, 10), '#aba89f').translate(-1.02, y0 + 0.08, W - 0.18), painted(new CylinderGeometry(0.045, 0.035, 0.18, 10), '#aba89f').translate(-1.14, y0 + 0.04, W - 0.18),
  );

  // The frame: an outer ring, two posts and a rail in each bay; glass above the rails, open below them.
  const ALU = '#9b9fa2', z = W - 0.02;
  parts.trim.push(raised(frame([[x0 + 0.02, y0 + 0.02], [x1 - 0.02, y0 + 0.02], [x1 - 0.02, y1 - 0.02], [x0 + 0.02, y1 - 0.02]], 0.06, 0.001), 0.04, ALU).translate(0, 0, z));
  const posts = [x0 + 0.02, -1.26, -0.08, x1 - 0.02] as const, rails = [2.06, 2.36, 2.20] as const;
  for (const x of [posts[1], posts[2]]) parts.trim.push(box([x, (y0 + y1) / 2, z + 0.014], [0.035, y1 - y0 - 0.04, 0.03], ALU));
  rails.forEach((y, k) => {
    const a = posts[k]!, b = posts[k + 1]!;
    parts.trim.push(box([(a + b) / 2, y, z + 0.012], [b - a - 0.03, 0.03, 0.024], ALU));
    parts.glass.push(panel(rect(a, b, y, y1 - 0.02), z + 0.004));
  });
  // The till's bay has a low pane as well, the notices taped to the one above it.
  parts.trim.push(box([mid, y0 + 0.015, W + 0.03], [wide, 0.025, 0.07], ALU));

  // The lid: hinged under the roof cap, a little lower at its edge, on two black gas struts.
  const along = LID.z - W, drop = LID.hinge - LID.edge, tilt = Math.atan2(drop, along), span = Math.hypot(along, drop);
  const lid = (y: number, thick: number, hex: string, grow: number): BufferGeometry => box([0, y, 0], [wide + 0.06 + grow, thick, span + grow], hex).rotateX(tilt).translate(mid, (LID.hinge + LID.edge) / 2, (W + LID.z) / 2 + 0.005);
  parts.paint.push(lid(0.012, 0.02, WHITE, 0));
  parts.trim.push(lid(-0.008, 0.02, '#a9aeb1', -0.012));
  for (const k of [-1, 1]) parts.trim.push(box([0, -0.03, 0], [0.03, 0.03, span - 0.04], '#c2c6c8').rotateX(tilt).translate(mid + k * (wide / 2 - 0.02), (LID.hinge + LID.edge) / 2, (W + LID.z) / 2));
  for (const x of [x0 + 0.02, x1 - 0.02]) {
    const top: [number, number, number] = [x, LID.edge - 0.02, LID.z - 0.12], foot: [number, number, number] = [x, 1.92, W + 0.035];
    const at = (t: number): [number, number, number] => [x, top[1] + (foot[1] - top[1]) * t, top[2] + (foot[2] - top[2]) * t];
    parts.trim.push(tube([top, at(0.5), foot], 0.008, BLACK, 2, 6), tube([at(0.45), at(0.7), at(0.98)], 0.014, BLACK, 2, 6));
  }

  // The stainless shelf along the belt, on three brackets, with a tray and a napkin box.
  const sMid = (SHELF.x0 + SHELF.x1) / 2, sWide = SHELF.x1 - SHELF.x0, sDeep = SHELF.z - W;
  parts.paint.push(box([sMid, SHELF.y, W + sDeep / 2], [sWide, 0.022, sDeep], ALUMINIUM), box([sMid, SHELF.y - 0.02, SHELF.z - 0.008], [sWide, 0.045, 0.016], ALUMINIUM));
  for (const x of [-1.76, -0.82, 0.12]) parts.trim.push(...[-0.018, 0.018].map((d) => {
    const g = raised(outlineOf([[0, 0], [0, -0.17], [0.03, -0.17], [0.22, -0.02], [0.22, 0]]), 0.008, STEEL);
    return g.rotateY(-Math.PI / 2).translate(x + d, SHELF.y - 0.012, W);
  }));
  parts.trim.push(roundedBox([-0.15, SHELF.y + 0.05, W + 0.17], [0.80, 0.075, 0.2], 0.02, '#6b7276'));
  for (let k = 0; k < 4; k++) parts.trim.push(painted(new CircleGeometry(0.07, 12).rotateX(-Math.PI / 2), '#33383b').translate(-0.45 + k * 0.2, SHELF.y + 0.0895, W + 0.17));
  parts.chrome.push(roundedBox([-1.62, y0 - 0.09, W + 0.05], [0.15, 0.12, 0.10], 0.012));
}

/** The cab's front: the clearance lamps, the wipers hung over the panes, the mirrors, the bumper with its plate and lamp bar. */
function front(parts: ReturnType<typeof lists>, right: ReturnType<typeof lists>): void {
  for (const a of [-0.85, -0.16, 0, 0.16, 0.85]) parts.lamp.push(onFront(roundedBox([a, slope(2.80), 0.012], [0.075, 0.032, 0.024], 0.01, AMBER), 0));
  for (const side of SIDES) {
    // The viewer's right is the truck's left.
    const a = -side * 0.42, y = slope(2.645);
    parts.trim.push(
      onFront(roundedBox([a, y, 0.025], [0.08, 0.05, 0.05], 0.015, BLACK), 0),
      onFront(tube([[a, y, 0.05], [a - 0.10, y - 0.06, 0.055], [a - 0.22, y - 0.15, 0.035]], 0.009, BLACK, 4, 6), 0),
      onFront(box([a - 0.20, y - 0.155, 0.026], [0.56, 0.018, 0.016], BLACK), 0),
    );
  }
  // Mirrors: chrome heads on a post from a bracket on the fender, their faces looking back.
  right.chrome.push(
    roundedBox([3.30, 2.09, W + 0.13], [0.11, 0.36, 0.19], 0.045, undefined, 2), roundedBox([3.32, 1.60, W + 0.045], [0.12, 0.14, 0.09], 0.015),
    tube([[3.32, 1.62, W + 0.09], [3.32, 1.75, W + 0.115], [3.31, 1.93, W + 0.13]], 0.021, undefined, 6, 8),
  );
  right.trim.push(box([3.243, 2.09, W + 0.13], [0.004, 0.30, 0.145], '#24292d'));

  right.chrome.push(bumper([BUMPER.end, 0.3, 0.36, 0.43, 0.5, 0.57, 0.64, 0.7, 0.75, 0.82, 0.9, 1], [[0.435, 0.10], [0.435, 0.02], [0.455, 0], [0.755, 0], [0.775, 0.02], [0.775, 0.12]]));
  right.trim.push(box([3.98, 0.605, 1.12], [0.02, 0.31, 0.12], DARK));
  parts.trim.push(
    plate([[-0.30, 0.45], [0.30, 0.45], [0.30, 0.62], [-0.30, 0.62]], 4.573, 1, '#0a0b0c'), box([4.577, 0.60, 0], [0.008, 0.18, 0.34], BLACK),
    box([4.580, 0.45, 0], [0.04, 0.05, 0.52], '#26292b'),
  );
  parts.lamp.push(box([4.601, 0.45, 0], [0.004, 0.032, 0.48], LED));
}

/** The back: two door leaves with windows, round lamps, a step bumper. */
function rear(parts: ReturnType<typeof lists>, right: ReturnType<typeof lists>): void {
  const x = BACK;
  const leaf = (z0: number, z1: number): P2[] => [[z0, 0.62], [z1, 0.62], [z1, 2.66], [z0, 2.66]];
  // Drawn as seen from behind: the truck's right is the viewer's right.
  for (const [z0, z1] of [[0.008, 0.84], [-0.84, -0.008]] as const) {
    parts.paint.push(raised(rounded(new Shape(), leaf(z0, z1), 0.03), 0.02, WHITE).rotateY(-Math.PI / 2).translate(x, 0, 0));
    parts.trim.push(raised(frame([[z0 + 0.14, 1.72], [z1 - 0.14, 1.72], [z1 - 0.14, 2.38], [z0 + 0.14, 2.38]], 0.03, 0.05), 0.014, BLACK).rotateY(-Math.PI / 2).translate(x - 0.02, 0, 0));
    parts.glass.push(flat(rounded(new Shape(), [[z0 + 0.138, 1.718], [z1 - 0.138, 1.718], [z1 - 0.138, 2.382], [z0 + 0.138, 2.382]], 0.05)).rotateY(-Math.PI / 2).translate(x - 0.025, 0, 0));
  }
  for (const y of [0.85, 1.62, 2.50]) right.trim.push(roundedBox([x - 0.026, y, 0.84], [0.02, 0.09, 0.13], 0.008, STEEL));
  parts.chrome.push(box([x - 0.034, 1.35, 0.10], [0.028, 0.20, 0.045]));
  for (const [y, hex] of [[0.78, TAIL], [0.95, AMBER], [1.12, LENS]] as const) {
    right.trim.push(lathe([[0.072, 0], [0.072, 0.012], [0.058, 0.014]], 16, BLACK).rotateY(-Math.PI / 2).translate(x, y, 1.0));
    right.lamp.push(lathe([[0.058, 0.012], [0.05, 0.022], [0, 0.027]], 16, hex).rotateY(-Math.PI / 2).translate(x, y, 1.0));
  }
  for (const z of [-0.95, -0.16, 0, 0.16, 0.95]) parts.lamp.push(roundedBox([x - 0.01, 2.80, z], [0.024, 0.032, 0.075], 0.01, TAIL));
  parts.chrome.push(roundedBox([x - 0.025, 0.43, 0], [0.09, 0.13, 2.3], 0.02));
  parts.trim.push(box([x - 0.074, 0.50, -0.55], [0.006, 0.17, 0.33], BLACK));
}

// ---- Wheels ----------------------------------------------------------------------------------------

const RIM = 0.262;
/** Ten nuts round a hub on the disc, whose face stands at z. */
const nuts = (z: number, from: number): BufferGeometry[] =>
  Array.from({ length: 10 }, (_, k) => painted(new CylinderGeometry(0.0125, 0.0145, 0.03, 6).rotateX(Math.PI / 2)).translate(from * Math.cos((k * Math.PI) / 5), from * Math.sin((k * Math.PI) / 5), z + 0.012));

/** The front wheel: a polished disc bulging out of the rim, five hand holes, ten nuts and a hub. */
function wheel(): VehicleParts {
  return {
    trim: merged([
      tyre(WHEEL_R, RIM, 0.115), painted(new CircleGeometry(0.29, 18).rotateY(Math.PI).translate(0, 0, -0.1), DARK),
      ...handHoles(5, 0.026, 0.197, 0.0785, 1.5),
    ], 'food-truck front wheel'),
    chrome: merged([
      lathe([[RIM - 0.004, 0.095], [RIM + 0.006, 0.112], [RIM - 0.006, 0.118], [RIM - 0.02, 0.10], [RIM - 0.03, 0.074], [RIM - 0.03, 0.074], [0.165, 0.078], [0.155, 0.10], [0.15, 0.104], [0.15, 0.104], [0.08, 0.108]], 30),
      lathe([[0.08, 0.106], [0.078, 0.135], [0.066, 0.145], [0.066, 0.145], [0.03, 0.150], [0, 0.152]], 18), ...nuts(0.104, 0.118),
    ], 'food-truck front rim'),
  };
}

/** The rear pair: the outer wheel's disc lies deep in its rim. */
function dual(): VehicleParts {
  const at = 0.135, out = at + 0.11, disc = out - 0.145;
  return {
    trim: merged([
      tyre(WHEEL_R, RIM, 0.11, -at), tyre(WHEEL_R, RIM, 0.11, at), painted(new CylinderGeometry(0.24, 0.24, 0.12, 16, 1, true).rotateX(Math.PI / 2), DARK),
      painted(new CircleGeometry(0.29, 18).rotateY(Math.PI).translate(0, 0, -out + 0.015), DARK), ...handHoles(5, 0.024, 0.178, disc + 0.0045, 1.5),
    ], 'food-truck rear wheels'),
    chrome: merged([
      lathe([[RIM - 0.004, out - 0.02], [RIM + 0.004, out - 0.004], [RIM - 0.008, out + 0.002], [RIM - 0.02, out - 0.02], [RIM - 0.028, disc + 0.02], [0.215, disc], [0.215, disc], [0.15, disc + 0.004], [0.08, disc + 0.004]], 30),
      lathe([[0.08, disc], [0.076, disc + 0.07], [0.06, disc + 0.085], [0.06, disc + 0.085], [0, disc + 0.09]], 18), ...nuts(disc + 0.004, 0.118),
    ], 'food-truck rear rim'),
  };
}

// ---- The far body ----------------------------------------------------------------------------------

/** One vertex-coloured mesh: the same sheets and hood in fewer faces, the openings and signs as flat patches on them. */
function farBody(): BufferGeometry {
  const parts: BufferGeometry[] = [], right: BufferGeometry[] = [];
  const spot = (points: readonly P2[], lift: number, hex: string): BufferGeometry => panel(outlineOf(points), W + lift, hex);
  const block = (x0: number, x1: number, y0: number, y1: number, lift: number, hex: string): BufferGeometry => panel(rect(x0, x1, y0, y1), W + lift, hex);

  const sheet = new Shape();
  sheet.moveTo(BACK, SKIRT);
  sheet.lineTo(REAR - REAR_AXLE.r, SKIRT);
  arc(sheet, REAR_AXLE, Math.PI, 0, 7);
  sheet.lineTo(REAR + REAR_AXLE.r, SKIRT);
  sheet.lineTo(FRONT - FRONT_AXLE.r, SKIRT);
  arc(sheet, FRONT_AXLE, Math.PI, Math.acos((COWL - FRONT) / FRONT_AXLE.r), 5);
  sheet.lineTo(COWL, COWL_Y);
  sheet.lineTo(frontX(EAVE), EAVE);
  sheet.lineTo(BACK, EAVE);
  sheet.closePath();
  right.push(flat(sheet, WHITE).translate(0, 0, W));
  const low = COWL_Y - 0.1;
  parts.push(
    onFront(flat(rect(-W, W, slope(low), slope(EAVE)), WHITE), 0), plate([[-W, SKIRT], [W, SKIRT], [W, EAVE], [-W, EAVE]], BACK, -1, WHITE),
    box([(BACK + frontX(EAVE)) / 2, (EAVE - 0.03 + ROOF) / 2, 0], [frontX(EAVE) - BACK + 0.044, ROOF - EAVE + 0.03, 2 * W + 0.044], WHITE),
    ...floor(), box([3.90, 0.72, 0], [0.12, 0.44, 2.1], DARK),
  );
  right.push(hood([0, 0.25, 0.4, 0.56, 0.75, 1], 2, WHITE));

  // Glass, the hatch with its lid and shelf, the board, the menu words as bars.
  for (const side of SIDES) parts.push(onFront(flat(outlineOf(grown(screenPane(side), 0.02)), GLASS_FAR), 0.006));
  right.push(spot(grown([[DOOR_GLASS.x0, DOOR_GLASS.y0], [DOOR_GLASS.x1, DOOR_GLASS.y0], [DOOR_GLASS.x1, DOOR_GLASS.y1], [DOOR_GLASS.x0, DOOR_GLASS.y1]], 0.02), 0.006, GLASS_FAR), spot(grown(QUARTER, 0.02), 0.006, GLASS_FAR));
  const mid = (HATCH.x0 + HATCH.x1) / 2, wide = HATCH.x1 - HATCH.x0;
  parts.push(block(HATCH.x0 - 0.04, HATCH.x1 + 0.04, HATCH.y0 - 0.04, HATCH.y1 + 0.02, 0.005, '#c2c6c8'), block(HATCH.x0, HATCH.x1, HATCH.y0, HATCH.y1, 0.010, GLASS_FAR));
  for (const x of [-1.26, -0.08]) parts.push(block(x - 0.02, x + 0.02, HATCH.y0, HATCH.y1, 0.014, '#c2c6c8'));
  parts.push(
    box([mid, (LID.hinge + LID.edge) / 2, (W + LID.z) / 2], [wide + 0.06, 0.04, LID.z - W], WHITE).translate(0, 0, 0.005),
    box([(SHELF.x0 + SHELF.x1) / 2, SHELF.y, (W + SHELF.z) / 2], [SHELF.x1 - SHELF.x0, 0.04, SHELF.z - W], ALLOY),
    block(BOARD.x0, BOARD.x1, BOARD.y0, BOARD.y1, 0.005, '#eceef0'),
  );
  for (let r = 0; r < 3; r++) parts.push(block(BOARD.x0 + 0.42, BOARD.x1 - 0.04, BOARD.y0 + 0.08 + r * 0.28, BOARD.y0 + 0.26 + r * 0.28, 0.010, ['#6b5d43', '#54627c', '#5d6a4e'][r]!));
  parts.push(block(BOARD.x0 + 0.10, BOARD.x0 + 0.28, BOARD.y0 + 0.36, BOARD.y0 + 0.80, 0.010, '#8f4c24'));
  parts.push(block(SOCIAL.x0 + 0.02, SOCIAL.x0 + 0.88, SOCIAL.y0 + 0.03, SOCIAL.y0 + 0.10, 0.005, '#4a4e53'), block(SCAN.x0 + 0.1, SCAN.x1 - 0.1, SCAN.y0 + 0.06, SCAN.y0 + 0.46, 0.005, '#5f6366'), block(SCAN.x0, SCAN.x1, SCAN.y1 - 0.12, SCAN.y1, 0.005, RED));
  parts.push(...[block(BIG_SCAN.x0, BIG_SCAN.x1, BIG_SCAN.y1 - 0.23, BIG_SCAN.y1, 0.005, RED), block(BIG_SCAN.x0 + 0.18, BIG_SCAN.x1 - 0.18, BIG_SCAN.y0 + 0.11, BIG_SCAN.y0 + 0.84, 0.005, '#5f6366')].map(mirrored));
  [0.52, 0.9, 0.88, 0.62].forEach((long, k) => {
    // Each begins where its word does, read from outside.
    const y = WORDS.y1 - 0.15 - k * 0.264, from = WORDS.x0 + 0.01, end = WORDS.x1 - 0.01;
    parts.push(block(from, from + long, y, y + 0.09, 0.005, RED), mirrored(block(end - long, end, y, y + 0.09, 0.005, RED)));
  });
  parts.push(...strokeWord('CAMPUS GRILL', BRAND.x0, BRAND.x1, BRAND.y0 + 0.04, BRAND.y1 - 0.04, 1, W + 0.005, RED), ...strokeWord('CAMPUS GRILL', BIG_BRAND.x0, BIG_BRAND.x1, BIG_BRAND.y0 + 0.1, BIG_BRAND.y1 - 0.12, -1, W + 0.005, RED));

  // Lamps, grille, bumpers, mirrors, the fan, the back.
  right.push(hoodPatch(0.29, 0.40, 1.13, 1.37, 0.008, 1, AMBER), hoodPatch(0.40, 0.71, 1.13, 1.37, 0.008, 2, '#c3cacf'), bumper([BUMPER.end, 0.42, 0.6, 0.75, 1], [[0.435, 0], [0.775, 0], [0.775, 0.12]], ALLOY));
  parts.push(plate([[-0.56, 0.97], [0.56, 0.97], [0.56, 1.46], [-0.56, 1.46]], NOSE + 0.018, 1, ALLOY));
  for (const [y0, y1] of [[1.03, 1.18], [1.25, 1.39]] as const) parts.push(plate([[-0.47, y0], [0.47, y0], [0.47, y1], [-0.47, y1]], NOSE + 0.022, 1, '#26292b'));
  parts.push(plate([[-0.15, 0.53], [0.15, 0.53], [0.15, 0.67], [-0.15, 0.67]], 4.590, 1, '#e9edf0'));
  right.push(box([3.30, 2.09, W + 0.13], [0.11, 0.36, 0.19], ALLOY), box([3.32, 1.72, W + 0.09], [0.04, 0.4, 0.04], ALLOY));
  parts.push(painted(new CylinderGeometry(0.39, 0.34, 0.555, 10), ALUMINIUM).translate(VENT_X, ROOF + 0.2775, 0));
  for (const [z0, z1] of [[0.14, 0.66], [-0.66, -0.14]] as const) parts.push(plate([[z0, 1.70], [z1, 1.70], [z1, 2.40], [z0, 2.40]], BACK - 0.006, -1, GLASS_FAR));
  parts.push(plate([[-0.008, 0.62], [0.008, 0.62], [0.008, 2.66], [-0.008, 2.66]], BACK - 0.004, -1, SEAM), box([BACK - 0.025, 0.43, 0], [0.09, 0.13, 2.3], ALLOY));
  right.push(plate([[0.94, 0.72], [1.06, 0.72], [1.06, 1.18], [0.94, 1.18]], BACK - 0.006, -1, TAIL));

  // Wheels in their dark wells.
  for (const [a, z, half] of [[FRONT_AXLE, TRACK, 0.115], [REAR_AXLE, DUAL_TRACK, 0.245]] as const) {
    const x = a.axles[0]!;
    right.push(box([x, 0.71, 0.60], [2 * a.r + 0.6, 0.74, 0.04], DARK));
    right.push(painted(new CylinderGeometry(WHEEL_R, WHEEL_R, 2 * half, 10).rotateX(Math.PI / 2), RUBBER).translate(x, WHEEL_R, z));
    right.push(painted(new CircleGeometry(RIM, 10), STEEL).translate(x, WHEEL_R, z + half + 0.004));
  }
  return merged([...parts, ...right, ...right.map(mirrored)], 'food-truck far');
}

// ---- The livery ------------------------------------------------------------------------------------

const BOARD = { x0: -4.43, x1: -2.21, y0: 1.56, y1: 2.438 } as const;
const BRAND = { x0: -4.08, x1: -2.56, y0: 2.465, y1: 2.729 } as const;
const BIG_BRAND = { x0: -2.95, x1: 0.45, y0: 1.85, y1: 2.441 } as const;
const WORDS = { x0: 0.69, x1: 1.62, y0: 1.60, y1: 2.538 } as const;
const SOCIAL = { x0: -1.0, x1: 0.54, y0: 0.704, y1: 1.058 } as const;
const SCAN = { x0: -3.62, x1: -3.02, y0: 0.64, y1: 1.30 } as const;
/** The same sign large on the left side, behind the name. */
const BIG_SCAN = { x0: -4.36, x1: -3.27, y0: 1.54, y1: 2.741 } as const;

/** Every patch of the printed sheet, in one piece: the right side's board, words and signs, the left side's name, the plates. */
function lettering(): Lettering[] {
  const on = (name: RegionName, r: { x0: number; x1: number; y0: number; y1: number }, side: 1 | -1 = 1, z = W + 0.004): BufferGeometry => printed(wordPatch(r.x0, r.x1, r.y0, r.y1, side, z), name);
  const inGlass = W - 0.008;
  const patches = [
    on('board', BOARD), on('brand', BRAND), on('words', WORDS), on('social', SOCIAL), on('scan', SCAN),
    on('brand', BIG_BRAND, -1), on('scan', BIG_SCAN, -1), on('words', WORDS, -1), on('social', SOCIAL, -1),
    on('order', { x0: -1.84, x1: -1.54, y0: 2.45, y1: 2.694 }, 1, inGlass), on('order', { x0: -1.84, x1: -1.54, y0: 2.10, y1: 2.344 }, 1, inGlass),
    on('pickUp', { x0: 0.08, x1: 0.40, y0: 2.25, y1: 2.51 }, 1, inGlass), on('notice', { x0: -0.66, x1: -0.24, y0: 1.94, y1: 2.32 }, 1, inGlass),
    on('hazard', { x0: 0.83, x1: 0.99, y0: 0.515, y1: 0.675 }), on('cartons', { x0: -0.375, x1: -0.185, y0: 1.60, y1: 1.755 }, 1, W - 0.078),
    printed(wordPatch(-0.15, 0.15, 0.53, 0.67, 1, 0).rotateY(Math.PI / 2).translate(4.585, 0, 0), 'plate'),
    printed(wordPatch(-0.15, 0.15, 0.43, 0.57, 1, 0).rotateY(-Math.PI / 2).translate(BACK - 0.080, 0, -0.55), 'plate'),
  ];
  return [{ geometry: merged(patches, 'food-truck livery'), word: 'CAMPUS GRILL', ink: RED, ground: WHITE, sheet: FOOD_TRUCK_SHEET }];
}

export default function foodTruck(): VehicleModel {
  const axles: Axle[] = SIDES.flatMap((s): Axle[] => [{ x: FRONT, z: s * TRACK, radius: WHEEL_R, steers: true }, { x: REAR, z: s * DUAL_TRACK, radius: WHEEL_R, steers: false, dual: true }]);
  return { kind: 'food-truck', near: nearBody(), wheel: wheel(), dual: dual(), axles, far: farBody(), lettering: lettering(), lenses: null, lightBar: null };
}
