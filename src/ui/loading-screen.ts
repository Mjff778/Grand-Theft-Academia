/** Centred loading message over the container. Returns a function that removes it. */
export function showLoading(container: HTMLElement, text = 'Loading campus…'): () => void {
  const doc = container.ownerDocument;
  const box = doc.createElement('div');
  box.className = 'loading-screen';
  box.setAttribute('role', 'status');
  box.textContent = text;
  Object.assign(box.style, {
    position: 'fixed',
    inset: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: '#a9cfe8',
    color: '#1d2733',
    font: '600 20px/1.4 system-ui, sans-serif',
    zIndex: '20',
  });
  container.append(box);
  return () => box.remove();
}
