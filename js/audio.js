import { load, save } from './storage.js';

const STORAGE_KEY = 'flagquest_muted';

// gain evens out loudness between files; offset skips silence at the start
const SFX = {
    tap: { src: './assets/audio/sfx/tap.mp3', gain: 0.55, offset: 0.01 },
    correct: { src: './assets/audio/sfx/correct.mp3', gain: 1.8 },
    wrong: { src: './assets/audio/sfx/wrong.mp3', gain: 0.7, offset: 0.05 },
    flag_reveal: { src: './assets/audio/sfx/flag_reveal.mp3', gain: 0.9, offset: 0.17 },
    passport_stamp: { src: './assets/audio/sfx/passport_stamp.mp3', gain: 0.9, offset: 0.07 },
    fanfare: { src: './assets/audio/sfx/fanfare.mp3', gain: 0.8 },
    complete_soft: { src: './assets/audio/sfx/complete_soft.mp3', gain: 2.4, offset: 0.1 },
};
const MUSIC = {
    explore: './assets/audio/music/bgm_explore.mp3',
    quiz: './assets/audio/music/bgm_quiz.mp3',
};
const MUSIC_GAIN = 0.13;
const DUCKED_GAIN = 0.03;
const FADE_SECONDS = 0.5;
const MAX_LATENESS_MS = 400;
const UNLOCK_EVENTS = ['pointerup', 'touchend', 'click', 'keydown'];

/**
 * Sound effects and background music. Everything here fails silently: a missing
 * file, a blocked autoplay or an unsupported browser simply means no sound.
 */
export class AudioManager {
    constructor() {
        this.muted = load(STORAGE_KEY, false) === true;
        this.context = null;
        this.files = new Map();
        this.buffers = new Map();
        this.tracks = new Map();
        this.scene = null;
        this.ducked = false;

        // Browsers only allow sound after the player interacts with the page
        this.unlock = this.unlock.bind(this);
        UNLOCK_EVENTS.forEach(type => document.addEventListener(type, this.unlock, { capture: true, passive: true }));
        document.addEventListener('visibilitychange', () => this.syncMusic());
    }

    /**
     * Gets effects ready ahead of time so the first tap is instant. One at a time,
     * because simple local servers drop connections when many arrive at once.
     */
    async preload() {
        for (const name of Object.keys(SFX)) {
            await (this.context ? this.fetchBuffer(name) : this.fetchFile(name));
        }
    }

    fetchFile(name) {
        if (!this.files.has(name)) {
            this.files.set(name, fetch(SFX[name].src)
                .then(res => (res.ok ? res.arrayBuffer() : null))
                .catch(() => {
                    // Connection trouble: allow another try the next time it is needed
                    this.files.delete(name);
                    this.buffers.delete(name);
                    return null;
                }));
        }
        return this.files.get(name);
    }

    fetchBuffer(name) {
        if (!this.buffers.has(name)) {
            this.buffers.set(name, this.fetchFile(name)
                .then(data => (data ? this.context.decodeAudioData(data) : null))
                .catch(() => null));
        }
        return this.buffers.get(name);
    }

    unlock() {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (Context && !this.context) {
            try {
                this.context = new Context();
            } catch {
                this.context = null;
            }
        }
        if (!this.context) return this.stopUnlocking();

        this.preload();
        this.context.resume().then(() => {
            if (this.context.state !== 'running') return;
            this.stopUnlocking();
            this.syncMusic();
        }).catch(() => {});
    }

    stopUnlocking() {
        UNLOCK_EVENTS.forEach(type => document.removeEventListener(type, this.unlock, { capture: true }));
    }

    async play(name) {
        if (this.muted || !this.context || !SFX[name]) return;
        const requested = performance.now();
        const buffer = await this.fetchBuffer(name);
        // A sound that is no longer in step with the action is worse than none
        if (!buffer || this.muted || performance.now() - requested > MAX_LATENESS_MS) return;

        const source = this.context.createBufferSource();
        const gain = this.context.createGain();
        source.buffer = buffer;
        gain.gain.value = SFX[name].gain;
        source.connect(gain).connect(this.context.destination);
        source.start(0, SFX[name].offset ?? 0);
    }

    /** Chooses the music: 'explore', 'quiz' or null for none. */
    setScene(scene) {
        this.scene = scene;
        this.syncMusic();
    }

    /** Lowers the music while a country name is read aloud. */
    setDucked(ducked) {
        this.ducked = ducked;
        this.syncMusic();
    }

    toggleMute() {
        this.muted = !this.muted;
        save(STORAGE_KEY, this.muted);
        this.syncMusic();
        return this.muted;
    }

    getTrack(name) {
        if (!this.tracks.has(name)) {
            const el = new Audio(MUSIC[name]);
            el.loop = true;
            const gain = this.context.createGain();
            gain.gain.value = 0;
            this.context.createMediaElementSource(el).connect(gain).connect(this.context.destination);
            this.tracks.set(name, { el, gain, pauseTimer: 0 });
        }
        return this.tracks.get(name);
    }

    syncMusic() {
        if (this.context?.state !== 'running') return;
        const active = this.muted || document.hidden ? null : this.scene;
        if (active) this.getTrack(active);

        this.tracks.forEach((track, name) => {
            clearTimeout(track.pauseTimer);
            const { gain } = track.gain;
            const now = this.context.currentTime;
            const target = name !== active ? 0 : this.ducked ? DUCKED_GAIN : MUSIC_GAIN;
            gain.cancelScheduledValues(now);
            gain.setValueAtTime(gain.value, now);
            gain.linearRampToValueAtTime(target, now + FADE_SECONDS);

            if (name === active) track.el.play().catch(() => {});
            else track.pauseTimer = setTimeout(() => track.el.pause(), FADE_SECONDS * 1000);
        });
    }
}
