import { Raycaster, Vector2 } from 'three';
import type { Object3D } from 'three';
import { debugHooks } from '../core/debug-hooks.ts';
import { readoutFromInfo } from '../core/render-readout.ts';
import type { GameModule } from '../core/module.ts';
import type { BuildingInfo } from '../world/api.ts';

const REFRESH_SECONDS = 0.5;

/** Frames per second, re-measured each time half a second of frames has accumulated. */
export class FpsMeter {
  private time = 0;
  private frames = 0;
  private value = 0;

  sample(frameDt: number): void {
    this.time += frameDt;
    this.frames++;
    if (this.time >= REFRESH_SECONDS) {
      this.value = this.frames / this.time;
      this.time = 0;
      this.frames = 0;
    }
  }

  get fps(): number {
    return this.value;
  }

  /** Mean frame interval of the last measured window, in ms (0 before the first one). */
  get frameMs(): number {
    return this.value > 0 ? 1000 / this.value : 0;
  }
}

function formatCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 1_000_000) return `${(n / 1000).toFixed(1)}k`;
  return `${(n / 1_000_000).toFixed(1)}M`;
}

export function formatDebugLine(s: {
  fps: number;
  drawCalls: number;
  triangles: number;
  x: number;
  y: number;
  z: number;
  pixelRatio: number;
  /** Drawing buffer in pixels. */
  width: number;
  height: number;
  gpuMs: number | null;
}): string {
  const tris = formatCount(s.triangles);
  const gpu = s.gpuMs === null ? '' : ` · gpu ${s.gpuMs.toFixed(1)} ms`;
  return `${Math.round(s.fps)} fps · ${s.drawCalls} draws · ${tris} tris · x ${Math.round(s.x)} y ${Math.round(s.y)} z ${Math.round(s.z)} · ×${Number(s.pixelRatio.toFixed(2))} · ${s.width}×${s.height}${gpu}`;
}

export function formatBuildingLine(b: { id: string; name: string | null; look: { wall: string; source: string } } | null): string {
  if (!b) return 'No building here';
  return `${b.name ?? 'Unnamed building'} (${b.id}) · wall ${b.look.wall} from ${b.look.source}`;
}

/** How far past the hit surface the probe point is moved, so it lands inside the footprint. */
const INSPECT_DEPTH = 0.3;

/** Top-left read-out of fps, draw calls, triangles and camera position; toggled with the ` key.
 * While it is shown, I names the building at the screen centre on a second line. */
export function debugOverlayModule(): GameModule {
  const meter = new FpsMeter();
  let sinceRefresh = 0;
  let toggle: () => void = () => {};
  let onFrame: (frameDt: number) => void = () => {};
  let pressed: () => boolean = () => false;
  let inspectPressed: () => boolean = () => false;
  let inspect: () => void = () => {};
  let isShown: () => boolean = () => false;

  return {
    id: 'debug-overlay',
    init({ input, stage, services }) {
      input.bind('toggleDebug', ['Backquote']);
      input.bind('inspect', ['KeyI']);
      debugHooks.fps = () => meter.fps;
      /** Last GPU time from Stage.gpuMs(); stays null without gpuTiming, when nothing is asked for. */
      let gpuMs: number | null = null;
      let gpuPending = false;
      const readout = () => {
        const canvas = stage.renderer.domElement;
        // The draw and triangle counts come from the stage's snapshot: renderer.info is already zeroed when frame() runs.
        const { memory } = stage.renderer.info;
        return readoutFromInfo({ render: stage.renderCounts, memory }, stage.backend, meter.fps, {
          pixelRatio: stage.pixelRatio,
          width: canvas.width,
          height: canvas.height,
          frameMs: meter.frameMs,
          gpuMs,
        });
      };
      debugHooks.render = readout;

      const doc = stage.renderer.domElement.ownerDocument;
      const panel = doc.createElement('div');
      panel.className = 'debug-overlay';
      Object.assign(panel.style, {
        position: 'fixed',
        top: '8px',
        left: '8px',
        padding: '4px 8px',
        background: 'rgba(0, 0, 0, 0.6)',
        color: '#ffffff',
        font: '12px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        whiteSpace: 'pre',
        pointerEvents: 'none',
        zIndex: '10',
        display: 'none',
      });
      doc.body.append(panel);

      /** Second line: the last inspection result, kept until the next I or until the panel closes. */
      let inspected: string | null = null;
      const raycaster = new Raycaster();
      // A full body a little way off is on a layer of its own (src/world/building-blocks.ts).
      raycaster.layers.enableAll();
      const centre = new Vector2(0, 0);

      const refresh = (): void => {
        // Per-frame draw calls (render.drawCalls; render.calls counts since start).
        const { drawCalls, triangles, pixelRatio, width, height } = readout();
        const p = stage.camera.position;
        const line = formatDebugLine({ fps: meter.fps, drawCalls, triangles, x: p.x, y: p.y, z: p.z, pixelRatio, width, height, gpuMs });
        panel.textContent = inspected === null ? line : `${line}\n${inspected}`;
      };
      const buildingAtCentre = (): BuildingInfo | null => {
        const targets: Object3D[] = [];
        stage.scene.traverse((o) => { if (o.name.startsWith('buildings ')) targets.push(o); });
        raycaster.setFromCamera(centre, stage.camera);
        const hit = raycaster.intersectObjects(targets, false)[0];
        if (!hit) return null;
        const p = hit.point.clone().addScaledVector(raycaster.ray.direction, INSPECT_DEPTH);
        return services.get('world').buildingAt(p.x, p.z);
      };
      pressed = () => input.wasPressed('toggleDebug');
      inspectPressed = () => input.wasPressed('inspect');
      inspect = () => {
        inspected = services.has('world') ? formatBuildingLine(buildingAtCentre()) : 'No world loaded';
        refresh();
      };
      toggle = () => {
        const show = panel.style.display === 'none';
        panel.style.display = show ? 'block' : 'none';
        inspected = null;
        if (show) refresh();
      };
      isShown = () => panel.style.display !== 'none';
      onFrame = (frameDt) => {
        meter.sample(frameDt);
        sinceRefresh += frameDt;
        if (sinceRefresh >= REFRESH_SECONDS) {
          sinceRefresh = 0;
          if (stage.gpuTiming && !gpuPending) {
            gpuPending = true;
            void stage.gpuMs().then((ms) => { if (ms !== null) gpuMs = ms; }).finally(() => { gpuPending = false; });
          }
          if (panel.style.display !== 'none') refresh();
        }
      };
    },
    update() {
      if (pressed()) toggle();
      else if (inspectPressed() && isShown()) inspect();
    },
    frame(frameDt) {
      onFrame(frameDt);
    },
  };
}
