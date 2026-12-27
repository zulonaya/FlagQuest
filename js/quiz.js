import { renderCountryMap } from './map.js';
import { openLayer, closeLayer } from './layers.js';
import {
    playConfetti, playCorrectBurst, preloadAnimations, scrollBehavior, showStampToast, stopAnimations,
} from './animations.js';

const ROUND_SIZE = 10;
const GREAT_RATIO = 0.8;
const GOOD_RATIO = 0.5;
const REVEAL_DELAY_MS = 250;
const STAMP_DELAY_MS = 850;

export class QuizEngine {
    constructor({ countries, questions, getLang, t, audio, passport, onExit }) {
        this.countries = countries;
        this.countryMap = new Map(countries.map(c => [c.code, c]));
        this.allQuestions = questions;
        this.getLang = getLang;
        this.t = t;
        this.audio = audio;
        this.passport = passport;
        this.onExit = onExit;
        this.region = 'all';
        this.revealTimer = 0;
        this.stampTimer = 0;

        this.round = [];
        this.index = 0;
        this.score = 0;
        this.answered = false;

        this.els = {
            overlay: document.getElementById('quiz-overlay'),
            progressBar: document.getElementById('quiz-progress-bar'),
            counter: document.getElementById('quiz-counter'),
            score: document.getElementById('quiz-score'),
            questionCard: document.getElementById('quiz-question-card'),
            prompt: document.getElementById('quiz-prompt'),
            flagBox: document.getElementById('quiz-flag-box'),
            flag: document.getElementById('quiz-flag'),
            mysteryBox: document.getElementById('quiz-mystery-box'),
            options: document.getElementById('quiz-options'),
            explain: document.getElementById('quiz-explanation'),
            verdict: document.getElementById('explain-verdict'),
            explainFlag: document.getElementById('explain-flag'),
            explainText: document.getElementById('explain-text'),
            explainMap: document.getElementById('explain-map'),
            nextBtn: document.getElementById('btn-next-question'),
            summary: document.getElementById('quiz-summary'),
            summaryTitle: document.getElementById('summary-title'),
            mascot: document.getElementById('summary-mascot'),
            summaryScore: document.getElementById('summary-score'),
            summaryMsg: document.getElementById('summary-message'),
        };

        document.getElementById('btn-exit-quiz').addEventListener('click', () => this.close());
        document.getElementById('btn-play-again').addEventListener('click', () => this.start());
        document.getElementById('btn-summary-home').addEventListener('click', () => this.close());
        this.els.nextBtn.addEventListener('click', () => this.next());
    }

    shuffle(arr) {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    }

    /**
     * Picks random questions, each about a different country so that one question
     * never gives away the next.
     */
    pickRound(region) {
        const pool = this.allQuestions.filter(q => {
            if (region === 'all') return true;
            // "Which region is this?" has only one possible answer inside a region quiz
            return q.type !== 'region' && this.countryMap.get(q.countryCode).region === region;
        });
        const used = new Set();
        return this.shuffle(pool).filter(q => {
            if (used.size === ROUND_SIZE || used.has(q.countryCode)) return false;
            used.add(q.countryCode);
            return true;
        });
    }

    start(region = this.region) {
        this.region = region;
        this.round = this.pickRound(region);
        this.index = 0;
        this.score = 0;
        this.clearTimers();
        stopAnimations();
        preloadAnimations();
        this.els.summary.classList.add('hidden');
        this.els.questionCard.classList.remove('hidden');
        openLayer(this.els.overlay);
        this.audio.setScene('quiz');
        this.renderQuestion();
    }

    close() {
        this.clearTimers();
        stopAnimations();
        closeLayer(this.els.overlay);
        this.audio.setScene('explore');
        if (this.onExit) this.onExit();
    }

    clearTimers() {
        clearTimeout(this.revealTimer);
        clearTimeout(this.stampTimer);
    }

    showFlag(country) {
        this.els.flag.className = `fi fi-${country.code.toLowerCase()} flag-quiz`;
        this.els.flagBox.classList.remove('hidden');
        this.els.mysteryBox.classList.add('hidden');
    }

    renderQuestion() {
        clearTimeout(this.revealTimer);
        this.answered = false;
        const lang = this.getLang();
        const q = this.round[this.index];
        const country = this.countryMap.get(q.countryCode);

        // Update top bar
        this.els.counter.textContent = `${this.index + 1} / ${this.round.length}`;
        this.els.score.textContent = String(this.score);
        this.els.progressBar.style.width = `${((this.index) / this.round.length) * 100}%`;

        // Localized prompt
        this.els.prompt.textContent = q.prompt[lang] || q.prompt.en;

        // SMART FLAG CONDITIONING:
        // Attribute questions (stripes, symbol, etc.) have showFlagUpfront: false
        if (q.showFlagUpfront) {
            this.showFlag(country);
        } else {
            this.els.flagBox.classList.add('hidden');
            this.els.mysteryBox.classList.remove('hidden');
        }

        // Options
        this.els.options.innerHTML = '';
        const optionTexts = q.options[lang] || q.options.en;
        const indices = this.shuffle(optionTexts.map((_, i) => i));

        indices.forEach(optIdx => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'option-btn';
            btn.textContent = optionTexts[optIdx];
            btn.dataset.index = String(optIdx);
            btn.addEventListener('click', () => this.selectAnswer(optIdx, btn));
            this.els.options.appendChild(btn);
        });

        this.els.explain.classList.add('hidden');
        this.els.overlay.scrollTo({ top: 0 });
        this.els.prompt.focus({ preventScroll: true });
    }

    selectAnswer(selectedIndex, clickedBtn) {
        if (this.answered) return;
        this.answered = true;

        const lang = this.getLang();
        const q = this.round[this.index];
        const country = this.countryMap.get(q.countryCode);
        const isCorrect = selectedIndex === q.answerIndex;

        if (isCorrect) {
            this.score += 1;
            this.els.score.textContent = String(this.score);
            clickedBtn.classList.add('correct');
            playCorrectBurst(clickedBtn);
            this.collect(country);
        } else {
            clickedBtn.classList.add('wrong');
        }
        this.audio.play(isCorrect ? 'correct' : 'wrong');

        if (!q.showFlagUpfront) {
            this.revealTimer = setTimeout(() => {
                this.showFlag(country);
                this.audio.play('flag_reveal');
            }, REVEAL_DELAY_MS);
        }

        // Disable all buttons & highlight the right one
        this.els.options.querySelectorAll('.option-btn').forEach(btn => {
            btn.disabled = true;
            if (Number(btn.dataset.index) === q.answerIndex) {
                btn.classList.add('correct');
            }
        });

        // Always reveal flag & zoomed map inside explanation
        this.els.verdict.textContent = isCorrect ? this.t('verdict_correct') : this.t('verdict_wrong');
        this.els.verdict.style.color = isCorrect ? 'var(--success)' : 'var(--error)';
        this.els.explainFlag.className = `fi fi-${country.code.toLowerCase()} flag-sm`;
        this.els.explainText.textContent = q.explanation[lang] || q.explanation.en;
        this.els.explain.classList.remove('hidden');

        renderCountryMap(this.els.explainMap, country);
        this.els.progressBar.style.width = `${((this.index + 1) / this.round.length) * 100}%`;
        this.els.nextBtn.focus({ preventScroll: true });
        this.els.explain.scrollIntoView({ block: 'nearest', behavior: scrollBehavior() });
    }

    /** Adds the country to the passport and celebrates if it is a new stamp. */
    collect(country) {
        if (!this.passport.add(country.code)) return;
        const name = country.name[this.getLang()] || country.name.en;
        clearTimeout(this.stampTimer);
        this.stampTimer = setTimeout(() => {
            this.audio.play('passport_stamp');
            showStampToast({ title: this.t('stamp_new'), country: name });
        }, STAMP_DELAY_MS);
    }

    next() {
        this.index += 1;
        if (this.index < this.round.length) {
            this.renderQuestion();
        } else {
            this.showSummary();
        }
    }

    showSummary() {
        this.els.questionCard.classList.add('hidden');
        this.els.summary.classList.remove('hidden');
        this.els.summaryScore.textContent = `${this.score} / ${this.round.length}`;

        const ratio = this.score / this.round.length;
        const isGreat = ratio >= GREAT_RATIO;
        if (isGreat) this.els.summaryMsg.textContent = this.t('summary_great');
        else if (ratio >= GOOD_RATIO) this.els.summaryMsg.textContent = this.t('summary_good');
        else this.els.summaryMsg.textContent = this.t('summary_try');

        const mascot = isGreat ? 'mascot_happy' : 'mascot_encourage';
        this.els.mascot.src = `./assets/images/${mascot}.svg`;
        this.els.mascot.alt = this.t(`${mascot}_alt`);
        this.els.overlay.scrollTo({ top: 0 });
        this.els.summaryTitle.focus({ preventScroll: true });

        this.audio.setScene(null);
        this.audio.play(isGreat ? 'fanfare' : 'complete_soft');
        if (isGreat) playConfetti();
    }
}
