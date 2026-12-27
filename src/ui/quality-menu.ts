import { QUALITY_TIERS, type QualityStore, type QualityTier } from '../core/quality.ts';
import type { GameModule } from '../core/module.ts';

const LABELS: Readonly<Record<QualityTier, string>> = {
  low: 'Quality: Low',
  mid: 'Quality: Medium',
  high: 'Quality: High',
  ultra: 'Quality: Ultra',
};

/** window.localStorage, or null where reading it throws (blocked storage, some privacy modes). */
export function safeLocalStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * A <select> top right ('Quality: Low / Medium / High / Ultra'), bound to the store; returns a function that removes it.
 * `right` moves it left of the page edge (the labs keep a side panel there).
 */
export function mountQualityMenu(doc: Document, store: QualityStore, right = '8px'): () => void {
  const select = doc.createElement('select');
  select.className = 'quality-menu';
  select.setAttribute('aria-label', 'Quality');
  Object.assign(select.style, {
    position: 'fixed',
    top: '8px',
    right,
    padding: '2px 4px',
    background: 'rgba(0, 0, 0, 0.6)',
    color: '#ffffff',
    border: '1px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '4px',
    font: '12px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
    pointerEvents: 'auto',
    zIndex: '10',
  });
  for (const tier of QUALITY_TIERS) {
    const option = doc.createElement('option');
    option.value = tier;
    option.textContent = LABELS[tier];
    select.append(option);
  }
  const unsubscribe = store.subscribe((tier) => { select.value = tier; });
  select.addEventListener('change', () => {
    const tier = QUALITY_TIERS.find((t) => t === select.value);
    // Let go of the focus, so the keyboard goes back to the game.
    select.blur();
    if (tier) store.set(tier);
  });
  doc.body.append(select);
  return () => {
    unsubscribe();
    select.remove();
  };
}

/** Game module: provides the `quality` service and mounts the menu. The render module applies the tier to the stage. */
export function qualityModule(store: QualityStore): GameModule {
  return {
    id: 'quality',
    init({ stage, services }) {
      services.provide('quality', store);
      mountQualityMenu(stage.renderer.domElement.ownerDocument, store);
    },
  };
}
