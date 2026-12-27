import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, SRGBColorSpace,
} from 'three';
import {
  atlasSizeFor, CELL_ASPECT, cellUv, layoutSigns, PLAIN_CELL, plainColour, SIGN_CELL, signAspect, signKey, SignQuads,
  type AtlasCell, type AtlasSize, type SignFace,
} from './appearance/sign-atlas.ts';
import type { SignCollector } from './appearance/street-details.ts';
import type { SignSpec } from './appearance/street-profile.ts';
import { SIGN_ROUGHNESS } from './surface-material.ts';

/** What the atlas needs to know of a sign request: the sign and the size of its board (its shape decides how the text is squeezed). */
export interface SignPlacement { sign: SignSpec; width: number; height: number }

export interface SignMaterial {
  material: MeshStandardMaterial;
  /** The sign's `[u0, v0, u1, v1]` in the atlas; a sign without a cell (problems, full atlas) gets the plain white cell. */
  uvOf(p: SignPlacement): [number, number, number, number];
  /** The vertex colour of the sign's board: white where the atlas holds its picture, the board colour for plain boards. */
  tintOf(p: SignPlacement): string;
}

const FAMILY = { sans: 'Arial, Helvetica, sans-serif', serif: 'Georgia, serif' } as const;
/** The text's height as a share of the cell, and the share of its width it may use. */
const TEXT_HEIGHT = 0.7;
const TEXT_WIDTH = 0.94;

type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function makeCanvas({ width, height }: AtlasSize): HTMLCanvasElement | OffscreenCanvas | null {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(width, height);
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  return null;
}

/**
 * One sign into its cell: the board colour fills the cell, the text is centred, with its width squeezed so that it looks
 * undistorted once the cell is stretched onto a board of the sign's aspect; the font shrinks until the text fits.
 */
function drawSign(ctx: Ctx2D, face: SignFace, at: AtlasCell): void {
  const { width, height } = SIGN_CELL;
  ctx.save();
  ctx.beginPath();
  ctx.rect(at.x, at.y, width, height);
  ctx.clip();
  ctx.fillStyle = face.colour;
  ctx.fillRect(at.x, at.y, width, height);
  ctx.translate(at.x + width / 2, at.y + height / 2);
  const squeeze = CELL_ASPECT / (face.aspect ?? CELL_ASPECT);   // the cell is stretched by aspect / CELL_ASPECT on the board
  ctx.scale(squeeze, 1);
  ctx.fillStyle = face.textColour;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const family = FAMILY[face.font ?? 'sans'];
  const weight = face.weight === 'bold' ? 'bold' : 'normal';
  let size = height * TEXT_HEIGHT;
  ctx.font = `${weight} ${size}px ${family}`;
  const room = (width * TEXT_WIDTH) / squeeze;
  const wide = ctx.measureText(face.text).width;
  if (wide > room) {
    size = Math.max(2, (size * room) / wide);
    ctx.font = `${weight} ${size}px ${family}`;
  }
  ctx.fillText(face.text, 0, 0);
  ctx.restore();
}

/**
 * The atlas of every distinct sign (text, colours, font, weight and board shape) and the one material that draws it, with
 * vertex colours so plain boards share the atlas's white cell. A sign with problems or past the atlas's capacity is
 * reported once (layoutSigns) and drawn as a plain board in its colour; this never throws.
 */
export function createSignMaterial(signs: readonly SignPlacement[], maxAnisotropy = 4): SignMaterial {
  const face = (p: SignPlacement): SignFace => ({ ...p.sign, aspect: signAspect(p.width, p.height) });
  const faces = signs.map(face);
  const atlas = atlasSizeFor(faces, SIGN_CELL);
  const layout = layoutSigns(faces, SIGN_CELL, atlas);

  const material = new MeshStandardMaterial({ vertexColors: true, roughness: SIGN_ROUGHNESS, metalness: 0 });
  const canvas = makeCanvas(atlas);
  const ctx = canvas?.getContext('2d') as Ctx2D | null | undefined;
  if (canvas && ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(PLAIN_CELL.x, PLAIN_CELL.y, SIGN_CELL.width, SIGN_CELL.height);
    const drawn = new Set<string>();
    for (const f of faces) {
      const key = signKey(f);
      const at = layout.get(key);
      if (!at || drawn.has(key)) continue;
      drawn.add(key);
      drawSign(ctx, f, at);
    }
    const texture = new CanvasTexture(canvas as HTMLCanvasElement);
    texture.colorSpace = SRGBColorSpace;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = maxAnisotropy;
    material.map = texture;
  } else {
    console.warn('signs: no canvas is available, so shop signs are drawn as plain boards');
  }

  const cellOf = (p: SignPlacement): AtlasCell | undefined => (material.map ? layout.get(signKey(face(p))) : undefined);
  return {
    material,
    uvOf: (p) => cellUv(cellOf(p) ?? PLAIN_CELL, SIGN_CELL, atlas),
    tintOf: (p) => (cellOf(p) ? '#ffffff' : plainColour(p.sign)),
  };
}

/** One mesh per chunk (the building meshes' chunks), each with a bounding sphere for frustum culling and the shared material. */
export function buildSignMeshes(collector: Pick<SignCollector, 'byChunk'>, sign: SignMaterial): Mesh[] {
  const meshes: Mesh[] = [];
  const colour = new Color();
  for (const [key, requests] of collector.byChunk()) {
    const quads = new SignQuads();
    for (const r of requests) {
      if (r.out !== undefined) quads.addBlade(r.wall, { ...r, out: r.out });
      else quads.add(r.wall, r);
    }
    if (quads.quads.length === 0) continue;
    const n = quads.quads.length;
    const position = new Float32Array(n * 12), normal = new Float32Array(n * 12), uv = new Float32Array(n * 8), tint = new Float32Array(n * 12);
    const index = new Uint32Array(n * 6);
    quads.quads.forEach((q, i) => {
      const placement: SignPlacement = { sign: q.sign, width: q.width, height: q.height };
      const [u0, v0, u1, v1] = sign.uvOf(placement);
      colour.set(sign.tintOf(placement));
      // Corners run bottom-left, bottom-right, top-right, top-left.
      const corners = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] as const;
      q.corners.forEach((c, k) => {
        position.set(c, i * 12 + k * 3);
        normal.set([q.normal[0], 0, q.normal[1]], i * 12 + k * 3);
        tint.set([colour.r, colour.g, colour.b], i * 12 + k * 3);
        uv.set(corners[k]!, i * 8 + k * 2);
      });
      index.set([0, 1, 2, 0, 2, 3].map((v) => i * 4 + v), i * 6);
    });
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new BufferAttribute(position, 3));
    geometry.setAttribute('normal', new BufferAttribute(normal, 3));
    geometry.setAttribute('uv', new BufferAttribute(uv, 2));
    geometry.setAttribute('color', new BufferAttribute(tint, 3));
    geometry.setIndex(new BufferAttribute(index, 1));
    geometry.computeBoundingSphere();
    const mesh = new Mesh(geometry, sign.material);
    mesh.name = `signs ${key}`;
    meshes.push(mesh);
  }
  return meshes;
}
