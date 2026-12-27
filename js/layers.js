/**
 * Full-screen layers (modals and the quiz). While one is open, the page behind
 * it can't scroll or receive focus; closing it returns focus to where it was.
 * Elements marked data-layer-ignore (toasts, effects) stay active throughout.
 */
let current = null;

export function openLayer(el, { onEscape, focus } = {}) {
    if (current) closeLayer(current.el);
    const opener = document.activeElement;
    const inerted = [...document.body.children].filter(
        node => node !== el && !node.inert && !('layerIgnore' in node.dataset)
    );
    inerted.forEach(node => { node.inert = true; });
    document.body.style.overflow = 'hidden';
    el.classList.remove('hidden');
    current = { el, opener, inerted, onEscape };
    focus?.focus({ preventScroll: true });
}

export function closeLayer(el) {
    el.classList.add('hidden');
    if (current?.el !== el) return;
    const { opener, inerted } = current;
    current = null;
    inerted.forEach(node => { node.inert = false; });
    document.body.style.overflow = '';
    if (opener?.isConnected) opener.focus({ preventScroll: true });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') current?.onEscape?.();
});
