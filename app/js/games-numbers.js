'use strict';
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
/* v10 — Mondo dei Numeri: Numero Mancante (1), Sudoku Junior (5), Conta e Scegli (31),
   Somme di Oggetti (40), Piramide dei Numeri (42) e Calcolo Lampo (73, mondo Mente).
   Ogni tabella ha 15 righe: t = che cosa succede in quel livello, c = quante risposte, s = secondi. */
(function (NS) {
    var rnd = NS.rnd, pick = NS.pick, sh = NS.shuffle, E = NS.E;
    var mix = function (row, kinds) { return row.k === 'mix' ? pick(kinds || row.of) : row.k; };
    /* ==================== 1. NUMERO MANCANTE ====================
       Un trenino con i vagoni numerati. Carico = difficoltà della regola × lunghezza × grandezza dei numeri. */
    var RULE = { count: .75, step: 1.05, down: 1.4, hole: 1.75, big: 2.75, alt: 3.1, updown: 3.6, grow: 4.15, double: 5.35, inter: 5.6, fib: 6.35, muladd: 6.95 };
    NS.defineLevels(1, [
        { t: 'Un salto sempre uguale: +1 o +2', k: 'count', len: 5, a: [1, 2], c: 3, s: 25 },
        { t: 'Salti più lunghi: +2, +3, +4', k: 'step', len: 6, a: [2, 4], c: 3, s: 26 },
        { t: 'Il treno va all’indietro: i numeri scendono', k: 'down', len: 6, a: [1, 4], c: 3, s: 28 },
        { t: 'Il vagone nascosto è in mezzo al treno', k: 'hole', len: 6, a: [3, 6], c: 4, s: 30 },
        { t: 'Sfida: sale o scende, e il vagone vuoto può essere ovunque', k: 'mix', of: ['hole', 'down', 'step'], len: 7, a: [3, 7], c: 4, s: 32, any: 1 },
        { t: 'Salti grandi: da +7 a +12', k: 'big', len: 6, a: [7, 12], c: 4, s: 36 },
        { t: 'Due salti diversi che si alternano', k: 'alt', len: 7, a: [1, 6], c: 4, s: 38 },
        { t: 'Un passo avanti e uno indietro', k: 'updown', len: 8, a: [1, 8], c: 4, s: 40 },
        { t: 'Il salto cresce: +1, +2, +3…', k: 'grow', len: 7, a: [1, 3], c: 5, s: 42 },
        { t: 'Sfida: salti alternati, avanti e indietro o che crescono', k: 'mix', of: ['alt', 'updown', 'grow'], len: 8, a: [2, 8], c: 5, s: 46, any: 1 },
        { t: 'Ogni numero è il doppio di quello prima', k: 'double', len: 6, a: [1, 4], c: 5, s: 45 },
        { t: 'Due trenini intrecciati: uno sale e uno scende', k: 'inter', len: 9, a: [1, 5], c: 5, s: 52 },
        { t: 'Ogni numero è la somma dei due prima', k: 'fib', len: 7, a: [1, 4], c: 5, s: 52 },
        { t: 'Due regole a turno: raddoppia, poi aggiungi', k: 'muladd', len: 7, a: [1, 4], c: 6, s: 56 },
        { t: 'Sfida d’oro: tutte le regole difficili, vagone ovunque', k: 'mix', of: ['inter', 'fib', 'muladd', 'growhole'], len: 9, a: [2, 5], c: 6, s: 62, any: 1 }
    ], function (r) {
        var w = r.k === 'mix' ? Math.max.apply(null, r.of.map(function (k) { return RULE[k === 'growhole' ? 'grow' : k]; })) + .35 : RULE[r.k];
        return w * (1 + r.len / 30) * (1 + r.c / 30) * (1 + Math.min(r.a[1], 8) / 80) + (r.any ? .2 : 0);
    });
    function sequence(k, len, a, b) {
        var s = [], lab = [];
        var v, x, y, why = '';
        if (k === 'count' || k === 'step' || k === 'hole' || k === 'big') {
            x = rnd(a, b);
            v = k === 'big' ? rnd(3, 20) : rnd(1, 6);
            for (var i = 0; i < len; i++)
                s.push(v + i * x);
            why = 'Si aggiunge sempre ' + x + '.';
        }
        else if (k === 'down') {
            x = rnd(a, b);
            v = x * (len - 1) + rnd(1, 8);
            for (var i = 0; i < len; i++)
                s.push(v - i * x);
            why = 'Si toglie sempre ' + x + '.';
        }
        else if (k === 'alt') {
            x = rnd(a, b);
            do {
                y = rnd(a, b);
            } while (y === x);
            v = rnd(1, 5);
            for (var i = 0; i < len; i++) {
                s.push(v);
                v += i % 2 ? y : x;
            }
            why = 'A turno: +' + x + ', poi +' + y + '.';
        }
        else if (k === 'updown') {
            x = rnd(4, b);
            y = rnd(1, 3);
            v = rnd(2, 8);
            for (var i = 0; i < len; i++) {
                s.push(v);
                v += i % 2 ? -y : x;
            }
            why = 'A turno: +' + x + ', poi −' + y + '.';
        }
        else if (k === 'grow' || k === 'growhole') {
            x = rnd(1, Math.min(b, 3));
            v = rnd(1, 5);
            why = 'Il salto cresce di 1: +' + x + ', +' + (x + 1) + ', +' + (x + 2) + '…';
            for (var i = 0; i < len; i++) {
                s.push(v);
                v += x + i;
            }
        }
        else if (k === 'double') {
            v = rnd(a, b);
            for (var i = 0; i < len; i++) {
                s.push(v);
                v *= 2;
            }
            why = 'Ogni vagone vale il doppio di quello prima.';
        }
        else if (k === 'inter') {
            x = rnd(2, b);
            y = rnd(1, 3);
            var p = rnd(1, 6), q = y * 5 + rnd(6, 14);
            for (var i = 0; i < len; i++) {
                if (i % 2) {
                    s.push(q);
                    q -= y;
                }
                else {
                    s.push(p);
                    p += x;
                }
            }
            why = 'Uno sì e uno no: un trenino fa +' + x + ', l’altro −' + y + '.';
        }
        else if (k === 'fib') {
            x = rnd(1, b);
            y = rnd(1, b);
            s.push(x, y);
            while (s.length < len)
                s.push(s[s.length - 1] + s[s.length - 2]);
            why = 'Ogni numero è la somma dei due prima.';
        }
        else {
            y = rnd(1, b);
            v = rnd(1, 2);
            for (var i = 0; i < len; i++) {
                s.push(v);
                v = i % 2 ? v + y : v * 2;
            }
            why = 'A turno: raddoppia, poi +' + y + '.';
        }
        for (var i = 1; i < len; i++) {
            var d = s[i] - s[i - 1];
            lab.push(k === 'double' || k === 'muladd' && i % 2 ? '×2' : (d < 0 ? '−' : '+') + Math.abs(d));
        }
        return { s: s, lab: lab, why: why };
    }
    var WC = ['r', 'b', 'y', 'g', 'p', 'o'], TROWS = { 5: [5], 6: [3, 3], 7: [4, 3], 8: [4, 4], 9: [5, 4] };
    NS.GEN[1] = function (l, cx) {
        var r = cx.row, kinds = r.of ? (cx.mem.bag && cx.mem.bag.length ? cx.mem.bag : (cx.mem.bag = sh(r.of))) : null, k = kinds ? kinds.pop() : r.k;
        var q = sequence(k, r.len, r.a[0], r.a[1]), n = r.len, middle = k === 'hole' || k === 'big' || k === 'growhole';
        var hide = r.any ? rnd(k === 'fib' || k === 'inter' ? 2 : 1, n - 1) : middle ? rnd(1, n - 2) : n - 1, ans = q.s[hide], p = q.s[hide - 1], nx = q.s[hide + 1];
        var near = [p + (hide > 1 ? p - q.s[hide - 2] : 1), ans + 1, ans - 1, nx !== undefined ? nx - 1 : p * 2, ans + 10, ans - 10].filter(function (v) { return v !== ans && v >= 0; });
        return {
            ask: hide === n - 1 ? 'Che numero va sull’ultimo vagone?' : 'Che numero manca?',
            vis: '<div class="train">' + TROWS[n].map(function (m, row, all) { var from = NS.sum(all.slice(0, row)); return '<div class="trow">' + q.s.slice(from, from + m).map(function (v, j) { var i = from + j; return '<span class="wag c-' + WC[i % 6] + (i === hide ? ' hole' : '') + '" data-n="' + (i === hide ? '?' : v) + '"><b>' + (i === hide ? '?' : v) + '</b>' + (i ? '<em class="jmp">' + q.lab[i - 1] + '</em>' : '') + (i < n - 1 ? '<i></i>' : '') + '</span>'; }).join('') + '</div>'; }).join('') + '</div>',
            opts: NS.numOpts(ans, r.c, near), ans: String(ans), why: q.why + ' Qui ci va ' + ans + '.', whyOk: q.why, tip: k === 'inter' ? 'Leggi un vagone sì e uno no.' : k === 'fib' ? 'Prova a sommare due vagoni vicini.' : 'Quanto manca per andare da un vagone al vagone dopo? Controlla ogni salto.',
            after: function (root) { var h = root.querySelector('.wag.hole'); if (h)
                h.firstChild.textContent = ans; }, kind: k, rule: q.why
        };
    };
    /* ==================== 5. SUDOKU JUNIOR ====================
       Si completa tutta la griglia. Carico = caselle da trovare × simboli da controllare. */
    var PETS = ['🐱', '🐶', '🐸', '🐼', '🦊', '🐰'];
    NS.defineLevels(5, [
        { t: 'Griglia 4×4 con gli animali: 4 caselle vuote', z: 4, pic: 1, h: 4, n: 3 }, { t: 'Animali, 6 caselle vuote', z: 4, pic: 1, h: 6, n: 3 },
        { t: 'Ora con i numeri: 7 caselle vuote', z: 4, h: 7, n: 3 }, { t: 'Numeri, 9 caselle vuote su 16', z: 4, h: 9, n: 3 },
        { t: 'Sfida: restano solo 5 numeri di partenza', z: 4, h: 11, n: 3 }, { t: 'Griglia 6×6 con gli animali: 9 caselle vuote', z: 6, pic: 1, h: 9, n: 2 },
        { t: '6×6 con i numeri: 11 caselle vuote', z: 6, h: 11, n: 2 }, { t: '6×6, 13 caselle vuote', z: 6, h: 13, n: 2 }, { t: '6×6, 15 caselle vuote', z: 6, h: 15, n: 2 },
        { t: 'Sfida: 6×6, metà griglia è da trovare', z: 6, h: 17, n: 2 }, { t: '6×6, 19 caselle vuote', z: 6, h: 19, n: 2 }, { t: '6×6, 20 caselle vuote', z: 6, h: 20, n: 2, hard: 1 },
        { t: '6×6, 22 caselle vuote', z: 6, h: 22, n: 2, hard: 1 }, { t: '6×6, 23 caselle vuote', z: 6, h: 23, n: 2, hard: 1 }, { t: 'Sfida d’oro: solo 11 numeri di partenza su 36', z: 6, h: 25, n: 2, hard: 1 }
    ].map(function (r) { r.unit = 'griglia'; r.units = 'griglie'; return r; }), function (r) { return r.h * (r.z === 4 ? .8 : 1) * (r.pic ? .92 : 1) + (r.z === 6 ? 1.5 : 0) + (r.hard ? .5 : 0); });
    function sudoku(z, holes, easy) {
        var bw = z === 4 ? 2 : 3, bh = 2, box = function (r, c) { return Math.floor(r / bh) * bh + Math.floor(c / bw); };
        var can = function (g, r, c) { var o = []; for (var v = 1; v <= z; v++) {
            var ok = true;
            for (var k = 0; k < z && ok; k++)
                if (g[r][k] === v || g[k][c] === v)
                    ok = false;
            if (ok)
                for (var y = 0; y < z && ok; y++)
                    for (var x = 0; x < z; x++)
                        if (box(y, x) === box(r, c) && g[y][x] === v) {
                            ok = false;
                            break;
                        }
            if (ok)
                o.push(v);
        } return o; };
        // risolvibile con ragionamenti semplici: una casella con un solo candidato, o un solo posto per un simbolo
        var logical = function (start) {
            var g = start.map(function (x) { return x.slice(); });
            var left = NS.sum(g.map(function (x) { return x.filter(function (v) { return !v; }).length; })), go = true;
            while (left && go) {
                go = false;
                var C = g.map(function (row, r) { return row.map(function (v, c) { return v ? null : can(g, r, c); }); });
                for (var r = 0; r < z; r++)
                    for (var c = 0; c < z; c++)
                        if (C[r][c] && C[r][c].length === 1 && !g[r][c]) {
                            var v = C[r][c][0];
                            if (can(g, r, c).indexOf(v) >= 0) {
                                g[r][c] = v;
                                left--;
                                go = true;
                            }
                        }
                if (!go && !easy)
                    for (var u = 0; u < 3 * z && !go; u++)
                        for (var v = 1; v <= z && !go; v++) {
                            var spots = [];
                            for (var r = 0; r < z; r++)
                                for (var c = 0; c < z; c++)
                                    if (C[r][c] && C[r][c].indexOf(v) >= 0 && (u < z ? r === u : u < 2 * z ? c === u - z : box(r, c) === [0, 1, 2, 3, 4, 5].map(function (i) { return z === 4 ? [0, 1, 2, 3][i] : [0, 1, 2, 3, 4, 5][i]; })[u - 2 * z]))
                                        spots.push([r, c]);
                            if (spots.length === 1) {
                                g[spots[0][0]][spots[0][1]] = v;
                                left--;
                                go = true;
                            }
                        }
            }
            return !left;
        };
        var _loop_1 = function (tr) {
            var e_1, _a;
            var perm = sh(NS.range(z, 1)), rows = [], cols = [];
            sh(NS.range(z / bh)).forEach(function (b) { return sh(NS.range(bh)).forEach(function (i) { return rows.push(b * bh + i); }); });
            sh(NS.range(z / bw)).forEach(function (b) { return sh(NS.range(bw)).forEach(function (i) { return cols.push(b * bw + i); }); });
            var full = rows.map(function (r) { return cols.map(function (c) { return perm[(r * bw + Math.floor(r / bh) + c) % z]; }); }), g = full.map(function (x) { return x.slice(); });
            var n = 0;
            try {
                for (var _b = (e_1 = void 0, __values(sh(NS.range(z * z)))), _c = _b.next(); !_c.done; _c = _b.next()) {
                    var i = _c.value;
                    if (n >= holes)
                        break;
                    var r = Math.floor(i / z), c = i % z, v = g[r][c];
                    g[r][c] = 0;
                    if (logical(g))
                        n++;
                    else
                        g[r][c] = v;
                }
            }
            catch (e_1_1) { e_1 = { error: e_1_1 }; }
            finally {
                try {
                    if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                }
                finally { if (e_1) throw e_1.error; }
            }
            if (n === holes)
                return { value: { full: full, start: g, bw: bw, bh: bh } };
        };
        for (var tr = 0; tr < 60; tr++) {
            var state_1 = _loop_1(tr);
            if (typeof state_1 === "object")
                return state_1.value;
        }
        return null;
    }
    NS.sudokuMake = sudoku;
    NS.GEN[5] = function (l, cx) {
        var r = cx.row, z = r.z;
        var d = null, h = r.h;
        while (!d) {
            d = sudoku(z, h, false);
            if (!d)
                h--;
        }
        var pets = sh(PETS).slice(0, z), show = function (v) { return r.pic ? E(pets[v - 1]) : '<b>' + v + '</b>'; };
        var g = d.start.map(function (x) { return x.slice(); }), cells = [];
        for (var y = 0; y < z; y++)
            for (var x = 0; x < z; x++)
                cells.push('<button type="button" class="sc' + (g[y][x] ? ' fix' : ' hole') + ((Math.floor(y / d.bh) + Math.floor(x / d.bw)) % 2 ? ' alt' : '') + '" data-tap="' + y + ',' + x + '" data-val="' + (g[y][x] || '') + '" style="width:' + 100 / z + '%">' + (g[y][x] ? show(g[y][x]) : '') + '</button>');
        var keys = '<div class="skeys">' + NS.range(z, 1).map(function (v) { return '<button type="button" class="sk" data-tap="k' + v + '">' + show(v) + '</button>'; }).join('') + '</div>';
        return {
            ask: r.pic ? 'Completa la griglia con gli animali' : 'Completa la griglia', sub: 'Ogni ' + (r.pic ? 'animale' : 'numero') + ' una volta sola in ogni riga, colonna e riquadro.',
            vis: '<div class="sud z' + z + '">' + cells.join('') + '</div>', below: keys, sec: r.h * (z === 4 ? 7 : 9), soft: true, grow: false,
            why: 'Guarda insieme riga, colonna e riquadro.', tip: 'Cerca la riga, la colonna o il riquadro con meno caselle vuote.', holes: h, size: z, start: d.start, full: d.full,
            ready: function (root, a) {
                var at = function (y, x) { return root.querySelector('[data-tap="' + y + ',' + x + '"]'); };
                var cur = null;
                var sel = function (y, x) { [].forEach.call(root.querySelectorAll('.sc'), function (b) { return b.classList.remove('cur', 'peer'); }); cur = [y, x]; for (var k = 0; k < z; k++) {
                    at(y, k).classList.add('peer');
                    at(k, x).classList.add('peer');
                } at(y, x).classList.add('cur'); };
                var next = function () {
                    var best = null, bn = 99;
                    for (var y = 0; y < z; y++)
                        for (var x = 0; x < z; x++)
                            if (!g[y][x]) {
                                var e = 0;
                                for (var k = 0; k < z; k++)
                                    e += (g[y][k] ? 0 : 1) + (g[k][x] ? 0 : 1);
                                if (e < bn) {
                                    bn = e;
                                    best = [y, x];
                                }
                            }
                    if (best && l <= 2)
                        sel(best[0], best[1]);
                    else {
                        cur = null;
                        [].forEach.call(root.querySelectorAll('.sc'), function (b) { return b.classList.remove('cur', 'peer'); });
                    }
                    return best;
                };
                a.q.onTap = function (v, el) {
                    if (v.charAt(0) !== 'k') {
                        var p = v.split(',').map(Number);
                        if (!g[p[0]][p[1]]) {
                            a.sound('tap');
                            sel(p[0], p[1]);
                        }
                        return;
                    }
                    if (!cur)
                        return NS.toast('Tocca prima una casella vuota');
                    var n = Number(v.slice(1)), y = cur[0], x = cur[1], b = at(y, x);
                    if (d.full[y][x] === n) {
                        g[y][x] = n;
                        b.innerHTML = NS.emojify(show(n));
                        b.setAttribute('data-val', n);
                        b.className = b.className.replace('hole', 'done');
                        NS.fx.replay(b, 'popIn');
                        a.sound('pick');
                        if (!next())
                            a.win({ el: b });
                    }
                    else {
                        NS.fx.shake(b);
                        var w = '';
                        for (var k = 0; k < z && !w; k++) {
                            if (g[y][k] === n)
                                w = 'C’è già in questa riga.';
                            else if (g[k][x] === n)
                                w = 'C’è già in questa colonna.';
                        }
                        if (!w)
                            for (var i = 0; i < z; i++)
                                for (var j = 0; j < z; j++)
                                    if (g[i][j] === n && Math.floor(i / d.bh) === Math.floor(y / d.bh) && Math.floor(j / d.bw) === Math.floor(x / d.bw))
                                        w = 'C’è già in questo riquadro.';
                        a.slip(w || 'Qui ci va un altro.');
                    }
                };
                next();
            }
        };
    };
    /* ==================== 31. CONTA E SCEGLI ====================
       Scene con oggetti sparsi. Carico = oggetti da contare + mezzo punto per ogni oggetto che distrae
       + peso di ogni operazione, dei sosia, dei riquadri e della memoria. */
    var TH = [
        { bg: 'sea', t: '🐟', s: '🐠', o: ['🐙', '🦀', '🐢', '🐬'], n: 'pesci blu' }, { bg: 'grass', t: '🍎', s: '🍅', o: ['🍐', '🍋', '🍇', '🍓'], n: 'mele' },
        { bg: 'road', t: '🚗', s: '🚕', o: ['🚌', '🚲', '🚜', '🚑'], n: 'auto rosse' }, { bg: 'sky', t: '⭐', s: '🌟', o: ['🌙', '☁️', '🪐', '🚀'], n: 'stelle' },
        { bg: 'grass', t: '⚽', s: '🏐', o: ['🏀', '🎾', '🥎', '🏈'], n: 'palloni da calcio' }, { bg: 'grass', t: '🐶', s: '🐺', o: ['🐱', '🐰', '🐻', '🐸'], n: 'cagnolini' },
        { bg: 'grass', t: '🌷', s: '🌹', o: ['🌻', '🌼', '🍄', '🌵'], n: 'tulipani' }, { bg: 'room', t: '🍪', s: '🥠', o: ['🧁', '🍩', '🍬', '🍰'], n: 'biscotti' }
    ];
    NS.defineLevels(31, [
        { t: 'Conta gli oggetti (fino a 6)', k: 'count', a: [3, 6], d: 0, c: 3, s: 20 }, { t: 'Conta solo un tipo: c’è un intruso', k: 'count', a: [5, 8], d: 4, kinds: 1, c: 3, s: 22 },
        { t: 'Conta un tipo solo in mezzo ad altri tre', k: 'count', a: [7, 10], d: 8, kinds: 3, c: 3, s: 26 }, { t: 'Conta due tipi e sommali', k: 'sum', a: [4, 7], d: 4, kinds: 2, c: 4, s: 30 },
        { t: 'Sfida: scena affollata, fino a 14 da contare', k: 'count', a: [11, 14], d: 10, kinds: 4, c: 4, s: 34 }, { t: 'Quanti in più? Confronta due gruppi', k: 'diff', a: [6, 10], d: 4, kinds: 2, c: 4, s: 36 },
        { t: 'Attenti ai sosia: contali senza sbagliare', k: 'twin', a: [8, 12], d: 9, kinds: 1, c: 4, s: 34 }, { t: 'Conta, poi ne arrivano e ne vanno via', k: 'story', a: [7, 11], d: 6, kinds: 2, c: 4, s: 40 },
        { t: 'Conta solo dentro il recinto giallo', k: 'zone', a: [8, 11], d: 12, kinds: 2, c: 5, s: 36 }, { t: 'Sfida: guarda 5 secondi e conta a memoria', k: 'flash', a: [6, 9], d: 6, kinds: 2, c: 5, s: 20, ms: 5000 },
        { t: 'Due tipi insieme, con i sosia in mezzo', k: 'sumtwin', a: [6, 9], d: 7, kinds: 1, c: 5, s: 44 }, { t: 'Quanti in più tra due sosia?', k: 'difftwin', a: [7, 12], d: 6, kinds: 2, c: 5, s: 46 },
        { t: 'Quanti ne mancano per arrivare a 20?', k: 'to', a: [8, 15], d: 10, kinds: 3, c: 5, s: 46 }, { t: 'A memoria (4 secondi) e poi un’operazione', k: 'flashop', a: [7, 10], d: 6, kinds: 2, c: 6, s: 26, ms: 4000 },
        { t: 'Sfida d’oro: due recinti, due oggetti e un conto', k: 'zones', a: [6, 9], d: 10, kinds: 2, c: 6, s: 60 }
    ], function (r) {
        var m = (r.a[0] + r.a[1]) / 2, K = { count: 0, sum: 2.5, diff: 5.5, twin: 8.5, story: 12.5, zone: 13.5, flash: 20, sumtwin: 17, difftwin: 17, to: 22.5, flashop: 29.5, zones: 28 }[r.k];
        return m * (/^(sum|diff|sumtwin|difftwin|zones)$/.test(r.k) ? 1.6 : 1) + r.d * .35 + K + r.c * .4;
    });
    // nomi femminili: "quante mele", "quanti pesci"
    var FEM = '🍎🍐🍇🍓🚗🚲🚑⭐🌟🌙☁️🎾🥎🐸🌹🌼🍩🍬🍰🐢', qt = function (e) { return FEM.indexOf(e) >= 0 ? 'Quante ' : 'Quanti '; };
    // frasi per la voce guida (senza figure): vedi tools/voices.js
    var SAY31 = { sum: 'Conta i due gruppi e mettili insieme.', sumtwin: 'Conta i due gruppi e mettili insieme. Attento ai sosia!', diff: 'Confronta i due gruppi: quanti in più?', difftwin: 'Confronta i due sosia: quanti in più?', zone: 'Conta solo dentro il recinto giallo.',
        flash: 'Guarda bene e conta: tra poco si coprono!', flashop: 'Guarda bene e conta: tra poco si coprono! Poi fai il conto.', to: 'Quanti ne mancano per arrivare a venti?', zones: 'Conta nei due recinti e poi fai il conto.' };
    NS.GEN[31] = function (l, cx) {
        var r = cx.row, bag = cx.mem.th && cx.mem.th.length ? cx.mem.th : (cx.mem.th = sh(TH)), th = bag.pop(), T = th.t, S = th.s, O = sh(th.o), two = O[0], k = r.k, n = rnd(r.a[0], r.a[1]);
        var items = [], put = function (e, m, z) { for (var i = 0; i < m; i++)
            items.push({ e: e, z: z || 0 }); }, fill = function (m, list, z) { for (var i = 0; i < m; i++)
            items.push({ e: list[i % list.length], z: z || 0 }); };
        var terms = [[T, 0, 1]], add = 0, to = 0, ask = qt(T) + T + ' ci sono?', sub = '', zones = 0, eq = '';
        var others = O.slice(k === 'sum' || k === 'diff' || k === 'sumtwin' || k === 'zones' ? 1 : 0);
        if (k === 'count') {
            put(T, n);
            fill(r.d, O.slice(0, r.kinds || 1));
        }
        else if (k === 'sum') {
            var m = rnd(r.a[0], r.a[1]);
            put(T, n);
            put(two, m);
            fill(r.d, others.slice(0, 1));
            terms = [[T, 0, 1], [two, 0, 1]];
            ask = 'Quanti sono ' + T + ' e ' + two + ' insieme?';
            eq = n + ' + ' + m;
        }
        else if (k === 'diff') {
            var m = n - rnd(2, Math.min(5, n - 1));
            put(T, n);
            put(two, m);
            fill(r.d, others.slice(0, 1));
            terms = [[T, 0, 1], [two, 0, -1]];
            ask = qt(T) + T + ' in più rispetto a ' + two + '?';
            eq = n + ' − ' + m;
        }
        else if (k === 'twin') {
            put(T, n);
            put(S, rnd(4, 6));
            fill(r.d - 5, O.slice(0, 1));
            sub = 'Attenzione: ' + S + ' non è ' + T;
        }
        else if (k === 'story') {
            var a = rnd(2, 5), b = rnd(1, Math.min(5, n - 1));
            put(T, n);
            fill(r.d, O.slice(0, 2));
            add = a - b;
            ask = qt(T) + T + ' alla fine?';
            sub = 'Ne arrivano ancora <b>' + a + '</b> e poi ne vanno via <b>' + b + '</b>.';
            eq = n + ' + ' + a + ' − ' + b;
        }
        else if (k === 'zone') {
            zones = 2;
            put(T, n, 1);
            put(T, rnd(4, 7), 2);
            fill(3, O.slice(0, 2), 1);
            fill(3, O.slice(0, 2), 2);
            terms = [[T, 1, 1]];
            ask = qt(T) + T + ' nel recinto giallo?';
        }
        else if (k === 'flash' || k === 'flashop') {
            put(T, n);
            fill(r.d, O.slice(0, 2));
            ask = qt(T) + T + ' c’erano?';
            sub = 'Guarda bene: tra poco si coprono!';
            if (k === 'flashop') {
                var a = rnd(2, 6), b = rnd(1, 4);
                add = a - b;
                ask = qt(T) + T + ' alla fine?';
                sub = 'Conta prima che si coprano. Poi: <b>+' + a + '</b> e <b>−' + b + '</b>.';
                eq = n + ' + ' + a + ' − ' + b;
            }
        }
        else if (k === 'sumtwin') {
            var m = rnd(r.a[0], r.a[1]);
            put(T, n);
            put(two, m);
            put(S, rnd(4, 5));
            fill(2, others.slice(0, 1));
            terms = [[T, 0, 1], [two, 0, 1]];
            ask = 'Quanti sono ' + T + ' e ' + two + ' insieme?';
            sub = S + ' non conta.';
            eq = n + ' + ' + m;
        }
        else if (k === 'difftwin') {
            var m = n - rnd(2, Math.min(6, n - 2));
            put(T, n);
            put(S, m);
            fill(r.d, O.slice(0, 2));
            terms = [[T, 0, 1], [S, 0, -1]];
            ask = qt(T) + T + ' in più rispetto a ' + S + '?';
            sub = 'Sono sosia: guarda bene!';
            eq = n + ' − ' + m;
        }
        else if (k === 'to') {
            to = 20;
            put(T, n);
            put(S, rnd(3, 5));
            fill(r.d - 4, O.slice(0, 2));
            ask = qt(T) + T + ' mancano per arrivare a 20?';
            sub = S + ' non conta.';
            eq = '20 − ' + n;
        }
        else {
            zones = 2;
            var m = rnd(r.a[0], r.a[1]), a = rnd(2, 5);
            put(T, n, 1);
            put(two, rnd(3, 4), 1);
            put(two, m, 2);
            put(T, rnd(3, 4), 2);
            fill(2, others.slice(0, 1), 1);
            fill(2, others.slice(0, 1), 2);
            terms = [[T, 1, 1], [two, 2, 1]];
            add = -a;
            ask = T + ' nel giallo + ' + two + ' nel blu − ' + a + ' = ?';
            eq = n + ' + ' + m + ' − ' + a;
        }
        var count = function (t) { return items.filter(function (i) { return i.e === t[0] && (!t[1] || i.z === t[1]); }).length; }, base = NS.sum(terms.map(function (t) { return t[2] * count(t); })), ans = to ? to - base : base + add;
        // disposizione: una casella per oggetto, con piccoli spostamenti
        var box = function (list, cls, cols, tall) { var rows = tall || Math.ceil(list.length / cols), h = rows * 3.05 + (zones ? 1 : .5), pad = cols > 3 && zones ? 3 : 1.5, spots = sh(NS.range(cols * rows)).slice(0, list.length); return '<div class="scn ' + cls + '" style="height:' + h + 'em">' + list.map(function (it, i) { var p = spots[i], x = p % cols, y = Math.floor(p / cols); return '<button type="button" class="ci" data-tap="c' + i + '" data-e="' + it.e + '" data-z="' + it.z + '" style="left:' + (pad + (x + .5) / cols * (100 - 2 * pad) + rnd(-10, 10) / cols).toFixed(1) + '%;top:' + (.35 + y * 3.05 + rnd(-3, 3) / 10).toFixed(2) + 'em">' + E(it.e) + '</button>'; }).join('') + '</div>'; };
        var mixd = sh(items);
        var pen = function (z) { return mixd.filter(function (i) { return i.z === z; }); }, pc = NS.isLand() ? 4 : 3, pr = zones ? Math.ceil(Math.max(pen(1).length, pen(2).length) / pc) : 0;
        var vis = zones ? '<div class="zones">' + box(pen(1), 'yel', pc, pr) + box(pen(2), 'blu', pc, pr) + '</div>' : box(mixd, 'bg-' + th.bg, items.length > 24 ? 7 : items.length > 12 ? 6 : 5);
        var near = [base, ans + 1, ans - 1, ans + 2, NS.sum(terms.map(function (t) { return count(t); })), base + Math.abs(add), items.length].filter(function (v) { return v !== ans && v >= 0; });
        return {
            ask: ask, say: SAY31[k] || qt(T) + th.n + (k === 'story' ? ' alla fine? ' + sub : ' ci sono?'), sub: sub, vis: '<div class="cwrap' + (r.ms ? ' flash' : '') + (zones ? ' zn' : '') + '">' + vis + (r.ms ? '<div class="rollup"><b>' + E('🙈') + '</b></div>' : '') + '</div>', opts: NS.numOpts(ans, r.c, near), ans: String(ans),
            why: (eq ? eq + ' = <b>' + ans + '</b>' : 'Erano <b>' + ans + '</b>.') + (l <= 8 ? ' Tocca gli oggetti mentre li conti: si segnano!' : ''), whyOk: eq ? eq + ' = ' + ans : '', tip: r.ms ? 'Raggruppa a due a due mentre guardi.' : 'Conta riga per riga, dall’alto in basso.',
            terms: terms, add: add, to: to, n: n, kind: k, hold: !!r.ms,
            onTap: function (v, el) { if (l > 8 || r.ms)
                return; el.classList.toggle('mark'); NS.fx.play('tap'); }, // segnare con il dito aiuta a contare
            ready: r.ms ? function (root, a) { var w = root.querySelector('.cwrap'), b = root.querySelector('#qb'); b.style.visibility = 'hidden'; var bar = document.createElement('i'); bar.className = 'look'; bar.style.animationDuration = bar.style.webkitAnimationDuration = r.ms + 'ms'; w.appendChild(bar); a.later(function () { w.classList.add('closed'); b.style.visibility = ''; a.go(); }, r.ms); } : null
        };
    };
    /* ==================== 40. SOMME DI OGGETTI ====================
       Piccoli problemi illustrati. Carico = passaggi × tipo di ragionamento + grandezza dei numeri. */
    var FOOD = [['🍪', 'biscotti'], ['🍓', 'fragole', 1], ['🍬', 'caramelle', 1], ['🎈', 'palloncini'], ['🧁', 'dolcetti'], ['🍎', 'mele', 1], ['⚽', 'palloni'], ['🌼', 'margherite', 1]];
    var WHO = ['Luna', 'Leo', 'Mia', 'Teo', 'Nina', 'Ugo'];
    NS.defineLevels(40, [
        { t: 'Aggiungere: due gruppi fino a 10', k: 'add', m: 10, w: 1, c: 3, s: 25 }, { t: 'Togliere: quanti ne restano?', k: 'sub', m: 10, w: 1.4, c: 3, s: 26 },
        { t: 'Aggiungere oltre il 10, senza il conto scritto', k: 'add', m: 16, w: 1.9, c: 3, s: 30, bare: 1 }, { t: 'Quanti mancano? Togliere fino a 18', k: 'miss', m: 18, w: 2.4, c: 4, s: 32, bare: 1 },
        { t: 'Sfida: prima arrivano, poi vanno via', k: 'addsub', m: 18, w: 2.9, c: 4, s: 38, bare: 1 }, { t: 'Cestini uguali: 2 o 3 volte lo stesso numero', k: 'times', m: 15, w: 3.4, c: 4, s: 36 },
        { t: 'Cestini chiusi: quanti in tutto?', k: 'times2', m: 25, w: 3.9, c: 4, s: 40, bare: 1 }, { t: 'Cestini uguali e qualcuno fuori', k: 'timesadd', m: 30, w: 4.5, c: 4, s: 45, bare: 1 },
        { t: 'Dividere in parti uguali', k: 'div', m: 20, w: 5.1, c: 5, s: 45 }, { t: 'Sfida: per, diviso, più e meno mescolati', k: 'mix', of: ['times2', 'timesadd', 'div', 'addsub'], m: 30, w: 5.5, c: 5, s: 50, bare: 1 },
        { t: 'Pacchi uguali, ma qualcosa si regala', k: 'timessub', m: 35, w: 6, c: 5, s: 52, bare: 1 }, { t: 'Quante zampe in tutto?', k: 'legs', m: 40, w: 6.6, c: 5, s: 58, bare: 1 },
        { t: 'Al contrario: quanti erano all’inizio?', k: 'back', m: 30, w: 7.75, c: 5, s: 58, bare: 1 }, { t: 'Due tipi di pacchi da sommare', k: 'two', m: 42, w: 7.8, c: 6, s: 66, bare: 1 },
        { t: 'Sfida d’oro: problemi in tre passaggi', k: 'gold', m: 50, w: 8.5, c: 6, s: 80, bare: 1 }
    ], function (r) { return r.w * (1 + r.m / 120) * (1 + r.c / 40); });
    // oggetti a gruppi di cinque: si contano a colpo d'occhio
    var five = function (e, n, off) { var h = '<span class="fives" data-n="' + n + '" data-off="' + (off || 0) + '">'; var _loop_2 = function (i) {
        h += '<span class="fv">' + NS.range(Math.min(5, n - i)).map(function (j) { return '<i class="ob' + (i + j >= n - (off || 0) ? ' off' : '') + '">' + E(e) + '</i>'; }).join('') + '</span>';
    }; for (var i = 0; i < n; i += 5) {
        _loop_2(i);
    } return h + '</span>'; };
    var pack = function (b, e, n, open) { return '<span class="pack" data-n="' + n + '"><span class="pk">' + E(b) + '</span>' + (open ? '<span class="in">' + NS.range(n).map(function () { return E(e); }).join('') + '</span>' : '<b class="lab">' + n + E(e) + '</b>') + '</span>'; };
    // il disegno del problema: una riga per ogni gruppo, con il segno davanti
    var sign = function (s) { return '</div><div class="srow"><b class="sg">' + s + '</b>'; }, same = function (s) { return '<b class="sg">' + s + '</b>'; };
    NS.GEN[40] = function (l, cx) {
        var r = cx.row, k = r.of ? (cx.mem.bag && cx.mem.bag.length ? cx.mem.bag : (cx.mem.bag = sh(r.of))).pop() : r.k, f = pick(FOOD), e = f[0], W = pick(WHO), F = !!f[2], Q = F ? 'Quante' : 'Quanti', AL = F ? 'altre' : 'altri';
        var ans, eq, txt, v, near = [], how = '', a, b, c, d, x;
        if (k === 'add') {
            var big = r.m > 10;
            a = big ? rnd(5, 9) : rnd(2, 6);
            b = big ? rnd(Math.max(3, 11 - a), Math.min(9, r.m - a)) : rnd(1, Math.min(5, 10 - a));
            ans = a + b;
            eq = a + ' + ' + b;
            txt = W + ' ha <b>' + a + '</b> ' + f[1] + ' e ne trova ' + AL + ' <b>' + b + '</b>. ' + Q + ' sono?';
            v = five(e, a) + sign('+') + five(e, b);
            near = [ans - 1, ans + 1, a];
            how = big ? 'Completa prima la decina: ' + a + ' + ' + (10 - a) + ' = 10, poi aggiungi il resto.' : 'Conta in avanti partendo da ' + Math.max(a, b) + '.';
        }
        else if (k === 'sub') {
            a = rnd(5, 10);
            b = rnd(1, a - 1);
            ans = a - b;
            eq = a + ' − ' + b;
            txt = W + ' ha <b>' + a + '</b> ' + f[1] + ' e ne regala <b>' + b + '</b>. ' + Q + ' ne restano?';
            v = five(e, a, b);
            near = [ans + 1, ans - 1, a + b];
            how = '' + (F ? 'Conta quelle non sbiadite.' : 'Conta quelli non sbiaditi.') + '';
        }
        else if (k === 'miss') {
            a = rnd(11, r.m);
            b = rnd(3, a - 3);
            ans = a - b;
            eq = a + ' − ' + b;
            txt = 'Servono <b>' + a + '</b> ' + f[1] + '. ' + W + ' ne ha <b>' + b + '</b>. ' + Q + ' ne mancano?';
            v = five(e, b) + sign('+') + '<b class="qm">?</b>' + same('=') + '<b class="tot">' + a + '</b>';
            near = [a + b, ans + 1, ans - 1];
            how = 'Parti da ' + b + ' e conta fino a ' + a + '.';
        }
        else if (k === 'addsub') {
            a = rnd(5, 9);
            b = rnd(4, 8);
            c = rnd(2, Math.min(7, a + b - 2));
            ans = a + b - c;
            eq = a + ' + ' + b + ' − ' + c;
            txt = W + ' ha <b>' + a + '</b> ' + f[1] + ', ne riceve <b>' + b + '</b> e ne mangia <b>' + c + '</b>. ' + Q + ' ne restano?';
            if (!/🍪|🍓|🍬|🧁|🍎/.test(e))
                txt = txt.replace('mangia', 'perde');
            v = five(e, a) + sign('+') + five(e, b) + sign('−') + '<b class="tot">' + c + '</b>';
            near = [a + b, a + b + c, Math.abs(a - b + c)];
            how = 'Un passaggio alla volta: prima ' + a + ' + ' + b + ', poi togli ' + c + '.';
        }
        else if (k === 'times') {
            a = rnd(2, 3);
            b = rnd(2, 5);
            ans = a * b;
            eq = NS.range(a).map(function () { return b; }).join(' + ');
            txt = '<b>' + a + '</b> cestini con <b>' + b + '</b> ' + f[1] + ' in ognuno. ' + Q + ' in tutto?';
            v = NS.range(a).map(function () { return pack('🧺', e, b, 1); }).join('');
            near = [a + b, ans + b, ans - 1];
            how = 'Sono ' + a + ' gruppi da ' + b + '.';
        }
        else if (k === 'times2') {
            a = rnd(3, 5);
            b = rnd(3, 5);
            ans = a * b;
            eq = a + ' × ' + b;
            txt = '<b>' + a + '</b> pacchi, in ognuno <b>' + b + '</b> ' + f[1] + '. ' + Q + ' in tutto?';
            v = NS.range(a).map(function () { return pack('🎁', e, b); }).join('');
            near = [a + b, ans + a, ans - b];
            how = 'Conta di ' + b + ' in ' + b + ': ' + NS.range(a, 1).map(function (i) { return i * b; }).join(', ') + '.';
        }
        else if (k === 'timesadd') {
            a = rnd(3, 5);
            b = rnd(3, 5);
            c = rnd(2, 6);
            ans = a * b + c;
            eq = a + ' × ' + b + ' + ' + c;
            txt = '<b>' + a + '</b> pacchi da <b>' + b + '</b> ' + f[1] + ' e ' + AL + ' <b>' + c + '</b> fuori. ' + Q + ' in tutto?';
            v = NS.range(a).map(function () { return pack('🎁', e, b); }).join('') + sign('+') + five(e, c);
            near = [a * b, a + b + c, ans + b];
            how = 'Prima i pacchi (' + a + ' × ' + b + ' = ' + a * b + '), poi il resto.';
        }
        else if (k === 'timessub') {
            a = rnd(3, 5);
            b = rnd(4, 7);
            c = rnd(3, 8);
            ans = a * b - c;
            eq = a + ' × ' + b + ' − ' + c;
            txt = '<b>' + a + '</b> pacchi da <b>' + b + '</b> ' + f[1] + '. ' + W + ' ne regala <b>' + c + '</b>. ' + Q + ' ne restano?';
            v = NS.range(a).map(function () { return pack('🎁', e, b); }).join('') + sign('−') + '<b class="tot">' + c + '</b>';
            near = [a * b, ans + b, a * b + c];
            how = 'Prima il totale (' + a * b + '), poi togli ' + c + '.';
        }
        else if (k === 'div') {
            a = rnd(2, 5);
            b = rnd(2, Math.floor(r.m > 20 ? 6 : 20 / a));
            ans = b;
            eq = a * b + ' : ' + a;
            txt = '<b>' + a * b + '</b> ' + f[1] + ' ' + (F ? 'divise' : 'divisi') + ' in parti uguali tra <b>' + a + '</b> bambini. ' + Q + ' a testa?';
            v = five(e, a * b) + sign(':') + '<span class="kids">' + ['🧒', '👧', '👦', '👶', '🧒'].slice(0, a).map(function (z) { return E(z); }).join('') + '</span>';
            near = [a, b + 1, b - 1, a * b - a];
            how = 'Uno a testa, poi un altro… finché finiscono.';
        }
        else if (k === 'legs') {
            var L_1 = sh([['🐞', 6], ['🐕', 4], ['🐓', 2], ['🕷️', 8], ['🐘', 4]]).slice(0, 2);
            a = rnd(2, 4);
            b = rnd(2, 3);
            ans = a * L_1[0][1] + b * L_1[1][1];
            eq = a + ' × ' + L_1[0][1] + ' + ' + b + ' × ' + L_1[1][1];
            txt = 'Quante zampe hanno in tutto?';
            v = '<span class="zoo" data-n="' + a + '" data-legs="' + L_1[0][1] + '">' + NS.range(a).map(function () { return E(L_1[0][0]); }).join('') + '<small>' + L_1[0][1] + ' zampe</small></span><span class="zoo" data-n="' + b + '" data-legs="' + L_1[1][1] + '">' + NS.range(b).map(function () { return E(L_1[1][0]); }).join('') + '<small>' + L_1[1][1] + ' zampe</small></span>';
            near = [(a + b) * L_1[0][1], (a + b) * L_1[1][1], a * L_1[0][1], ans + 2];
            how = 'Prima un animale, poi l’altro: ' + a * L_1[0][1] + ' + ' + b * L_1[1][1] + '.';
        }
        else if (k === 'back') {
            x = rnd(8, 18);
            b = rnd(3, 7);
            c = rnd(2, 6);
            if (rnd(0, 1)) {
                ans = x;
                eq = (x - b) + ' + ' + b;
                txt = W + ' mangia <b>' + b + '</b> ' + f[1] + ' e ne restano <b>' + (x - b) + '</b>. ' + Q + ' erano all’inizio?';
                v = '<b class="qm">?</b>' + same('−') + '<b class="tot">' + b + '</b>' + sign('= ') + five(e, x - b);
                near = [x - 2 * b, x - b, x + 1];
                how = 'Rimetti insieme: ' + (x - b) + ' rimasti e ' + b + ' tolti.';
            }
            else {
                ans = x;
                eq = (x + b - c) + ' + ' + c + ' − ' + b;
                txt = W + ' ne riceve <b>' + b + '</b>, ne perde <b>' + c + '</b> e ora ne ha <b>' + (x + b - c) + '</b>. ' + Q + ' ne aveva?';
                v = '<b class="qm">?</b>' + same('+') + '<b class="tot">' + b + '</b>' + same('−') + '<b class="tot">' + c + '</b>' + sign('= ') + five(e, x + b - c);
                near = [x + b, x + 2 * b - 2 * c, x + b - c, x - 1];
                how = 'Torna indietro: rimetti ' + c + ' e togli ' + b + '.';
            }
            if (!/🍪|🍓|🍬|🧁|🍎/.test(e))
                txt = txt.replace('mangia', 'perde');
        }
        else if (k === 'two') {
            a = rnd(3, 5);
            b = rnd(3, 6);
            c = rnd(2, 4);
            d = rnd(4, 7);
            if (b === d)
                d++;
            ans = a * b + c * d;
            eq = a + ' × ' + b + ' + ' + c + ' × ' + d;
            txt = '<b>' + a + '</b> scatole da <b>' + b + '</b> e <b>' + c + '</b> sacchetti da <b>' + d + '</b>. ' + Q + ' ' + f[1] + '?';
            v = NS.range(a).map(function () { return pack('📦', e, b); }).join('') + sign('+') + NS.range(c).map(function () { return pack('🛍️', e, d); }).join('');
            near = [(a + c) * b, (a + c) * d, a * b, ans + b, ans - d];
            how = 'Prima le scatole (' + a * b + '), poi i sacchetti (' + c * d + ').';
        }
        else {
            var t = rnd(0, 2);
            if (t === 0) {
                a = rnd(3, 5);
                b = rnd(4, 6);
                c = rnd(2, 3);
                d = rnd(3, 5);
                x = rnd(4, 9);
                ans = a * b + c * d - x;
                eq = a + ' × ' + b + ' + ' + c + ' × ' + d + ' − ' + x;
                txt = '<b>' + a + '</b> scatole da <b>' + b + '</b>, <b>' + c + '</b> sacchetti da <b>' + d + '</b>. Se ne usano <b>' + x + '</b>. ' + Q + ' restano?';
                v = NS.range(a).map(function () { return pack('📦', e, b); }).join('') + sign('+') + NS.range(c).map(function () { return pack('🛍️', e, d); }).join('') + sign('−') + '<b class="tot">' + x + '</b>';
                near = [a * b + c * d, a * b - x, ans + x + 1];
                how = 'Scatole ' + a * b + ', sacchetti ' + c * d + ': somma e poi togli ' + x + '.';
            }
            else if (t === 1) {
                a = rnd(2, 4);
                b = rnd(3, 5);
                c = rnd(1, 3);
                ans = b;
                x = a * b + c;
                eq = '(' + x + ' − ' + c + ') : ' + a;
                txt = W + ' ha <b>' + x + '</b> ' + f[1] + ', ne tiene <b>' + c + '</b> e divide ' + (F ? 'le altre' : 'gli altri') + ' tra <b>' + a + '</b> amici. ' + Q + ' a testa?';
                v = five(e, x) + sign('−') + '<b class="tot">' + c + '</b>' + sign(':') + '<span class="kids">' + ['🧒', '👧', '👦', '👶'].slice(0, a).map(function (z) { return E(z); }).join('') + '</span>';
                near = [b + 1, b - 1, a, x - c, b + c];
                how = 'Prima togli ' + c + ', poi dividi per ' + a + '.';
            }
            else {
                a = rnd(3, 5);
                b = rnd(4, 6);
                c = rnd(3, 6);
                ans = a * b + c;
                x = ans - c;
                eq = a + ' × ' + b + ' + ' + c;
                txt = W + ' regala <b>' + c + '</b> ' + f[1] + ' e con ' + (F ? 'le altre' : 'gli altri') + ' riempie <b>' + a + '</b> pacchi da <b>' + b + '</b>. ' + Q + ' ne aveva all’inizio?';
                v = '<b class="qm">?</b>' + same('−') + '<b class="tot">' + c + '</b>' + sign('= ') + NS.range(a).map(function () { return pack('🎁', e, b); }).join('');
                near = [a * b, a * b - c, ans + b, a + b + c];
                how = 'Nei pacchi ce ne sono ' + a * b + ': rimetti anche ' + c + '.';
            }
        }
        return {
            ask: txt, vis: '<div class="story k-' + k + '"><div class="srow">' + v + '</div></div>' + (r.bare ? '' : '<div class="eqn">' + eq + ' = <b>?</b></div>'), opts: NS.numOpts(ans, r.c, near.filter(function (z) { return z !== ans && z >= 0; })), ans: String(ans),
            why: how + ' <b>' + eq + ' = ' + ans + '</b>', whyOk: eq + ' = ' + ans, tip: how, kind: k, eq: eq, value: ans
        };
    };
    /* ==================== 42. PIRAMIDE DEI NUMERI ====================
       Si riempie mattone dopo mattone. Carico = mattoni da trovare × operazione, più i passi all'indietro. */
    NS.defineLevels(42, [
        { t: 'Due mattoni sotto, uno sopra: sommali', b: 2, op: '+', m: 5, mode: 'up', p: 5, c: 3, s: 18 }, { t: 'Base di tre: tre mattoni da trovare', b: 3, op: '+', m: 5, mode: 'up', p: 2, c: 3, s: 20 },
        { t: 'Base di tre con numeri fino a 12', b: 3, op: '+', m: 12, mode: 'up', p: 2, c: 3, s: 26 }, { t: 'All’indietro: manca un mattone in basso', b: 3, op: '+', m: 9, mode: 'back', h: 3, p: 2, c: 4, s: 28 },
        { t: 'Sfida: base di quattro, su e giù', b: 4, op: '+', m: 5, mode: 'back', p: 1, h: 6, c: 4, s: 30 }, { t: 'La piramide delle differenze', b: 3, op: '-', m: 20, mode: 'up', h: 3, p: 2, c: 4, s: 34 },
        { t: 'Base di quattro con numeri fino a 12', b: 4, op: '+', m: 12, mode: 'back', h: 6, p: 2, c: 4, s: 36, n: 7 }, { t: 'La piramide che moltiplica', b: 3, op: 'x', m: 5, mode: 'up', h: 3, p: 3, c: 5, s: 38, n: 7 },
        { t: 'Base di cinque: dieci mattoni da trovare', b: 5, op: '+', m: 10, mode: 'back', h: 10, p: 1, c: 5, s: 40, n: 10 }, { t: 'Sfida: somme e differenze con base di quattro', b: 4, op: 'mix', m: 9, mode: 'back', h: 6, p: 2, c: 5, s: 44, n: 10 },
        { t: 'Moltiplica all’indietro: serve dividere', b: 3, op: 'x', m: 5, mode: 'back', h: 3, p: 3, c: 5, s: 48, n: 9 }, { t: 'Due passaggi per ogni mattone', b: 4, op: '+', m: 8, mode: 'deep', h: 6, p: 2, c: 5, s: 52, n: 9 },
        { t: 'Due passaggi, numeri fino a 12', b: 4, op: '+', m: 12, mode: 'deep', h: 6, p: 2, c: 5, s: 56, n: 9 }, { t: 'Base di cinque a due passaggi', b: 5, op: '+', m: 7, mode: 'deep', h: 10, p: 1, c: 6, s: 60, n: 10 },
        { t: 'Sfida d’oro: base di cinque, numeri grandi, solo cinque dati', b: 5, op: '+', m: 11, mode: 'deep', h: 10, p: 1, c: 6, s: 66, n: 10 }
    ].map(function (r) { r.unit = 'mattone'; r.units = 'mattoni'; r.h = r.h || r.b * (r.b - 1) / 2; r.n = r.n || r.p * r.h; return r; }), function (r) {
        // passaggi per mattone × operazione × grandezza dei numeri × mattoni da tenere d'occhio
        var op = { '+': 1, '-': 1.7, x: 2.4, mix: 1.5 }[r.op], mode = { up: 1, back: 1.42, deep: 2.55 }[r.mode], base = { 2: .9, 3: 1.35, 4: 1.75, 5: 2.2 }[r.b];
        return op * mode * base * (1 + Math.min(r.m, 12) / 24) * (1 + r.c / 30);
    });
    var PY = { '+': function (a, b) { return a + b; }, '-': function (a, b) { return Math.abs(a - b); }, x: function (a, b) { return a * b; } };
    function pyramid(r, op) {
        var _loop_3 = function (t) {
            var e_2, _a;
            var rows = [NS.range(r.b).map(function () { return rnd(op === '-' ? 2 : 1, r.m); })];
            var _loop_4 = function () {
                var p = rows[rows.length - 1];
                rows.push(p.slice(1).map(function (v, i) { return PY[op](p[i], v); }));
            };
            while (rows[rows.length - 1].length > 1) {
                _loop_4();
            }
            var all = [].concat.apply([], rows);
            if (all.some(function (v) { return v > 199; }))
                return "continue";
            if (op === '-' && (all.filter(function (v) { return v === 0; }).length || rows[0].some(function (v, i) { return i && v === rows[0][i - 1]; })))
                return "continue";
            var cells = [];
            rows.forEach(function (x, y) { return x.forEach(function (v, i) { return cells.push(y + ',' + i); }); });
            // conosciuto → si deduce ogni mattone da due vicini della stessa terna
            var triples = [];
            for (var y = 0; y + 1 < r.b; y++)
                for (var i = 0; i + 1 < rows[y].length; i++)
                    triples.push([y + ',' + i, y + ',' + (i + 1), (y + 1) + ',' + i]);
            var steps = function (known) { var k = {}, lev = {}; known.forEach(function (c) { k[c] = 1; lev[c] = 0; }); var go = true, d = 0; var _loop_6 = function () {
                go = false;
                d++;
                var add = [];
                triples.forEach(function (T) { var u = T.filter(function (c) { return !k[c]; }); if (u.length !== 1 || op === '-' && u[0] !== T[2])
                    return; add.push(u[0]); });
                NS.uniq(add).forEach(function (c) { k[c] = 1; lev[c] = d; go = true; });
            }; while (go) {
                _loop_6();
            } return lev; };
            var known;
            if (r.mode === 'up')
                known = cells.filter(function (c) { return c.charAt(0) === '0'; });
            else { // si tolgono mattoni a caso finché restano deducibili; ne resta il minimo (uno per colonna della base)
                known = cells.slice();
                var _loop_5 = function (c) {
                    if (cells.length - known.length >= r.h)
                        return "break";
                    var k2 = known.filter(function (z) { return z !== c; });
                    if (Object.keys(steps(k2)).length === cells.length)
                        known = k2;
                };
                try {
                    for (var _b = (e_2 = void 0, __values(sh(cells))), _c = _b.next(); !_c.done; _c = _b.next()) {
                        var c = _c.value;
                        var state_3 = _loop_5(c);
                        if (state_3 === "break")
                            break;
                    }
                }
                catch (e_2_1) { e_2 = { error: e_2_1 }; }
                finally {
                    try {
                        if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                    }
                    finally { if (e_2) throw e_2.error; }
                }
                if (cells.length - known.length < r.h || (op !== '-' && !cells.filter(function (c) { return c.charAt(0) === '0'; }).some(function (c) { return known.indexOf(c) < 0; })))
                    return "continue";
            }
            return { value: { rows: rows, known: known, steps: steps, triples: triples, cells: cells, op: op } };
        };
        for (var t = 0; t < 400; t++) {
            var state_2 = _loop_3(t);
            if (typeof state_2 === "object")
                return state_2.value;
        }
        return null;
    }
    NS.pyramidMake = pyramid;
    NS.GEN[42] = function (l, cx) {
        var r = cx.row, M = cx.mem;
        if (!M.p || M.known.length === M.p.cells.length) {
            M.no = (M.no || 0) + 1;
            var op = r.op === 'mix' ? (M.no % 2 ? '+' : '-') : r.op;
            var p_1 = null;
            while (!p_1)
                p_1 = pyramid(op === '-' ? { b: r.b, m: 20, mode: 'up', h: r.h } : r, op);
            M.p = p_1;
            M.known = p_1.known.slice();
        }
        var p = M.p, val = function (c) { var a = c.split(','); return p.rows[a[0]][a[1]]; }, lev = p.steps(M.known), left = p.cells.filter(function (c) { return M.known.indexOf(c) < 0; });
        var cand = left.filter(function (c) { return lev[c] === (r.mode === 'deep' ? 2 : 1); });
        if (!cand.length)
            cand = left.filter(function (c) { return lev[c] === 1; });
        cand.sort(function (a, b) { return Number(a.charAt(0)) - Number(b.charAt(0)); });
        var cur = r.mode === 'up' ? cand[0] : pick(cand), ans = val(cur);
        var T = p.triples.filter(function (t) { return t.indexOf(cur) >= 0 && t.filter(function (c) { return c !== cur && M.known.indexOf(c) < 0; }).length === 0; })[0];
        var why = '', near = [ans + 1, ans - 1, ans + 2, ans + 10];
        if (T) {
            var A = val(T[0]), B = val(T[1]), C = val(T[2]);
            if (cur === T[2]) {
                why = (p.op === '-' ? Math.max(A, B) + ' − ' + Math.min(A, B) : A + (p.op === 'x' ? ' × ' : ' + ') + B) + ' = <b>' + C + '</b>';
                near = p.op === 'x' ? [A + B, ans + A, ans - B].concat(near) : p.op === '-' ? [A + B].concat(near) : [Math.abs(A - B)].concat(near);
            }
            else {
                var o = cur === T[0] ? B : A;
                why = C + (p.op === 'x' ? ' : ' : ' − ') + o + ' = <b>' + ans + '</b>';
                near = [C + o, C].concat(near);
            }
        }
        else {
            var s = p.triples.filter(function (t) { return t.indexOf(cur) >= 0; })[0];
            why = 'Prima trova il mattone vicino ancora vuoto, poi questo: vale <b>' + ans + '</b>.';
            if (s)
                near = [val(s[2])].concat(near);
        }
        var h = '<div class="pyr b' + r.b + ' op-' + (p.op === 'x' ? 'x' : p.op === '-' ? 'm' : 'p') + '" data-op="' + p.op + '">';
        var _loop_7 = function (y) {
            h += '<div class="prow">' + p.rows[y].map(function (v, i) { var c = y + ',' + i, k = M.known.indexOf(c) >= 0; return '<span class="brk l' + y + (c === cur ? ' cur' : k ? '' : ' emp') + '" data-c="' + c + '" data-n="' + (k ? v : c === cur ? '?' : '') + '"><b>' + (k ? v : c === cur ? '?' : '') + '</b></span>'; }).join('') + '</div>';
        };
        for (var y = r.b - 1; y >= 0; y--) {
            _loop_7(y);
        }
        h += '</div>';
        return {
            ask: p.op === 'x' ? 'Ogni mattone è la moltiplicazione dei due sotto' : p.op === '-' ? 'Ogni mattone è la differenza dei due sotto' : 'Ogni mattone è la somma dei due sotto', vis: h, opts: NS.numOpts(ans, r.c, near.filter(function (v) { return v !== ans && v >= 0; })), ans: String(ans),
            why: why, whyOk: why, tip: cur.charAt(0) === '0' || lev[cur] > 1 ? 'Parti da un mattone sopra che conosci e torna indietro.' : 'Guarda i due mattoni proprio sotto.', keep: cx.i > 0 && M.known.length > p.known.length, quick: false,
            after: function (root, ok) { var c = root.querySelector('.brk.cur'); if (c) {
                c.firstChild.textContent = ans;
                c.classList.add(ok ? 'ok' : 'fix');
            } }, cur: cur, op: p.op, mark: (M.known.push(cur), 1)
        };
    };
    /* ==================== 73. CALCOLO LAMPO ====================
       Carico = operazioni × fretta × grandezza dei numeri. Dal livello 5 si scrive il risultato. */
    NS.defineLevels(73, [
        { t: 'Due numeri da sommare, con calma', ops: 1, m: 5, ms: 1900, o: '+', c: 3, s: 14 }, { t: 'Tre numeri da sommare', ops: 2, m: 4, ms: 1800, o: '+', c: 3, s: 15 },
        { t: 'Anche il meno: tre numeri', ops: 2, m: 7, ms: 1700, o: '+-', c: 4, s: 16 }, { t: 'Quattro numeri, più e meno', ops: 3, m: 6, ms: 1650, o: '+-', c: 4, s: 17 },
        { t: 'Sfida: scrivi tu il risultato', ops: 3, m: 8, ms: 1550, o: '+-', pad: 1, s: 20 }, { t: 'Cinque numeri di fila', ops: 4, m: 7, ms: 1550, o: '+-', pad: 1, s: 20 },
        { t: 'Numeri fino a 10', ops: 4, m: 10, ms: 1500, o: '+-', pad: 1, s: 21 }, { t: 'Compare il doppio (×2)', ops: 4, m: 10, ms: 1400, o: '+-d', pad: 1, s: 22 },
        { t: 'Cinque operazioni', ops: 5, m: 9, ms: 1450, o: '+-d', pad: 1, s: 22 }, { t: 'Sfida: cinque operazioni, più veloci', ops: 5, m: 10, ms: 1250, o: '+-d', pad: 1, s: 22 },
        { t: 'Arriva anche la metà (:2)', ops: 5, m: 10, ms: 1250, o: '+-dh', pad: 1, s: 23 }, { t: 'Numeri fino a 15', ops: 5, m: 15, ms: 1200, o: '+-dh', pad: 1, s: 24 },
        { t: 'Sei operazioni', ops: 6, m: 12, ms: 1120, o: '+-dh', pad: 1, s: 25 }, { t: 'Sei operazioni con il triplo (×3)', ops: 6, m: 14, ms: 1150, o: '+-dht', pad: 1, s: 26 },
        { t: 'Sfida d’oro: sette operazioni lampo', ops: 7, m: 13, ms: 1180, o: '+-dht', pad: 1, s: 28 }
    ], function (r) { return r.ops * (1 + r.m / 25) * Math.pow(2000 / r.ms, .55) * (1 + .12 * (r.o.length - 1)) + (r.pad ? .35 : 0) + .6; });
    NS.GEN[73] = function (l, cx) {
        var r = cx.row;
        var v, steps, guard = 0;
        do {
            v = rnd(2, Math.max(3, Math.min(r.m, 9)));
            steps = [['', v]];
            var used = 0;
            for (var i = 0; i < r.ops; i++) {
                var ch = [];
                if (v + 2 <= (l < 5 ? 12 : l < 11 ? 40 : 90))
                    ch.push('+', '+');
                if (r.o.indexOf('-') >= 0 && v > 2)
                    ch.push('-');
                if (r.o.indexOf('d') >= 0 && v <= (l < 11 ? 12 : 25) && used < 2)
                    ch.push('d', 'd');
                if (r.o.indexOf('h') >= 0 && v % 2 === 0 && v >= 6 && used < 3)
                    ch.push('h', 'h');
                if (r.o.indexOf('t') >= 0 && v <= 12 && used < 2)
                    ch.push('t', 't');
                var o_1 = pick(ch.length ? ch : ['-']);
                var x = void 0;
                if (o_1 === '+') {
                    x = rnd(1, r.m);
                    v += x;
                    steps.push(['+', x]);
                }
                else if (o_1 === '-') {
                    x = rnd(1, Math.min(r.m, v - 1));
                    v -= x;
                    steps.push(['−', x]);
                }
                else if (o_1 === 'd') {
                    v *= 2;
                    steps.push(['×', 2]);
                    used++;
                }
                else if (o_1 === 't') {
                    v *= 3;
                    steps.push(['×', 3]);
                    used++;
                }
                else {
                    v /= 2;
                    steps.push([':', 2]);
                    used++;
                }
            }
        } while (++guard < 300 && (v > 150 || (l >= 8 && l < 14 && !steps.some(function (s) { return s[0] === '×' || s[0] === ':'; })) || (l >= 14 && steps.filter(function (s) { return s[0] === '×' || s[0] === ':'; }).length < 2)));
        var text = steps.map(function (s) { return (s[0] ? ' ' + s[0] + ' ' : '') + s[1]; }).join('').trim();
        var o = {
            ask: 'Fai i conti a mente!', vis: '<div class="flashC" data-chain="' + text + '"><b class="fc" id="fcard">' + E('⚡') + '</b><div class="fdots">' + steps.map(function () { return '<i></i>'; }).join('') + '</div></div>', ans: String(v), hold: true, grow: false,
            why: '<b>' + text + ' = ' + v + '</b>' + (steps.length > 3 ? ' (sempre da sinistra a destra)' : ''), whyOk: text + ' = ' + v, tip: 'Tieni a mente solo il totale: dimentica i numeri già usati.', steps: steps,
            ready: function (root, a) {
                var c = root.querySelector('#fcard'), d = root.querySelectorAll('.fdots i'), b = root.querySelector('#qb');
                b.style.visibility = 'hidden';
                var i = 0;
                var go = function () {
                    if (i >= steps.length) {
                        c.className = 'fc end';
                        c.textContent = '= ?';
                        b.style.visibility = '';
                        a.go();
                        return;
                    }
                    c.textContent = steps[i][0] + (steps[i][0] ? ' ' : '') + steps[i][1];
                    c.className = 'fc on ' + (steps[i][0] === '−' ? 'minus' : steps[i][0] === '×' ? 'mul' : steps[i][0] === ':' ? 'half' : '');
                    NS.fx.replay(c, 'zap');
                    d[i].className = 'on';
                    a.sound('step');
                    i++;
                    a.later(function () { c.className = 'fc'; c.textContent = ''; }, r.ms - 170);
                    a.later(go, r.ms);
                };
                a.later(go, cx.i ? 500 : 1100);
            }
        };
        if (r.pad)
            o.pad = true;
        else
            o.opts = NS.numOpts(v, r.c, [v + 1, v - 1, v + 2]);
        return o;
    };
})(window.LogicLand);
