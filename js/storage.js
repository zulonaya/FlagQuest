/**
 * localStorage wrapper that never throws (private browsing, blocked or full storage).
 */
export function load(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
    } catch {
        return fallback;
    }
}

export function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch {
        // Progress still works for this visit; it just won't be remembered.
    }
}
