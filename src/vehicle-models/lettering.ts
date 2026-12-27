import { CanvasTexture, MeshBasicMaterial, MeshPhysicalMaterial, SRGBColorSpace, type Material } from 'three';
import { mirrorsTheCampus } from '../environment/api.ts';
import { vehicleMaterials } from './materials.ts';
import type { Lettering } from './model.ts';

const WIDTH = 1024;
const HEIGHT = 224;
const cached = new Map<string, Material>();

/** A canvas with `draw`'s picture on it as a texture; null where there is no canvas (tests). */
function drawn(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void): CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** The word in heavy capitals filling the canvas. */
function printWord({ word, ink, ground }: Lettering, ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.font = 'bold 200px sans-serif';
  ctx.lineWidth = 10;
  const m = ctx.measureText(word);
  // The capitals themselves fill the canvas, whatever the font's margins are.
  const margin = 14;
  const tall = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  ctx.scale((WIDTH - 2 * margin) / m.width, (HEIGHT - 2 * margin) / tall);
  const x = (margin * m.width) / (WIDTH - 2 * margin), y = (margin * tall) / (HEIGHT - 2 * margin) + m.actualBoundingBoxAscent;
  ctx.strokeText(word, x, y);
  ctx.fillText(word, x, y);
}

/**
 * Paint with the word printed on it, one material a word and its colours; plain `ground` colour where there is no canvas
 * (tests). A `lit` word is unlit and fogless, so a destination sign glows whatever the light does.
 */
export function letteringMaterial(l: Lettering): Material {
  const key = `${l.word}|${l.ink}|${l.ground}|${l.lit ? 'lit' : ''}|${l.sheet?.name ?? ''}`;
  let material: Material | undefined = cached.get(key);
  if (!material) {
    const { sheet } = l, map = sheet ? drawn(sheet.size, sheet.size, sheet.draw) : drawn(WIDTH, HEIGHT, (ctx) => printWord(l, ctx));
    if (l.lit) {
      material = new MeshBasicMaterial({ map, color: map ? '#ffffff' : l.ink, fog: false, toneMapped: false, vertexColors: false });
    } else {
      const paint = mirrorsTheCampus((vehicleMaterials().paint as MeshPhysicalMaterial).clone());
      paint.vertexColors = false;
      if (map) paint.map = map;
      else paint.color.set(l.ground);
      material = paint;
    }
    cached.set(key, material);
  }
  return material;
}
