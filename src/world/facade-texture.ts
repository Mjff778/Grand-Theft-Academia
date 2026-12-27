import { DataArrayTexture, LinearMipmapLinearFilter, LinearFilter, RGBAFormat, RepeatWrapping, SRGBColorSpace, UnsignedByteType } from 'three';
import type { FacadeStyle } from './appearance/palette.ts';

/** Layer number = index. */
export const FACADE_STYLES: readonly FacadeStyle[] = ['blank', 'plain', 'brick', 'stone', 'concrete', 'glass'];
/** Side of one facade tile in pixels. */
export const FACADE_TILE = 64;
/** Metres covered by one tile: bay = width, floor = height. */
export const FACADE_SCALE: Record<FacadeStyle, { bay: number; floor: number }> = {
  blank: { bay: 3.0, floor: 3.8 },
  plain: { bay: 3.0, floor: 3.8 },
  brick: { bay: 2.6, floor: 3.4 },
  stone: { bay: 3.2, floor: 4.2 },
  concrete: { bay: 4.0, floor: 3.6 },
  glass: { bay: 1.5, floor: 3.8 },
};

type Rect = (x0: number, y0: number, x1: number, y1: number, hex: string) => void;

/**
 * Each painter draws with y counted from the top of the tile; the grey tile is multiplied by the vertex colour.
 * Only the wall's overall brightness: building-node-material.ts draws the windows (facade-windows.ts) and the joints, at true
 * scale (wall-surface.ts). Brick and stone are flat greys: the nearest byte to the mean linear brightness of the striped
 * tiles they replace (#e6e6e6 with a #cccccc line every 8th row; #ececec with a #d2d2d2 line every 16th), so the
 * textured wall keeps its brightness.
 */
const PAINTERS: Record<FacadeStyle, (rect: Rect) => void> = {
  blank: (rect) => rect(0, 0, 64, 64, '#ffffff'),
  plain: (rect) => rect(0, 0, 64, 64, '#ffffff'),
  brick: (rect) => rect(0, 0, 64, 64, '#e3e3e3'),
  stone: (rect) => rect(0, 0, 64, 64, '#eaeaea'),
  concrete: (rect) => rect(0, 0, 64, 64, '#f0f0f0'),
  glass: (rect) => {
    rect(0, 0, 64, 64, '#5a6f80');
    rect(0, 0, 2, 64, '#e4e4e4');
    rect(0, 58, 64, 64, '#d0d0d0');
  },
};

/** RGBA for every style, FACADE_TILE² × 4 bytes per layer; row 0 of each layer is the bottom edge of the tile. */
export function rasterizeFacadeLayers(): Uint8Array {
  const layerBytes = FACADE_TILE * FACADE_TILE * 4;
  const out = new Uint8Array(layerBytes * FACADE_STYLES.length);
  FACADE_STYLES.forEach((style, layer) => {
    const topDown = new Uint8Array(layerBytes);
    const rect: Rect = (x0, y0, x1, y1, hex) => {
      const n = Number.parseInt(hex.slice(1), 16);
      const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = (y * FACADE_TILE + x) * 4;
          topDown[i] = r; topDown[i + 1] = g; topDown[i + 2] = b; topDown[i + 3] = 255;
        }
      }
    };
    PAINTERS[style](rect);
    const rowBytes = FACADE_TILE * 4;
    for (let y = 0; y < FACADE_TILE; y++) {
      out.set(topDown.subarray(y * rowBytes, (y + 1) * rowBytes), layer * layerBytes + (FACADE_TILE - 1 - y) * rowBytes);
    }
  });
  return out;
}

/** An sRGB byte as a linear value (what the shader samples from the SRGBColorSpace texture). */
const linear = (byte: number): number => {
  const c = byte / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/**
 * Per style: the mean linear brightness (Rec. 709 luma) of its tile. A wall drawn in a style shows on average
 * its vertex colour × this: "the textured wall" the value tiers take as the wall (spec 5.11).
 */
export const FACADE_MEAN: Record<FacadeStyle, number> = (() => {
  const data = rasterizeFacadeLayers();
  const pixels = FACADE_TILE * FACADE_TILE;
  const out = {} as Record<FacadeStyle, number>;
  FACADE_STYLES.forEach((style, layer) => {
    let sum = 0;
    for (let i = layer * pixels * 4; i < (layer + 1) * pixels * 4; i += 4) {
      sum += 0.2126 * linear(data[i]!) + 0.7152 * linear(data[i + 1]!) + 0.0722 * linear(data[i + 2]!);
    }
    out[style] = sum / pixels;
  });
  return out;
})();

/** One array texture holding every facade style; the shader picks the layer per vertex. */
export function createFacadeTextures(maxAnisotropy: number): DataArrayTexture {
  const texture = new DataArrayTexture(rasterizeFacadeLayers(), FACADE_TILE, FACADE_TILE, FACADE_STYLES.length);
  texture.format = RGBAFormat;
  texture.type = UnsignedByteType;
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}
