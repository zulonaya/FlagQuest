const FILES = {
    confetti: './assets/lottie/confetti.json',
    correct_burst: './assets/lottie/correct_burst.json',
    stamp_unlock: './assets/lottie/stamp_unlock.json',
};
const STAMP_VISIBLE_MS = 2600;

const cache = new Map();
const running = new Set();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function loadData(name) {
    if (!cache.has(name)) {
        cache.set(name, fetch(FILES[name]).then(res => (res.ok ? res.json() : null)).catch(() => null));
    }
    return cache.get(name);
}

/** Fetches the animation files so they start without a delay. */
export function preloadAnimations() {
    if (window.lottie && !reducedMotion.matches) Object.keys(FILES).forEach(loadData);
}

/**
 * Plays an animation once. Resolves to null if it can't run (no lottie-web, a
 * missing file, or the player prefers reduced motion), so callers can fall back.
 */
async function play(name, container, options = {}) {
    if (!window.lottie || reducedMotion.matches) return null;
    const data = await loadData(name);
    if (!data || !container.isConnected) return null;
    try {
        return window.lottie.loadAnimation({
            container,
            renderer: 'svg',
            loop: false,
            autoplay: true,
            animationData: structuredClone(data), // lottie-web modifies what it is given
            ...options,
        });
    } catch {
        return null;
    }
}

async function playEffect(name, className, parent, options) {
    const box = document.createElement('div');
    box.className = `fx ${className}`;
    box.dataset.layerIgnore = '';
    box.setAttribute('aria-hidden', 'true');
    parent.appendChild(box);

    let animation = null;
    const effect = {
        stop() {
            running.delete(effect);
            animation?.destroy();
            box.remove();
        },
    };
    running.add(effect);
    animation = await play(name, box, options);
    if (animation) animation.addEventListener('complete', effect.stop);
    else effect.stop();
}

/** Full-screen confetti. Drawn on one canvas so many pieces stay smooth. */
export function playConfetti() {
    return playEffect('confetti', 'fx-confetti', document.body, {
        renderer: 'canvas',
        rendererSettings: { preserveAspectRatio: 'xMidYMid slice', clearCanvas: true },
    });
}

/** A quick sparkle centred on an element. Living inside it, it follows any scrolling. */
export function playCorrectBurst(target) {
    return playEffect('correct_burst', 'fx-burst', target);
}

let stampTimer = 0;
let stampAnimation = null;

/** Announces a new passport stamp without interrupting the quiz. */
export async function showStampToast({ title, country }) {
    hideStampToast();
    const toast = document.getElementById('stamp-toast');
    const art = document.getElementById('stamp-toast-art');
    document.getElementById('stamp-toast-title').textContent = title;
    document.getElementById('stamp-toast-country').textContent = country;
    toast.classList.add('is-visible');
    stampTimer = setTimeout(hideStampToast, STAMP_VISIBLE_MS);

    const thisStamp = stampTimer;
    const animation = await play('stamp_unlock', art);
    if (!animation) return; // the still badge underneath stays visible
    if (thisStamp !== stampTimer) return animation.destroy();
    stampAnimation = animation;
    art.classList.add('is-animated');
}

export function hideStampToast() {
    clearTimeout(stampTimer);
    stampTimer = 0;
    stampAnimation?.destroy();
    stampAnimation = null;
    document.getElementById('stamp-toast-art').classList.remove('is-animated');
    document.getElementById('stamp-toast').classList.remove('is-visible');
}

export function stopAnimations() {
    [...running].forEach(effect => effect.stop());
    hideStampToast();
}

export const scrollBehavior = () => (reducedMotion.matches ? 'auto' : 'smooth');
