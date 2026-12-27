/**
 * Service map shared by every module. Modules add their own services with
 * declaration merging, so core never has to know about them:
 *
 *   declare module '../core/services.ts' {
 *     interface Services { world: WorldQuery }
 *   }
 */
export interface Services {}

/** Typed registry: one implementation per service key. */
export class ServiceRegistry {
  private readonly impls = new Map<keyof Services, unknown>();

  provide<K extends keyof Services>(key: K, impl: Services[K]): void {
    if (this.impls.has(key)) throw new Error(`Service "${String(key)}" already provided`);
    this.impls.set(key, impl);
  }

  get<K extends keyof Services>(key: K): Services[K] {
    if (!this.impls.has(key)) throw new Error(`Service "${String(key)}" not provided`);
    return this.impls.get(key) as Services[K];
  }

  has(key: keyof Services): boolean {
    return this.impls.has(key);
  }
}
