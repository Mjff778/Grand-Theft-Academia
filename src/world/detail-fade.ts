/**
 * The dither a block of buildings changes between its two bodies through (design doc 5.16.7): each body keeps a
 * complementary share of the pixels of one noise pattern that moves every frame, which the temporal anti-aliasing
 * turns into a cross-fade. Only meshes in the middle of a change wear the masked material: a material that can discard
 * pixels loses hidden-surface removal on Apple GPUs.
 */
import type { MeshStandardNodeMaterial } from 'three/webgpu';
import type { N } from '../core/noise-nodes.ts';
import { float, frameId, interleavedGradientNoise, screenCoordinate, userData, vec2 } from 'three/tsl';

/** The `userData` key a fading mesh keeps its share of pixels under: 0 draws none of it, 1 all of it. */
export const FADE_KEY = 'detailFade';
/**
 * The `userData` key that turns a fading mesh's mask around: 0 keeps the pixels whose noise is below its share, 1 those
 * whose noise is at or above one minus its share (the simplified body, so that it keeps exactly what the full one leaves).
 */
export const FLIP_KEY = 'detailFadeFlip';

/** Gives `material` a mask that keeps the share of pixels in the drawn object's `userData[FADE_KEY]`, in a pattern that changes every frame. */
export function fadeMask(material: MeshStandardNodeMaterial): void {
  // The same per-frame offset as the air's ray-march jitter (render/air.ts), so the anti-aliasing averages it out.
  const noise = interleavedGradientNoise(screenCoordinate.add(vec2(float(frameId).mod(16).mul(5.588), float(frameId).mod(9).mul(3.17))));
  // The typings give a user data node none of the float operators it has.
  const share = userData(FADE_KEY, 'float') as unknown as N;
  const flipped = (userData(FLIP_KEY, 'float') as unknown as N).greaterThan(0.5);
  // Flipped: keep noise >= 1 - share, the pixels the other body (whose share is 1 - share) does not keep.
  material.maskNode = flipped.select(noise.greaterThanEqual(share.oneMinus()), noise.lessThan(share));
}

/** What one block's two meshes show for a mix: which are visible, each one's share, and whether they need the fading material. */
export function fadeState(mix: number): { full: boolean; far: boolean; fading: boolean; fullShare: number; farShare: number } {
  return { full: mix > 0, far: mix < 1, fading: mix > 0 && mix < 1, fullShare: mix, farShare: 1 - mix };
}
