'use strict';
/* v10 — Regole di gioco: punti, stelle, cancelli dei livelli, sblocco dei giochi, gradi e monete.
   Tutto dipende da come si gioca: niente si apre da solo. */
(function (NS) {
    /* ----- Punti di un livello (0-1000) -----
       Precisione  0 errori = 700 · 1 errore = 560 · 2 errori = 420 (al terzo errore il livello finisce)
       Velocità    fino a 200 (negli enigmi: poche mosse invece che poco tempo)
       Serie       fino a 100 per le risposte giuste di fila                                        */
    NS.POINTS = { precision: [700, 560, 420], speed: 200, streak: 100, twoStars: 700, threeStars: 900 };
    NS.levelPoints = function (r) {
        var P = NS.POINTS, e = NS.clamp(r.errors || 0, 0, 2);
        var precision = P.precision[e], speed = Math.round(P.speed * NS.clamp(r.speed || 0, 0, 1)), streak = Math.round(P.streak * NS.clamp(r.streak === undefined ? [1, .6, .3][e] : r.streak, 0, 1));
        return { precision: precision, speed: speed, streak: streak, total: precision + speed + streak };
    };
    // 1 stella = livello superato · 2 = almeno 700 punti · 3 = nessun errore e almeno 900 punti
    NS.starsFor = function (points, errors) { return points >= NS.POINTS.threeStars && !errors ? 3 : points >= NS.POINTS.twoStars ? 2 : 1; };
    // Velocità di una risposta: piena entro il primo 30% del tempo, poi cala fino a zero.
    NS.quickness = function (leftFraction) { return NS.clamp(leftFraction / 0.7, 0, 1); };
    /* ----- Livelli ----- cancelli: servono stelle prese NEI livelli precedenti dello stesso gioco */
    NS.GATES = { 6: 8, 11: 18 };
    NS.BOSS = { 5: 'bronzo', 10: 'argento', 15: 'oro' };
    NS.levelState = function (state, id, l) {
        var g = state.games[id] || NS.freshGame(), stars = g.stars[l - 1] || 0;
        var before = NS.sum(g.stars.slice(0, l - 1));
        if (state.settings.unlockAll)
            return { open: true, stars: stars, before: before };
        if (stars > 0)
            return { open: true, stars: stars, before: before };
        if (l > 1 && !g.stars[l - 2])
            return { open: false, stars: stars, before: before, why: 'prev' };
        var need = NS.GATES[l] || 0;
        if (need && before < need)
            return { open: false, stars: stars, before: before, why: 'gate', need: need, missing: need - before };
        return { open: true, stars: stars, before: before };
    };
    // Il livello da proporre: il primo aperto non ancora superato, altrimenti quello con meno stelle.
    NS.nextLevel = function (state, id) {
        var g = state.games[id] || NS.freshGame();
        for (var l = 1; l <= NS.MAX_LEVEL; l++)
            if (!g.stars[l - 1]) {
                if (NS.levelState(state, id, l).open)
                    return l;
                var low_1 = 1;
                for (var k = 1; k < l; k++)
                    if (g.stars[k - 1] < g.stars[low_1 - 1])
                        low_1 = k;
                return low_1;
            }
        var low = NS.MAX_LEVEL;
        for (var k = NS.MAX_LEVEL; k >= 1; k--)
            if (g.stars[k - 1] < g.stars[low - 1])
                low = k;
        return low;
    };
    /* ----- Sblocco dei giochi con le stelle totali -----
       8 giochi aperti all'inizio (uno per mondo), poi uno alla volta con distanze che crescono piano. */
    NS.STARTERS = [31, 1, 7, 8, 16, 70, 51, 14];
    var ORDER = [40, 54, 33, 60, 75, 52, 53, 34, 71, 42, 55, 32, 72, 5, 56, 11, 78, 41, 74, 76, 61, 9, 73, 77, 57];
    var AT = [3, 6, 9, 12, 16, 20, 24, 28, 33, 38, 43, 48, 54, 60, 66, 72, 79, 86, 93, 100, 108, 116, 124, 132, 140];
    NS.UNLOCK_AT = {};
    NS.STARTERS.forEach(function (id) { NS.UNLOCK_AT[id] = 0; });
    ORDER.forEach(function (id, i) { NS.UNLOCK_AT[id] = AT[i]; });
    NS.GAME_ORDER = NS.STARTERS.concat(ORDER);
    NS.gameOpen = function (state, id) {
        return !!(state.settings.unlockAll || state.unlocked[id] || NS.totalStars(state) >= NS.UNLOCK_AT[id]);
    };
    // Il prossimo gioco da aprire e quanto manca.
    NS.nextGame = function (state) {
        var have = NS.totalStars(state), list = NS.GAME_ORDER.filter(function (id) { return !NS.gameOpen(state, id); });
        if (!list.length)
            return null;
        var id = list[0], at = NS.UNLOCK_AT[id], i = NS.GAME_ORDER.indexOf(id), prev = i > 0 ? NS.UNLOCK_AT[NS.GAME_ORDER[i - 1]] : 0;
        return { id: id, at: at, have: have, missing: at - have, from: prev, left: list.length };
    };
    // Fissa come aperti i giochi raggiunti (una volta aperto, un gioco resta aperto). Restituisce i nuovi.
    NS.syncUnlocks = function (state) {
        var fresh = [], have = NS.totalStars(state);
        NS.GAME_ORDER.forEach(function (id) { if (!state.unlocked[id] && have >= NS.UNLOCK_AT[id]) {
            state.unlocked[id] = 1;
            if (NS.UNLOCK_AT[id])
                fresh.push(id);
        } });
        return fresh;
    };
    /* ----- Medaglie di un gioco: bronzo, argento, oro (sfide 5, 10, 15) e diamante con 45 stelle ----- */
    NS.medals = function (state, id) {
        var g = state.games[id] || NS.freshGame();
        return { bronze: g.stars[4] > 0, silver: g.stars[9] > 0, gold: g.stars[14] > 0, diamond: NS.sum(g.stars) === 45 };
    };
    /* ----- Gradi: somma dei punti migliori di tutti i livelli ----- */
    NS.RANKS = [['🐣', 'Pulcino', 0], ['🐿️', 'Scoiattolo', 3000], ['🐬', 'Delfino', 8000], ['🦉', 'Gufo', 16000], ['🐺', 'Lupo', 28000], ['🐯', 'Tigre', 45000],
        ['🦁', 'Leone', 70000], ['🦅', 'Aquila', 105000], ['🐉', 'Drago', 155000], ['🦄', 'Unicorno', 220000], ['🚀', 'Astronauta', 300000], ['👑', 'Leggenda', 400000]];
    NS.totalPoints = function (state) { return NS.sum(NS.GAMES.map(function (g) { return NS.sum((state.games[g.id] || NS.freshGame()).pts); })); };
    NS.rankOf = function (points) {
        var i = 0;
        while (i + 1 < NS.RANKS.length && points >= NS.RANKS[i + 1][2])
            i++;
        var r = NS.RANKS[i], n = NS.RANKS[i + 1] || null;
        return { index: i, icon: r[0], name: r[1], from: r[2], next: n ? { icon: n[0], name: n[1], at: n[2] } : null, pct: n ? NS.clamp((points - r[2]) / (n[2] - r[2]), 0, 1) : 1 };
    };
    /* ----- Monete ----- */
    NS.COST = { hint: 10, life: 25 };
    NS.AVATARS = [['🦊', 0], ['🐱', 0], ['🐶', 0], ['🐰', 0], ['🐼', 0], ['🐨', 30], ['🐸', 40], ['🐵', 50], ['🐷', 60], ['🐧', 70], ['🐯', 80], ['🦁', 90], ['🐙', 110], ['🦉', 130],
        ['🦖', 150], ['🦄', 180], ['🐲', 210], ['🤖', 240], ['👽', 270], ['🧚', 300], ['🧙', 330], ['🦸', 360], ['👸', 400], ['🤴', 400]];
    NS.ownsAvatar = function (state, a) { var x = NS.AVATARS.filter(function (v) { return v[0] === a; })[0]; return !x || x[1] === 0 || !!state.avatars[a]; };
    /* ----- Fine livello: aggiorna lo stato e dice che cosa è cambiato ----- */
    NS.recordWin = function (state, id, l, r) {
        var g = state.games[id], pts = NS.levelPoints(r), errors = NS.clamp(r.errors || 0, 0, 2), stars = NS.starsFor(pts.total, errors);
        var oldStars = g.stars[l - 1], oldPts = g.pts[l - 1], rankBefore = NS.rankOf(NS.totalPoints(state)), nextWasOpen = l < NS.MAX_LEVEL && NS.levelState(state, id, l + 1).open;
        var gateOpen = [6, 11].filter(function (k) { return NS.levelState(state, id, k).open; });
        g.stars[l - 1] = Math.max(oldStars, stars);
        g.pts[l - 1] = Math.max(oldPts, pts.total);
        g.best = Math.max(g.best || 0, stars);
        g.wins++;
        var gained = g.stars[l - 1] - oldStars, coins = 5 * stars + 10 * gained + (oldStars ? 0 : NS.BOSS[l] ? 20 : 0);
        state.economy.coins += coins;
        state.economy.xp += pts.total;
        state.totals.sessions++;
        state.totals.points = NS.totalPoints(state);
        state.daily.gamesCompleted++;
        state.economy.stars = NS.totalStars(state);
        for (var k = 1; k <= NS.MAX_LEVEL; k++)
            if (NS.levelState(state, id, k).open)
                g.level = k;
            else
                break;
        var unlocked = NS.syncUnlocks(state), rankAfter = NS.rankOf(state.totals.points), nextOpen = l < NS.MAX_LEVEL && NS.levelState(state, id, l + 1).open;
        return { points: pts, stars: stars, gained: gained, coins: coins, firstTime: !oldStars, record: pts.total > oldPts && oldPts > 0, best: g.pts[l - 1], bestStars: g.stars[l - 1], nextOpen: nextOpen, nextJustOpened: nextOpen && !nextWasOpen, gate: l < NS.MAX_LEVEL && !nextOpen ? NS.levelState(state, id, l + 1) : null,
            gatesOpened: [6, 11].filter(function (k) { return gateOpen.indexOf(k) < 0 && NS.levelState(state, id, k).open; }), unlocked: unlocked, rankUp: rankAfter.index > rankBefore.index ? rankAfter : null, medal: !oldStars && NS.BOSS[l] ? NS.BOSS[l] : null, diamond: gained > 0 && NS.medals(state, id).diamond };
    };
})(window.LogicLand);
