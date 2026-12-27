import { MeshPhysicalMaterial, MeshStandardMaterial } from 'three';
import { mirrorsTheCampus } from '../environment/api.ts';
import type { SurfaceName } from './model.ts';

let cached: Readonly<Record<SurfaceName | 'far', MeshStandardMaterial>> | null = null;

/**
 * What vehicles are made of, one instance of each shared by every vehicle. The glass is opaque: near black and as smooth
 * as a window, its look is the sky in it, and at the ultra tier the street, as in all of them that is smooth. Only
 * `paint` is the physical material (its clear coat); the far body, one mesh in one material, is a little smoother than
 * bare paint to stand in for it.
 */
export function vehicleMaterials(): Readonly<Record<SurfaceName | 'far', MeshStandardMaterial>> {
  return cached ??= {
    paint: mirrorsTheCampus(new MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06 })),
    glass: mirrorsTheCampus(new MeshStandardMaterial({ color: '#0b0f13', roughness: 0.05, metalness: 0 }), 2),
    chrome: mirrorsTheCampus(new MeshStandardMaterial({ color: '#c9cdd1', roughness: 0.15, metalness: 1 })),
    trim: new MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0 }),
    lamp: mirrorsTheCampus(new MeshStandardMaterial({ vertexColors: true, roughness: 0.1, metalness: 0 })),
    far: new MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0 }),
  };
}
