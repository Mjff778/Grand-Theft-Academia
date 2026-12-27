/**
 * The people who stay where they are (design doc 5.20.5): a few standing together beside a way, sitting on a lawn or on a
 * bench, one of them speaking at a time; and some on their own. Each group comes to a place where nobody would see it
 * appear, or fades in far off, and goes the same way. Plain TypeScript, no three.js: npc-module.ts draws them.
 */
import type { Spot } from '../nav/api.ts';
import type { XZ } from '../world/api.ts';
import type { MotionId } from './motion-format.ts';

/** Somebody in a group. `yaw` as Walker.yaw; `spot` is where the group is: whoever sits on a bench is as high as it stands. */
export interface Member {
  /** Below 0, so that no walker has the same. */
  id: number;
  spot: Spot;
  x: number; z: number; yaw: number;
  motion: MotionId;
  fade: number; seed: number; bag: number; character: number;
}

export interface GatherWorld {
  spots: readonly Spot[];
  /** True where nobody in view would see someone appear. */
  hidden(x: number, z: number): boolean;
  random(): number; // 0–1, seeded in tests
}

/** How many people stand about and how many sit, of those there are. */
export interface Gathered { standing: number; seated: number }

type Sizes = readonly { people: number; share: number }[];

/** Metres and seconds. */
export const GATHER = {
  /** Groups come between these distances of the centre, hidden; or, where everything is in view, fade in between `far` and `gone`. */
  spawn: { near: 8, far: 75 }, gone: 100, fade: 1,
  /** How often a group is of each size, by where it is: alone, they look at their phones or sit there. */
  sizes: {
    stand: [{ people: 1, share: 0.12 }, { people: 2, share: 0.4 }, { people: 3, share: 0.26 }, { people: 4, share: 0.14 }, { people: 5, share: 0.08 }],
    ground: [{ people: 1, share: 0.22 }, { people: 2, share: 0.36 }, { people: 3, share: 0.26 }, { people: 4, share: 0.16 }],
    bench: [{ people: 1, share: 0.4 }, { people: 2, share: 0.6 }],
  } satisfies Record<Spot['kind'], Sizes>,
  /** Of those who sit down, this share take a bench. */
  onBench: 0.45,
  /** How far from the middle of their ring people are, by how many there are (the index); and the room one takes round their own middle. */
  ring: { stand: [0, 0, 0.42, 0.56, 0.68, 0.82], ground: [0, 0, 0.72, 0.84, 0.98], body: 0.32 },
  /** Two on a bench sit this far to either side of its middle, everyone this far behind it and this much lower than they would on a chair; and they look this much (rad) to each other. */
  bench: { aside: 0.37, back: 0.02, lower: 0.02, turned: 0.09 },
  /** One speaks for so long, then another. */
  speaks: { min: 5, max: 12 },
  /** At each change, this share of the others take up another way of listening; and this share of them laugh. */
  shifts: 0.4, laughs: 0.1,
  /** Once there are too many, a group in view all along goes after this; but at once where the number there should be fell `jump` further than it would have by `dusk` people a second, which is more than it does at dusk (somebody has put the clock on). */
  patience: 25, jump: 3, dusk: 2,
  /** Of those who stand, this share have a backpack on. */
  bags: 0.6,
  /** Places drawn while looking for a hidden one; and times a group looks for a place before another is drawn in its stead. */
  tries: 12, looks: 12,
} as const;

/** WALK.bags: the colours of the backpacks. */
const BAGS = 5;

/** What people do where they are: while they speak, while they hear, and alone. */
const DOES: Readonly<Record<Spot['kind'], { speak: readonly MotionId[]; hear: readonly MotionId[]; alone: readonly MotionId[] }>> = {
  stand: { speak: ['talk', 'chat'], hear: ['listen', 'nod'], alone: ['phone'] },
  ground: { speak: ['ground-talk'], hear: ['ground', 'ground', 'knees'], alone: ['ground-phone', 'ground-phone', 'knees', 'ground'] },
  bench: { speak: ['sit-talk'], hear: ['sit', 'lounge'], alone: ['sit-phone', 'sit-phone', 'sit', 'lounge'] },
};

interface Group {
  spot: Spot; members: Member[]; fade: number; leaving: boolean;
  /** Who speaks, and for how many seconds more. */
  speaker: number; left: number;
}

/** How it stands with those who stand, or those who sit: the next group; for how many seconds there have been too many of them; and how many there should have been a little while ago, which comes down to how many there should be by GATHER.dusk a second. */
interface Kind { next: Coming | null; over: number; lately: number }

/** A group to come, as soon as there is room for all of it: `looked` so many times for a place. */
interface Coming { kind: Spot['kind']; people: number; looked: number }

export class Gatherings {
  private readonly world: GatherWorld;
  private readonly characters: number;
  private groups: Group[] = [];
  private target: Gathered = { standing: 0, seated: 0 };
  /** How many there may be in all. */
  private most = Infinity;
  private readonly kinds = { standing: { next: null, over: 0, lately: 0 } as Kind, seated: { next: null, over: 0, lately: 0 } as Kind };
  private nextId = -1;
  private centre: XZ;

  /** `characters` there are to look like. The first crowd is there at once, in view or not, and as many as there should be: its last groups are as small as that takes. */
  constructor(world: GatherWorld, characters: number, centre: XZ, target: Gathered) {
    this.world = world;
    this.characters = characters;
    this.centre = [centre[0], centre[1]];
    this.target = target;
    this.kinds.standing.lately = target.standing;
    this.kinds.seated.lately = target.seated;
    const bring = (kind: Spot['kind'], most: number): boolean => {
      for (let people = this.size(kind, most); people > 0; people--) if (this.gather(kind, people, GATHER.spawn.near, GATHER.spawn.far, false)) return true;
      return false;
    };
    // Each round at least one more comes, or there is no place left.
    for (let come = true; come;) {
      come = false;
      for (const seated of [false, true]) {
        const kinds: readonly Spot['kind'][] = !seated ? ['stand'] : this.kindOf(true) === 'bench' ? ['bench', 'ground'] : ['ground', 'bench'];
        if (this.short(seated) > 0 && kinds.some((kind) => bring(kind, this.short(seated)))) come = true;
      }
    }
    for (const g of this.groups) this.show(g, 1);
  }

  /** Everyone there is. */
  get list(): Member[] { return this.groups.flatMap((g) => g.members); }

  /** How many there should be from now on; and never more than `most` in all, those who fade out among them: nobody comes before there is room for them. */
  setTarget(target: Gathered, most = Infinity): void {
    this.target = target;
    this.most = most;
  }

  step(dt: number, centre: XZ): void {
    this.centre = [centre[0], centre[1]];
    for (const seated of [false, true]) {
      this.come(dt, seated);
      this.thinOut(dt, seated);
    }
    for (const g of this.groups) {
      if (Math.hypot(g.spot.x - centre[0], g.spot.z - centre[1]) > GATHER.gone) g.leaving = true;
      this.show(g, Math.max(0, Math.min(1, g.fade + (g.leaving ? -dt : dt) / GATHER.fade)));
      g.left -= dt;
      if (g.left <= 0) this.turn(g);
    }
    this.groups = this.groups.filter((g) => !g.leaving || g.fade > 0);
  }

  /**
   * One group at a time, at a place nobody sees, or else far off. How large it is has been drawn before, and it waits until
   * there is room for all of it (those who fade out still count): were it as large as those who are missing just then, the
   * groups would fall apart into people on their own.
   */
  private come(dt: number, seated: boolean): void {
    const target = this.wanted(seated), its = this.kinds[seated ? 'seated' : 'standing'];
    if (target > 0 && (!its.next || its.next.people > target)) {
      const kind = this.kindOf(seated);
      its.next = { kind, people: this.size(kind, target), looked: 0 };
    }
    const { next } = its, room = Math.min(target - this.there(seated, true), this.most - this.there(false, true) - this.there(true, true));
    if (!next || room < next.people || this.world.random() >= 4 * dt) return;
    const { spawn, gone, looks } = GATHER;
    if (this.gather(next.kind, next.people, spawn.near, spawn.far, true) || this.gather(next.kind, next.people, spawn.far, gone - 5, false) || ++next.looked >= looks) its.next = null;
  }

  /** Where there are too many of those who stand, or sit, groups go: those no larger than what is too many, or else the smallest, for which a smaller one may come. */
  private thinOut(dt: number, seated: boolean): void {
    const { patience, jump, dusk } = GATHER, its = this.kinds[seated ? 'seated' : 'standing'], target = this.wanted(seated);
    its.lately = Math.max(target, its.lately - dusk * dt);
    let many = -this.short(seated);
    if (many <= 0) its.over = 0;
    else if (its.lately - target >= jump) its.over = Math.max(its.over, patience);
    else its.over += dt;
    while (many > 0) {
      const there = this.groups.filter((g) => !g.leaving && (g.spot.kind !== 'stand') === seated), least = Math.min(...there.map((g) => g.members.length));
      const gone = there.find((g) => g.members.length <= Math.max(many, least) && (its.over >= patience || this.world.hidden(g.spot.x, g.spot.z)));
      if (!gone) return;
      gone.leaving = true;
      many -= gone.members.length;
    }
  }

  /** How many more there should be of those who stand, or sit; below 0 when there are too many. */
  private short(seated: boolean): number { return this.wanted(seated) - this.there(seated, false); }

  private wanted(seated: boolean): number { return seated ? this.target.seated : this.target.standing; }

  /** How many stand, or sit; with those who fade out, or without. */
  private there(seated: boolean, leaving: boolean): number {
    return this.groups.reduce((sum, g) => sum + ((leaving || !g.leaving) && (g.spot.kind !== 'stand') === seated ? g.members.length : 0), 0);
  }

  /** Where the next of those who stand, or sit, are to be. */
  private kindOf(seated: boolean): Spot['kind'] { return !seated ? 'stand' : this.world.random() < GATHER.onBench ? 'bench' : 'ground'; }

  private show(g: Group, fade: number): void {
    g.fade = fade;
    for (const m of g.members) m.fade = fade;
  }

  private pick<T>(list: readonly T[]): T { return list[Math.min(list.length - 1, Math.floor(this.world.random() * list.length))]!; }

  /** A new group of so many at a free place with room for them between `near` and `far` m of the centre; with `unseen` only where nobody sees it come. False where there is none. */
  private gather(kind: Spot['kind'], people: number, near: number, far: number, unseen: boolean): boolean {
    const { random, spots } = this.world, taken = new Set(this.groups.map((g) => g.spot.id));
    const room = people === 1 || kind === 'bench' ? 0 : GATHER.ring[kind][people]! + GATHER.ring.body;
    const places = spots.filter((s) => {
      if (s.kind !== kind || s.room < room || taken.has(s.id)) return false;
      const r = Math.hypot(s.x - this.centre[0], s.z - this.centre[1]);
      return r >= near && r <= far;
    });
    for (let k = 0; places.length > 0 && k < (unseen ? GATHER.tries : 1); k++) {
      const spot = places.splice(Math.min(places.length - 1, Math.floor(random() * places.length)), 1)[0]!;
      if (unseen && !this.world.hidden(spot.x, spot.z)) continue;
      this.groups.push(this.group(spot, people));
      return true;
    }
    return false;
  }

  /** How many come together at such a place, at most `most`. */
  private size(kind: Spot['kind'], most: number): number {
    const sizes: Sizes = GATHER.sizes[kind].filter((s) => s.people <= most);
    let at = this.world.random() * sizes.reduce((sum, s) => sum + s.share, 0);
    return (sizes.find((s) => (at -= s.share) < 0) ?? sizes.at(-1) ?? { people: 1 }).people;
  }

  private group(spot: Spot, people: number): Group {
    const { random } = this.world, { bench, ring } = GATHER, members: Member[] = [];
    const round = random() * 2 * Math.PI;
    // No two of them look the same, if there are looks enough.
    const looks = Array.from({ length: this.characters }, (_, k) => k);
    // Two stand half beside each other as often as face to face.
    const apart = people === 2 ? 1.9 + 1.2 * random() : (2 * Math.PI) / people;
    for (let k = 0; k < people; k++) {
      let x = spot.x, z = spot.z, yaw = round;
      if (spot.kind === 'bench') {
        // The sitter looks (−sin, −cos) of the bench's yaw; their right hand is (cos, −sin) of it.
        const side = people === 1 ? (random() < 0.5 ? -1 : 1) * bench.aside * random() : k === 0 ? -bench.aside : bench.aside;
        const cos = Math.cos(spot.yaw), sin = Math.sin(spot.yaw);
        x += cos * side + sin * bench.back;
        z += -sin * side + cos * bench.back;
        yaw = spot.yaw + Math.PI / 2 + (people === 1 ? 0 : Math.sign(side) * bench.turned);
      } else if (people > 1) {
        const a = round + k * apart + 0.2 * (random() - 0.5), r = ring[spot.kind][people]! * (0.96 + 0.08 * random());
        // (cos a, −sin a) from the middle: they look back to it.
        x += Math.cos(a) * r;
        z -= Math.sin(a) * r;
        yaw = a + Math.PI + 0.3 * (random() - 0.5);
      }
      // Two at least can speak in turn: not with their arms round their knees.
      const does = people === 1 ? DOES[spot.kind].alone : DOES[spot.kind].hear.filter((m) => k > 1 || m !== 'knees');
      const bag = spot.kind === 'stand' && random() < GATHER.bags ? Math.min(BAGS - 1, Math.floor(random() * BAGS)) : -1;
      members.push({
        id: this.nextId--, spot, x, z, yaw: Math.atan2(Math.sin(yaw), Math.cos(yaw)), motion: this.pick(does),
        fade: 0, seed: random(), bag, character: looks.length > 1 ? looks.splice(Math.min(looks.length - 1, Math.floor(random() * looks.length)), 1)[0]! : looks[0]!,
      });
    }
    const g: Group = { spot, members, fade: 0, leaving: false, speaker: -1, left: 0 };
    this.turn(g);
    return g;
  }

  /** Another of them speaks now. Whoever has the arms round their knees only listens. */
  private turn(g: Group): void {
    const { random } = this.world, { speak, hear } = DOES[g.spot.kind];
    g.left = GATHER.speaks.min + (GATHER.speaks.max - GATHER.speaks.min) * random();
    if (g.members.length === 1) return;
    const was = g.speaker, could = g.members.map((_, k) => k).filter((k) => k !== was && g.members[k]!.motion !== 'knees');
    if (could.length > 0) g.speaker = this.pick(could);
    g.members.forEach((m, k) => {
      if (k === g.speaker) m.motion = this.pick(speak);
      else if (k === was || m.motion === 'laugh' || random() < GATHER.shifts) m.motion = this.heard(g, m, hear);
    });
  }

  private heard(g: Group, m: Member, hear: readonly MotionId[]): MotionId {
    if (g.spot.kind === 'stand' && this.world.random() < GATHER.laughs) return 'laugh';
    // Nobody who sits on the ground gets up to sit another way.
    return g.spot.kind === 'ground' ? (m.motion === 'knees' ? 'knees' : 'ground') : this.pick(hear);
  }
}
