const LOCALES = { en: 'en-US', bm: 'ms-MY', zh: 'zh-CN', es: 'es-ES', fr: 'fr-FR', ar: 'ar-SA' };
// Few devices ship a Malay voice; Indonesian reads Malay text far better than English does
const FALLBACK_LANGUAGE = { ms: 'id' };

export const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

let active = null;

function findVoice(locale) {
    const voices = window.speechSynthesis.getVoices();
    const tag = (voice) => voice.lang.replace('_', '-').toLowerCase();
    const language = locale.slice(0, 2);
    const inLanguage = (code) => voices.find(v => tag(v).split('-')[0] === code);
    return voices.find(v => tag(v) === locale.toLowerCase())
        || inLanguage(language)
        || inLanguage(FALLBACK_LANGUAGE[language]);
}

export function stopSpeaking() {
    if (!active) return;
    const { finish } = active;
    finish();
    window.speechSynthesis.cancel();
}

/** Reads text aloud; pressing the same button again stops it. */
export function speak(text, lang, button, onChange = () => {}) {
    if (!canSpeak) return;
    const wasThisButton = active?.button === button;
    stopSpeaking();
    if (wasThisButton) return;

    const locale = LOCALES[lang] || LOCALES.en;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale;
    utterance.rate = 0.9;
    const voice = findVoice(locale);
    if (voice) utterance.voice = voice;

    // Holding the utterance here also stops browsers discarding it mid-sentence
    const session = { utterance, button };
    session.finish = () => {
        if (active !== session) return;
        active = null;
        button.classList.remove('is-speaking');
        onChange(false);
    };
    utterance.onend = session.finish;
    utterance.onerror = session.finish;

    active = session;
    button.classList.add('is-speaking');
    onChange(true);
    window.speechSynthesis.speak(utterance);
}

// Some browsers load their voice list on first request
if (canSpeak) window.speechSynthesis.getVoices();
