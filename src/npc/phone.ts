/** The phone somebody looks at (the `phone` motions, design doc 5.20.4), in the right hand: a dark slab with its screen to their face. */
import { BoxGeometry, Color, Float32BufferAttribute, Matrix4, Vector3, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Character } from './character.ts';

export const PHONE_BONE = 'Bip01_R_Hand';
/** Metres: long, wide and thick; the screen's margin, and how far it stands out. */
const SIZE = [0.15, 0.072, 0.009] as const, MARGIN = 0.004, OUT = 0.0006;
/** Where its middle is from the wrist: along the palm, and off it, where the curled fingers hold it; and how much it is tilted off the palm toward the finger tips. */
const ALONG = 0.085, OFF = 0.04, TILT = 0.3;
const CASE = '#17181b', SCREEN = '#4b5a6b';

/** In the person's own frame, in the hand of somebody in the rest pose: skinned by PHONE_BONE alone it goes where the hand goes. Vertex-coloured. */
export function phoneAtRest(character: Character): BufferGeometry {
  const at = (name: string): Vector3 => {
    const bone = character.bones.find((b) => b.name === name);
    if (!bone) throw new Error(`${character.id} has no bone ${name}`);
    return new Vector3().setFromMatrixPosition(bone.matrixWorld);
  };
  const wrist = at(PHONE_BONE), fingers = at('Bip01_R_Finger2').sub(wrist).normalize();
  // From the little finger to the first; out of the palm.
  const across = at('Bip01_R_Finger1').sub(at('Bip01_R_Finger4')).normalize(), palm = across.clone().cross(fingers).normalize();
  const long = fingers.clone().addScaledVector(palm, TILT).normalize();
  const face = across.clone().cross(long).normalize(), wide = face.clone().cross(long);
  const slab = (length: number, width: number, thick: number, off: number, colour: string): BufferGeometry => {
    const box = new BoxGeometry(length, width, thick).translate(0, 0, off).deleteAttribute('uv');
    const [r, g, b] = new Color(colour).toArray();
    return box.setAttribute('color', new Float32BufferAttribute(Array.from({ length: box.getAttribute('position').count }, () => [r!, g!, b!]).flat(), 3));
  };
  const [length, width, thick] = SIZE;
  const phone = mergeGeometries([slab(length, width, thick, 0, CASE), slab(length - 2 * MARGIN, width - 2 * MARGIN, thick, OUT, SCREEN)]);
  return phone.applyMatrix4(new Matrix4().makeBasis(long, wide, face).setPosition(wrist.clone().addScaledVector(fingers, ALONG).addScaledVector(palm, OFF)));
}
