/** A person's skin and clothes in the rest pose, to lay things on: where a ray meets it, and how far a point is from it. */
import { Triangle, Vector3, type BufferGeometry } from 'three';

/** The nearest point of the body, which way is out there, and how far off it is (below zero inside the body). */
export interface Nearest { point: Vector3; out: Vector3; distance: number }

export interface BodySurface {
  /** The first the ray meets of the body, from either side. Throws naming `what` was looked for when it meets nothing. */
  hit(what: string, from: Vector3, way: Vector3): Vector3;
  nearest(p: Vector3): Nearest;
}

/** Two faces this near (m) are equally near: the point faces the edge between them. */
const TIE = 1e-6;
/** Added to each face's ball (m), so that rounding never passes over a face that counts. */
const SLACK = 1e-6;

export function bodySurface(geometry: BufferGeometry): BodySurface {
  const position = geometry.getAttribute('position'), index = geometry.index!;
  /** `middle` and `reach`: a ball round the face, so that a face too far off to matter is passed over without looking at its corners. */
  const faces: { triangle: Triangle; out: Vector3; middle: Vector3; reach: number }[] = [];
  for (let t = 0; t < index.count; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => new Vector3().fromBufferAttribute(position, index.getX(t + k)));
    const triangle = new Triangle(a, b, c);
    if (triangle.getArea() <= 1e-12) continue;
    const middle = triangle.getMidpoint(new Vector3());
    const reach = Math.max(...[a!, b!, c!].map((corner) => corner.distanceTo(middle))) + SLACK;
    faces.push({ triangle, out: triangle.getNormal(new Vector3()), middle, reach });
  }
  const near = new Vector3(), off = new Vector3(), meet = new Vector3();

  return {
    hit(what, from, way) {
      let best = Infinity;
      const length = way.length();
      for (const { triangle, out, middle, reach } of faces) {
        // The ray's line misses the face's ball.
        if (off.copy(middle).sub(from).cross(way).length() > reach * length) continue;
        const slope = out.dot(way);
        if (Math.abs(slope) < 1e-9) continue;
        const t = off.copy(triangle.a).sub(from).dot(out) / slope;
        if (t < 0 || t >= best) continue;
        if (triangle.containsPoint(meet.copy(from).addScaledVector(way, t))) best = t;
      }
      if (best === Infinity) throw new Error(`there is no ${what} where it was looked for`);
      return from.clone().addScaledVector(way, best);
    },

    nearest(p) {
      let distance = Infinity;
      const point = new Vector3(), out = new Vector3();
      let side = 0;
      for (const face of faces) {
        if (face.middle.distanceTo(p) - face.reach > distance + TIE) continue;
        face.triangle.closestPointToPoint(p, near);
        const d = near.distanceTo(p);
        if (d > distance + TIE) continue;
        if (d < distance - TIE) {
          out.set(0, 0, 0);
          side = 0;
          point.copy(near);
        }
        distance = Math.min(distance, d);
        // On an edge every face that meets there has a say in which way is out.
        out.add(face.out);
        side += face.out.dot(off.copy(p).sub(near));
      }
      const inside = side < 0;
      // Away from the body's nearest point, unless p lies on it.
      if (distance > TIE) out.copy(p).sub(point).multiplyScalar(inside ? -1 : 1);
      return { point, out: out.normalize(), distance: inside ? -distance : distance };
    },
  };
}
