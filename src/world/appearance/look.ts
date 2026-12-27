import { Color } from 'three';
import type { BuildingKind, PackLook } from '../pack-format.ts';
import { DEFAULT_GLASS, DEFAULT_TRIM, KIND_LOOKS, MATERIALS, ROOF_MATERIALS, ROOF_SHADE, parseColour } from './palette.ts';
import type { FacadeStyle } from './palette.ts';

export type LookSource = 'profile' | 'osm colour' | 'material' | 'kind';
export interface LookOverrides { wall?: string; roof?: string; trim?: string; glass?: string; style?: FacadeStyle }
export interface Look { wall: string; roof: string; trim: string; glass: string; style: FacadeStyle; source: LookSource }

const own = <T>(table: Record<string, T>, key: string | undefined): T | undefined =>
  key !== undefined && Object.hasOwn(table, key) ? table[key] : undefined;

/** Wall, roof and style each fall through their own chain: profile override → OSM colour → OSM material → building kind. */
export function resolveLook(b: { kind: BuildingKind; look?: PackLook }, overrides: LookOverrides = {}): Look {
  const tags = b.look;
  const material = own(MATERIALS, tags?.material);
  const colour = tags?.colour !== undefined ? parseColour(tags.colour) : null;

  let wall: string;
  let source: LookSource;
  if (overrides.wall) { wall = overrides.wall; source = 'profile'; }
  else if (colour) { wall = colour; source = 'osm colour'; }
  else if (material) { wall = material.wall; source = 'material'; }
  else { wall = KIND_LOOKS[b.kind].wall; source = 'kind'; }

  const style = overrides.style ?? material?.style ?? KIND_LOOKS[b.kind].style;

  const roofColour = tags?.roofColour !== undefined ? parseColour(tags.roofColour) : null;
  const roof = overrides.roof ?? roofColour ?? own(ROOF_MATERIALS, tags?.roofMaterial)
    ?? `#${new Color(wall).multiplyScalar(ROOF_SHADE).getHexString()}`;

  return { wall, roof, trim: overrides.trim ?? DEFAULT_TRIM, glass: overrides.glass ?? DEFAULT_GLASS, style, source };
}
