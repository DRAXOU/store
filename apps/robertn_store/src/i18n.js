'use strict';
/**
 * The Store's words in the head unit's display language. The English text
 * is the key: t('Update {0}', version) is its translation in the language
 * in use, with {0}, {1} ... replaced by the arguments, or the English where
 * the language has no translation. Arguments are data (names, versions,
 * sources, SSIDs, the updater's errors) and are never translated.
 *
 * The language index is src/locales.js (tools/gen_locales.js), and each
 * language's word map is loaded on demand from locales/<code>.json beside
 * javascript/ when that language is selected. setHmiLanguage(value) picks the
 * one for the HMI's display language (a CommonTypes.Language name, English
 * for any other, an invalid value or none. A language with "drawn": false (a
 * script the renderer cannot lay out) is English while the drawn screens
 * are in use (useDrawn).
 */
const fs = require('fs');
const path = require('path');
const LOCALES = require('./locales.js');

let current = null;
let drawn = false;
let loaded = null;

function localeDir() {
    const up = path.join(__dirname, '..');
    const manifest = path.join(up, 'mgu-app.json');
    if (fs.existsSync(manifest)) {
        return path.join(up, JSON.parse(fs.readFileSync(manifest, 'utf8')).tree, 'locales');
    }
    return path.join(up, 'locales');
}

function wordsOf(l) {
    if (!l) {
        loaded = null;
        return null;
    }
    if (loaded && loaded.code === l.code) {
        return loaded.words;
    }
    try {
        loaded = { code: l.code, words: JSON.parse(fs.readFileSync(path.join(localeDir(), `${l.code}.json`), 'utf8')) };
    } catch (e) {
        loaded = { code: l.code, words: null };
    }
    return loaded.words;
}

function codes() {
    return LOCALES.map((l) => l.code);
}

function setHmiLanguage(value) {
    const next = LOCALES.find((l) => typeof value === 'string' && l.hmiLanguages.indexOf(value) >= 0) || null;
    if (next === current) {
        return false;
    }
    current = next;
    const act = active();
    if (loaded && (!act || loaded.code !== act.code)) {
        loaded = null;
    }
    return true;
}

function useDrawn(on) {
    const before = active();
    drawn = !!on;
    const after = active();
    if (loaded && (!after || loaded.code !== after.code)) {
        loaded = null;
    }
    return after !== before;
}

function active() {
    return current && !(drawn && current.drawn === false) ? current : null;
}

function language() {
    return active() ? active().code : 'en';
}

function font() {
    return (active() && active().font) || null;
}

function text(c, field) {
    const own = c && typeof c[field] === 'string' ? c[field] : '';
    const texts = c && c.texts;
    const code = language();
    if (!texts || typeof texts !== 'object' || code === 'en') {
        return own;
    }
    const pick = (k) => {
        const v = Object.prototype.hasOwnProperty.call(texts, k) && texts[k] && texts[k][field];
        return typeof v === 'string' && v ? v : null;
    };
    return pick(code) || pick(code.split('-')[0]) || own;
}

function t(key) {
    const words = wordsOf(active());
    const text = key === 'Store' ? '7hymaDrive'
        : words && Object.prototype.hasOwnProperty.call(words, key) && typeof words[key] === 'string' ? words[key] : key;
    if (arguments.length <= 1) {
        return text;
    }
    const args = arguments;
    return text.replace(/\{(\d+)\}/g, (match, i) => {
        const idx = Number(i) + 1;
        return idx < args.length ? String(args[idx]) : match;
    });
}

module.exports = { codes, setHmiLanguage, useDrawn, language, font, text, t };
