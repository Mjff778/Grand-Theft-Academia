import type { EventBus } from './events.ts';
import type { Input } from './input.ts';
import type { ServiceRegistry } from './services.ts';
import type { Stage } from './stage.ts';

/** What core hands to every module at init. */
export interface CoreContext {
  readonly events: EventBus;
  readonly services: ServiceRegistry;
  readonly input: Input;
  readonly stage: Stage;
}

/** One feature module. Modules talk to each other only through events and services. */
export interface GameModule {
  readonly id: string;
  init(ctx: CoreContext): void | Promise<void>;
  /** Once per fixed step. Edge checks such as `input.wasPressed()` go here. */
  update?(step: number): void;
  /** Once per rendered frame, before the stage renders. */
  frame?(frameDt: number, alpha: number): void;
}

/**
 * Initialise modules one after another, in array order. Duplicate ids are
 * rejected before any module starts; a failing init is rethrown with the
 * module's id in the message.
 */
export async function initModules(modules: readonly GameModule[], ctx: CoreContext): Promise<void> {
  const seen = new Set<string>();
  for (const { id } of modules) {
    if (seen.has(id)) throw new Error(`Duplicate module id "${id}"`);
    seen.add(id);
  }
  for (const module of modules) {
    try {
      await module.init(ctx);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      throw new Error(`Module "${module.id}" failed to start: ${message}`, { cause });
    }
  }
}
