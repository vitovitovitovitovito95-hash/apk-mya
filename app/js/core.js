'use strict';
window.LogicLand = window.LogicLand || {};
/* LogicLand Kids v10 — costanti e funzioni di base usate da tutti i moduli. */
(function (NS) {
    NS.APP_VERSION = '10.0.0';
    NS.SCHEMA_VERSION = 9;
    NS.MIN_AGE = 6;
    NS.MAX_AGE = 6;
    NS.MAX_LEVEL = 15;
    NS.STARTING_LIVES = 3;
    NS.DAY_MS = 86400000;
    NS.clamp = function (n, min, max) { return Math.max(min, Math.min(max, n)); };
    NS.rnd = function (a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; };
    NS.pick = function (arr) { return arr[NS.rnd(0, arr.length - 1)]; };
    NS.range = function (n, from) { var a = []; for (var i = 0; i < n; i++)
        a.push(i + (from || 0)); return a; };
    NS.shuffle = function (input) {
        var a = input.slice();
        for (var i = a.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1)), t = a[i];
            a[i] = a[j];
            a[j] = t;
        }
        return a;
    };
    NS.uniq = function (arr) { return arr.filter(function (v, i) { return arr.indexOf(v) === i; }); };
    NS.sum = function (arr) { return arr.reduce(function (a, b) { return a + b; }, 0); };
    NS.uid = function () { return 'u' + Math.random().toString(36).slice(2, 9); };
    // Schermo in orizzontale: le griglie usano più colonne e meno righe.
    NS.isLand = function () { return (window.innerWidth || 0) > (window.innerHeight || 1) * 1.1; };
    // Domande per livello (i giochi interattivi hanno la loro durata nella propria tabella).
    NS.questionsFor = function (level) { return [5, 5, 6, 6, 6, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10][NS.clamp(Number(level) || 1, 1, 15) - 1]; };
    // Fascia del livello: 1 = primi passi … 8 = maestro (usata dal ripasso delle parole).
    NS.levelBand = function (level) { return NS.clamp(Math.ceil((Number(level) || 1) / 2), 1, 8); };
    // Valore che cresce in modo uniforme dal livello 1 al livello 15.
    NS.lerp = function (level, from, to) { return from + (to - from) * (NS.clamp(Number(level) || 1, 1, 15) - 1) / 14; };
    NS.escapeHtml = function (value) {
        return String(value).replace(/[&<>"']/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]); });
    };
    // Testo dentro una stringa JavaScript dentro un attributo HTML.
    NS.jsArg = function (value) {
        return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;').replace(/</g, '\\x3c').replace(/\n/g, ' ');
    };
    /* Risposte numeriche: prima gli errori plausibili indicati dal gioco, poi numeri vicini. */
    NS.numOpts = function (answer, count, near, min) {
        var lo = min === undefined ? 0 : min, vals = [answer];
        (near || []).concat(NS.shuffle([answer + 1, answer - 1, answer + 2, answer - 2]), NS.shuffle([answer + 3, answer - 3, answer + 5, answer - 5, answer + 10, answer - 10])).forEach(function (v) {
            v = Math.round(v);
            if (v >= lo && vals.indexOf(v) < 0 && vals.length < count)
                vals.push(v);
        });
        var d = 4;
        while (vals.length < count) {
            if (vals.indexOf(answer + d) < 0)
                vals.push(answer + d);
            d++;
        }
        return vals.sort(function (a, b) { return a - b; }).map(String);
    };
    NS.localDateKey = function (date) {
        var x = date || new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
        return x.getFullYear() + '-' + p(x.getMonth() + 1) + '-' + p(x.getDate());
    };
    NS.daysBetween = function (a, b) { return Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / NS.DAY_MS); };
    NS.safeB64Encode = function (text) { return btoa(unescape(encodeURIComponent(text))); };
    NS.safeB64Decode = function (text) { return decodeURIComponent(escape(atob(text))); };
    /* ===== Livelli =====
       Ogni gioco registra una tabella di 15 livelli e una formula di carico: quanto lavoro mentale
       chiede davvero quel livello (elementi da guardare, passaggi, regole, tempo…).
       NS.DIFF[id] è il carico in centesimi del livello 15: cresce a ogni livello con passi simili
       (verificato da tests/levels_test.js), quindi la salita è proporzionale. */
    NS.LEVELS = {};
    NS.DIFF = {};
    NS.GEN = {};
    NS.PLAY = {};
    NS.defineLevels = function (id, rows, load) {
        if (rows.length !== NS.MAX_LEVEL)
            throw new Error('Gioco ' + id + ': servono 15 livelli');
        NS.LEVELS[id] = rows;
        var raw = rows.map(function (r, i) { return load(r, i + 1); }), top = raw[raw.length - 1];
        NS.DIFF[id] = raw.map(function (v) { return Math.round(100 * v / top); });
        rows.forEach(function (r, i) { r.load = Math.round(raw[i] * 100) / 100; r.diff = NS.DIFF[id][i]; });
        return rows;
    };
    NS.levelRow = function (id, l) { return NS.LEVELS[id][NS.clamp(l, 1, 15) - 1]; };
    NS.countFor = function (id, l) { return NS.levelRow(id, l).n || NS.questionsFor(l); };
})(window.LogicLand);
