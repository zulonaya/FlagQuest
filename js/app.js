import { renderCountryMap } from './map.js';
import { QuizEngine } from './quiz.js';
import { AudioManager } from './audio.js';
import { Passport } from './passport.js';
import { openLayer, closeLayer } from './layers.js';
import { canSpeak, speak, stopSpeaking } from './speech.js';

const REGIONS = ['asia', 'europe', 'africa', 'americas', 'oceania'];
const audio = new AudioManager();
let passport;

const state = {
    lang: 'en',
    activeRegion: 'all',
    stampFilter: 'all', // 'all' | 'collected' | 'not_collected'
    search: '',
    spotlight: null,
    selectedMapCountry: null,
    modalCountry: null,
    locales: {},
    countries: [],
    questions: [],
};

const t = (key, params = {}) => {
    const text = state.locales[state.lang]?.[key] || state.locales.en?.[key] || key;
    return text.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
};

async function init() {
    const [localesRes, countriesRes, questionsRes] = await Promise.all([
        fetch('./data/locales.json'),
        fetch('./data/countries.json'),
        fetch('./data/questions.json'),
    ]);

    state.locales = await localesRes.json();
    state.countries = await countriesRes.json();
    state.questions = await questionsRes.json();

    passport = new Passport(state.countries);

    const quiz = new QuizEngine({
        countries: state.countries,
        questions: state.questions,
        getLang: () => state.lang,
        t,
        audio,
        passport,
        onExit: () => {
            renderPassport();
            renderDictionary();
        },
    });

    bindEvents(quiz);
    applyLanguage();
    pickSpotlight();
    renderTrivia();
    renderHomeRegions();
    renderDictionaryFilters();
    renderDictionary();
    renderCountryMap(document.getElementById('dict-map'), null);
    audio.setScene('explore');
    audio.preload();
}

function bindEvents(quiz) {
    // Navigation
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });
    document.getElementById('nav-home-brand').addEventListener('click', () => switchView('home'));
    document.getElementById('btn-open-dict-hero').addEventListener('click', () => switchView('dictionary'));

    // Quiz triggers
    document.getElementById('btn-start-quiz-top').addEventListener('click', openRegionPicker);
    document.getElementById('btn-start-quiz-hero').addEventListener('click', openRegionPicker);

    document.querySelectorAll('[data-close-region]').forEach(el => {
        el.addEventListener('click', closeRegionPicker);
    });
    document.getElementById('quiz-regions').addEventListener('click', (e) => {
        const tile = e.target.closest('[data-region]');
        if (!tile) return;
        closeRegionPicker();
        quiz.start(tile.dataset.region);
    });

    // Passport
    document.getElementById('btn-view-passport').addEventListener('click', () => {
        state.stampFilter = 'collected';
        state.activeRegion = 'all';
        state.search = '';
        document.getElementById('dict-search').value = '';
        renderDictionaryFilters();
        renderDictionary();
        switchView('dictionary');
    });

    bindTapSound();
    document.querySelectorAll('.js-mute').forEach(btn => {
        btn.addEventListener('click', () => {
            const muted = audio.toggleMute();
            if (!muted) audio.play('tap'); // confirm that sound is back
            renderMuteButtons();
        });
    });

    // Read aloud
    document.getElementById('btn-speak-spotlight').addEventListener('click', (e) => {
        speakCountry(state.spotlight, e.currentTarget);
    });
    document.getElementById('btn-speak-modal').addEventListener('click', (e) => {
        speakCountry(state.modalCountry, e.currentTarget);
    });

    // Language switcher
    document.getElementById('lang-select').addEventListener('change', (e) => {
        state.lang = e.target.value;
        stopSpeaking();
        applyLanguage();
        renderSpotlight();
        renderTrivia();
        renderHomeRegions();
        renderDictionaryFilters();
        renderDictionary();
    });

    // Home interactions
    document.getElementById('btn-shuffle-spotlight').addEventListener('click', pickSpotlight);
    document.getElementById('btn-shuffle-trivia').addEventListener('click', renderTrivia);
    document.getElementById('btn-spotlight-more').addEventListener('click', () => {
        if (state.spotlight) openModal(state.spotlight);
    });

    // Dictionary interactions
    document.getElementById('dict-search').addEventListener('input', (e) => {
        state.search = e.target.value.trim().toLowerCase();
        renderDictionary();
    });
    document.getElementById('btn-reset-map').addEventListener('click', () => {
        state.selectedMapCountry = null;
        document.getElementById('dict-map-label').textContent = t('map_select_hint');
        renderCountryMap(document.getElementById('dict-map'), null);
    });

    // Modal close
    document.querySelectorAll('[data-close-modal]').forEach(el => {
        el.addEventListener('click', closeModal);
    });
}

/** Every tap makes a sound, wherever it lands. Scrolling and dragging stay silent. */
function bindTapSound() {
    const MAX_TAP_MOVEMENT = 10;
    const options = { capture: true, passive: true };
    let start = null;

    document.addEventListener('pointerdown', (e) => {
        start = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
        // The native language menu swallows the release, so it sounds on press
        if (start && e.target.closest('select')) {
            start = null;
            audio.play('tap');
        }
    }, options);
    document.addEventListener('pointerup', (e) => {
        if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) <= MAX_TAP_MOVEMENT) audio.play('tap');
        start = null;
    }, options);
    document.addEventListener('pointercancel', () => { start = null; }, options);

    // Buttons pressed with the keyboard, and choosing a language
    document.addEventListener('click', (e) => {
        if (e.detail === 0 && e.target.closest('button')) audio.play('tap');
    }, options);
    document.getElementById('lang-select').addEventListener('change', () => audio.play('tap'));
}

function switchView(viewName) {
    stopSpeaking();
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    if (viewName === 'dictionary') {
        renderCountryMap(document.getElementById('dict-map'), state.selectedMapCountry);
    }
}

function applyLanguage() {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';

    document.querySelectorAll('[data-i18n]').forEach(el => {
        el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('[data-i18n-label]').forEach(el => {
        el.setAttribute('aria-label', t(el.dataset.i18nLabel));
    });
    document.querySelectorAll('.js-speak').forEach(el => {
        el.classList.toggle('hidden', !canSpeak);
    });
    if (state.selectedMapCountry) {
        document.getElementById('dict-map-label').textContent = localized(state.selectedMapCountry.name);
    }
    renderMuteButtons();
    renderPassport();
}

const localized = (field) => field[state.lang] || field.en;

function renderMuteButtons() {
    const label = t(audio.muted ? 'btn_unmute' : 'btn_mute');
    document.querySelectorAll('.js-mute').forEach(btn => {
        btn.classList.toggle('is-muted', audio.muted);
        btn.setAttribute('aria-label', label);
        btn.title = label;
    });
}

function renderPassport() {
    const { count, total } = passport.progress();
    document.querySelectorAll('.js-passport-count').forEach(el => {
        el.textContent = t('passport_progress', { count, total });
    });
    document.querySelectorAll('.js-passport-fill').forEach(el => {
        el.style.transform = `scaleX(${count / total})`;
    });
    document.getElementById('passport-hint').textContent = t(count === total ? 'passport_complete' : 'passport_hint');
}

function openRegionPicker() {
    const grid = document.getElementById('quiz-regions');
    grid.innerHTML = ['all', ...REGIONS].map(region => {
        const { count, total } = passport.progress(region);
        const name = t(region === 'all' ? 'region_world' : `region_${region}`);
        return `
      <button type="button" class="quiz-region-tile" data-region="${region}">
        <strong>${name}</strong>
        <span>${t('passport_progress', { count, total })}</span>
      </button>
    `;
    }).join('');
    stopSpeaking();
    openLayer(document.getElementById('region-modal'), {
        onEscape: closeRegionPicker,
        focus: grid.querySelector('button'),
    });
}

function closeRegionPicker() {
    closeLayer(document.getElementById('region-modal'));
}

function speakCountry(country, button) {
    if (!country) return;
    const text = `${localized(country.name)}. ${t('label_capital')}: ${localized(country.capital)}.`;
    speak(text, state.lang, button, (speaking) => audio.setDucked(speaking));
}

function pickSpotlight() {
    stopSpeaking();
    const randomIdx = Math.floor(Math.random() * state.countries.length);
    state.spotlight = state.countries[randomIdx];
    renderSpotlight();
}

function renderSpotlight() {
    const c = state.spotlight;
    if (!c) return;
    document.getElementById('spotlight-flag').className = `fi fi-${c.code.toLowerCase()} flag-lg`;
    document.getElementById('spotlight-name').textContent = c.name[state.lang] || c.name.en;
    document.getElementById('spotlight-meta').textContent =
        `${t(`region_${c.region}`)} · ${c.capital[state.lang] || c.capital.en}`;
    renderCountryMap(document.getElementById('spotlight-map'), c);
}

function renderTrivia() {
    const grid = document.getElementById('trivia-grid');
    grid.innerHTML = '';
    const sample = [...state.countries].sort(() => Math.random() - 0.5).slice(0, 3);

    sample.forEach(c => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'trivia-card';
        card.innerHTML = `
      <span class="fi fi-${c.code.toLowerCase()} flag-md"></span>
      <strong>${c.name[state.lang] || c.name.en}</strong>
      <p>${c.trivia[state.lang] || c.trivia.en}</p>
    `;
        card.addEventListener('click', () => openModal(c));
        grid.appendChild(card);
    });
}

function renderHomeRegions() {
    const container = document.getElementById('home-regions');
    container.innerHTML = '';

    REGIONS.forEach(reg => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'region-tile';
        btn.textContent = t(`region_${reg}`);
        btn.addEventListener('click', () => {
            state.activeRegion = reg;
            state.stampFilter = 'all';
            switchView('dictionary');
            renderDictionaryFilters();
            renderDictionary();
        });
        container.appendChild(btn);
    });
}

function renderChips(containerId, options, activeValue, onSelect) {
    const row = document.getElementById(containerId);
    row.innerHTML = '';
    options.forEach(({ value, label }) => {
        const btn = document.createElement('button');
        const isActive = value === activeValue;
        btn.type = 'button';
        btn.className = `chip ${isActive ? 'active' : ''}`;
        btn.textContent = label;
        btn.setAttribute('aria-pressed', String(isActive));
        btn.addEventListener('click', () => {
            onSelect(value);
            renderDictionaryFilters();
            renderDictionary();
            row.querySelectorAll('.chip')[options.findIndex(o => o.value === value)].focus();
        });
        row.appendChild(btn);
    });
}

function renderDictionaryFilters() {
    renderChips(
        'dict-regions',
        ['all', ...REGIONS].map(value => ({ value, label: t(`region_${value}`) })),
        state.activeRegion,
        (value) => { state.activeRegion = value; },
    );
    // Pressing the active stamp chip again clears it
    renderChips(
        'dict-passport',
        ['collected', 'not_collected'].map(value => ({ value, label: t(`filter_${value}`) })),
        state.stampFilter,
        (value) => { state.stampFilter = state.stampFilter === value ? 'all' : value; },
    );
}

function renderDictionary() {
    const grid = document.getElementById('dict-grid');
    grid.innerHTML = '';

    const filtered = state.countries.filter(c => {
        const matchRegion = state.activeRegion === 'all' || c.region === state.activeRegion;
        const name = (c.name[state.lang] || c.name.en).toLowerCase();
        const cap = (c.capital[state.lang] || c.capital.en).toLowerCase();
        const matchSearch = !state.search || name.includes(state.search) || cap.includes(state.search);
        const matchStamp = state.stampFilter === 'all'
            || passport.has(c.code) === (state.stampFilter === 'collected');
        return matchRegion && matchSearch && matchStamp;
    });

    const empty = document.getElementById('dict-empty');
    empty.classList.toggle('hidden', filtered.length > 0);
    empty.textContent = filtered.length > 0 ? '' : t(
        state.search || state.stampFilter === 'all' ? 'empty_search' : `empty_${state.stampFilter}`
    );

    filtered.forEach(c => {
        const card = document.createElement('button');
        card.type = 'button';
        const isCollected = passport.has(c.code);
        card.className = `country-card ${isCollected ? 'is-collected' : ''}`;
        card.innerHTML = `
      ${isCollected ? `<img class="stamp-badge" src="./assets/images/passport_stamp_badge.svg" alt="${t('filter_collected')}" width="36" height="36" />` : ''}
      <span class="fi fi-${c.code.toLowerCase()} flag-md"></span>
      <h3>${c.name[state.lang] || c.name.en}</h3>
      <p>${c.capital[state.lang] || c.capital.en}</p>
    `;
        card.addEventListener('click', () => {
            state.selectedMapCountry = c;
            document.getElementById('dict-map-label').textContent = c.name[state.lang] || c.name.en;
            renderCountryMap(document.getElementById('dict-map'), c);
            openModal(c);
        });
        grid.appendChild(card);
    });
}

function openModal(c) {
    stopSpeaking();
    state.modalCountry = c;
    document.getElementById('modal-flag').className = `fi fi-${c.code.toLowerCase()} flag-xl`;
    document.getElementById('modal-name').textContent = c.name[state.lang] || c.name.en;
    document.getElementById('modal-details').innerHTML = `
    <div class="detail-pill"><strong>${t('label_region')}:</strong> ${t(`region_${c.region}`)}</div>
    <div class="detail-pill"><strong>${t('label_capital')}:</strong> ${c.capital[state.lang] || c.capital.en}</div>
    <div class="detail-pill"><strong>${t('label_stripes')}:</strong> ${c.stripes}</div>
    <div class="detail-pill"><strong>${t('label_symbol')}:</strong> ${c.symbol[state.lang] || c.symbol.en}</div>
  `;
    document.getElementById('modal-trivia').textContent = c.trivia[state.lang] || c.trivia.en;
    const modal = document.getElementById('country-modal');
    openLayer(modal, { onEscape: closeModal, focus: modal.querySelector('.modal-close') });
    renderCountryMap(document.getElementById('modal-map'), c);
}

function closeModal() {
    stopSpeaking();
    closeLayer(document.getElementById('country-modal'));
}

init();
