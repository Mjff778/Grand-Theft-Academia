import type { BuildingKind } from '../pack-format.ts';

export type FacadeStyle = 'blank' | 'plain' | 'brick' | 'stone' | 'concrete' | 'glass';

/** OSM colour names, cartoon-ified. Keys are lower-case with no separators; 'gray' is folded into 'grey' by parseColour. */
export const NAMED_COLOURS: Record<string, string> = {
  white: '#f2efe8', lightgrey: '#cfcdc8', grey: '#a9a7a2', darkgrey: '#6f6e6b', black: '#3b3b3b', silver: '#c0c3c6',
  beige: '#d9c9a8', tan: '#c9ae86', cream: '#efe3c4', yellow: '#e0c46c', orange: '#d9894a', brown: '#8a6248',
  red: '#a8503e', maroon: '#7a3b30', pink: '#e0b0a8', blue: '#7d96b0', green: '#7f9a6e',
};

/** building:material → wall colour and facade style. */
export const MATERIALS: Record<string, { wall: string; style: FacadeStyle }> = {
  brick: { wall: '#b0674f', style: 'brick' },
  stone: { wall: '#bdb3a0', style: 'stone' },
  sandstone: { wall: '#cdb48e', style: 'stone' },
  limestone: { wall: '#d4ccb8', style: 'stone' },
  concrete: { wall: '#b8b6b0', style: 'concrete' },
  cement_block: { wall: '#c2bfb7', style: 'concrete' },
  metal: { wall: '#a3a8ad', style: 'concrete' },
  steel: { wall: '#a3a8ad', style: 'concrete' },
  glass: { wall: '#8fa6b8', style: 'glass' },
  plaster: { wall: '#e3dccd', style: 'plain' },
  wood: { wall: '#a7835f', style: 'plain' },
};

/** roof:material → roof colour. */
export const ROOF_MATERIALS: Record<string, string> = {
  metal: '#8d9499', copper: '#6f9f8a', slate: '#5d6670', roof_tiles: '#9a5a45', tar_paper: '#5b5b5b',
  gravel: '#9b978f', concrete: '#a6a39c', asphalt: '#5f5f5f', glass: '#8fa6b8', grass: '#6f8f55',
};

/** Last resort when a building carries no appearance tags. */
export const KIND_LOOKS: Record<BuildingKind, { wall: string; style: FacadeStyle }> = {
  academic: { wall: '#c9b79c', style: 'plain' },
  residential: { wall: '#b5715a', style: 'brick' },
  commercial: { wall: '#9fb0bf', style: 'concrete' },
  religious: { wall: '#a99b86', style: 'stone' },
  other: { wall: '#bdbab2', style: 'plain' },
};

/** Untagged roofs are the wall colour times this. */
export const ROOF_SHADE = 0.72;
export const DEFAULT_TRIM = '#ece6da';
export const DEFAULT_GLASS = '#2f3a48';

/** '#rgb' / '#rrggbb' / a name (case, spaces, '_' and '-' ignored; gray = grey) → '#rrggbb'; anything else → null. */
export function parseColour(value: string): string | null {
  const v = value.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  if (/^#[0-9a-f]{3}$/.test(v)) return `#${v[1]}${v[1]}${v[2]}${v[2]}${v[3]}${v[3]}`;
  const name = v.replace(/[\s_-]+/g, '').replace(/gray/g, 'grey');
  return Object.hasOwn(NAMED_COLOURS, name) ? NAMED_COLOURS[name]! : null;
}
