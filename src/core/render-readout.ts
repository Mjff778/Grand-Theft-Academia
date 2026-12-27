export type RenderBackend = 'webgpu' | 'webgl2';

export interface RenderReadout {
  backend: RenderBackend;
  drawCalls: number;
  triangles: number;
  geometries: number;
  textures: number;
  fps: number;
  pixelRatio: number;
  /** Drawing buffer in pixels. */
  width: number;
  height: number;
  /** Mean frame interval over the FPS meter's last measured window, in ms. */
  frameMs: number;
  /** Last value from Stage.gpuMs(), null when not measured. */
  gpuMs: number | null;
}

/** What the read-out takes besides the renderer info: the stage's size and the timings. */
export interface ReadoutExtra {
  pixelRatio: number;
  width: number;
  height: number;
  frameMs: number;
  gpuMs: number | null;
}

/** The per-frame counts the read-out shows. */
export interface RenderCounts {
  drawCalls: number;
  triangles: number;
}

/** The part of the renderer's `info` the read-out needs. */
export type InfoLike = {
  render: { drawCalls: number; triangles: number };
  memory: { geometries: number; textures: number };
};

/** Reads the node renderer's Info: render.drawCalls is the per-frame count (render.calls is cumulative since start, so it is not used). */
export function readoutFromInfo(info: InfoLike, backend: RenderBackend, fps: number, extra: ReadoutExtra): RenderReadout {
  return {
    backend,
    drawCalls: info.render.drawCalls,
    triangles: info.render.triangles,
    geometries: info.memory.geometries,
    textures: info.memory.textures,
    fps,
    pixelRatio: extra.pixelRatio,
    width: extra.width,
    height: extra.height,
    frameMs: extra.frameMs,
    gpuMs: extra.gpuMs,
  };
}
