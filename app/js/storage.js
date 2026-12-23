'use strict';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __values = (this && this.__values) || function(o) {
    var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
    if (m) return m.call(o);
    if (o && typeof o.length === "number") return {
        next: function () {
            if (o && i >= o.length) o = void 0;
            return { value: o && o[i++], done: !o };
        }
    };
    throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
};
var __read = (this && this.__read) || function (o, n) {
    var m = typeof Symbol === "function" && o[Symbol.iterator];
    if (!m) return o;
    var i = m.call(o), r, ar = [], e;
    try {
        while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
    }
    catch (error) { e = { error: error }; }
    finally {
        try {
            if (r && !r.done && (m = i["return"])) m.call(i);
        }
        finally { if (e) throw e.error; }
    }
    return ar;
};
/* v10 — Salvataggio locale (schema 9). Per ogni gioco e per ogni livello si conserva il risultato
   migliore: stelle (0-3) e punti (0-1000). I salvataggi e i codici di backup delle versioni
   precedenti vengono convertiti senza togliere nulla di ciò che era già stato conquistato. */
(function (NS) {
    var KEY = 'logicland_kids_v9';
    var OLD_KEYS = ['logicland_kids_v8', 'logicland_kids_v7', 'logicland_kids_v6', 'logicland_kids_v5', 'logicland_kids_v4', 'logicland_kids_v3', 'logicland_kids_v2'];
    var KEY_V1 = 'logicland_kids_v1';
    var zeros = function () { return NS.range(NS.MAX_LEVEL).map(function () { return 0; }); };
    var num = function (v, d) { var n = Number(v); return isFinite(n) ? n : (d || 0); };
    function freshGame() { return { level: 1, wins: 0, best: 0, correct: 0, wrong: 0, lastPlayed: null, stars: zeros(), pts: zeros() }; }
    NS.freshGame = freshGame;
    NS.defaultState = function () {
        var now = new Date().toISOString();
        return {
            schema: NS.SCHEMA_VERSION,
            profile: { name: 'Esploratrice', age: 6, avatar: '🦊' },
            settings: { sound: true, hints: true, animations: true, voice: true, unlockAll: false },
            economy: { coins: 20, stars: 0, bonusStars: 0, streak: 0, xp: 0 },
            totals: { correct: 0, wrong: 0, sessions: 0, points: 0 },
            games: Object.fromEntries(NS.GAMES.map(function (g) { return [g.id, freshGame()]; })),
            unlocked: {},
            avatars: {},
            english: { words: {} },
            daily: { date: NS.localDateKey(), gamesCompleted: 0, englishCorrect: 0, claimed: false },
            created: now, updated: now
        };
    };
    /* Versioni fino alla 9.3: si conosceva solo il livello raggiunto. Ogni livello già superato vale 2 stelle
       (l'ultimo tiene il voto migliore salvato), così nessun cancello delle stelle si richiude. */
    function upgradeGame(old) {
        var g = freshGame(), lv = NS.clamp(num(old.level, 1), 1, NS.MAX_LEVEL), wins = num(old.wins);
        ['wins', 'correct', 'wrong'].forEach(function (k) { g[k] = Math.max(0, num(old[k])); });
        g.best = NS.clamp(num(old.best), 0, 3);
        g.lastPlayed = old.lastPlayed || null;
        g.level = lv;
        var passed = lv === NS.MAX_LEVEL && wins >= NS.MAX_LEVEL ? NS.MAX_LEVEL : lv - 1;
        for (var i = 0; i < passed; i++) {
            g.stars[i] = 2;
            g.pts[i] = 750;
        }
        if (passed && g.best === 3) {
            g.stars[passed - 1] = 3;
            g.pts[passed - 1] = 900;
        }
        return g;
    }
    function cleanGame(raw) {
        var old = raw || {};
        if (!Array.isArray(old.stars))
            return upgradeGame(old);
        var g = freshGame();
        ['wins', 'correct', 'wrong'].forEach(function (k) { g[k] = Math.max(0, num(old[k])); });
        g.lastPlayed = old.lastPlayed || null;
        for (var i = 0; i < NS.MAX_LEVEL; i++) {
            g.stars[i] = NS.clamp(Math.round(num(old.stars[i])), 0, 3);
            g.pts[i] = NS.clamp(Math.round(num((old.pts || [])[i])), 0, 1000);
        }
        g.best = Math.max.apply(null, g.stars);
        g.level = NS.clamp(Math.round(num(old.level, 1)), 1, NS.MAX_LEVEL);
        return g;
    }
    NS.starsOfGame = function (state, id) { return NS.sum((state.games[id] || freshGame()).stars); };
    NS.totalStars = function (state) { return num(state.economy.bonusStars) + NS.sum(NS.GAMES.map(function (g) { return NS.starsOfGame(state, g.id); })); };
    function normalize(raw) {
        var base = NS.defaultState();
        if (!raw || typeof raw !== 'object')
            return base;
        var s = __assign(__assign(__assign({}, base), raw), { profile: __assign(__assign({}, base.profile), (raw.profile || {})), settings: __assign(__assign({}, base.settings), (raw.settings || {})), economy: __assign(__assign({}, base.economy), (raw.economy || {})), totals: __assign(__assign({}, base.totals), (raw.totals || {})), unlocked: __assign({}, (raw.unlocked || {})), avatars: __assign({}, (raw.avatars || {})), english: __assign(__assign(__assign({}, base.english), (raw.english || {})), { words: __assign({}, ((raw.english || {}).words || {})) }), daily: __assign(__assign({}, base.daily), (raw.daily || {})) });
        var oldSchema = num(raw.schema) < 9, games = raw.games || {};
        s.games = Object.fromEntries(NS.GAMES.map(function (g) { return [g.id, cleanGame(games[g.id] || games[String(g.id)])]; }));
        s.profile.age = NS.clamp(num(s.profile.age, 6), NS.MIN_AGE, NS.MAX_AGE);
        ['coins', 'stars', 'bonusStars', 'streak', 'xp'].forEach(function (k) { s.economy[k] = Math.max(0, Math.round(num(s.economy[k]))); });
        if (oldSchema) {
            // le stelle accumulate prima non si perdono: la differenza diventa "stelle bonus"
            s.economy.bonusStars = 0;
            var counted = NS.totalStars(s), had = num((raw.economy || {}).stars);
            s.economy.bonusStars = Math.max(0, had - counted);
            // i giochi già provati restano aperti
            NS.GAMES.forEach(function (g) { var x = s.games[g.id]; if (x.level > 1 || x.wins || x.correct || x.wrong)
                s.unlocked[g.id] = 1; });
            if (had > 0 || s.totals.sessions > 0)
                s.fromOld = 1;
        }
        s.economy.stars = NS.totalStars(s);
        s.schema = NS.SCHEMA_VERSION;
        return s;
    }
    function migrateV1(v1) {
        var e_1, _a;
        var out = { schema: 1, profile: {}, economy: { coins: num(v1.coins), stars: num(v1.stars), streak: num(v1.streak) },
            totals: { correct: num(v1.totalCorrect), wrong: num(v1.totalWrong) }, games: v1.games || {}, english: { words: {} }, created: v1.created };
        try {
            for (var _b = __values(Object.entries(v1.words || {})), _c = _b.next(); !_c.done; _c = _b.next()) {
                var _d = __read(_c.value, 2), word = _d[0], old = _d[1];
                out.english.words[word] = { correct: num(old.right), wrong: num(old.wrong), box: 1, due: Date.now(), lastSeen: num(old.last) };
            }
        }
        catch (e_1_1) { e_1 = { error: e_1_1 }; }
        finally {
            try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            }
            finally { if (e_1) throw e_1.error; }
        }
        return normalize(out);
    }
    NS.ensureDaily = function (state) {
        var today = NS.localDateKey();
        if (!state.daily || state.daily.date !== today)
            state.daily = { date: today, gamesCompleted: 0, englishCorrect: 0, claimed: false };
        return state;
    };
    NS.normalizeState = function (raw) { return NS.ensureDaily(normalize(raw)); };
    NS.loadState = function () {
        var e_2, _a;
        try {
            var read = function (k) { return JSON.parse(localStorage.getItem(k) || 'null'); };
            var current = read(KEY);
            if (current)
                return NS.normalizeState(current);
            try {
                for (var OLD_KEYS_1 = __values(OLD_KEYS), OLD_KEYS_1_1 = OLD_KEYS_1.next(); !OLD_KEYS_1_1.done; OLD_KEYS_1_1 = OLD_KEYS_1.next()) {
                    var key = OLD_KEYS_1_1.value;
                    var old = read(key);
                    if (old) {
                        var m = NS.normalizeState(old);
                        localStorage.setItem(KEY, JSON.stringify(m));
                        return m;
                    }
                }
            }
            catch (e_2_1) { e_2 = { error: e_2_1 }; }
            finally {
                try {
                    if (OLD_KEYS_1_1 && !OLD_KEYS_1_1.done && (_a = OLD_KEYS_1.return)) _a.call(OLD_KEYS_1);
                }
                finally { if (e_2) throw e_2.error; }
            }
            var v1 = read(KEY_V1);
            if (v1) {
                var m = NS.ensureDaily(migrateV1(v1));
                localStorage.setItem(KEY, JSON.stringify(m));
                return m;
            }
        }
        catch (err) {
            try {
                console.warn('Lettura dati non riuscita', err);
            }
            catch (_e) { }
        }
        return NS.defaultState();
    };
    // Il salvataggio non deve mai bloccare l'app (navigazione privata, pagina protetta, memoria piena…).
    NS.saveState = function (state) {
        state.updated = new Date().toISOString();
        state.schema = NS.SCHEMA_VERSION;
        NS.ensureDaily(state);
        state.economy.stars = NS.totalStars(state);
        try {
            localStorage.setItem(KEY, JSON.stringify(state));
        }
        catch (err) {
            try {
                console.warn('Salvataggio non riuscito', err);
            }
            catch (_e) { }
        }
        if (typeof NS.afterSave === 'function') {
            try {
                NS.afterSave(state);
            }
            catch (_e) { }
        }
    };
    // Controllo del codice di backup, uguale su ogni motore. Le versioni vecchie contavano le emoji in due modi diversi
    // (S24 e tablet Android 6): al ripristino valgono tutti e due, così un codice passa da un dispositivo all'altro.
    function checksums(json) { var a = 0, b = 0; for (var i = 0; i < json.length; i++) {
        var c = json.charCodeAt(i);
        a = (a + c) % 65535;
        if (c < 0xdc00 || c > 0xdfff)
            b = (b + c) % 65535;
    } return [a.toString(16), b.toString(16)]; }
    NS.exportBackup = function (state) {
        var json = JSON.stringify({ app: 'LogicLandKids', schema: NS.SCHEMA_VERSION, exportedAt: new Date().toISOString(), state: normalize(state) });
        return 'LLK9.' + checksums(json)[0] + '.' + NS.safeB64Encode(json);
    };
    NS.importBackup = function (code) {
        var parts = String(code || '').trim().split('.');
        if (parts.length !== 3 || !/^LLK[2-9]$/.test(parts[0]))
            throw new Error('Formato backup non riconosciuto');
        var json = '';
        try {
            json = NS.safeB64Decode(parts[2]);
        }
        catch (_e) {
            throw new Error('Backup danneggiato o incompleto');
        }
        if (checksums(json).indexOf(parts[1]) < 0)
            throw new Error('Backup danneggiato o incompleto');
        var payload = JSON.parse(json);
        if (payload.app !== 'LogicLandKids' || !payload.state)
            throw new Error('Backup non valido');
        return NS.normalizeState(payload.state);
    };
    /* ===== Parole straniere: ripasso dilazionato (scatole di Leitner) ===== */
    NS.wordStats = function (state, key) { return __assign({ correct: 0, wrong: 0, box: 1, due: 0, lastSeen: 0 }, (state.english.words[key] || {})); };
    NS.recordWord = function (state, lang, word, ok) {
        var key = lang === 'es' ? 'es:' + word.en : word.en, s = NS.wordStats(state, key);
        if (ok) {
            s.correct++;
            s.box = NS.clamp(s.box + 1, 1, 6);
            s.due = Date.now() + [0, 1, 3, 7, 14, 30, 45][s.box] * NS.DAY_MS;
            state.daily.englishCorrect++;
        }
        else {
            s.wrong++;
            s.box = 1;
            s.due = Date.now() + 10 * 60 * 1000;
        }
        s.lastSeen = Date.now();
        state.english.words[key] = s;
    };
})(window.LogicLand);
