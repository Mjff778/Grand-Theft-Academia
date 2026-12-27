import type { PairLook } from './cecil-south-bays.ts';

export const GREEN = '#2f6b52', PIER = '#8e5440', PIER_SEAM = '#77483a';
export const RED_PAIR: Omit<PairLook, 'tiles' | 'line' | 'edge'> = {
  paint: '#743a3c', seam: '#673336', relief: '#5a2c30', brick: '#5d4338', mortar: '#4f3a32', trim: '#cbccc8', panel: GREEN, scales: '#6b3433', stone: '#a5a69f', frame: '#c9cac6', sill: '#c2c3be', gutter: '#b9bab6',
};
