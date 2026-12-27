import type { GameModule } from '../core/module.ts';
import type { LocalDateTime } from '../environment/api.ts';

const REFRESH_SECONDS = 0.25;

/** "2026-09-15 14:05 · sun +41.3°": the clock's time (seconds dropped) and the sun's altitude. */
export function formatTimeLine(t: LocalDateTime, sunAltitude: number): string {
  const minute = Math.floor(t.minute);
  const hh = String(Math.floor(minute / 60)).padStart(2, '0');
  const mm = String(minute % 60).padStart(2, '0');
  const date = `${t.year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`;
  const sign = sunAltitude >= 0 ? '+' : '−';
  return `${date} ${hh}:${mm} · sun ${sign}${Math.abs(sunAltitude).toFixed(1)}°`;
}

/**
 * Bottom-left time panel toggled with T: a 0–1440 time-of-day slider, a "Pause clock" box and the time with the sun's
 * altitude. Plain DOM; it only talks to the environment service. Press Esc to free the pointer before using it.
 */
export function timeDebugModule(): GameModule {
  let pressed: () => boolean = () => false;
  let toggle: () => void = () => {};
  let onFrame: (frameDt: number) => void = () => {};

  return {
    id: 'time-debug',
    init({ input, stage, services }) {
      input.bind('toggleTimeDebug', ['KeyT']);
      pressed = () => input.wasPressed('toggleTimeDebug');

      const doc = stage.renderer.domElement.ownerDocument;
      const panel = doc.createElement('div');
      panel.className = 'time-debug';
      Object.assign(panel.style, {
        position: 'fixed',
        bottom: '8px',
        left: '8px',
        width: '280px',
        padding: '6px 8px',
        background: 'rgba(0, 0, 0, 0.6)',
        color: '#ffffff',
        font: '12px/1.4 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
        pointerEvents: 'auto',
        zIndex: '10',
        display: 'none',
      });

      const readout = doc.createElement('div');
      const slider = doc.createElement('input');
      slider.type = 'range';
      slider.min = '0';
      slider.max = '1440';
      slider.step = '1';
      slider.setAttribute('aria-label', 'Time of day');
      Object.assign(slider.style, { width: '100%', margin: '4px 0' });
      const label = doc.createElement('label');
      const pause = doc.createElement('input');
      pause.type = 'checkbox';
      label.append(pause, ' Pause clock');
      panel.append(readout, slider, label);
      doc.body.append(panel);

      let dragging = false;
      const refresh = (): void => {
        const env = services.get('environment');
        const t = env.now();
        readout.textContent = formatTimeLine(t, env.sun().altitude);
        if (!dragging) slider.value = String(Math.floor(t.minute));
        pause.checked = env.paused;
      };
      // The drag can end anywhere on the page, so the release is listened for on the window.
      const endDrag = (): void => { dragging = false; };
      slider.addEventListener('pointerdown', () => { dragging = true; });
      const win = doc.defaultView;
      win?.addEventListener('pointerup', endDrag);
      win?.addEventListener('pointercancel', endDrag);
      slider.addEventListener('input', () => {
        services.get('environment').setMinute(Number(slider.value));
        refresh();
      });
      // Let go of the focus after a change, so the keyboard goes back to the game and T keeps toggling the panel.
      slider.addEventListener('change', () => slider.blur());
      pause.addEventListener('change', () => {
        services.get('environment').setPaused(pause.checked);
        pause.blur();
      });

      let sinceRefresh = 0;
      toggle = () => {
        const show = panel.style.display === 'none';
        panel.style.display = show ? 'block' : 'none';
        if (show) refresh();
      };
      onFrame = (frameDt) => {
        sinceRefresh += frameDt;
        if (sinceRefresh >= REFRESH_SECONDS) {
          sinceRefresh = 0;
          if (panel.style.display !== 'none') refresh();
        }
      };
    },
    update() {
      if (pressed()) toggle();
    },
    frame(frameDt) {
      onFrame(frameDt);
    },
  };
}
