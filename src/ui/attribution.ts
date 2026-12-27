/** Small data-licence line in the bottom-right corner, lines joined with ' · '. */
export function mountAttribution(container: HTMLElement, lines: readonly string[]): void {
  const doc = container.ownerDocument;
  const box = doc.createElement('div');
  box.className = 'attribution';
  box.textContent = lines.join(' · ');
  Object.assign(box.style, {
    position: 'fixed',
    right: '0',
    bottom: '0',
    maxWidth: '100%',
    padding: '2px 8px',
    background: 'rgba(255, 255, 255, 0.65)',
    color: '#1d2733',
    font: '11px/1.4 system-ui, sans-serif',
    borderTopLeftRadius: '4px',
    zIndex: '10',
  });
  container.append(box);
}
