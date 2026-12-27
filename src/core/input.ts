/**
 * Maps physical keys (KeyboardEvent.code, so layout-independent) to named
 * actions, and collects mouse movement while the pointer is locked.
 *
 * Convention: edge checks such as `wasPressed()` belong in a module's
 * `update()`, never in `frame()`. The game calls `endStep()` after every
 * fixed step, which clears the edges before `frame()` runs, so a `frame()`
 * check would miss them.
 */
export class Input {
  private readonly bindings = new Map<string, readonly string[]>();
  private readonly downCodes = new Set<string>();
  private readonly pressed = new Set<string>();
  private mouseDx = 0;
  private mouseDy = 0;
  private lockElement: HTMLElement | null = null;

  /** Bind an action to key codes such as 'KeyW'. Binding an action again replaces its keys. */
  bind(action: string, codes: readonly string[]): void {
    this.bindings.set(action, [...codes]);
  }

  /** Feed one key change. `repeat` marks OS auto-repeat, which never counts as a new press. */
  handleKey(code: string, down: boolean, repeat = false): void {
    if (!down) {
      this.downCodes.delete(code);
      return;
    }
    if (this.downCodes.has(code)) return;
    const wasDown = this.actionsFor(code).filter((a) => this.isDown(a));
    this.downCodes.add(code);
    if (repeat) return;
    for (const action of this.actionsFor(code)) {
      if (!wasDown.includes(action)) this.pressed.add(action);
    }
  }

  /** Treat every key as released (window blur, hidden tab). */
  releaseAll(): void {
    this.downCodes.clear();
  }

  addMouseDelta(dx: number, dy: number): void {
    this.mouseDx += dx;
    this.mouseDy += dy;
  }

  isDown(action: string): boolean {
    const codes = this.bindings.get(action);
    return codes !== undefined && codes.some((c) => this.downCodes.has(c));
  }

  /** True from the key press until the next `endStep()`. Check it only in `update()`. */
  wasPressed(action: string): boolean {
    return this.pressed.has(action);
  }

  /** Mouse movement since the last call; resets it to zero. */
  consumeMouseDelta(): { dx: number; dy: number } {
    const delta = { dx: this.mouseDx, dy: this.mouseDy };
    this.mouseDx = 0;
    this.mouseDy = 0;
    return delta;
  }

  /** Called by the game after every fixed step. */
  endStep(): void {
    this.pressed.clear();
  }

  get pointerLocked(): boolean {
    return this.lockElement !== null && this.lockElement.ownerDocument.pointerLockElement === this.lockElement;
  }

  /**
   * Listen to the browser. Clicking `lockElement` requests pointer lock;
   * mouse movement only counts while it is locked. Returns a function that
   * removes every listener.
   */
  attach(target: Window, lockElement: HTMLElement): () => void {
    const doc = target.document;
    this.lockElement = lockElement;

    const onKeyDown = (e: KeyboardEvent): void => {
      if (isEditable(e.target)) return;
      // Leave browser and OS shortcuts alone. macOS never sends keyup for a
      // key released while Cmd is held, so recording Cmd+S would leave S stuck.
      if (e.metaKey) return;
      if (e.ctrlKey && !CONTROL_CODES.has(e.code)) return;
      if (this.isBound(e.code)) e.preventDefault();
      this.handleKey(e.code, true, e.repeat);
    };
    // Releases are always applied, even inside a text field, so a key that
    // went down before focus moved into the field cannot get stuck.
    const onKeyUp = (e: KeyboardEvent): void => {
      if (!isEditable(e.target) && this.isBound(e.code)) e.preventDefault();
      // Keys released while Cmd was held never reported their keyup.
      if (META_CODES.has(e.code)) this.releaseAll();
      else this.handleKey(e.code, false);
    };
    const onBlur = (): void => this.releaseAll();
    const onVisibility = (): void => {
      if (doc.visibilityState === 'hidden') this.releaseAll();
    };
    const onClick = (): void => {
      if (doc.pointerLockElement === lockElement) return;
      // requestPointerLock returns a promise in current browsers and rejects
      // when the browser refuses (e.g. right after the user pressed Esc).
      Promise.resolve(lockElement.requestPointerLock?.()).catch(() => {});
    };
    const onMouseMove = (e: MouseEvent): void => {
      if (doc.pointerLockElement === lockElement) this.addMouseDelta(e.movementX, e.movementY);
    };

    target.addEventListener('keydown', onKeyDown);
    target.addEventListener('keyup', onKeyUp);
    target.addEventListener('blur', onBlur);
    doc.addEventListener('visibilitychange', onVisibility);
    lockElement.addEventListener('click', onClick);
    doc.addEventListener('mousemove', onMouseMove);

    return () => {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('blur', onBlur);
      doc.removeEventListener('visibilitychange', onVisibility);
      lockElement.removeEventListener('click', onClick);
      doc.removeEventListener('mousemove', onMouseMove);
      if (this.lockElement === lockElement) this.lockElement = null;
    };
  }

  private actionsFor(code: string): string[] {
    const actions: string[] = [];
    for (const [action, codes] of this.bindings) if (codes.includes(code)) actions.push(action);
    return actions;
  }

  private isBound(code: string): boolean {
    for (const codes of this.bindings.values()) if (codes.includes(code)) return true;
    return false;
  }
}

const META_CODES = new Set(['MetaLeft', 'MetaRight', 'OSLeft', 'OSRight']);
const CONTROL_CODES = new Set(['ControlLeft', 'ControlRight']);

function isEditable(target: EventTarget | null): boolean {
  const el = target as Partial<HTMLElement> | null;
  if (!el || typeof el.tagName !== 'string') return false;
  return el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable === true;
}
