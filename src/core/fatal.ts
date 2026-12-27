export const WEBGL_MISSING_MESSAGE =
  'Off the Credit needs WebGL 2. Try the latest Chrome, Edge, Firefox or Safari, and make sure hardware acceleration is turned on.';

/**
 * Replace the container's content with a readable error screen. Text is
 * written with textContent only, never innerHTML.
 */
export function renderFatal(container: HTMLElement, error: unknown): void {
  const doc = container.ownerDocument;
  container.replaceChildren();

  const box = doc.createElement('div');
  box.setAttribute('role', 'alert');
  box.className = 'fatal';
  Object.assign(box.style, {
    boxSizing: 'border-box',
    maxWidth: '36rem',
    margin: '15vh auto 0',
    padding: '1.5rem 2rem',
    background: '#ffffff',
    color: '#1d2733',
    borderRadius: '8px',
    font: '16px/1.5 system-ui, sans-serif',
  });

  const title = doc.createElement('h1');
  title.textContent = 'Something went wrong';
  Object.assign(title.style, { margin: '0 0 0.5rem', fontSize: '1.4rem' });

  const message = doc.createElement('p');
  message.textContent = error instanceof Error ? error.message : String(error);
  message.style.margin = '0';

  box.append(title, message);
  container.append(box);
}
