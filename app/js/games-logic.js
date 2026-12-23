'use strict';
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
/* v10 — Bosco dei rompicapi: Chi è l'intruso (7), Sequenze di Figure (8), Matrici (9),
   Blocchi Logici (11) ed Equazioni con Figure (41). */
(function (NS) {
    var rnd = NS.rnd, pick = NS.pick, sh = NS.shuffle, E = NS.E, R = NS.range;
    var bagPick = function (mem, key, list) { if (!mem[key] || !mem[key].length)
        mem[key] = sh(list); return mem[key].pop(); };
    NS.bagPick = bagPick;
    // griglia di carte da toccare
    var cards = function (list, cols, cls, tap) { return '<div class="cards k' + cols + ' ' + (cls || '') + '">' + list.map(function (h, i) { return '<button type="button" class="cd" ' + (tap === false ? '' : 'data-tap="' + i + '"') + '>' + h + '</button>'; }).join('') + '</div>'; };
    NS.cards = cards;
    var colsFor = function (n) { return n <= 4 ? 2 : n <= 6 ? 3 : n === 8 ? 4 : n <= 9 || n === 12 && !NS.isLand() ? 3 : 4; };
    NS.colsFor = colsFor;
    /* ==================== 7. CHI È L'INTRUSO? ====================
       Si tocca direttamente l'intruso. Carico = figure da controllare × sottigliezza della differenza. */
    var CAT = [
        ['animali', ['🐶', '🐱', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🐮', '🐷', '🐵', '🐸'], 1], ['frutti', ['🍎', '🍐', '🍊', '🍋', '🍌', '🍇', '🍓', '🍒', '🍑', '🍍'], 2], ['mezzi con le ruote', ['🚗', '🚌', '🚲', '🚜', '🚑', '🚕', '🚒', '🛵'], 3],
        ['vestiti', ['👕', '👖', '🧦', '🧥', '👗', '🧤', '🧣'], 4], ['strumenti musicali', ['🎸', '🎹', '🥁', '🎺', '🎻'], 5], ['dolci', ['🍪', '🍩', '🧁', '🍰', '🍫', '🍬'], 2], ['verdure', ['🥕', '🥦', '🌽', '🍆', '🥬'], 2],
        ['attrezzi', ['🔨', '🔧', '🪛', '🪚', '🪓'], 5], ['fiori', ['🌷', '🌹', '🌻', '🌼', '🌸'], 6], ['cose della scuola', ['✏️', '📏', '📕', '✂️', '🎒'], 5]
    ];
    var NEAR = [[1, 5], [1, 6], [5, 6], [2, 7], [4, 7], [9, 4], [3, 9], [0, 2]];
    var PROP = [
        ['volano', ['🐦', '🦋', '🐝', '✈️', '🚁', '🦇', '🦅'], ['🚗', '🐢', '🐍', '🚲', '🐧']], ['vivono nell’acqua', ['🐟', '🐙', '🦀', '🐬', '🐳', '🦈', '🦐'], ['🐦', '🐴', '🐝', '🦔']],
        ['hanno le ruote', ['🚗', '🚲', '🛴', '🚌', '🛒', '🚜', '🛹'], ['⛵', '🚁', '🎈', '🛷']], ['sono freddi', ['❄️', '🍦', '⛄', '🧊', '🍧'], ['🔥', '☕', '🌶️', '🌋']], ['fanno luce', ['💡', '☀️', '🔦', '🕯️', '⭐', '🔥'], ['🧱', '📦', '🎒', '🥄']],
        ['suonano', ['🎸', '🥁', '🎺', '🔔', '🎹', '🎻'], ['🔨', '📚', '🧸', '🍴']], ['sono rotondi', ['⚽', '🍊', '🍪', '🎱', '🌕', '🏀'], ['📕', '🎁', '✏️', '🍌']], ['si indossano', ['👕', '🧢', '👟', '🧤', '👖', '🧣'], ['🪑', '🥄', '📏', '🍰']],
        ['hanno quattro zampe', ['🐕', '🐎', '🐄', '🐘', '🐈', '🐖'], ['🐓', '🐍', '🐟', '🦆']], ['si mangiano', ['🍎', '🍕', '🧀', '🍞', '🥕', '🍰'], ['⚽', '🧦', '🔑', '🪨']], ['servono quando piove', ['☂️', '🧥', '👢'], ['🕶️', '🍦', '👙']]
    ].filter(function (p) { return p[1].length >= 5; });
    var POLY = { F: [[1, 0], [2, 0], [0, 1], [1, 1], [1, 2]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], P: [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2]], N: [[1, 0], [1, 1], [0, 1], [0, 2], [0, 3]], Y: [[1, 0], [0, 1], [1, 1], [1, 2], [1, 3]] };
    NS.poly = function (cells, col, o) {
        o = o || {};
        var xs = cells.map(function (c) { return c[0]; }), ys = cells.map(function (c) { return c[1]; }), w = Math.max.apply(null, xs) + 1, h = Math.max.apply(null, ys) + 1, u = 100 / ((o.d || Math.sqrt(w * w + h * h)) + .15), ox = 50 - w * u / 2, oy = 50 - h * u / 2, C = NS.COL;
        return '<svg class="sv poly" viewBox="0 0 100 100"><g transform="rotate(' + (o.rot || 0) + ' 50 50)' + (o.mir ? ' translate(100 0) scale(-1 1)' : '') + '">' + cells.map(function (c, i) { var k = o.mark === i ? 'y' : col; return '<rect x="' + (ox + c[0] * u + .8).toFixed(1) + '" y="' + (oy + c[1] * u + .8).toFixed(1) + '" width="' + (u - 1.6).toFixed(1) + '" height="' + (u - 1.6).toFixed(1) + '" rx="' + (u * .16).toFixed(1) + '" fill="' + C[k][1] + '" stroke="' + C[k][2] + '" stroke-width="2.4"/>' + (o.mark === i ? '<circle cx="' + (ox + (c[0] + .5) * u).toFixed(1) + '" cy="' + (oy + (c[1] + .5) * u).toFixed(1) + '" r="' + (u * .2).toFixed(1) + '" fill="' + C.r[1] + '"/>' : ''); }).join('') + '</g></svg>';
    };
    var KW7 = { cat: .58, near: .94, easy: 1.1, detail: 1.35, prop: 2.45, count: 2.2, order: 2.48, tiny: 2.68, rule: 3.84, calc: 3.9, mirror: 4 };
    NS.defineLevels(7, [
        { t: 'Uno non fa parte del gruppo', k: 'cat', q: 6, s: 20 }, { t: 'Gruppi che si somigliano: frutta, dolci, verdura…', k: 'near', q: 6, s: 20 }, { t: 'Mostriciattoli: uno è diverso', k: 'easy', q: 8, s: 20 },
        { t: 'Un solo dettaglio diverso', k: 'detail', q: 9, s: 22 }, { t: 'Sfida: dodici figure, un dettaglio diverso', k: 'mix', of: ['near', 'detail', 'easy'], q: 12, s: 24 }, { t: 'Che cosa hanno in comune? Uno no!', k: 'prop', q: 6, s: 26 },
        { t: 'Conta i pallini: uno ne ha un numero diverso', k: 'count', q: 12, a: [4, 6], s: 28 }, { t: 'Stesso ordine dei colori… tranne uno', k: 'order', q: 12, len: 3, s: 30 }, { t: 'Sedici mostriciattoli, un dettaglio piccolo', k: 'tiny', q: 16, s: 34 },
        { t: 'Sfida: pallini, ordine e dettagli, sedici carte', k: 'mix', of: ['count', 'order', 'tiny'], q: 16, a: [6, 8], len: 4, s: 40 }, { t: 'Numeri: uno non rispetta la regola', k: 'rule', q: 12, s: 36 }, { t: 'Conti: uno dà un risultato diverso', k: 'calc', q: 12, m: 12, s: 50 },
        { t: 'Sedici figure girate: una è allo specchio', k: 'mirror', q: 16, s: 56 }, { t: 'Sedici conti, numeri fino a 20', k: 'calc', q: 16, m: 20, s: 70 }, { t: 'Sfida d’oro: regole, conti e specchi', k: 'mix', of: ['rule', 'calc', 'mirror'], q: 16, m: 20, s: 66 }
    ], function (r) { var w = r.of ? Math.max.apply(null, r.of.map(function (k) { return KW7[k]; })) * 1.06 : KW7[r.k]; return w * (1 + r.q / 11) * (1 + (r.m || r.len || 0) / 200); });
    var dotCard = function (n) { var spots = sh(R(12)).slice(0, n); return '<svg class="sv dots" viewBox="0 0 100 80">' + spots.map(function (p) { return '<circle cx="' + (14 + (p % 4) * 24 + rnd(-3, 3)) + '" cy="' + (15 + Math.floor(p / 4) * 25 + rnd(-3, 3)) + '" r="8.5" fill="url(#gr-b)" stroke="#1553c0" stroke-width="2.5"/>'; }).join('') + '</svg>'; };
    var randMon = function () { return NS.MON_SIZE.map(function (z) { return rnd(0, z - 1); }); };
    var strip = function (cs) { return '<span class="strip">' + cs.map(function (c) { return NS.shape('circle', c); }).join('') + '</span>'; };
    NS.GEN[7] = function (l, cx) {
        var r = cx.row, k = r.of ? bagPick(cx.mem, 'k', r.of) : r.k, n = k === 'cat' || k === 'near' || k === 'prop' ? Math.min(r.q, k === 'prop' ? 6 : r.q) : r.q;
        var list = [], odd, why, ask = 'Chi è l’intruso? Toccalo!', cls = '';
        var at = rnd(0, n - 1);
        var fill = function (good, bad) { var g = good.slice(); return R(n).map(function (i) { return i === at ? bad : g.pop(); }); };
        if (k === 'cat' || k === 'near') {
            var a = void 0, b = void 0;
            if (k === 'near') {
                var p = bagPick(cx.mem, 'near', NEAR);
                a = CAT[p[0]];
                b = CAT[p[1]];
                if (rnd(0, 1) && b[1].length >= 5) {
                    var t = a;
                    a = b;
                    b = t;
                }
            }
            else {
                a = bagPick(cx.mem, 'cat', CAT.slice(0, 6));
                do {
                    b = pick(CAT);
                } while (b[2] === a[2]);
            }
            var g = sh(a[1]);
            while (g.length < n)
                g = g.concat(sh(a[1]));
            odd = pick(b[1]);
            list = fill(g.slice(0, n - 1), odd).map(function (e) { return E(e); });
            why = 'Sono tutti ' + a[0] + ', tranne ' + odd + '.';
            if (/verdure|cose/.test(a[0]))
                why = 'Sono tutte ' + a[0] + ', tranne ' + odd + '.';
            cls = 'big';
        }
        else if (k === 'prop') {
            var p = bagPick(cx.mem, 'prop', PROP);
            odd = pick(p[2]);
            var g = sh(p[1]);
            while (g.length < n - 1)
                g.push(pick(p[1]));
            list = fill(g.slice(0, n - 1), odd).map(function (e) { return E(e); });
            why = 'Tutti ' + p[0] + ', tranne ' + odd + '.';
            cls = 'big';
        }
        else if (k === 'easy' || k === 'detail' || k === 'tiny') {
            var a_1 = randMon(), b_1 = a_1.slice(), f = k === 'easy' ? pick([0, 1]) : k === 'detail' ? pick([2, 3, 4, 5]) : pick([2, 3, 5]);
            do {
                b_1[f] = rnd(0, NS.MON_SIZE[f] - 1);
            } while (b_1[f] === a_1[f]);
            list = R(n).map(function (i) { return NS.monster(i === at ? b_1 : a_1); });
            why = 'Cambia un dettaglio: <b>' + NS.MON_FEAT[f] + '</b>.';
            ask = 'Uno è diverso dagli altri: toccalo!';
        }
        else if (k === 'count') {
            var m_1 = rnd(r.a[0], r.a[1]), o_1 = m_1 + (rnd(0, 1) ? 1 : -1);
            list = R(n).map(function (i) { return dotCard(i === at ? o_1 : m_1); });
            why = 'Le altre carte hanno ' + m_1 + ' pallini, questa ' + o_1 + '.';
            ask = 'Quale carta ha un numero diverso di pallini?';
        }
        else if (k === 'order') {
            var a_2 = sh(['r', 'b', 'y', 'g', 'p', 'o']).slice(0, r.len), b_2 = a_2.slice(), x = rnd(0, r.len - 2), t = b_2[x];
            b_2[x] = b_2[x + 1];
            b_2[x + 1] = t;
            list = R(n).map(function (i) { return strip(i === at ? b_2 : a_2); });
            why = 'Le altre hanno questo ordine: ' + strip(a_2);
            ask = 'Quale fila ha i colori in un altro ordine?';
        }
        else if (k === 'rule') {
            // regole che un bambino può vedere nei numeri: nessun altro numero deve poter essere l'intruso per un motivo diverso
            var SEE_1 = [function (v) { return v % 2 === 0; }, function (v) { return v % 2 === 1; }, function (v) { return v % 5 === 0; }, function (v) { return v % 3 === 0; }, function (v) { return v > 10 && v % 11 === 0; }, function (v) { return v > 50; }, function (v) { return v < 50; }, function (v) { return v < 10; }, function (v) { return v >= 10; }, function (v) { return v % 10 === 0; }], clear = function (a, o) { return SEE_1.every(function (f) { var b = a.filter(function (v) { return !f(v); }); return b.length !== 1 || b[0] === o; }); };
            var T_1, g = void 0, go = 0;
            do {
                T_1 = pick([['pari', function (v) { return v % 2 === 0; }, 2, 60], ['dispari', function (v) { return v % 2 === 1; }, 1, 59], ['nella tabellina del 5', function (v) { return v % 5 === 0; }, 5, 95], ['con due cifre uguali', function (v) { return v > 10 && v % 11 === 0; }, 11, 99], ['più grandi di 50', function (v) { return v > 50; }, 51, 99], ['nella tabellina del 3', function (v) { return v % 3 === 0; }, 3, 54]]);
                var ok = sh(R(T_1[3] - T_1[2] + 1, T_1[2]).filter(T_1[1])), bad = sh(R(T_1[3] - T_1[2] + 20, Math.max(1, T_1[2] - 19)).filter(function (v) { return !T_1[1](v) && v >= 1; }));
                g = ok.slice(0, n - 1);
                while (g.length < n - 1)
                    g = g.concat(ok.slice(0, n - 1 - g.length));
                odd = bad[0];
            } while (!clear(g.concat(odd), odd) && ++go < 200);
            list = fill(g, odd).map(function (v) { return '<b class="nm">' + v + '</b>'; });
            why = 'Sono tutti numeri ' + T_1[0] + ', tranne ' + odd + '.';
            ask = 'Quale numero non rispetta la regola?';
        }
        else if (k === 'calc') {
            var m = rnd(Math.floor(r.m / 2) + 1, r.m), mk = function (v) { var o = []; for (var a = 1; a < v; a++)
                o.push(a + ' + ' + (v - a)); for (var b = 1; b <= 9; b++)
                o.push((v + b) + ' − ' + b); for (var a = 2; a <= 5; a++)
                if (v % a === 0 && v / a > 1)
                    o.push(a + ' × ' + v / a); return sh(NS.uniq(o)); };
            var g = mk(m);
            odd = pick(mk(m + (rnd(0, 1) ? 1 : -1)));
            list = fill(g.slice(0, n - 1), odd).map(function (v) { return '<b class="nm sm" data-x="' + v + '">' + v + '</b>'; });
            why = 'Tutti fanno ' + m + ', ma ' + odd + ' no.';
            ask = 'Quale conto dà un risultato diverso?';
        }
        else {
            var p_1 = POLY[pick(['F', 'L', 'P', 'N', 'Y'])], c_1 = pick(['b', 'g', 'p', 'o', 'r']), rots = R(n).map(function (i) { return (i % 4) * 90 + (l >= 15 ? 45 : 0); }), ro_1 = sh(rots);
            list = R(n).map(function (i) { return NS.poly(p_1, c_1, { rot: ro_1[i], mir: i === at }); });
            why = 'Le altre sono la stessa figura girata: questa è allo specchio.';
            ask = 'Una figura è allo specchio: qual è?';
            cls = 'pol';
        }
        return { ask: ask, vis: cards(list, colsFor(n), cls), ans: String(at), why: why, whyOk: why, tip: 'Confronta le figure a due a due.', kind: k, size: n };
    };
    /* ==================== 8. SEQUENZE DI FIGURE ====================
       Perle su un filo: colore, forma, grandezza, verso e quantità seguono cicli da scoprire. */
    var SH = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'hexagon', 'flower'], CO = ['r', 'b', 'y', 'g', 'p', 'o'];
    // c/s/z/d = cicli di colore, forma, grandezza, verso (indici); q = perle mostrate; miss = perle nascoste
    NS.defineLevels(8, [
        { t: 'Due colori che si alternano', c: [0, 1], q: 5, o: 3, w: 1.2, s: 16 }, { t: 'Tre colori che si ripetono', c: [0, 1, 2], q: 6, o: 3, w: 1.7, s: 18 }, { t: 'Ritmi nuovi: due uguali e uno diverso', c: [0, 0, 1], q: 7, o: 3, w: 2.2, s: 20 },
        { t: 'Colore e forma insieme, perla nascosta in mezzo', c: [0, 1, 2], sh: [0, 1, 2], q: 7, o: 4, w: 2.5, s: 24, hole: 1 }, { t: 'Sfida: quattro perle diverse, buco ovunque', c: [0, 1, 2, 3], sh: [0, 1, 1, 2], q: 9, o: 4, w: 2.7, s: 28, hole: 1 },
        { t: 'La collana allo specchio', mirror: 1, c: [0, 1, 2, 3, 4], sh: [0, 1, 2, 3, 0], q: 9, o: 4, w: 4.2, s: 30 }, { t: 'Il colore ha un ritmo, la forma un altro', c: [0, 1], sh: [0, 1, 2], q: 8, o: 4, w: 4.4, s: 34 }, { t: 'Le frecce girano a ogni passo', c: [0, 1, 2], d: 1, q: 8, o: 4, w: 4.6, s: 36, arrow: 1 },
        { t: 'Le perle aumentano: 1, 2, 3…', grow: 1, q: 10, o: 4, w: 6.2, s: 38 }, { t: 'Sfida: due perle nascoste vicine', c: [0, 1, 2], sh: [0, 1], q: 10, o: 5, w: 4.9, s: 46, hole: 1, miss: 2 }, { t: 'Piccola, media, grande: due ritmi diversi', c: [0, 1, 2], z: [0, 1, 2, 1], q: 10, o: 5, w: 6, s: 46, hole: 1 },
        { t: 'Tre ritmi insieme: colore, forma e misura', c: [0, 1], sh: [0, 1, 2], z: [0, 2], q: 10, o: 5, w: 7.3, s: 52, hole: 1 }, { t: 'Colore, forma e numeri che crescono', c: [0, 1, 2], sh: [0, 1], num: 1, q: 9, o: 5, w: 8.2, s: 56, hole: 1 },
        { t: 'Due gruppi che crescono insieme', grow: 2, sh: [0, 1], q: 13, o: 6, w: 8.4, s: 60, hole: 1 }, { t: 'Sfida d’oro: tre ritmi e due perle nascoste', c: [0, 1, 2], sh: [0, 1], z: [0, 1, 2, 1], q: 12, o: 6, w: 7.4, s: 70, hole: 1, miss: 2 }
    ], function (r) {
        var gcd = function (x, y) { return y ? gcd(y, x % y) : x; }, per = [r.c, r.sh, r.z].map(function (a) { return a ? a.length : 1; }).concat(r.d ? 4 : 1), uni = r.grow || r.mirror ? 0 : per.reduce(function (a, b) { return a * b / gcd(a, b); }, 1);
        return r.w + .25 * (r.q - 5) + .4 * (r.o - 3) + (r.miss === 2 ? 1 : 0) + (r.hole ? .3 : 0) + .12 * Math.min(uni, 12);
    });
    var bead = function (b) { return b.arrow ? '<span class="bd z' + (b.z === undefined ? 2 : b.z) + '">' + NS.shape('arrow', b.c, { rot: b.d * 90 }) + '</span>' : '<span class="bd z' + (b.z === undefined ? 2 : b.z) + '">' + NS.shape(b.s, b.c) + (b.n ? '<b>' + b.n + '</b>' : '') + '</span>'; };
    var bkey = function (b) { return [b.c, b.s || '', b.z === undefined ? '' : b.z, b.d === undefined ? '' : b.d, b.n || ''].join('.'); };
    NS.GEN[8] = function (l, cx) {
        var r = cx.row, cs = sh(CO), ss = sh(SH), d0 = rnd(0, 3), n0 = rnd(1, 5), dn = rnd(1, 3), turn = pick([1, 3]), total = r.q + 3, seq = [];
        var why = '';
        if (r.grow) {
            var k = 1;
            while (seq.length < total + 6) {
                for (var i = 0; i < k; i++)
                    seq.push({ c: cs[0], s: ss[0] });
                for (var i = 0; i < (r.grow === 2 ? k : 1); i++)
                    seq.push({ c: cs[1], s: r.sh ? ss[1] : ss[0] });
                k++;
            }
            why = r.grow === 2 ? 'I due gruppi crescono insieme: 1 e 1, 2 e 2, 3 e 3…' : 'Il primo gruppo cresce di una perla ogni volta: 1, 2, 3…';
        }
        else if (r.mirror) {
            var h = (r.q - 1) / 2, half = R(h + 1).map(function (i) { return ({ c: cs[i % 6], s: ss[i % 6] }); });
            for (var i = 0; i < r.q; i++)
                seq.push(half[i <= h ? i : r.q - 1 - i]);
            why = 'La seconda metà ripete la prima al contrario, come in uno specchio.';
        }
        else {
            for (var i = 0; i < total; i++) {
                var b = { c: cs[r.c[i % r.c.length]], s: r.sh ? ss[r.sh[i % r.sh.length]] : ss[0] };
                if (r.arrow) {
                    b.arrow = 1;
                    b.s = 'arrow';
                    b.d = (d0 + i * turn) % 4;
                }
                if (r.z)
                    b.z = r.z[i % r.z.length];
                if (r.num)
                    b.n = n0 + i * dn;
                seq.push(b);
            }
            var parts = [];
            parts.push('colori: ' + r.c.map(function (x) { return NS.shape('circle', cs[x]); }).join(''));
            if (r.sh)
                parts.push('forme: ' + r.sh.map(function (x) { return NS.shape(ss[x], 'w'); }).join(''));
            if (r.d)
                parts.push('la freccia fa un quarto di giro');
            if (r.z)
                parts.push('misure: ' + r.z.map(function (x) { return ['piccola', 'media', 'grande'][x]; }).join(', '));
            if (r.num)
                parts.push('i numeri fanno +' + dn);
            why = 'Si ripetono ' + parts.join('; ') + '.';
        }
        var m = r.miss || 1, q = r.q;
        var at = r.hole ? rnd(Math.min(3, q - m - 1), q - m - 1) : r.mirror ? rnd((q + 1) / 2, q - 1) : q - m;
        if (r.hole && r.grow)
            at = rnd(5, q - m - 1);
        if (!r.hole && !r.mirror)
            at = q - 1;
        var want = R(m).map(function (i) { return seq[at + i]; }), ansK = want.map(bkey).join('|'), opts = [want], seen = {};
        seen[ansK] = 1;
        var guard = 0;
        var pool = seq.slice(0, q);
        while (opts.length < r.o && guard++ < 900) {
            var o = want.map(function (b) { return Object.assign({}, b); }), t = o[rnd(0, m - 1)], f = pick(['c', 'c'].concat(r.sh ? ['s', 's'] : [], r.z ? ['z', 'z'] : [], r.arrow ? ['d', 'd'] : [], r.num ? ['n', 'n'] : [], m === 2 ? ['x'] : []));
            if (f === 'c')
                t.c = guard < 200 ? pick(pool).c : pick(CO);
            else if (f === 's')
                t.s = guard < 200 ? pick(pool).s : pick(SH);
            else if (f === 'z')
                t.z = rnd(0, 2);
            else if (f === 'd')
                t.d = rnd(0, 3);
            else if (f === 'n')
                t.n = Math.max(1, t.n + pick([-1, 1, -dn, dn]));
            else
                o.reverse();
            if (guard > 60 && rnd(0, 2) === 0) {
                t.c = pick(CO);
            }
            var k = o.map(bkey).join('|');
            if (!seen[k]) {
                seen[k] = 1;
                opts.push(o);
            }
        }
        var per = q <= 5 ? 5 : q <= 6 ? 3 : q <= 8 ? 4 : q === 9 ? 5 : q === 10 ? 5 : q <= 12 ? 6 : 5, rows = [];
        for (var i = 0; i < q; i += per)
            rows.push(R(Math.min(per, q - i), i));
        return {
            ask: m === 2 ? 'Quali due perle mancano?' : 'Quale perla manca?', vis: '<div class="neck">' + rows.map(function (w) { return '<div class="nrow">' + w.map(function (i) { return i >= at && i < at + m ? '<span class="bd hole" data-i="' + (i - at) + '">?</span>' : bead(seq[i]); }).join('') + '</div>'; }).join('') + '</div>',
            opts: sh(opts).map(function (o) { return ({ v: o.map(bkey).join('|'), h: o.map(bead).join('') }); }), okind: 'bead' + (m === 2 ? ' two' : ''), ans: ansK, cols: m === 2 ? (r.o === 4 ? 2 : 3) : undefined, why: why, whyOk: l >= 4 ? why : '', tip: r.grow ? 'Conta quante perle uguali ci sono in ogni gruppo.' : 'Guarda prima solo i colori, poi solo le forme.',
            after: function (root) { [].forEach.call(root.querySelectorAll('.bd.hole'), function (h) { h.innerHTML = NS.emojify(bead(want[Number(h.getAttribute('data-i'))])); h.classList.add('fill'); }); }, seq: pool.map(bkey), at: at
        };
    };
    /* ==================== 9. MATRICI LOGICHE ====================
       Quadri 2×2 e 3×3 con vere regole di riga e colonna. Carico = quadri da leggere × peso delle regole. */
    var seg = function (set, col) { var L = { a: 'M20 20H80', b: 'M80 20V80', c: 'M20 80H80', d: 'M20 20V80', e: 'M20 20L80 80', f: 'M80 20L20 80', g: 'M20 50H80', h: 'M50 20V80' }; return '<svg class="sv" viewBox="0 0 100 100">' + set.split('').map(function (k) { return '<path d="' + L[k] + '" stroke="' + NS.COL[col || 'p'][1] + '" stroke-width="11" stroke-linecap="round" fill="none"/>'; }).join('') + '</svg>'; };
    var POS = { 1: [[50, 50]], 2: [[30, 50], [70, 50]], 3: [[50, 28], [28, 70], [72, 70]], 4: [[30, 30], [70, 30], [30, 70], [70, 70]], 5: [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]], 7: [[24, 24], [50, 24], [76, 24], [36, 50], [64, 50], [36, 76], [64, 76]], 8: [[24, 24], [50, 24], [76, 24], [36, 50], [64, 50], [24, 76], [50, 76], [76, 76]], 9: [[24, 24], [50, 24], [76, 24], [24, 50], [50, 50], [76, 50], [24, 76], [50, 76], [76, 76]] };
    function cell(m) {
        if (m.g !== undefined)
            return seg(m.g, m.c);
        var n = m.n || 1, z = (m.z === 0 ? .55 : m.z === 1 ? .78 : 1) * (n === 1 ? 78 : n === 2 ? 40 : n <= 4 ? 36 : n <= 6 ? 29 : 25);
        return '<svg class="sv" viewBox="0 0 100 100">' + (POS[n] || POS[9]).map(function (p) { return '<g transform="translate(' + (p[0] - z / 2) + ' ' + (p[1] - z / 2) + ') scale(' + z / 100 + ')' + (m.r ? ' rotate(' + m.r * 90 + ' 50 50)' : '') + '">' + NS.shapeInner(m.s, m.c, { pat: m.p }) + '</g>'; }).join('') + '</svg>';
    }
    var mkey = function (m) { return [m.s || '', m.c || '', m.n || 1, m.z === undefined ? 2 : m.z, (m.s === 'circle' || m.s === 'hexagon' ? 0 : m.r || 0), m.p || '', m.g === undefined ? '' : m.g.split('').sort().join('')].join('.'); };
    var W9 = { two: 1, line: 1.7, latin: 2.45, latin2: 3.05, prog: 3.5, turn: 4.05, add: 4.6, over: 5.2, latin3: 5.75, sub: 6.85, xor: 7.64, three: 8, xor6: 8.45, sum3: 8.6 };
    NS.defineLevels(9, [
        { t: 'Quadro 2×2: stessa forma in riga, stesso colore in colonna', k: 'two', z: 2, o: 3, s: 20 }, { t: 'Quadro 3×3: forme in riga, colori in colonna', k: 'line', z: 3, o: 3, s: 24 }, { t: 'Ogni riga contiene tutte e tre le figure', k: 'latin', z: 3, o: 4, s: 28 },
        { t: 'Forme e colori: tutti e tre in ogni riga', k: 'latin2', z: 3, o: 4, s: 34 }, { t: 'Sfida: forme, colori e quantità 1, 2, 3', k: 'prog', z: 3, o: 4, s: 36 }, { t: 'La freccia fa un quarto di giro a ogni passo', k: 'turn', z: 3, o: 4, s: 40 },
        { t: 'Prima casella più seconda uguale terza', k: 'add', z: 3, o: 5, s: 44 }, { t: 'I disegni si sovrappongono', k: 'over', z: 3, o: 5, s: 48 }, { t: 'Forma, colore e grandezza cambiano insieme', k: 'latin3', z: 3, o: 5, s: 52 },
        { t: 'Sfida: somme, sovrapposizioni e tre regole', k: 'mix', of: ['add', 'over', 'latin3'], z: 3, o: 6, s: 56 }, { t: 'Prima casella meno seconda uguale terza', k: 'sub', z: 3, o: 6, s: 56 }, { t: 'Quello che è doppio sparisce', k: 'xor', z: 3, o: 5, s: 62 },
        { t: 'Tre regole: forma, quantità e colore', k: 'three', z: 3, o: 6, s: 66 }, { t: 'Doppio sparisce, con sei segni', k: 'xor6', z: 3, o: 6, s: 72 }, { t: 'Sfida d’oro: tutte le regole più difficili', k: 'mix', of: ['xor6', 'three', 'sum3'], z: 3, o: 6, s: 78 }
    ], function (r) { return (r.of ? Math.max.apply(null, r.of.map(function (k) { return W9[k]; })) * 1.06 : W9[r.k]) * (1 + r.o / 28) + (r.of ? .25 : 0); });
    NS.GEN[9] = function (l, cx) {
        var r = cx.row, k = r.of ? bagPick(cx.mem, 'k', r.of) : r.k, z = r.z, S = sh(['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'cross']).slice(0, 3), C = sh(CO).slice(0, 3), g = R(z).map(function () { return []; }), up = pick([1, 2]);
        var why = '';
        var lat = function (i, j, d) { return ((i * (d || 1) + j) % 3); };
        for (var i = 0; i < z; i++)
            for (var j = 0; j < z; j++) {
                var m = void 0;
                if (k === 'two' || k === 'line') {
                    m = { s: S[i], c: C[j] };
                    why = 'In ogni riga la forma è la stessa, in ogni colonna il colore è lo stesso.';
                }
                else if (k === 'latin') {
                    m = { s: S[lat(i, j, up)], c: C[0] };
                    why = 'In ogni riga ci sono tutte e tre le figure: guarda quale manca.';
                }
                else if (k === 'latin2') {
                    m = { s: S[lat(i, j, up)], c: C[lat(i, j, 3 - up)] };
                    why = 'Ogni riga contiene tutte le forme e tutti i colori, una volta sola.';
                }
                else if (k === 'prog') {
                    m = { s: S[i], c: C[lat(i, j, up)], n: j + 1 };
                    why = 'Forma uguale in riga, quantità 1, 2, 3 e un colore diverso ogni volta.';
                }
                else if (k === 'turn') {
                    m = { s: 'arrow', c: C[i], r: (i + j * up) % 4 };
                    if (up === 2)
                        m.r = (i + j * 3) % 4;
                    why = 'A ogni passo la freccia fa un quarto di giro' + (up === 2 ? ' verso sinistra' : ' verso destra') + '.';
                }
                else if (k === 'latin3') {
                    m = { s: S[lat(i, j, up)], c: C[lat(i, j, 3 - up)], z: j };
                    why = 'Le misure crescono; forme e colori compaiono una volta sola per riga.';
                }
                else if (k === 'three') {
                    m = { s: S[lat(i, j, up)], c: C[lat(i, j, 3 - up)], n: i + j + 1 };
                    why = 'Ogni riga ha tutte le forme e tutti i colori, e la quantità cresce di uno.';
                }
                else
                    m = null;
                g[i][j] = m;
            }
        if (k === 'add' || k === 'sub' || k === 'sum3') {
            var s_1 = pick(S), c_2 = k === 'add' ? pick(C) : null;
            var _loop_1 = function (i) {
                var a = void 0, b = void 0;
                if (k === 'sub') {
                    a = rnd(4, 9);
                    b = rnd(1, a - 1);
                    g[i] = [{ n: a }, { n: b }, { n: a - b }];
                }
                else if (k === 'add') {
                    a = rnd(1, 5);
                    b = rnd(1, 4);
                    g[i] = [{ n: a }, { n: b }, { n: a + b }];
                }
                else {
                    a = rnd(1, 4);
                    b = rnd(1, 4);
                    g[i] = [{ n: a }, { n: b }, { n: a + b }];
                }
                g[i].forEach(function (m, j) { m.s = k === 'sum3' ? S[lat(i, j, up)] : s_1; m.c = c_2 || (k === 'sum3' ? C[lat(i, j, 3 - up)] : C[i]); });
            };
            for (var i = 0; i < 3; i++) {
                _loop_1(i);
            }
            why = k === 'sub' ? 'Prima meno seconda: ' + g[2][0].n + ' − ' + g[2][1].n + ' = ' + g[2][2].n + '.' : 'Prima più seconda: ' + g[2][0].n + ' + ' + g[2][1].n + ' = ' + g[2][2].n + '.' + (k === 'sum3' ? ' E in riga ci sono tutte le forme e i colori.' : '');
        }
        if (k === 'over' || k === 'xor' || k === 'xor6') {
            var all = k === 'xor6' ? 'abcdef' : k === 'xor' ? 'abcde' : 'abcdef', c = pick(C);
            var _loop_2 = function (i) {
                var A, B, X = void 0;
                do {
                    A = sh(all.split('')).slice(0, k === 'xor6' ? rnd(3, 4) : k === 'xor' ? rnd(2, 3) : rnd(1, 2));
                    B = sh(all.split('')).slice(0, k === 'xor6' ? rnd(3, 4) : k === 'xor' ? rnd(2, 3) : rnd(1, 2));
                    var both = A.filter(function (x) { return B.indexOf(x) >= 0; }).length;
                    X = k === 'over' ? NS.uniq(A.concat(B)) : A.concat(B).filter(function (x) { return !(A.indexOf(x) >= 0 && B.indexOf(x) >= 0); });
                    if (k === 'over' && both || k !== 'over' && (!both || !X.length))
                        X = null;
                } while (!X);
                g[i] = [{ g: A.sort().join(''), c: c }, { g: B.sort().join(''), c: c }, { g: X.sort().join(''), c: c }];
            };
            for (var i = 0; i < 3; i++) {
                _loop_2(i);
            }
            why = k === 'over' ? 'La terza casella è la prima e la seconda una sopra l’altra.' : 'I segni che stanno in tutte e due spariscono, gli altri restano.';
        }
        var want = g[z - 1][z - 1], opts = [want], seen = {};
        seen[mkey(want)] = 1;
        var guard = 0;
        // una risposta sbagliata non deve andar bene per un'altra regola (per esempio «la terza colonna è sempre 3»)
        var other = function (n) {
            if (z < 3 || !n || n === want.n)
                return false;
            var w = g.map(function (x, i) { return i === 2 ? [x[0].n, x[1].n, n] : x.map(function (m) { return m.n; }); }), eq = function (a) { return a[0] === a[1] && a[1] === a[2]; }, key = function (a) { return a.slice().sort().join(); };
            return w.every(eq) || [0, 1, 2].every(function (j) { return eq(w.map(function (a) { return a[j]; })); }) || w.every(function (a) { return key(a) === key(w[0]) && NS.uniq(a).length === 3; }) || w.every(function (a) { return a[1] === a[0] + 1 && a[2] === a[1] + 1; }) || w.every(function (a) { return a[0] + a[1] === a[2]; }) || w.every(function (a) { return a[0] - a[1] === a[2]; });
        };
        while (opts.length < r.o && guard++ < 900) {
            var o = Object.assign({}, want);
            if (want.g !== undefined) {
                var a = want.g.split(''), x = pick('abcdef'.split('')), p = a.indexOf(x);
                if (p >= 0)
                    a.splice(p, 1);
                else
                    a.push(x);
                if (rnd(0, 2) === 0) {
                    var y = pick('abcdef'.split('')), q = a.indexOf(y);
                    if (q >= 0)
                        a.splice(q, 1);
                    else
                        a.push(y);
                }
                if (guard < 4 && k !== 'over') {
                    o.g = NS.uniq((g[2][0].g + g[2][1].g).split('')).sort().join('');
                }
                else
                    o.g = a.sort().join('');
                if (!o.g)
                    continue;
            }
            else {
                var f = pick(['s', 'c'].concat(want.n ? ['n', 'n'] : [], want.z !== undefined ? ['z'] : [], want.r !== undefined ? ['r', 'r', 'r'] : []));
                if (f === 's')
                    o.s = want.s === 'arrow' ? 'arrow' : pick(S);
                else if (f === 'c')
                    o.c = pick(C);
                else if (f === 'n')
                    o.n = NS.clamp(want.n + pick([-1, 1, 2, -2]), 1, 9);
                else if (f === 'z')
                    o.z = rnd(0, 2);
                else
                    o.r = rnd(0, 3);
                if (guard > 40 && rnd(0, 1))
                    o.c = pick(CO);
                if (guard > 40 && rnd(0, 1) && want.s !== 'arrow')
                    o.s = pick(S);
            }
            var kk = mkey(o);
            if (!seen[kk] && !other(o.n)) {
                seen[kk] = 1;
                opts.push(o);
            }
        }
        return {
            ask: 'Quale tessera completa il quadro?', vis: '<div class="mtx z' + z + '">' + g.map(function (w, i) { return w.map(function (m, j) { return i === z - 1 && j === z - 1 ? '<span class="mc2 hole"><b>?</b></span>' : '<span class="mc2" data-k="' + mkey(m) + '">' + cell(m) + '</span>'; }).join(''); }).join('') + '</div>',
            opts: sh(opts).map(function (o) { return ({ v: mkey(o), h: cell(o) }); }), okind: 'tilex', ans: mkey(want), why: why, whyOk: why, tip: 'Guarda la prima riga: che cosa cambia da una casella all’altra? Poi controlla la seconda.', kind: k,
            after: function (root) { var h = root.querySelector('.mc2.hole'); if (h) {
                h.innerHTML = cell(want);
                h.classList.add('fill');
            } }, grid: g.map(function (w) { return w.map(mkey); })
        };
    };
    /* ==================== 11. BLOCCHI LOGICI ====================
       Si toccano tutti i blocchi giusti. Carico = blocchi × condizioni (NON e OPPURE pesano di più). */
    var BC = ['r', 'b', 'y', 'g'], BS = ['circle', 'square', 'triangle', 'rect'], BP = ['', 'stripe', 'dots'], PN = ['tinta unita', 'a righe', 'a pallini'];
    var cnd = function (a, neg) { return ({ a: a, neg: neg }); };
    NS.defineLevels(11, [
        { t: 'Tocca tutti i blocchi del colore giusto', q: 6, f: [cnd('c')], s: 18, w: 0 }, { t: 'Tocca tutti i blocchi della forma giusta', q: 8, f: [cnd('s')], s: 20, w: .6 }, { t: 'Colore E forma: servono tutti e due', q: 9, f: [cnd('c'), cnd('s')], s: 24, w: 0 }, { t: 'NON: tutti tranne quelli di un colore', q: 9, f: [cnd('c', 1)], s: 26, w: 1 },
        { t: 'Sfida: colore E grandezza', q: 12, f: [cnd('c'), cnd('z')], s: 30, w: 1 }, { t: 'Una forma, ma NON di quel colore', q: 12, f: [cnd('s'), cnd('c', 1)], s: 32, w: .6 }, { t: 'Arrivano i motivi: righe e pallini', q: 12, pat: 1, f: [cnd('p'), cnd('s')], s: 34, w: 1.8 }, { t: 'Tre condizioni insieme', q: 12, f: [cnd('c'), cnd('s'), cnd('z')], s: 38, w: 1.6 },
        { t: 'OPPURE: basta una delle due cose', q: 16, f: [cnd('c'), cnd('s')], or: 1, s: 44, w: .5 }, { t: 'Sfida: un motivo, NON quel colore, grandi o piccoli', q: 16, pat: 1, f: [cnd('p'), cnd('c', 1), cnd('z')], s: 48, w: 1 }, { t: 'Due volte NON', q: 16, f: [cnd('c', 1), cnd('s', 1)], s: 50, w: 2.7 },
        { t: 'OPPURE, e in più la grandezza', q: 16, f: [cnd('c'), cnd('s'), cnd('z')], or: 1, s: 54, w: 1.7 }, { t: 'OPPURE, ma NON con quel motivo', q: 16, pat: 1, f: [cnd('c'), cnd('s'), cnd('p', 1)], or: 1, s: 60, w: 1.1 }, { t: 'O uno o l’altro, ma NON tutti e due', q: 16, f: [cnd('c'), cnd('s')], or: 2, s: 64, w: 4.1 },
        { t: 'Sfida d’oro: o uno o l’altro, e NON quel motivo', q: 20, pat: 1, f: [cnd('c'), cnd('s'), cnd('p', 1)], or: 2, s: 78, w: 1.8 }
    ], function (r) { return (r.q / 6) * .75 + r.f.reduce(function (a, c) { return a + (c.neg ? 2.05 : 1.15); }, 0) * 1.25 + (r.or === 1 ? 2.7 : r.or === 2 ? 3.9 : 0) + r.w + (r.pat ? .55 : 0); });
    var block = function (b) { return '<span class="blk z' + b.z + '">' + NS.shape(BS[b.s], BC[b.c], { pat: BP[b.p] }) + '</span>'; };
    function chip(c, ref) {
        var inner = c.a === 'c' ? '<i class="sw" style="background:' + NS.COL[BC[ref.c]][1] + '"></i>' + NS.COL[BC[ref.c]][3] : c.a === 's' ? NS.shape(BS[ref.s], 'w') + NS.SHAPE_NAME[BS[ref.s]] : c.a === 'z' ? '<i class="zz z' + ref.z + '"></i>' + (ref.z ? 'grande' : 'piccolo') : NS.shape('square', 'x', { pat: BP[ref.p] }) + PN[ref.p];
        return '<span class="chp' + (c.neg ? ' neg' : '') + '" data-a="' + c.a + '" data-ref="' + ref[c.a] + '" data-neg="' + (c.neg ? 1 : 0) + '">' + (c.neg ? '<b>NON</b>' : '') + inner + '</span>';
    }
    NS.GEN[11] = function (l, cx) {
        var r = cx.row;
        var ref, test, good, bad, guard = 0;
        var _loop_3 = function () {
            ref = { c: rnd(0, 3), s: rnd(0, 3), z: rnd(0, 1), p: r.pat ? rnd(0, 2) : 0 };
            var one = function (c, b) { return (b[c.a] === ref[c.a]) !== !!c.neg; };
            test = function (b) { var v = r.f.map(function (c) { return one(c, b); }); if (!r.or)
                return v.every(Boolean); return (r.or === 1 ? v[0] || v[1] : v[0] !== v[1]) && v.slice(2).every(Boolean); };
            good = [];
            bad = [];
            for (var c = 0; c < 4; c++)
                for (var s = 0; s < 4; s++)
                    for (var z = 0; z < 2; z++)
                        for (var p = 0; p < (r.pat ? 3 : 1); p++) {
                            var b = { c: c, s: s, z: z, p: p };
                            (test(b) ? good : bad).push(b);
                        }
        };
        do {
            _loop_3();
        } while (!good.length && ++guard < 50);
        // i blocchi sbagliati più utili sono quelli che rispettano solo una parte della regola
        var almost = function (b) { return r.f.filter(function (c) { return (b[c.a] === ref[c.a]) !== !!c.neg; }).length; }, want = rnd(Math.max(3, Math.round(r.q * .28)), Math.max(3, Math.round(r.q * .48))), fill = function (src, n) { var o = []; while (o.length < n)
            o = o.concat(sh(src)); return o.slice(0, n); };
        var near = bad.filter(function (b) { return almost(b) > 0; }), nb = r.q - want, g1 = good.length >= want ? fill(good, want) : fill(good, want), b1 = near.length && r.f.length > 1 ? fill(near, Math.min(nb, Math.ceil(nb * .7))) : [], list = sh(g1.concat(b1, fill(bad.filter(function (b) { return b1.indexOf(b) < 0; }).length ? bad.filter(function (b) { return b1.indexOf(b) < 0; }) : bad, nb - b1.length)));
        var ok = list.map(function (b, i) { return test(b) ? String(i) : null; }).filter(function (v) { return v !== null; });
        var J = function (t) { return '<b class="jn' + (t === 'OPPURE' ? ' or' : '') + '">' + t + '</b>'; }, ch = r.f.map(function (c) { return chip(c, ref); }), rule = r.or ? '<span class="grp">' + (r.or === 2 ? '<em>uno solo dei due</em>' : '') + ch[0] + J('OPPURE') + ch[1] + '</span>' + (ch[2] ? J('E') + ch[2] : '') : ch.join(J('E'));
        var cols = colsFor(r.q);
        return {
            ask: 'Tocca tutti i blocchi giusti', vis: '<div class="rulebox" data-or="' + (r.or || 0) + '">' + rule + '</div>' + cards(list.map(function (b) { return block(b); }), cols, 'blks n' + r.q).replace(/data-tap="(\d+)"/g, function (m, i) { var b = list[i]; return m + ' data-b="' + [b.c, b.s, b.z, b.p].join(',') + '"'; }),
            need: ok, ans: ok.join(','), why: r.or === 2 ? 'Vale solo chi ha una cosa sola delle due, non entrambe.' : r.or ? 'OPPURE: basta una delle due.' : r.f.some(function (c) { return c.neg; }) ? 'NON vuol dire: tutti tranne quelli.' : 'Devono andare bene tutte le condizioni.',
            tip: 'Controlla ogni blocco: ' + (r.or ? 'ha almeno una delle due cose?' : 'va bene per la prima condizione? E per la seconda?')
        };
    };
    /* ==================== 41. EQUAZIONI CON FIGURE ====================
       Carico = incognite + passaggi per arrivare alla risposta + operazioni nuove. */
    var FR = ['🍎', '🍌', '🍒', '🍇', '🍓', '🍐', '🍊', '🍋', '🥝', '🍑', '🍍', '🍉'];
    NS.defineLevels(41, [
        { t: 'Due frutti uguali: quanto vale uno?', k: 'AA', m: 5, w: 1, o: 3, s: 20 }, { t: 'Tre frutti uguali', k: 'AAA', m: 5, w: 1.6, o: 3, s: 24 }, { t: 'Scopri il primo, poi il secondo', k: 'AB', m: 6, w: 2.3, o: 4, s: 32 }, { t: 'Tre uguali e poi un altro frutto', k: 'AAAB', m: 9, w: 2.8, o: 4, s: 36 },
        { t: 'Sfida: due frutti da scoprire e da sommare', k: 'sum2', m: 9, w: 3.4, o: 4, s: 42 }, { t: 'Una catena di tre frutti', k: 'chain', m: 8, w: 4.1, o: 4, s: 48 }, { t: 'Compare il meno', k: 'minus', m: 9, w: 4.7, o: 4, s: 52 }, { t: 'Frutti in equilibrio: uno vale come due', k: 'bal', m: 6, w: 5.3, o: 5, s: 52 },
        { t: 'Tre frutti da sommare', k: 'sum3', m: 9, w: 5.8, o: 5, s: 58 }, { t: 'Sfida: catena con più e meno', k: 'chain2', m: 10, w: 6.4, o: 5, s: 64 }, { t: 'Una moltiplicazione da scoprire', k: 'times', m: 6, w: 7.35, o: 5, s: 62 }, { t: 'Doppio equilibrio: sostituisci due volte', k: 'bal2', m: 5, w: 8.1, o: 5, s: 66 },
        { t: 'Tre coppie intrecciate', k: 'pairs', m: 7, w: 8.3, o: 6, s: 80 }, { t: 'Quattro frutti misteriosi', k: 'four', m: 7, w: 9, o: 6, s: 90 }, { t: 'Sfida d’oro: coppie, quattro frutti e un per', k: 'gold', m: 8, w: 9.8, o: 6, s: 99 }
    ], function (r) { return r.w * (1 + r.m / 40) * (1 + r.o / 40); });
    NS.GEN[41] = function (l, cx) {
        var r = cx.row, m = r.m, F = sh(FR).slice(0, 4), _a = __read(F, 4), A = _a[0], B = _a[1], C = _a[2], D = _a[3], v = function () { return rnd(1, m); };
        var a = v(), b = v(), c = v(), d = v(), rows = [], ask, ans, near = [], how = '';
        var k = r.k;
        if (k === 'AA') {
            rows = [[A, '+', A, 2 * a]];
            ask = [A];
            ans = a;
            near = [2 * a, a + 1];
            how = A + ' + ' + A + ' = ' + 2 * a + ', quindi ' + A + ' = ' + a;
        }
        else if (k === 'AAA') {
            a = rnd(1, m);
            rows = [[A, '+', A, '+', A, 3 * a]];
            ask = [A];
            ans = a;
            near = [3 * a, a + 1, a + 3];
            how = 'Tre volte ' + A + ' fa ' + 3 * a + ', quindi ' + A + ' = ' + a;
        }
        else if (k === 'AB') {
            while (b === a)
                b = v();
            rows = [[A, '+', A, 2 * a], [A, '+', B, a + b]];
            ask = [B];
            ans = b;
            near = [a + b, a];
            how = A + ' = ' + a + ', poi ' + (a + b) + ' − ' + a + ' = ' + b;
        }
        else if (k === 'AAAB') {
            a = rnd(2, 6);
            while (b === a)
                b = v();
            rows = [[A, '+', A, '+', A, 3 * a], [B, '+', A, a + b]];
            ask = [B];
            ans = b;
            near = [a + b, a, b + 1];
            how = A + ' = ' + a + ', poi ' + (a + b) + ' − ' + a + ' = ' + b;
        }
        else if (k === 'sum2') {
            while (b === a)
                b = v();
            rows = [[A, '+', A, 2 * a], [B, '+', B, '+', A, 2 * b + a]];
            ask = [A, '+', B];
            ans = a + b;
            near = [2 * b + a, a + 2 * b - 1, 2 * a + b, b];
            how = A + ' = ' + a + ' e ' + B + ' = ' + b + ': ' + a + ' + ' + b + ' = ' + ans;
        }
        else if (k === 'chain') {
            rows = [[A, '+', A, 2 * a], [A, '+', B, a + b], [B, '+', C, b + c]];
            ask = [C];
            ans = c;
            near = [b + c, b, a];
            how = A + ' = ' + a + ', ' + B + ' = ' + b + ', ' + C + ' = ' + c;
        }
        else if (k === 'minus') {
            a = rnd(1, 4);
            b = a + rnd(1, m - 4);
            rows = [[A, '+', A, 2 * a], [B, '−', A, b - a], [B, '+', C, b + c]];
            ask = [C];
            ans = c;
            near = [b + c, b, b - a, a];
            how = A + ' = ' + a + ', ' + B + ' = ' + (b - a) + ' + ' + a + ' = ' + b + ', ' + C + ' = ' + c;
        }
        else if (k === 'bal') {
            a = rnd(1, m);
            b = 2 * a;
            rows = [[B, '=', A, '+', A], [B, '+', A, 3 * a]];
            ask = [B];
            ans = b;
            near = [a, 3 * a, b + 1];
            how = 'Al posto di ' + B + ' metti ' + A + ' + ' + A + ': tre ' + A + ' fanno ' + 3 * a + ', quindi ' + A + ' = ' + a + ' e ' + B + ' = ' + b;
        }
        else if (k === 'sum3') {
            rows = [[A, '+', A, 2 * a], [B, '+', B, '+', A, 2 * b + a], [C, '+', B, c + b]];
            ask = [A, '+', B, '+', C];
            ans = a + b + c;
            near = [2 * b + a + c, a + b, b + c, ans + a];
            how = a + ' + ' + b + ' + ' + c + ' = ' + ans;
        }
        else if (k === 'chain2') {
            a = rnd(2, 6);
            b = a + rnd(2, 5);
            c = rnd(1, b - 1);
            rows = [[A, '+', A, '+', A, 3 * a], [B, '−', A, b - a], [B, '−', C, b - c]];
            ask = [A, '+', B, '−', C];
            ans = a + b - c;
            near = [a + b + c, b - c, b - a + c, a + c];
            how = A + ' = ' + a + ', ' + B + ' = ' + b + ', ' + C + ' = ' + c + ': ' + a + ' + ' + b + ' − ' + c + ' = ' + ans;
        }
        else if (k === 'times') {
            a = rnd(2, 5);
            b = rnd(2, m);
            if (a === b)
                b = b > 2 ? b - 1 : b + 1;
            rows = [[A, '+', A, '+', A, 3 * a], [A, '×', B, a * b], [B, '+', C, b + c]];
            ask = [B, '+', A];
            ans = a + b;
            near = [a * b, b, b + c, a + b + 1];
            how = A + ' = ' + a + '; ' + a + ' volte ' + B + ' fa ' + a * b + ', quindi ' + B + ' = ' + b;
        }
        else if (k === 'bal2') {
            c = rnd(1, m - 1);
            b = 2 * c;
            a = b + c;
            rows = [[A, '=', B, '+', C], [B, '=', C, '+', C], [C, '+', C, '+', C, 3 * c]];
            ask = [A, '+', B];
            ans = a + b;
            near = [a, b, a + c, 3 * c + c];
            how = C + ' = ' + c + ', ' + B + ' = ' + b + ', ' + A + ' = ' + a + ': ' + a + ' + ' + b + ' = ' + ans;
        }
        else if (k === 'pairs') {
            while (b === a)
                b = v();
            while (c === a || c === b)
                c = v();
            rows = sh([[A, '+', B, a + b], [B, '+', C, b + c], [A, '+', C, a + c]]);
            ask = [A];
            ans = a;
            near = [b, c, a + b + c, Math.abs(b - c)];
            how = 'Tutti insieme valgono il doppio: ' + (2 * (a + b + c)) + '. Quindi ' + A + ' + ' + B + ' + ' + C + ' = ' + (a + b + c) + ', e ' + A + ' = ' + (a + b + c) + ' − ' + (b + c) + ' = ' + a;
        }
        else if (k === 'four') {
            while (b === a)
                b = v();
            while (c === a || c === b)
                c = v();
            rows = [[A, '+', B, a + b], [B, '+', C, b + c], [A, '+', C, a + c], [C, '+', D, '+', D, c + 2 * d]];
            ask = [A, '+', D];
            ans = a + d;
            near = [a + c, a + 2 * d, c + d, b + d];
            how = A + ' = ' + a + ', ' + C + ' = ' + c + ', ' + D + ' = ' + d + ': ' + a + ' + ' + d + ' = ' + ans;
        }
        else {
            while (b === a)
                b = v();
            while (c === a || c === b || c < 2)
                c = rnd(2, m);
            d = rnd(2, 5);
            rows = [[A, '+', B, a + b], [B, '+', C, b + c], [A, '+', C, a + c], [C, '×', D, c * d]];
            ask = [A, '+', B, '+', D];
            ans = a + b + d;
            near = [a + b, a + d, b + d, a + b + c];
            how = A + ' = ' + a + ', ' + B + ' = ' + b + ', ' + C + ' = ' + c + ', ' + D + ' = ' + d + ': ' + a + ' + ' + b + ' + ' + d + ' = ' + ans;
        }
        var tok = function (x) { return typeof x === 'number' ? '<b class="en">' + x + '</b>' : /^[+−×=]$/.test(x) ? '<b class="es">' + x + '</b>' : '<span class="ef" data-f="' + x + '">' + E(x) + '</span>'; };
        var line = function (w) { return '<div class="erow">' + w.map(function (x, i) { return typeof x === 'number' ? tok('=') + tok(x) : tok(x); }).join('') + '</div>'; };
        return {
            ask: 'Quanto vale?', vis: '<div class="eqs">' + rows.map(line).join('') + '<div class="erow askr">' + ask.map(tok).join('') + tok('=') + '<b class="en q">?</b></div></div>', opts: NS.numOpts(ans, r.o, near.filter(function (x) { return x !== ans && x >= 0; })), ans: String(ans),
            why: how + '.', whyOk: how + '.', tip: k === 'pairs' || k === 'four' || k === 'gold' ? 'Somma le tre righe con le coppie: ogni frutto compare due volte.' : k === 'bal' || k === 'bal2' ? 'Metti al posto di un frutto quelli che valgono uguale.' : 'Comincia dalla riga con un frutto solo.', rows: rows, askx: ask,
            after: function (root) { var q = root.querySelector('.en.q'); if (q)
                q.textContent = ans; }
        };
    };
})(window.LogicLand);
