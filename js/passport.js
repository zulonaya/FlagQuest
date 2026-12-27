import { load, save } from './storage.js';

const STORAGE_KEY = 'flagquest_passport';

/** Tracks which countries the player has collected by answering correctly. */
export class Passport {
    constructor(countries) {
        this.countries = countries;
        const known = new Set(countries.map(c => c.code));
        const saved = load(STORAGE_KEY, []);
        this.codes = new Set(Array.isArray(saved) ? saved.filter(code => known.has(code)) : []);
    }

    has(code) {
        return this.codes.has(code);
    }

    /** Returns true only when the country is new to the collection. */
    add(code) {
        if (this.codes.has(code)) return false;
        this.codes.add(code);
        save(STORAGE_KEY, [...this.codes]);
        return true;
    }

    /** Collected and total counts for a region, or for the whole world. */
    progress(region = 'all') {
        const pool = region === 'all' ? this.countries : this.countries.filter(c => c.region === region);
        return { count: pool.filter(c => this.codes.has(c.code)).length, total: pool.length };
    }
}
