/**
 * The scene mirrored in the ground plane, for wet ground (design doc 5.16.4): a second drawing of the scene from under
 * the ground (half-size unless the quality tier says otherwise), with blurred versions for surfaces that are less of
 * a mirror.
 */
import type { Camera, Layers, Object3D } from 'three';
import { float, maxMipLevel, reflector, uniform } from 'three/tsl';
import type { N } from '../core/noise-nodes.ts';
import { CASTER_LAYER, FOLLOWER_LAYER, MOVER_LAYER, REFLECTED_LAYER } from './layers.ts';

/**
 * Meshes that show the mirror image (wet ground, road paint) sit on this layer: the main camera draws it, the
 * mirror's own camera does not, so the image is never drawn into itself.
 */
export const MIRRORED_LAYER = 3;

/** The scene mirrored in the ground plane at height y: `sharp` for standing water, `soft` (blurred) for wet asphalt. */
export interface Mirror {
  sharp: N; soft: N; dull: N; target: Object3D;
  /** Called round the drawing of the mirror image, with the camera whose view is mirrored. */
  around: { before(camera: Camera): void; after(): void };
  /** Keeps the mirror's own camera for `camera` off MIRRORED_LAYER. */
  exclude(camera: Camera): void;
  /** Moves the mirror plane to height y (the ground under the camera). */
  setHeight(y: number): void;
  /** Draws the mirror image at this share of the canvas's width and height (0.5 by default). */
  setResolutionScale(scale: number): void;
  /** Whether trees and furniture are in the image as the main camera sees them, or as their coarse stand-ins (by default). */
  setFine(fine: boolean): void;
  /** blurTrim of the current resolution share: taken off the blurred images' top mip level. */
  blurTrim: N;
}

/**
 * The mip levels the mirror image at this share of the canvas gains over the half-size one. `texture.blur(a)` biases
 * the sampling by `a * log2(image side)` (three r187 TextureNode.blur), so on screen its blur widens with the image's
 * size; taking this off the log keeps the blur seen on screen what the half-size image gives, at any share.
 */
export function blurTrim(scale: number): number {
  return Math.log2(scale / 0.5);
}

/**
 * `image.blur(amount)` with the bias `amount * (maxMipLevel(image) - trim)` in place of `amount * maxMipLevel(image)`.
 * blur() is kept for everything else it sets up (the clone, its reference to the base node, dropping the bias when
 * the texture has no mipmaps); with trim 0 the shader computes what blur() alone does.
 */
function trimmedBlur(image: N, amount: number, trim: N): N {
  const blurred = image.blur(amount);
  if (blurred.biasNode) blurred.biasNode = float(amount).mul(maxMipLevel(blurred).sub(trim));
  return blurred;
}

/** Sets a copy of the main camera's layers to what the mirror image shows. */
export function mirrorLayers(layers: Layers, fine: boolean): void {
  layers.disable(MIRRORED_LAYER);
  // Of what follows the main camera (layers.ts): either the things themselves or their stand-ins.
  layers[fine ? 'enable' : 'disable'](FOLLOWER_LAYER);
  layers[fine ? 'disable' : 'enable'](CASTER_LAYER);
  // People and vehicles (layers.ts) are drawn in it as they are.
  layers.enable(MOVER_LAYER);
  // So are the buildings, all of them: the main camera has meshes of its own for what it sees of them.
  layers.enable(REFLECTED_LAYER);
}

export function createMirror(y: number): Mirror {
  let fine = false;
  const around = { before: (_camera: Camera) => {}, after: () => {} };
  const sharp: N = reflector({ resolutionScale: 0.5, generateMipmaps: true, bounces: false });
  sharp.target.rotateX(-Math.PI / 2);
  sharp.target.position.y = y;
  // Draw the mirror image without the anti-aliasing's per-frame sub-pixel shift. With it, anything small and very
  // bright in the image (a lamp's glint on glass, the sun's disc) covers a different share of a pixel every frame,
  // and once blurred that shows as whole patches of the road flickering.
  const base = sharp._reflectorBaseNode;
  const draw = base.updateBefore.bind(base);
  base.updateBefore = (frame: N) => {
    const camera = frame.camera;
    const view = camera.view?.enabled ? { ...camera.view } : null;
    if (view) camera.clearViewOffset();
    mirrorLayers(base.getVirtualCamera(camera).layers, fine);
    around.before(camera);
    // It is drawn in the middle of the picture, for which everything has just been put in its place.
    const { scene } = frame, placing = scene.matrixWorldAutoUpdate;
    scene.matrixWorldAutoUpdate = false;
    let result: N;
    try {
      result = draw(frame);
    } finally {
      scene.matrixWorldAutoUpdate = placing;
      around.after();
    }
    if (view) camera.setViewOffset(view.fullWidth, view.fullHeight, view.offsetX, view.offsetY, view.width, view.height);
    return result;
  };
  const trim = uniform(blurTrim(0.5));
  const soft = trimmedBlur(sharp, 0.4, trim);
  const dull = trimmedBlur(sharp, 0.72, trim);
  return {
    sharp, soft, dull, target: sharp.target, around, blurTrim: trim,
    exclude(camera) { base.getVirtualCamera(camera).layers.disable(MIRRORED_LAYER); },
    setHeight(height) { sharp.target.position.y = height; },
    // The base node sizes its render target by this on every drawing (three r187 ReflectorBaseNode.updateBefore).
    setResolutionScale(scale) {
      base.resolutionScale = scale;
      trim.value = blurTrim(scale);
    },
    setFine(on) { fine = on; },
  };
}
