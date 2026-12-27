import { Color, PerspectiveCamera, Scene, type Camera } from 'three';
import { WebGPURenderer, type RenderPipeline } from 'three/webgpu';
import { WEBGL_MISSING_MESSAGE } from './fatal.ts';
import type { RenderBackend, RenderCounts } from './render-readout.ts';

export const SKY_COLOR = 0xa9cfe8;

export interface StageOptions {
  /** Ask for GPU timestamps (WebGPU 'timestamp-query'); ignored where unsupported. */
  trackTimestamp?: boolean;
  /** MSAA on the canvas (default true). False when post-processing does the anti-aliasing (TRAA needs MSAA off). */
  antialias?: boolean;
}

/** Builds the post-processing pipeline that draws `scene` through `camera` (src/render/post.ts). */
export type PostFactory = (renderer: WebGPURenderer, scene: Scene, camera: Camera) => RenderPipeline;

/** The pixel ratio to draw at: the device's (1 when it reports none), at most `cap`, at least 0.5. */
export function effectivePixelRatio(devicePixelRatio: number, cap: number): number {
  return Math.max(0.5, Math.min(devicePixelRatio || 1, cap));
}

/** Pixel ratio cap used until setMaxPixelRatio is called. */
const DEFAULT_MAX_PIXEL_RATIO = 2;

/** Renderer, scene and the camera currently used to draw, sized to a container. */
export class Stage {
  readonly renderer: WebGPURenderer;
  readonly scene: Scene;
  /** The camera used for rendering; a camera module may replace it. */
  camera: PerspectiveCamera;

  private readonly container: HTMLElement;
  private readonly trackTimestamp: boolean;
  private maxPixelRatio = DEFAULT_MAX_PIXEL_RATIO;
  private readonly resizeObserver: ResizeObserver;
  private postFactory: PostFactory | null = null;
  private pipeline: RenderPipeline | null = null;
  /** The camera the current pipeline was built with. */
  private pipelineCamera: Camera | null = null;

  /**
   * Needs WebGPU, or WebGL 2 as the WebGPURenderer's fallback.
   * Throws `new Error(WEBGL_MISSING_MESSAGE)` when neither is available.
   */
  constructor(container: HTMLElement, options: StageOptions = {}) {
    if (!hasWebGPU() && !hasWebGL2(container.ownerDocument)) throw new Error(WEBGL_MISSING_MESSAGE);
    this.container = container;
    this.trackTimestamp = options.trackTimestamp === true;

    try {
      this.renderer = new WebGPURenderer({ antialias: options.antialias ?? true, powerPreference: 'high-performance', trackTimestamp: this.trackTimestamp });
    } catch (cause) {
      throw new Error(WEBGL_MISSING_MESSAGE, { cause });
    }
    this.renderer.setPixelRatio(effectivePixelRatio(globalThis.devicePixelRatio, this.maxPixelRatio));
    const canvas = this.renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.append(canvas);

    this.scene = new Scene();
    this.scene.background = new Color(SKY_COLOR);
    this.camera = new PerspectiveCamera(60, 1, 0.3, 5000);

    this.resize();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
  }

  /** Must be awaited before the first render. */
  async init(): Promise<void> {
    try {
      await this.renderer.init();
    } catch (cause) {
      // navigator.gpu can exist without an adapter, and the WebGL 2 probe was skipped then: say what is missing.
      throw new Error(WEBGL_MISSING_MESSAGE, { cause });
    }
    // The observer may have fired before the backend existed; size the canvas again now that it does.
    this.resize();
  }

  /** 'webgpu' or 'webgl2' (the WebGPURenderer's fallback backend); valid after init. */
  get backend(): RenderBackend {
    // Backend's typings lack the flag; WebGPUBackend sets isWebGPUBackend, the WebGL 2 fallback sets isWebGLBackend.
    const backend = this.renderer.backend;
    return 'isWebGPUBackend' in backend && backend.isWebGPUBackend === true ? 'webgpu' : 'webgl2';
  }

  /** The pixel ratio the canvas is drawn at (the device's, capped). */
  get pixelRatio(): number {
    return this.renderer.getPixelRatio();
  }

  /** Caps the pixel ratio (default 2, as before) and resizes the canvas now. */
  setMaxPixelRatio(cap: number): void {
    this.maxPixelRatio = cap;
    this.renderer.setPixelRatio(effectivePixelRatio(globalThis.devicePixelRatio, cap));
    this.resize();
  }

  /** True when GPU timestamps were asked for and the backend has them. Valid after init. */
  get gpuTiming(): boolean {
    // Backend's typings lack the flag; r187's WebGPUBackend clears it when the adapter has no 'timestamp-query'.
    const backend = this.renderer.backend;
    return this.trackTimestamp && 'trackTimestamp' in backend && backend.trackTimestamp === true;
  }

  /** The GPU time of the frames rendered since the last call, in ms; null without gpuTiming. */
  async gpuMs(): Promise<number | null> {
    if (!this.gpuTiming) return null;
    const ms = await this.renderer.resolveTimestampsAsync('render');
    return ms ?? null;
  }

  maxAnisotropy(): number {
    return this.renderer.getMaxAnisotropy();
  }

  /**
   * The main render's draw calls and triangles. The renderer zeroes `info` in its own animation frame, before the
   * game loop's next callback, so the read-out (which runs inside that callback, before render) cannot read `info`.
   */
  readonly renderCounts: RenderCounts = { drawCalls: 0, triangles: 0 };

  /**
   * Renders through the pipeline the factory builds; null renders directly. The pipeline is (re)built on the next
   * render when the factory or stage.camera changed; the old one is disposed.
   */
  setPost(factory: PostFactory | null): void {
    if (factory === this.postFactory) return;
    this.postFactory = factory;
    this.disposePipeline();
  }

  render(): void {
    if (this.postFactory) {
      if (this.pipeline === null || this.pipelineCamera !== this.camera) {
        this.disposePipeline();
        this.pipeline = this.postFactory(this.renderer, this.scene, this.camera);
        this.pipelineCamera = this.camera;
      }
      this.pipeline.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
    this.snapshotRenderCounts();
  }

  private disposePipeline(): void {
    this.pipeline?.dispose();
    this.pipeline = null;
    this.pipelineCamera = null;
  }

  /** Copies the counts out of `info`; called right after the main render (the pipeline's, which includes its scene pass). */
  private snapshotRenderCounts(): void {
    const { drawCalls, triangles } = this.renderer.info.render;
    this.renderCounts.drawCalls = drawCalls;
    this.renderCounts.triangles = triangles;
  }

  dispose(): void {
    this.disposePipeline();
    this.resizeObserver.disconnect();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private resize(): void {
    const width = Math.max(1, this.container.clientWidth);
    const height = Math.max(1, this.container.clientHeight);
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }
}

/** True when the browser exposes WebGPU; the adapter itself is requested by renderer.init(). */
function hasWebGPU(): boolean {
  return typeof navigator !== 'undefined' && 'gpu' in navigator && navigator.gpu != null;
}

/** Probe with a throwaway canvas; null or an exception both mean "no WebGL 2". */
function hasWebGL2(doc: Document): boolean {
  try {
    const gl = doc.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
