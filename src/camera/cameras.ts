import type { CameraController, Cameras } from './api.ts';

/** The register of camera controllers: exactly one drives at a time. */
export class CameraDesk implements Cameras {
  private readonly controllers = new Map<string, CameraController>();
  private readonly before: string[] = [];
  private now: string | null = null;

  get active(): string | null { return this.now; }
  get yaw(): number { return this.driving?.yaw ?? 0; }
  private get driving(): CameraController | undefined { return this.now === null ? undefined : this.controllers.get(this.now); }

  register(id: string, controller: CameraController): void {
    if (this.controllers.has(id)) throw new Error(`There is a camera "${id}" already`);
    this.controllers.set(id, controller);
  }

  activate(id: string): void {
    const next = this.controllers.get(id);
    if (!next) throw new Error(`There is no camera "${id}"`);
    if (id === this.now) return;
    const from = this.now;
    this.now = id;
    next.enter?.(from);
  }

  push(id: string): void {
    if (this.now !== null) this.before.push(this.now);
    this.activate(id);
  }

  pop(): void {
    const id = this.before.pop();
    if (id !== undefined) this.activate(id);
  }

  /** Only the active controller hears of it. */
  frame(frameDt: number): void { this.driving?.frame(frameDt); }
}
