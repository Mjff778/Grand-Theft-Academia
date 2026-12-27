/**
 * Event map shared by every module. Modules add their own events with
 * declaration merging, so core never has to know about them:
 *
 *   declare module '../core/events.ts' {
 *     interface GameEvents { 'mission:complete': { id: string } }
 *   }
 */
export interface GameEvents {}

export type Unsubscribe = () => void;

interface Subscription {
  readonly handler: (payload: never) => void;
  active: boolean;
}

/**
 * Typed publish/subscribe bus.
 *
 * - Handlers run in subscription order.
 * - A handler added during an emit is not called for that emit.
 * - A handler removed during an emit is not called if it has not run yet.
 * - A handler that throws is logged with `console.error('[events]', type, err)`;
 *   the remaining handlers still run.
 */
export class EventBus {
  private readonly subscriptions = new Map<keyof GameEvents, Set<Subscription>>();

  on<K extends keyof GameEvents>(type: K, handler: (payload: GameEvents[K]) => void): Unsubscribe {
    let set = this.subscriptions.get(type);
    if (!set) {
      set = new Set();
      this.subscriptions.set(type, set);
    }
    const sub: Subscription = { handler, active: true };
    set.add(sub);
    return () => {
      sub.active = false;
      const current = this.subscriptions.get(type);
      if (!current) return;
      current.delete(sub);
      if (current.size === 0) this.subscriptions.delete(type);
    };
  }

  once<K extends keyof GameEvents>(type: K, handler: (payload: GameEvents[K]) => void): Unsubscribe {
    const off = this.on(type, (payload) => {
      off();
      handler(payload);
    });
    return off;
  }

  emit<K extends keyof GameEvents>(type: K, payload: GameEvents[K]): void {
    const set = this.subscriptions.get(type);
    if (!set) return;
    for (const sub of [...set]) {
      if (!sub.active) continue;
      try {
        (sub.handler as (payload: GameEvents[K]) => void)(payload);
      } catch (err) {
        console.error('[events]', type, err);
      }
    }
  }
}
