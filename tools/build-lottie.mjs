/**
 * Generates FlagQuest's original Lottie animations into assets/lottie/.
 * Run: node tools/build-lottie.mjs
 *
 * Output is deterministic (seeded), so re-running without edits gives no diff.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../assets/lottie');
const FPS = 60;
const COLORS = {
    blue: '#1a73e8', sky: '#0ea5e9', orange: '#f97316', amber: '#ffb020',
    green: '#22c55e', pink: '#f472b6', white: '#ffffff',
};

// --- Small helpers ---------------------------------------------------------
let seed = 7;
const rand = (min = 0, max = 1) => {
    // mulberry32
    seed = (seed + 0x6d2b79f5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return min + (((n ^ (n >>> 14)) >>> 0) / 4294967296) * (max - min);
};
const pick = (list) => list[Math.floor(rand(0, list.length))];
const round = (n) => Math.round(n * 100) / 100;
const rgba = (hex) => [1, 3, 5].map(i => round(parseInt(hex.slice(i, i + 2), 16) / 255)).concat(1);

const EASE = {
    linear: [0.333, 0.333, 0.667, 0.667],
    out: [0.16, 1, 0.3, 1],
    drag: [0.15, 0.6, 0.45, 1],
    inOut: [0.45, 0, 0.55, 1],
    // Exact quadratic curves, so rising and falling pieces follow real gravity
    rise: [0.333, 0.667, 0.667, 1],
    fall: [0.333, 0, 0.667, 0.333],
};
const still = (k) => ({ a: 0, k });
/** frames: [[time, value, easeToNext], ...] */
const animate = (frames) => ({
    a: 1,
    k: frames.map(([time, value, ease = 'linear'], i) => {
        const s = (Array.isArray(value) ? value : [value]).map(round);
        if (i === frames.length - 1) return { t: round(time), s };
        const [x1, y1, x2, y2] = EASE[ease];
        const fill = (n) => s.map(() => n);
        return { t: round(time), s, o: { x: fill(x1), y: fill(y1) }, i: { x: fill(x2), y: fill(y2) } };
    }),
});

const fill = (hex) => ({ ty: 'fl', c: still(rgba(hex)), o: still(100), r: 1 });
const stroke = (hex, w) => ({ ty: 'st', c: still(rgba(hex)), o: still(100), w: typeof w === 'number' ? still(w) : w, lc: 2, lj: 2 });
const ellipse = (d) => ({ ty: 'el', p: still([0, 0]), s: typeof d === 'number' ? still([d, d]) : d });
const rect = (w, h, r) => ({ ty: 'rc', p: still([0, 0]), s: still([w, h]), r: still(r) });
const star = (outer, inner, points = 5, soft = 12) => ({
    ty: 'sr', sy: 1, pt: still(points), p: still([0, 0]), r: still(0),
    or: still(outer), ir: still(inner), os: still(soft), is: still(soft),
});
const curve = (v, i, o, c) => ({ ty: 'sh', ks: still({ v, i, o, c }) });
const group = (...it) => ({
    ty: 'gr',
    it: [...it, { ty: 'tr', p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), r: still(0), o: still(100) }],
});
const waveFlag = (s) => curve(
    [[-13, -13], [23, -12], [23, 13], [-13, 12]].map(p => p.map(n => n * s)),
    [[0, 0], [-14, 6], [0, 0], [10, -6]].map(p => p.map(n => n * s)),
    [[10, -6], [0, 0], [-14, 6], [0, 0]].map(p => p.map(n => n * s)),
    true,
);

const layer = (nm, shapes, ks, op, ip = 0) => ({
    ddd: 0, ty: 4, nm, sr: 1, ao: 0, bm: 0, st: 0, ip, op, shapes,
    ks: { o: still(100), r: still(0), p: still([0, 0]), a: still([0, 0]), s: still([100, 100]), ...ks },
});
const save = (nm, size, op, layers) => {
    const file = { v: '5.13.0', fr: FPS, ip: 0, op, w: size, h: size, nm, ddd: 0, assets: [], layers: layers.map((l, i) => ({ ...l, ind: i + 1 })) };
    fs.writeFileSync(path.join(OUT, `${nm}.json`), JSON.stringify(file));
    console.log(`${nm}.json: ${layers.length} layers, ${(op / FPS).toFixed(1)}s`);
};

// --- confetti.json: a burst from the centre, then a soft shower ------------
function confettiPiece() {
    const color = pick(['blue', 'sky', 'orange', 'amber', 'green', 'pink']);
    const kind = rand();
    if (kind < 0.42) return group(rect(rand(13, 19), rand(20, 30), 4), fill(COLORS[color]));
    if (kind < 0.62) return group(ellipse(rand(13, 20)), fill(COLORS[color]));
    if (kind < 0.76) return group(star(15, 7), fill(COLORS.amber));
    if (kind < 0.88) {
        return group(
            curve([[-24, 0], [0, 0], [24, 0]], [[0, 0], [-9, -13], [-9, 13]], [[9, -13], [9, 13], [0, 0]], false),
            stroke(COLORS[color], 6),
        );
    }
    // Tiny flags, because this is FlagQuest
    return group(
        group(curve([[-13, -15], [-13, 24]], [[0, 0], [0, 0]], [[0, 0], [0, 0]], false), stroke(COLORS.blue, 4)),
        group(waveFlag(0.75), fill(COLORS.orange)),
    );
}

function confettiLayer(i, { start, x0, x1, y0, apex, y1, riseTime, end }) {
    const flips = Math.max(2, Math.round((end - start) / rand(22, 36)));
    const scale = rand(110, 175);
    const flutter = Array.from({ length: flips + 1 }, (_, n) => [
        start + ((end - start) * n) / flips, [scale, n % 2 ? -scale * 0.55 : scale], 'inOut',
    ]);
    const y = riseTime
        ? [[start, y0, 'rise'], [start + riseTime, apex, 'fall'], [end, y1]]
        : [[start, y0, 'linear'], [end, y1]];
    const spin = rand(0, 360);
    return layer(`piece ${i}`, [confettiPiece()], {
        p: { s: true, x: animate([[start, x0, riseTime ? 'drag' : 'inOut'], [end, x1]]), y: animate(y) },
        r: animate([[start, spin], [end, spin + rand(-520, 520)]]),
        s: animate(flutter),
        o: animate([[start, 100], [end - 26, 100], [end, 0]]),
    }, end, start);
}

function buildConfetti() {
    const length = 210;
    const layers = [];
    for (let i = 0; i < 64; i += 1) {
        const angle = rand(-Math.PI, 0);
        const power = rand(0.45, 1);
        const start = Math.floor(rand(0, 5));
        const x0 = 600 + rand(-20, 20);
        const apex = 520 - Math.abs(Math.sin(angle)) * 320 * power;
        const riseTime = rand(26, 42);
        const end = Math.floor(rand(135, 185));
        layers.push(confettiLayer(i, {
            start, x0, x1: x0 + Math.cos(angle) * 640 * power, y0: 600, apex, y1: rand(1000, 1260), riseTime, end,
        }));
    }
    for (let i = 64; i < 92; i += 1) {
        const start = Math.floor(rand(18, 62));
        const x0 = rand(40, 1160);
        layers.push(confettiLayer(i, {
            start, x0, x1: x0 + rand(-110, 110), y0: -50, y1: rand(900, 1250), end: Math.floor(rand(165, length)),
        }));
    }
    save('confetti', 1200, length, layers);
}

// --- correct_burst.json: a quick ring with flying dots and stars -----------
function buildCorrectBurst() {
    const length = 48;
    const C = 200;
    const layers = [];
    const spokes = 12;
    for (let i = 0; i < spokes; i += 1) {
        const a = (i / spokes) * Math.PI * 2 + 0.2;
        const isStar = i % 3 === 0;
        const reach = isStar ? 172 : 145;
        const at = (r) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
        const color = COLORS[['amber', 'green', 'blue', 'amber', 'orange', 'sky'][i % 6]];
        layers.push(layer(`spark ${i}`, [group(isStar ? star(17, 8) : ellipse(i % 2 ? 13 : 18), fill(color))], {
            p: animate([[2, at(45), 'out'], [40, at(reach)]]),
            r: animate([[2, 0, 'out'], [length, isStar ? 160 : 0]]),
            s: animate([[2, [30, 30], 'out'], [14, [115, 115], 'inOut'], [length - 2, [0, 0]]]),
        }, length, 2));
    }
    layers.push(layer('ring', [group(
        ellipse(animate([[0, [50, 50], 'out'], [34, [300, 300]]])),
        stroke(COLORS.green, animate([[0, 20, 'out'], [34, 0]])),
    )], { p: still([C, C]), o: animate([[0, 90], [34, 0]]) }, 34));
    save('correct_burst', 400, length, layers);
}

// --- stamp_unlock.json: the passport badge thumps down with an ink pulse ---
function buildStampUnlock() {
    const length = 100;
    const C = 200;
    const hit = 14;
    const slam = {
        p: still([C, C]),
        r: animate([[0, 18, 'fall'], [hit, -12]]),
        s: animate([[0, [230, 230], 'fall'], [hit, [90, 90], 'out'], [24, [106, 106], 'inOut'], [36, [100, 100]]]),
        o: animate([[0, 0], [6, 100], [length - 1, 100], [length, 100]]),
    };
    const layers = [
        layer('pole', [group(curve([[-25, -40], [-25, 46]], [[0, 0], [0, 0]], [[0, 0], [0, 0]], false), stroke(COLORS.white, 11))], slam, length),
        layer('flag', [group(waveFlag(1.85), fill(COLORS.amber))], { ...slam, a: still([-2, 12]) }, length),
        layer('inner ring', [group(ellipse(150), stroke(COLORS.white, 5))], slam, length),
        layer('badge', [group(star(102, 93, 18, 60), fill(COLORS.blue))], slam, length),
    ];
    for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2 + 0.3;
        const at = (r) => [C + Math.cos(a) * r, C + Math.sin(a) * r];
        layers.push(layer(`dot ${i}`, [group(ellipse(i % 2 ? 12 : 17), fill(i % 2 ? COLORS.amber : COLORS.orange))], {
            p: animate([[hit, at(90), 'out'], [52, at(180)]]),
            s: animate([[hit, [100, 100], 'inOut'], [54, [0, 0]]]),
        }, 54, hit));
    }
    layers.push(layer('pulse', [group(
        ellipse(animate([[hit, [190, 190], 'out'], [50, [370, 370]]])),
        stroke(COLORS.sky, animate([[hit, 16, 'out'], [50, 0]])),
    )], { p: still([C, C]) }, 50, hit));
    save('stamp_unlock', 400, length, layers);
}

fs.mkdirSync(OUT, { recursive: true });
buildConfetti();
buildCorrectBurst();
buildStampUnlock();
