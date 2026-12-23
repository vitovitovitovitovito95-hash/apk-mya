'use strict';
/* v10 — Stazione della mente: Griglia Lampo (70), Uguale o Diverso (71), Colori Furbi (72), Sequenza Luminosa (74),
   Frecce in Fila (75), Mai Visto (77), Più o Meno? (78). Calcolo Lampo (73) è in games-numbers.js, Gira e Trova (76) in games-visual.js. */
(function (NS) {
    var rnd = NS.rnd, pick = NS.pick, sh = NS.shuffle, E = NS.E, R = NS.range, bagPick = NS.bagPick, mx = function (r, f) { return Math.max.apply(null, r.of.map(f)); };
    var tf = function (t) { return '-webkit-transform:' + t + ';transform:' + t; };
    /* ==================== 70. GRIGLIA LAMPO ====================
       Un palazzo di notte: alcune finestre si accendono un attimo. La griglia cresce a ogni livello.
       Carico = finestre da ricordare × grandezza del palazzo × regola (colori, specchio, capovolto, due lampi). */
    var K70 = { one: 1, seq: 1.15, two: 1.3, mirror: 1.62, flip: 1.9 };
    NS.defineLevels(70, [
        { t: 'Palazzo 3×3: tre finestre accese', w: 3, h: 3, k: 3, m: 'one', ms: 1900, s: 12 }, { t: 'Palazzo 3×4: quattro finestre', w: 3, h: 4, k: 4, m: 'one', ms: 1900, s: 13 }, { t: 'Palazzo 4×4: cinque finestre', w: 4, h: 4, k: 5, m: 'one', ms: 1900, s: 14 },
        { t: 'Palazzo 4×5: tocca solo le finestre gialle', w: 4, h: 5, k: 5, b: 3, m: 'two', ms: 2200, s: 15 }, { t: 'Sfida: palazzo 5×5, sei finestre', w: 5, h: 5, k: 6, m: 'one', ms: 1400, s: 16 }, { t: 'Palazzo 5×6: due lampi, ricordali tutti e due', w: 5, h: 6, k: 6, m: 'seq', ms: 1400, s: 18 },
        { t: 'Palazzo 6×6: il palazzo si gira allo specchio', w: 6, h: 6, k: 5, m: 'mirror', ms: 1800, s: 18 }, { t: 'Palazzo 6×7: otto finestre', w: 6, h: 7, k: 8, m: 'one', ms: 1600, s: 20 }, { t: 'Palazzo 6×8: gialle e azzurre', w: 6, h: 8, k: 7, b: 5, m: 'two', ms: 1900, s: 21 },
        { t: 'Sfida: palazzo 7×8, regole a sorpresa', w: 7, h: 8, k: 6, b: 5, m: 'mix', of: ['one', 'two', 'mirror'], ms: 1900, s: 22 }, { t: 'Palazzo 7×9: due lampi da quattro finestre', w: 7, h: 9, k: 8, m: 'seq', ms: 1400, s: 24 }, { t: 'Palazzo 7×10: dieci finestre', w: 7, h: 10, k: 10, m: 'one', ms: 1700, s: 26 },
        { t: 'Palazzo 8×10: si capovolge!', w: 8, h: 10, k: 6, m: 'flip', ms: 1800, s: 26 }, { t: 'Palazzo 8×11: gialle e azzurre, tante', w: 8, h: 11, k: 9, b: 7, m: 'two', ms: 1800, s: 28 }, { t: 'Sfida d’oro: palazzo 8×12, tutte le regole', w: 8, h: 12, k: 8, b: 7, m: 'mix', of: ['one', 'seq', 'two', 'mirror'], ms: 1900, s: 30 }
    ], function (r) { return (r.k - .8) * (r.of ? mx(r, function (k) { return K70[k]; }) : K70[r.m]) * (1 + r.w * r.h / 170) * (1 + Math.max(0, 2200 - r.ms) / 5000); });
    NS.GEN[70] = function (l, cx) {
        var r = cx.row, m = r.of ? bagPick(cx.mem, 'm', r.of) : r.m, land = NS.isLand(), W = land ? r.h : r.w, H = land ? r.w : r.h, N = W * H, k = m === 'one' && r.of ? r.k + 2 : m === 'seq' && r.of ? r.k : r.k;
        var near = function (i) { return [i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1, i - W, i + W].filter(function (x) { return x >= 0 && x < N; }); };
        // gruppetti di finestre vicine: si ricordano come figure, non come punti sparsi
        var draw = function (n, ban) { var o = []; while (o.length < n) {
            var base = o.length && rnd(0, 9) < 6 ? pick(near(pick(o))) : rnd(0, N - 1);
            if (o.indexOf(base) < 0 && ban.indexOf(base) < 0)
                o.push(base);
        } return o; };
        var first = draw(m === 'seq' ? Math.ceil(k / 2) : k, []), second = m === 'seq' ? draw(Math.floor(k / 2), first) : [], blue = m === 'two' ? draw(r.b, first) : [];
        var cw = Math.min(land ? 26 / W : 21 / W, land ? 17.5 / H : 27.5 / H, 5.6), need = first.concat(second).map(String);
        return {
            ask: m === 'two' ? 'Ricorda solo le finestre <b class="yl">gialle</b>' : m === 'seq' ? 'Due lampi: ricordali tutti' : m === 'mirror' ? 'Guarda: poi il palazzo si gira!' : m === 'flip' ? 'Guarda: poi il palazzo si capovolge!' : 'Guarda le finestre accese', say: m === 'one' ? 'Guarda le finestre accese' : undefined,
            vis: '<div class="bldW"><div class="bld" style="width:' + (cw * W + .8) + 'em">' + R(H).map(function (y) { return '<div class="brow">' + R(W).map(function (x) { return '<button type="button" class="win" data-tap="' + (y * W + x) + '" style="height:' + cw.toFixed(2) + 'em"><i></i></button>'; }).join('') + '</div>'; }).join('') + '</div></div>',
            need: need, ans: need.join(','), hold: true, grow: false, kind: m, blue: blue.map(String), grid: [W, H], why: 'Le finestre giuste sono quelle verdi.', tip: 'Cerca una figura: una riga, un angolo, una elle…',
            ready: function (root, api) {
                var ws = root.querySelectorAll('.win'), b = root.querySelector('.bld'), h = root.querySelector('.ask h3'), lit = function (a, c, on) { return a.forEach(function (i) { return ws[i].classList.toggle(c, on); }); }, say = function (t) { h.innerHTML = NS.emojify(t); NS.fx.replay(h, 'popq'); };
                var end = function () { say(m === 'two' ? 'Ora tocca le finestre <b class="yl">gialle</b>' : 'Ora toccale tutte: sono ' + need.length); api.go(); };
                api.later(function () {
                    lit(first, 'on', true);
                    lit(blue, 'blu', true);
                    api.sound('flip');
                    api.later(function () {
                        lit(first, 'on', false);
                        lit(blue, 'blu', false);
                        if (m === 'seq')
                            api.later(function () { lit(second, 'on', true); api.sound('flip'); api.later(function () { lit(second, 'on', false); end(); }, r.ms); }, 420);
                        else if (m === 'mirror' || m === 'flip')
                            api.later(function () { b.style.webkitTransform = b.style.transform = m === 'flip' ? 'rotate(180deg)' : 'scaleX(-1)'; api.sound('slide'); api.later(end, 900); }, 250);
                        else
                            end();
                    }, r.ms);
                }, 500);
            }
        };
    };
    /* ==================== 71. UGUALE O DIVERSO ====================
       Un mazzo di carte: ogni carta nuova vola sul tavolo e quella vecchia va nel mucchio, così il cambio si vede sempre.
       Carico = distanza nel tempo (1, 2, 3 carte fa) + somiglianza + regola da seguire − tempo. */
    var PICS = '🍎 🚗 ⭐ 🐟 🎈 ⚽ 🌻 🐱 🔑 🎁 🍦 👑'.split(' '), SHP = ['circle', 'square', 'triangle', 'star', 'heart'], COLS = ['r', 'b', 'y', 'g'];
    NS.defineLevels(71, [
        { t: 'La carta è uguale a quella di prima?', b: 1, set: 'pic', k: 4, w: 0, n: 8, s: 7 }, { t: 'Più figure, un po’ più svelti', b: 1, set: 'pic', k: 7, w: .35, n: 9, s: 6 }, { t: 'Figure che si somigliano: forma e colore', b: 1, set: 'shp', of: 'all', w: .75, n: 10, s: 6 },
        { t: 'Conta solo il colore', b: 1, set: 'shp', of: 'c', w: 1.1, n: 10, s: 6 }, { t: 'Sfida: colore o forma? Leggi la regola!', b: 1, set: 'shp', of: 'alt', w: 1.55, n: 12, s: 6 }, { t: 'Ora confronta con 2 carte fa', b: 2, set: 'pic', k: 4, w: 0, n: 9, s: 9 },
        { t: '2 carte fa, più figure', b: 2, set: 'pic', k: 7, w: .35, n: 10, s: 8 }, { t: '2 carte fa, figure simili', b: 2, set: 'shp', of: 'all', w: .75, n: 10, s: 8 }, { t: '2 carte fa: conta solo la forma', b: 2, set: 'shp', of: 's', w: 1.1, n: 11, s: 8 },
        { t: 'Sfida: 2 carte fa, colore o forma', b: 2, set: 'shp', of: 'alt', w: 1.55, n: 12, s: 8 }, { t: '2 carte fa: che cosa è uguale?', b: 2, set: 'shp', of: 'what', w: 2.05, n: 11, s: 11 }, { t: 'Ora confronta con 3 carte fa!', b: 3, set: 'pic', k: 4, w: 0, n: 10, s: 10 },
        { t: '3 carte fa, più figure', b: 3, set: 'pic', k: 7, w: .4, n: 11, s: 9 }, { t: '3 carte fa, figure simili', b: 3, set: 'shp', of: 'all', w: .9, n: 11, s: 9 }, { t: 'Sfida d’oro: 3 carte fa, colore o forma', b: 3, set: 'shp', of: 'alt', w: 1.5, n: 13, s: 10 }
    ].map(function (r) { r.unit = 'carta'; r.units = 'carte'; return r; }), function (r) { return [0, .65, 2.75, 5.35][r.b] + r.w + Math.max(0, 10 - r.s) * .03; });
    NS.GEN[71] = function (l, cx) {
        var r = cx.row, M = cx.mem, b = r.b, pics = M.pics || (M.pics = sh(PICS).slice(0, r.k || 4)), same = function (x, y, a) { return a === 'all' ? x.join() === y.join() : a === 'c' ? x[1] === y[1] : x[0] === y[0]; };
        var rand = function () { return r.set === 'pic' ? [pick(pics)] : [pick(SHP), pick(COLS)]; }, draw = function (c) { return r.set === 'pic' ? E(c[0]) : NS.shape(c[0], c[1]); };
        if (!M.st) {
            M.st = [];
            while (M.st.length < b)
                M.st.push(rand());
        }
        var idx = b + cx.i, ref = M.st[idx - b], prev = M.st[idx - 1], at = r.of === 'alt' ? (M.at = rnd(0, 2) ? (M.at === 'c' ? 's' : 'c') : (M.at || 'c')) : r.of || 'all';
        var c, g = 0;
        var want = rnd(0, 99) < 46;
        if (at === 'what') {
            var k = pick(['tutto', 'colore', 'forma', 'niente']);
            do {
                c = k === 'tutto' ? ref.slice() : k === 'colore' ? [pick(SHP), ref[1]] : k === 'forma' ? [ref[0], pick(COLS)] : rand();
            } while (++g < 60 && (k === 'colore' && c[0] === ref[0] || k === 'forma' && c[1] === ref[1] || k === 'niente' && (c[0] === ref[0] || c[1] === ref[1])));
        }
        else if (want) {
            c = ref.slice();
            if (at === 'c')
                c[0] = pick(SHP);
            if (at === 's')
                c[1] = pick(COLS);
        }
        else {
            do {
                var lure = rnd(0, 9);
                c = lure < 4 && b > 1 && !same(prev, ref, at) ? prev.slice() : lure < 8 && r.set === 'shp' ? (rnd(0, 1) ? [ref[0], pick(COLS)] : [pick(SHP), ref[1]]) : rand();
            } while (++g < 80 && same(c, ref, at));
        }
        M.st.push(c);
        var T = { all: 'Uguale alla carta di ', c: 'Stesso <b class="ru co">COLORE</b> della carta di ', s: 'Stessa <b class="ru fo">FORMA</b> della carta di ', what: 'Che cosa è uguale alla carta di ' }[at], when = b === 1 ? 'prima' : b + ' carte fa', ok = at === 'what' ? (c[0] === ref[0] ? (c[1] === ref[1] ? 'tutto' : 'forma') : c[1] === ref[1] ? 'colore' : 'niente') : same(c, ref, at) ? 'si' : 'no';
        var back = function (i, big) { return '<span class="pc h' + (i % 6) + (i === idx - b ? ' ref' : '') + '"><em>' + (i + 1) + '</em></span>'; }, first = cx.i === 0;
        var card = function (k, x) { return '<div class="kc h' + (k % 6) + ' come"><em>carta ' + (k + 1) + '</em><span>' + draw(x) + '</span></div>'; };
        return {
            ask: T + when + '?', say: cx.i ? undefined : 'Uguale o diverso?', voice: cx.i === 0, vis: '<div class="deck"><div class="pile">' + R(b, idx - b).map(function (i) { return back(i); }).join('') + '</div><div class="desk">' + (first ? '' : card(idx, c)) + '</div></div>',
            opts: at === 'what' ? [{ v: 'tutto', h: 'Tutto' }, { v: 'colore', h: 'Solo il colore' }, { v: 'forma', h: 'Solo la forma' }, { v: 'niente', h: 'Niente' }] : [{ v: 'si', h: NS.icon.ok + ' Uguale' }, { v: 'no', h: NS.icon.close + ' Diverso' }], okind: 'yn' + (at === 'what' ? ' four' : ''), cols: 2, ans: ok, cut: false,
            quick: true, hold: true, keep: !first, ref: ref, card: c, att: at, tip: 'Ripeti a bassa voce le ultime carte: ' + (b > 1 ? 'per esempio «mela, pesce, stella».' : 'per esempio «mela».'),
            why: '<span class="cmp"><i class="kc h' + ((idx - b) % 6) + '">' + draw(ref) + '</i> ' + (b === 1 ? 'era la carta di prima' : 'era ' + b + ' carte fa') + ', ora c’è <i class="kc h' + (idx % 6) + '">' + draw(c) + '</i></span>',
            ready: function (root, api) {
                var tab = root.querySelector('.desk'), h = root.querySelector('.ask h3'), q = h.innerHTML, qb = root.querySelector('.qb');
                if (!first) {
                    api.sound('flip');
                    api.later(function () { return api.go(); }, 320);
                    return;
                }
                // all'inizio si mostrano le prime carte da ricordare
                var pile = [].slice.call(root.querySelectorAll('.pc'));
                pile.forEach(function (p) { p.style.visibility = 'hidden'; });
                qb.style.visibility = 'hidden';
                var i = 0;
                var show = function () {
                    if (i === b) {
                        tab.innerHTML = NS.emojify(card(idx, c));
                        h.innerHTML = q;
                        NS.fx.replay(h, 'popq');
                        qb.style.visibility = 'visible';
                        api.sound('flip');
                        api.later(function () { return api.go(); }, 320);
                        return;
                    }
                    h.innerHTML = b === 1 ? 'Guarda e ricorda!' : 'Ricorda la carta ' + (i + 1);
                    tab.innerHTML = NS.emojify(card(i, M.st[i]));
                    api.sound('flip');
                    var k = i++;
                    api.later(function () { pile[k].style.visibility = 'visible'; pile[k].classList.add('laid'); tab.innerHTML = ''; api.later(show, 260); }, 1500);
                };
                show();
            }
        };
    };
    /* ==================== 72. COLORI FURBI ====================
       La risposta "automatica" è quasi sempre quella sbagliata: bisogna fermarla e seguire la regola.
       Carico = regola + risposte + cambi di regola − tempo. */
    var CN = [['r', 'ROSSO'], ['b', 'BLU'], ['y', 'GIALLO'], ['g', 'VERDE'], ['p', 'VIOLA'], ['o', 'ARANCIONE'], ['k', 'ROSA']];
    var BIG = [['🐘', '🐭'], ['🐳', '🐟'], ['🦒', '🐱'], ['🐴', '🐸'], ['🏠', '🧸'], ['🚌', '🚲'], ['🌳', '🌷'], ['🐻', '🐝'], ['🐄', '🐤'], ['🚀', '🎈'], ['🦖', '🐶'], ['✈️', '🦋']];
    var K72 = { ink: 1, word: 1.3, num: 1.9, big: 2, cnt: 2.35, cue: 4.15 };
    NS.defineLevels(72, [
        { t: 'Di che colore è scritta la parola?', of: ['ink'], o: 3, easy: 1, n: 8, s: 8 }, { t: 'La parola imbroglia: guarda solo il colore', of: ['ink'], o: 4, n: 9, s: 8 }, { t: 'Ora leggi la parola, il colore imbroglia', of: ['word'], o: 4, n: 10, s: 7.5 },
        { t: 'Colore o parola? La regola cambia', of: ['ink', 'word'], o: 4, sw: .6, n: 10, s: 7.5 }, { t: 'Sfida: cinque colori, regola a sorpresa', of: ['ink', 'word'], o: 5, sw: .8, n: 12, s: 6.5 }, { t: 'Quale numero vale di più? Non guardare la grandezza', of: ['num', 'ink'], o: 5, sw: .8, n: 12, s: 6.5 },
        { t: 'Chi è più grande nella realtà?', of: ['big', 'num'], o: 5, sw: 1, n: 12, s: 6 }, { t: 'Quanti sono? I numeri imbrogliano', of: ['cnt', 'ink'], o: 5, sw: 1, n: 12, s: 6 }, { t: 'Tre regole mescolate', of: ['cnt', 'word', 'num'], o: 5, sw: 1.4, n: 13, s: 6 },
        { t: 'Sfida: tutte le regole, una dopo l’altra', of: ['cnt', 'word', 'num', 'ink', 'big'], o: 6, sw: 1.8, n: 14, s: 6 }, { t: 'Cornice tonda: colore. Cornice quadrata: parola', of: ['cue'], o: 4, sw: 1, n: 12, s: 8 }, { t: 'Cornici con cinque colori', of: ['cue'], o: 5, sw: 1.2, n: 13, s: 7 },
        { t: 'Cornici, e i secchielli hanno nomi sbagliati', of: ['cue'], o: 5, sw: 1.2, lab: 1, n: 13, s: 7 }, { t: 'Cornici e numeri mescolati', of: ['cue', 'cnt', 'num'], o: 6, sw: 1.9, lab: 1, n: 14, s: 6.5 }, { t: 'Sfida d’oro: tutto insieme, e di corsa', of: ['cue', 'cnt', 'num', 'big'], o: 7, sw: 2.6, lab: 1, n: 16, s: 5.8 }
    ], function (r) { return mx(r, function (k) { return K72[k]; }) + (r.o - 3) * .16 + (r.sw || 0) * .75 + (r.lab ? .45 : 0) + Math.max(0, 8 - r.s) * .3 - (r.easy ? .3 : 0); });
    NS.GEN[72] = function (l, cx) {
        var r = cx.row, M = cx.mem, k = bagPick(M, 'k', r.of.concat(r.of)), C = sh(CN.slice(0, Math.max(4, r.o))).slice(0, r.o), name = function (c) { return CN.filter(function (x) { return x[0] === c; })[0][1]; };
        var w = pick(C), i = pick(C), g = 0;
        while (++g < 50 && (w[0] === i[0] && !(r.easy && rnd(0, 2) === 0) || M.w === w[0] + i[0]))
            i = pick(C), w = pick(C);
        M.w = w[0] + i[0];
        var word = '<span class="ink t-' + i[0] + '">' + w[1] + '</span>', bucket = function (c, j) { return ({ v: c[0], h: '<span class="buck t-' + c[0] + '">' + (r.lab ? '<small>' + C[(j + 1) % C.length][1] + '</small>' : '') + '</span>' }); };
        var base = { quick: true, kind: k, cut: false, tip: 'Fermati un attimo, rileggi la regola e poi tocca.', voice: cx.i === 0 };
        if (k === 'ink' || k === 'word' || k === 'cue') {
            var rule = k === 'cue' ? (rnd(0, 1) ? 'ink' : 'word') : k, ans = rule === 'ink' ? i[0] : w[0];
            return Object.assign(base, { ask: k === 'cue' ? '<span class="cues"><i class="fr rnd"></i> colore &nbsp; <i class="fr sq"></i> parola</span>' : rule === 'ink' ? 'Di che <b class="ru co">COLORE</b> è scritta?' : 'Che <b class="ru fo">PAROLA</b> c’è scritta?', say: rule === 'ink' ? 'Di che colore è scritta?' : 'Che parola c’è scritta?',
                vis: '<div class="paper ' + (k === 'cue' ? (rule === 'ink' ? 'rnd' : 'sq') : '') + '">' + word + '</div>', opts: C.map(bucket), okind: 'bk', cols: C.length >= 5 ? 3 : C.length === 4 ? 2 : 3, ans: ans, why: rule === 'ink' ? (k === 'cue' ? 'Cornice tonda: conta il colore. ' : '') + 'La vernice è ' + NS.COL[i[0]][3] + ', anche se c’è scritto ' + w[1] + '.' : (k === 'cue' ? 'Cornice quadrata: conta la parola. ' : '') + 'C’è scritto ' + w[1] + ', anche se la vernice è un’altra.' });
        }
        if (k === 'num') {
            var a = rnd(2, l < 8 ? 9 : 30);
            var b = void 0;
            do {
                b = rnd(1, l < 8 ? 9 : 30);
            } while (b === a);
            var hi_1 = Math.max(a, b), L = sh([a, b]);
            return Object.assign(base, { ask: 'Quale numero <b class="ru nu">VALE DI PIÙ</b>?', say: 'Quale numero vale di più?', vis: '<div class="duel">' + L.map(function (v) { return '<button type="button" class="dl" data-tap="' + v + '"><b style="font-size:' + (v === hi_1 ? 2.1 : 5) + 'em">' + v + '</b></button>'; }).join('') + '</div>', ans: String(hi_1), why: hi_1 + ' vale più di ' + Math.min(a, b) + ', anche se è scritto piccolo.' });
        }
        if (k === 'big') {
            var p_1 = bagPick(M, 'big', BIG), L = sh(p_1);
            return Object.assign(base, { ask: 'Chi è più grande <b class="ru nu">NELLA REALTÀ</b>?', say: 'Chi è più grande nella realtà?', vis: '<div class="duel">' + L.map(function (e) { return '<button type="button" class="dl" data-tap="' + p_1.indexOf(e) + '"><span style="font-size:' + (e === p_1[0] ? 2.1 : 5.4) + 'em">' + E(e) + '</span></button>'; }).join('') + '</div>', ans: '0', why: 'Nella realtà ' + p_1[0] + ' è molto più grande di ' + p_1[1] + '.' });
        }
        var n = rnd(2, l > 12 ? 7 : 5), d;
        do {
            d = rnd(1, l > 12 ? 7 : 5);
        } while (d === n);
        var max = l > 12 ? 7 : 5;
        return Object.assign(base, { ask: '<b class="ru nu">QUANTI</b> numeri ci sono?', say: 'Quanti numeri ci sono?', vis: '<div class="paper digits">' + R(n).map(function () { return '<b>' + d + '</b>'; }).join('') + '</div>', opts: R(Math.min(max, 6), max > 6 ? 2 : 1).map(String), cols: 3, ans: String(n), why: 'Ci sono ' + n + ' cifre: sono tutti ' + d + ', ma tu devi contarli.' });
    };
    /* ==================== 74. SEQUENZA LUMINOSA ====================
       La rana salta sulle ninfee: si rifanno i salti nello stesso ordine (o al contrario).
       Carico = salti da ricordare × regola × ninfee tra cui scegliere × velocità. */
    var K74 = { fwd: 1, ign: 1.3, back: 1.5 };
    NS.defineLevels(74, [
        { t: 'Tre salti su quattro ninfee', p: 4, n1: 3, m: 'fwd', ms: 900, s: 12 }, { t: 'Quattro salti su cinque ninfee', p: 5, n1: 4, m: 'fwd', ms: 850, s: 14 }, { t: 'Quattro salti veloci su sei ninfee', p: 6, n1: 4, m: 'fwd', ms: 550, s: 14 }, { t: 'Cinque salti', p: 6, n1: 5, m: 'fwd', ms: 800, s: 16 },
        { t: 'Sfida: cinque salti veloci', p: 7, n1: 5, m: 'fwd', ms: 500, s: 16 }, { t: 'Segui solo la rana: la farfalla disturba', p: 7, n1: 5, m: 'ign', ms: 800, s: 18 }, { t: 'Al contrario: dall’ultimo salto al primo', p: 7, n1: 5, m: 'back', ms: 850, s: 20 }, { t: 'Sette salti su otto ninfee', p: 8, n1: 7, m: 'fwd', ms: 700, s: 20 },
        { t: 'Sei salti, e la farfalla disturba', p: 9, n1: 6, m: 'ign', ms: 700, s: 22 }, { t: 'Sfida: in avanti, al contrario o con la farfalla?', p: 9, n1: 6, m: 'mix', of: ['fwd', 'back', 'ign'], ms: 750, s: 24 }, { t: 'Sei salti al contrario', p: 10, n1: 6, m: 'back', ms: 700, s: 24 }, { t: 'Sette salti con la farfalla', p: 10, n1: 7, m: 'ign', ms: 700, s: 26 },
        { t: 'Al contrario e veloci, su dodici ninfee', p: 12, n1: 6, m: 'back', ms: 500, s: 26 }, { t: 'Sette salti veloci con la farfalla', p: 12, n1: 7, m: 'ign', ms: 450, s: 28 }, { t: 'Sfida d’oro: tutte le regole, veloci', p: 12, n1: 7, m: 'mix', of: ['back', 'ign', 'fwd'], ms: 520, s: 34 }
    ], function (r) { return (r.of ? mx(r, function (k) { return K74[k]; }) : K74[r.m]) * (r.n1 - 1.6) * (1 + r.p / 30) * (1 + (900 - r.ms) / 2400); });
    var PADS = { 4: [[27, 26], [73, 30], [30, 72], [74, 74]], 5: [[24, 22], [74, 20], [50, 50], [24, 78], [76, 78]], 6: [[22, 20], [68, 16], [42, 48], [82, 50], [22, 78], [66, 82]], 7: [[20, 18], [62, 14], [84, 44], [44, 46], [14, 56], [34, 84], [74, 80]], 8: [[18, 16], [54, 12], [86, 26], [36, 42], [70, 52], [14, 66], [44, 82], [82, 84]],
        9: [[16, 14], [50, 12], [84, 16], [20, 46], [52, 46], [84, 50], [16, 80], [50, 84], [84, 84]], 10: [[14, 14], [46, 11], [82, 14], [30, 38], [64, 36], [88, 48], [13, 62], [46, 64], [78, 78], [34, 89]], 12: [[13, 13], [45, 11], [83, 13], [28, 34], [62, 32], [88, 42], [13, 56], [45, 56], [74, 62], [20, 84], [52, 85], [86, 86]] };
    NS.GEN[74] = function (l, cx) {
        var r = cx.row, m = r.of ? bagPick(cx.mem, 'm', r.of) : r.m, len = r.n1 + (r.of && m === 'fwd' ? 1 : 0), P = PADS[r.p], seq = [], bug = [];
        while (seq.length < len) {
            var v = rnd(0, r.p - 1);
            if (v !== seq[seq.length - 1] && (seq.length < 2 || v !== seq[seq.length - 2] || rnd(0, 3) === 0))
                seq.push(v);
        }
        if (m === 'ign')
            seq.forEach(function (v, i) { var b; do {
                b = rnd(0, r.p - 1);
            } while (b === v || b === seq[i + 1]); bug.push(b); });
        var want = m === 'back' ? seq.slice().reverse() : seq, z = r.p > 9 ? 22 : r.p > 6 ? 25 : 29;
        return {
            ask: 'Guarda i salti della rana', vis: '<div class="pond">' + P.map(function (p, i) { return '<button type="button" class="lily" data-tap="' + i + '" style="left:' + (p[0] - z / 2) + '%;top:' + (p[1] - z / 2) + '%;width:' + z + '%;height:' + z + '%"><svg viewBox="0 0 100 100"><path d="M50 50L92 34A45 45 0 1 1 74 13Z" fill="#46c06a" stroke="#1f8a45" stroke-width="5" stroke-linejoin="round"/><path d="M50 50L20 40M50 50L30 78M50 50L62 84M50 50L44 14" stroke="#2fa355" stroke-width="4" stroke-linecap="round"/></svg>' + (i % 3 === 1 ? '<i class="lotus">' + E('🌸') + '</i>' : '') + '</button>'; }).join('') + '<span class="frog" id="frog" style="left:44%;top:101%">' + E('🐸') + '</span>' + (m === 'ign' ? '<span class="frog bug" id="bug" style="left:96%;top:-8%">' + E('🦋') + '</span>' : '') + '</div>',
            hold: true, ans: want.join(','), seq: want, kind: m, tip: 'Dai un nome al percorso: su, giù, in mezzo…', why: m === 'back' ? 'Al contrario: si comincia dall’ultima ninfea.' : 'Rivedi il percorso: le ninfee si accendono in ordine.',
            ready: function (root, api) {
                var pads = root.querySelectorAll('.lily'), f = root.querySelector('#frog'), bg = root.querySelector('#bug'), h = root.querySelector('.ask h3'), say = function (t) { h.innerHTML = NS.emojify(t); NS.fx.replay(h, 'popq'); }, st = this;
                st.k = 0;
                st.pads = pads;
                st.hop = function (el, i) { el.style.left = (P[i][0] - 7) + '%'; el.style.top = (P[i][1] - 13) + '%'; NS.fx.replay(el.firstChild, 'hop'); };
                st.glow = function (i) { pads[i].classList.remove('lit'); void pads[i].offsetWidth; pads[i].classList.add('lit'); NS.fx.note(i); };
                var i = 0;
                var go = function () {
                    if (i >= len) {
                        api.later(function () { f.classList.add('gone'); if (bg)
                            bg.classList.add('gone'); say(m === 'back' ? 'Rifai i salti <b class="ru nu">AL CONTRARIO</b>' : m === 'ign' ? 'Rifai solo i salti della rana' : 'Rifai i salti nello stesso ordine'); api.go(); }, r.ms);
                        return;
                    }
                    st.hop(f, seq[i]);
                    var k = seq[i];
                    api.later(function () { return st.glow(k); }, 180);
                    if (bg)
                        st.hop(bg, bug[i]);
                    i++;
                    api.later(go, r.ms);
                };
                api.later(go, 700);
            },
            onTap: function (v, el, api) {
                var st = this, i = Number(v), f = document.getElementById('frog');
                f.classList.remove('gone');
                st.hop(f, i);
                if (i !== st.seq[st.k]) {
                    el.classList.add('bad');
                    st.pads[st.seq[st.k]].classList.add('good');
                    return api.lose({ el: el, why: (st.k ? 'Dopo ' + st.k + (st.k === 1 ? ' salto giusto' : ' salti giusti') + ' toccava alla ninfea verde brillante. ' : 'Si cominciava dalla ninfea verde brillante. ') + (m === 'back' ? 'Al contrario si parte dall’ultima.' : '') });
                }
                st.glow(i);
                st.k++;
                if (st.k >= st.seq.length)
                    api.win({ el: el });
            }
        };
    };
    /* ==================== 75. FRECCE IN FILA ====================
       Un branco di pesci: si guarda solo quello giusto e si ignorano gli altri.
       Carico = regola + pesci che disturbano + direzioni possibili − tempo. */
    NS.fish = function (col, dir, cls) { var c = NS.COL[col], t = { r: '', l: 'scaleX(-1)', u: 'rotate(-90deg)', d: 'rotate(90deg)' }[dir]; return '<span class="fsh' + (cls ? ' ' + cls : '') + '" data-d="' + dir + '" data-c="' + col + '" style="' + (t ? tf(t) : '') + '"><svg viewBox="0 0 100 70"><path d="M30 35L5 12Q14 35 5 58Z" fill="' + c[1] + '" stroke="' + c[2] + '" stroke-width="4" stroke-linejoin="round"/><path d="M46 14Q58 0 68 14" fill="' + c[1] + '" stroke="' + c[2] + '" stroke-width="4"/><ellipse cx="60" cy="36" rx="35" ry="24" fill="url(#gr-' + col + ')" stroke="' + c[2] + '" stroke-width="4"/><path d="M44 18Q54 36 44 55M58 15Q67 36 58 57" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="5"/><circle cx="80" cy="30" r="6.5" fill="#fff" stroke="' + c[2] + '" stroke-width="2.5"/><circle cx="82" cy="30" r="3" fill="#1f2542"/></svg></span>'; };
    var K75 = { mid: 1, col: 1.35, rule: 2.5, most: 2.9, both: 4 };
    NS.defineLevels(75, [
        { t: 'Da che parte nuota il pesce al centro?', of: ['mid'], z: 3, inc: .35, d: 2, n: 8, s: 7 }, { t: 'Gli altri pesci cercano di confonderti', of: ['mid'], z: 5, inc: .6, d: 2, n: 10, s: 6 }, { t: 'Anche su e giù', of: ['mid'], z: 5, inc: .7, d: 4, n: 10, s: 6 }, { t: 'Guarda solo il pesce giallo', of: ['col'], z: 5, inc: .8, d: 4, n: 10, s: 6 },
        { t: 'Sfida: al centro o giallo? Sette pesci', of: ['mid', 'col'], z: 7, inc: .8, d: 4, n: 12, s: 5.8 }, { t: 'Pesce viola al centro: rispondi il contrario!', of: ['rule'], z: 5, inc: .6, d: 2, n: 11, s: 6 }, { t: 'Regola del viola, più veloci', of: ['rule'], z: 5, inc: .7, d: 2, n: 12, s: 5 }, { t: 'Dove nuota la maggioranza?', of: ['most'], z: 7, inc: 1, d: 2, n: 10, s: 6 },
        { t: 'Viola o giallo, anche su e giù', of: ['rule', 'col'], z: 5, inc: .8, d: 4, n: 12, s: 4.8 }, { t: 'Sfida: ogni volta una regola diversa', of: ['rule', 'most', 'col'], z: 7, inc: .8, d: 4, n: 14, s: 6 }, { t: 'Trova la corona: se il pesce è viola, il contrario!', of: ['both'], z: 5, inc: .8, d: 4, n: 12, s: 7 }, { t: 'La corona in un branco di sette', of: ['both'], z: 7, inc: .8, d: 4, n: 13, s: 6 },
        { t: 'La corona in un branco di nove', of: ['both'], z: 9, inc: .9, d: 4, n: 13, s: 5.5 }, { t: 'Corona e maggioranza, veloci', of: ['both', 'most'], z: 9, inc: .9, d: 4, n: 14, s: 5 }, { t: 'Sfida d’oro: nove pesci, tutte le regole', of: ['both', 'most', 'rule', 'col'], z: 9, inc: .9, d: 4, n: 16, s: 4.2 }
    ], function (r) { return mx(r, function (k) { return K75[k]; }) + (r.z - 3) * .07 + (r.d === 4 ? .42 : 0) + r.inc * .3 + (r.of.length - 1) * .2 + Math.max(0, 7 - r.s) * .32 - .45; });
    var OPP = { l: 'r', r: 'l', u: 'd', d: 'u' };
    NS.GEN[75] = function (l, cx) {
        var r = cx.row, k = bagPick(cx.mem, 'k', r.of.concat(r.of)), D = r.d === 2 ? ['l', 'r'] : ['l', 'r', 'u', 'd'], z = k === 'most' && r.of.length > 1 ? Math.max(7, r.z) : r.z;
        var fish = [], ans, ask, why, mid = (z - 1) / 2;
        var dir = pick(D), other = function () { var x; do {
            x = pick(D);
        } while (x === dir); return x; };
        if (k === 'most') {
            var maj = Math.ceil(z / 2) + (r.d === 2 ? rnd(0, 1) : 0), n = r.d === 2 ? maj : Math.max(4, Math.round(z * .5));
            fish = R(n).map(function () { return ['b', dir]; });
            var left = D.filter(function (x) { return x !== dir; });
            var _loop_1 = function () {
                var x = pick(left);
                if (fish.filter(function (f) { return f[1] === x; }).length < n - 1)
                    fish.push(['b', x]);
            };
            while (fish.length < z) {
                _loop_1();
            }
            fish = sh(fish);
            ans = dir;
            ask = 'Dove nuotano <b class="ru nu">PIÙ PESCI</b>?';
            why = 'I pesci che nuotano di là sono di più.';
        }
        else {
            var inc = Math.random() < r.inc, fd_1 = inc ? (r.d === 4 && rnd(0, 1) ? null : other()) : dir;
            fish = R(z).map(function () { return ['b', fd_1 || other()]; });
            var at = k === 'mid' || k === 'rule' ? mid : rnd(0, z - 1);
            if (k === 'mid') {
                fish[at] = ['o', dir];
                fish.forEach(function (f) { f[0] = 'o'; });
                ask = 'Dove nuota il pesce <b class="ru nu">AL CENTRO</b>?';
                ans = dir;
                why = 'Conta solo il pesce al centro.';
            }
            else if (k === 'col') {
                fish[at] = ['y', dir];
                ask = 'Dove nuota il pesce <b class="ru gi">GIALLO</b>?';
                ans = dir;
                why = 'Conta solo il pesce giallo.';
            }
            else {
                var op_1 = rnd(0, 1);
                if (k === 'both')
                    fish.forEach(function (f) { f[0] = pick(['p', 'o']); });
                else
                    fish.forEach(function (f) { f[0] = op_1 ? 'p' : 'o'; });
                fish[at] = [op_1 ? 'p' : 'o', dir, k === 'both'];
                ans = op_1 ? OPP[dir] : dir;
                ask = k === 'both' ? 'Pesce con la <b class="ru gi">CORONA</b>: viola = <b class="ru vi">CONTRARIO</b>' : 'Pesce al centro: viola = <b class="ru vi">CONTRARIO</b>';
                why = op_1 ? 'È viola: si risponde il contrario di dove nuota.' : 'È arancione: si risponde proprio dove nuota.';
            }
        }
        var NM = { l: 'sinistra', r: 'destra', u: 'su', d: 'giù' }, ICO = { l: NS.icon.left, r: NS.icon.right, u: NS.icon.up, d: NS.icon.down }, btn = function (d) { return '<button type="button" class="dirB" data-tap="' + d + '">' + ICO[d] + '</button>'; };
        var cls = z >= 9 ? 'three' : z === 7 ? 'seven' : '';
        return { ask: ask, say: cx.i ? undefined : 'Da che parte nuota il pesce?', voice: cx.i === 0, vis: '<div class="reef ' + cls + '">' + (z === 7 ? [fish.slice(0, 2), fish.slice(2, 5), fish.slice(5)] : z >= 9 ? [fish.slice(0, 3), fish.slice(3, 6), fish.slice(6)] : [fish]).map(function (w) { return '<div class="frow">' + w.map(function (f) { return '<span class="fbox">' + NS.fish(f[0], f[1]) + (f[2] ? '<i class="crn">' + E('👑') + '</i>' : '') + '</span>'; }).join('') + '</div>'; }).join('') + '</div>',
            below: '<div class="dirs d' + r.d + '">' + (r.d === 4 ? btn('u') + '<div class="lr">' + btn('l') + btn('r') + '</div>' + btn('d') : '<div>' + btn('l') + btn('r') + '</div>') + '</div>', ans: ans, quick: true, why: why + ' Risposta: ' + NM[ans] + '.', tip: 'Copri gli altri pesci con gli occhi: guarda solo quello che serve.', kind: k, fish: fish, z: z };
    };
    /* ==================== 77. MAI VISTO ====================
       never = si tocca ogni volta qualcosa di mai toccato; fresh = si unisce uno nuovo e bisogna scoprirlo.
       Carico = quante cose bisogna tenere a mente × quanto si somigliano. */
    var SIM = { pic: 1, shp: 1.3, mon: 1.55 };
    NS.defineLevels(77, [
        { t: 'Arriva un amico nuovo: chi è?', m: 'fresh', set: 'pic', a: 2, n: 5, s: 12 }, { t: 'Il gruppo cresce: chi è arrivato?', m: 'fresh', set: 'pic', a: 3, n: 6, s: 13 }, { t: 'Tocca ogni volta una cosa mai toccata', m: 'never', set: 'pic', z: 6, n: 6, s: 14 }, { t: 'Forme e colori: chi è nuovo?', m: 'fresh', set: 'shp', a: 3, n: 7, s: 15 },
        { t: 'Sfida: otto oggetti, tutti una volta sola', m: 'never', set: 'pic', z: 8, n: 8, s: 16 }, { t: 'Tante figure simili: chi è nuovo?', m: 'fresh', set: 'shp', a: 4, n: 8, s: 16 }, { t: 'Forme e colori mai toccati', m: 'never', set: 'shp', z: 9, n: 8, s: 18 }, { t: 'Undici oggetti mai toccati', m: 'never', set: 'pic', z: 12, n: 11, s: 18 },
        { t: 'Mostriciattoli: chi è nuovo?', m: 'fresh', set: 'mon', a: 5, n: 9, s: 18 }, { t: 'Sfida: dodici forme, undici tocchi', m: 'never', set: 'shp', z: 12, n: 11, s: 20 }, { t: 'Una folla di mostriciattoli: chi è nuovo?', m: 'fresh', set: 'mon', a: 6, n: 10, s: 20 }, { t: 'Mostriciattoli mai toccati', m: 'never', set: 'mon', z: 12, n: 11, s: 22 },
        { t: 'Quindici forme, quattordici tocchi', m: 'never', set: 'shp', z: 15, n: 14, s: 22 }, { t: 'Dodici mostriciattoli, tutti una volta sola', m: 'never', set: 'mon', z: 12, n: 12, s: 24 }, { t: 'Sfida d’oro: quindici mostriciattoli', m: 'never', set: 'mon', z: 15, n: 14, s: 26 }
    ].map(function (r) { r.unit = 'tocco'; r.units = 'tocchi'; return r; }), function (r) { return SIM[r.set] * (r.m === 'fresh' ? (r.a + r.n) * .42 - 1.4 : r.n * .62 + (r.n === r.z ? .35 : 0) - 1); });
    var PIC2 = '🐶 🐱 🐰 🦊 🐼 🐸 🐵 🐷 🐢 🦋 🐙 🍎 🍌 🍓 🍩 🍦 🚗 🚀 ⚽ 🎈 🎁 🔑 👑 🌵 🍄 🎸 🧸 👟 💎 ☂️'.split(' ');
    function crowd77(set, n) {
        if (set === 'pic')
            return sh(PIC2).slice(0, n).map(function (e) { return E(e); });
        if (set === 'shp') {
            var S = sh(['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'flower']).slice(0, n > 12 ? 4 : n > 9 ? 4 : 3), C_1 = sh(['r', 'b', 'y', 'g', 'p', 'o']).slice(0, Math.ceil(n / S.length) + 1), o_1 = [];
            S.forEach(function (s) { return C_1.forEach(function (c) { return o_1.push(NS.shape(s, c)); }); });
            return sh(o_1).slice(0, n);
        }
        var base = NS.MON_SIZE.map(function (z) { return rnd(0, z - 1); }), o = [], seen = {};
        var _loop_2 = function () {
            var a = base.slice();
            sh([0, 1, 2, 3, 4, 5]).slice(0, rnd(2, 3)).forEach(function (f) { a[f] = rnd(0, NS.MON_SIZE[f] - 1); });
            var k = a.join('');
            if (!seen[k]) {
                seen[k] = 1;
                o.push(NS.monster(a));
            }
        };
        while (o.length < n) {
            _loop_2();
        }
        return o;
    }
    NS.GEN[77] = function (l, cx) {
        var r = cx.row, M = cx.mem, fresh = r.m === 'fresh';
        if (!M.all) {
            M.all = crowd77(r.set, fresh ? r.a + r.n : r.z);
            M.used = [];
        }
        var ids = fresh ? R(r.a + cx.i + 1) : R(r.z), neu = r.a + cx.i, ord = sh(ids), N = ids.length, cols = N <= 4 ? 2 : N <= 9 ? 3 : NS.isLand() ? 5 : N <= 12 ? 3 : 4, first = fresh && cx.i === 0;
        var vis = function (list, tap) { return NS.cards(list.map(function (i) { return M.all[i]; }), cols, 'm77 s-' + r.set, tap).replace(/data-tap="(\d+)"/g, function (m, i) { return 'data-tap="' + list[i] + '"'; }); };
        return {
            ask: fresh ? 'Chi è il nuovo arrivato?' : cx.i ? 'Tocca qualcosa di <b class="ru nu">MAI TOCCATO</b>' : 'Tocca quello che vuoi: poi cambia sempre!', say: fresh ? 'Chi è il nuovo arrivato?' : 'Tocca qualcosa di mai toccato', vis: vis(ord, true), quick: true, keep: false, hold: first, kind: r.m, used: M.used.slice(), neu: fresh ? String(neu) : null,
            ans: fresh ? String(neu) : R(r.z).filter(function (i) { return M.used.indexOf(i) < 0; }).join(','), voice: cx.i === 0, tip: fresh ? 'Pensa a chi c’era prima e saluta tutti uno per uno.' : 'Vai in ordine: prima gli animali, poi il cibo, poi gli altri.',
            why: fresh ? 'Il nuovo arrivato era quello verde.' : 'Questo lo avevi già toccato. Quelli verdi sono ancora da toccare.',
            ready: function (root, api) {
                if (!first)
                    return;
                var v = root.querySelector('.vis'), h = root.querySelector('.ask h3'), q = h.innerHTML, full = v.innerHTML;
                h.innerHTML = 'Ecco il gruppo: guardali bene!';
                v.innerHTML = NS.emojify(vis(sh(R(r.a)), false));
                api.fit();
                api.later(function () { h.innerHTML = q; NS.fx.replay(h, 'popq'); v.innerHTML = full; api.fit(); api.sound('flip'); api.go(); }, 1300 + r.a * 600);
            },
            onTap: function (v, el, api) {
                var i = Number(v), mark = function (ok) { return [].forEach.call(document.querySelectorAll('[data-tap]'), function (n) { if (ok(Number(n.getAttribute('data-tap'))))
                    n.classList.add('right'); }); };
                if (fresh) {
                    if (i === neu) {
                        el.classList.add('right');
                        return api.win({ el: el });
                    }
                    el.classList.add('wrong');
                    mark(function (x) { return x === neu; });
                    return api.lose({ el: el });
                }
                if (M.used.indexOf(i) < 0) {
                    M.used.push(i);
                    el.classList.add('right');
                    return api.win({ el: el });
                }
                el.classList.add('wrong');
                mark(function (x) { return M.used.indexOf(x) < 0; });
                var free = R(r.z).filter(function (x) { return M.used.indexOf(x) < 0; });
                if (r.n - cx.i - 1 >= free.length)
                    M.used.push(free[0]);
                api.lose({ el: el });
            }
        };
    };
    /* ==================== 78. PIÙ O MENO? ====================
       Si tocca il piatto più pesante, oppure "=" se pesano uguale: poi la bilancia si muove davvero.
       Carico = calcoli da fare sui due piatti + vicinanza dei pesi − tempo. */
    var K78 = { dots: .55, num: 1.05, big: 1.5, add1: 2.1, add2: 2.75, sub: 3.15, wt: 3.6, add3: 4.3, mul: 4.75, mul2: 5.3, wt2: 5.8, mix: 6.3 };
    NS.defineLevels(78, [
        { t: 'Quale piatto ha più oggetti?', of: ['dots'], m: 7, g: 2, n: 8, s: 9 }, { t: 'Quasi uguali: guarda bene', of: ['dots'], m: 10, g: 1, n: 9, s: 8 }, { t: 'Numeri fino a 30', of: ['num'], m: 30, g: 1, n: 10, s: 7 }, { t: 'Numeri fino a 100: attento alle cifre scambiate', of: ['big'], m: 99, g: 1, n: 10, s: 6 },
        { t: 'Sfida: compare il segno uguale', of: ['dots', 'big'], m: 99, g: 1, eq: 1, n: 12, s: 6 }, { t: 'Una somma contro un numero', of: ['add1'], m: 12, g: 1, eq: 1, n: 10, s: 10 }, { t: 'Somma contro somma', of: ['add2'], m: 14, g: 1, eq: 1, n: 10, s: 12 }, { t: 'Arriva anche il meno', of: ['sub'], m: 15, g: 1, eq: 1, n: 10, s: 13 },
        { t: 'Un’anguria pesa come tre mele', of: ['wt'], m: 12, g: 1, eq: 1, n: 10, s: 15 }, { t: 'Sfida: somme, meno e frutta', of: ['add2', 'sub', 'wt'], m: 16, g: 1, eq: 1, n: 12, s: 12 }, { t: 'Tre numeri per piatto', of: ['add3'], m: 20, g: 1, eq: 1, n: 10, s: 18 }, { t: 'La moltiplicazione', of: ['mul'], m: 25, g: 1, eq: 1, n: 11, s: 16 },
        { t: 'Moltiplicazione contro somma', of: ['mul2'], m: 30, g: 1, eq: 1, n: 11, s: 19 }, { t: 'Tre frutti con pesi diversi', of: ['wt2'], m: 20, g: 1, eq: 1, n: 10, s: 23 }, { t: 'Sfida d’oro: di tutto sui due piatti', of: ['mul2', 'wt2', 'mix'], m: 36, g: 1, eq: 1, n: 13, s: 22 }
    ], function (r) { return mx(r, function (k) { return K78[k]; }) + (r.eq ? .25 : 0) + (r.g === 1 ? .2 : 0) + (r.of.length - 1) * .17; });
    NS.GEN[78] = function (l, cx) {
        var r = cx.row, k = bagPick(cx.mem, 'k', r.of.concat(r.of)), f = pick(['🍎', '🍊', '🧁', '🎁', '⚽', '🍓', '🧸']), T = function (x, v) { return ({ h: '<b class="wx' + (x.length > 6 ? ' sm' : '') + '">' + x + '</b>', v: v, x: x }); };
        var legend = '';
        var obj = function (list, v) { return ({ h: '<span class="heap n' + Math.min(10, list.length) + '">' + list.map(function (e) { return E(e); }).join('') + '</span>', v: v, x: list.join('') }); };
        var sum = function (v, parts) { var o = []; var left = v; for (var i = 0; i < parts - 1; i++) {
            var x = rnd(1, Math.max(1, left - (parts - 1 - i)));
            o.push(x);
            left -= x;
        } o.push(left); return sh(o).join(' + '); };
        var fruit = function (v) {
            var o = [];
            if (k === 'wt2') {
                var n_1 = rnd(v > 13 ? 1 : 0, Math.min(3, Math.floor(v / 5)));
                R(n_1).forEach(function () { return o.push('🍍'); });
                v -= 5 * n_1;
            }
            var max = Math.floor(v / 3), n = rnd(Math.min(max, Math.max(0, Math.ceil((v - 7) / 2))), max);
            R(n).forEach(function () { return o.push('🍉'); });
            v -= 3 * n;
            R(v).forEach(function () { return o.push('🍎'); });
            return sh(o);
        };
        var make = function (kind, v) {
            if (kind === 'dots')
                return obj(R(v).map(function () { return f; }), v);
            if (kind === 'num' || kind === 'big')
                return T(String(v), v);
            if (kind === 'add')
                return T(sum(v, 2), v);
            if (kind === 'add3')
                return T(sum(v, 3), v);
            if (kind === 'sub') {
                var b_1 = rnd(2, 9);
                return T((v + b_1) + ' − ' + b_1, v);
            }
            if (kind === 'mul') {
                var d = [2, 3, 4, 5, 6].filter(function (x) { return v % x === 0 && v / x > 1 && v / x <= 10; });
                var a_1 = pick(d);
                return T(a_1 + ' × ' + v / a_1, v);
            }
            if (kind === 'mulp') {
                var a_2 = rnd(2, 5), b_2 = rnd(2, Math.max(2, Math.min(6, Math.floor((v - 1) / a_2)))), c = v - a_2 * b_2;
                return c > 0 ? T(a_2 + ' × ' + b_2 + ' + ' + c, v) : c < 0 ? T(a_2 + ' × ' + b_2 + ' − ' + (-c), v) : T(a_2 + ' × ' + b_2, v);
            }
            return obj(fruit(v), v);
        };
        var eq = r.eq && rnd(0, 9) < (k === 'dots' || k === 'num' || k === 'big' ? 2 : 3), plan = { dots: ['dots', 'dots'], num: ['num', 'num'], big: ['big', 'big'], add1: ['add', 'num'], add2: ['add', 'add'], sub: [pick(['sub', 'add']), 'sub'], wt: ['wt', 'wt'], add3: ['add3', pick(['add3', 'sub'])], mul: ['mul', 'num'], mul2: ['mul', pick(['add', 'add3'])], wt2: ['wt', 'wt'], mix: ['mulp', pick(['add3', 'mulp'])] }[k];
        var a, b, g = 0;
        var lim = k === 'dots' ? Math.min(r.m, 10) : r.of.length > 1 && k === 'wt' ? 13 : r.of.length > 1 && k === 'wt2' ? 18 : r.m, low = k === 'dots' ? 2 : k === 'big' ? 11 : k === 'mix' ? 8 : k === 'wt' || k === 'wt2' ? 4 : k === 'add3' ? 6 : 4;
        do {
            a = rnd(low, lim);
            var d = k === 'dots' ? rnd(r.g, Math.max(r.g, 3)) : k === 'num' ? rnd(1, 6) : rnd(1, k === 'mix' || k === 'mul2' || k === 'mul' ? 4 : 3);
            b = eq ? a : a + pick([-1, 1]) * d;
            if (k === 'big' && !eq && rnd(0, 1) && a % 11 && a % 10)
                b = (a % 10) * 10 + Math.floor(a / 10);
            if (/^mul/.test(k) && ![2, 3, 4, 5, 6].some(function (x) { return a % x === 0 && a / x > 1 && a / x <= 10; }))
                b = -1;
        } while ((b < low || b > lim + (k === 'dots' ? 0 : 4) || !eq && a === b) && ++g < 400);
        var A = make(plan[0], a), B = make(plan[1], b);
        if (eq && A.x === B.x && g < 400)
            B = make(plan[1], b);
        if (rnd(0, 1)) {
            var t = A;
            A = B;
            B = t;
        }
        if (k === 'wt')
            legend = '1 🍉 pesa come 3 🍎';
        if (k === 'wt2')
            legend = '1 🍉 = 3 🍎 &nbsp; 1 🍍 = 5 🍎';
        var ans = A.v === B.v ? '=' : A.v > B.v ? 'l' : 'r', calc = /^(dots|num|big)$/.test(k) ? A.v + (ans === '=' ? ' è uguale a ' : ans === 'l' ? ' è più di ' : ' è meno di ') + B.v : 'A sinistra ' + A.v + ', a destra ' + B.v;
        return {
            ask: r.eq ? 'Quale piatto pesa di più, o pesano uguale?' : 'Quale piatto pesa di più?', say: 'Quale piatto pesa di più?', voice: cx.i === 0, sub: legend ? '<span class="leg">' + legend + '</span>' : '',
            vis: '<div class="scale" id="scale"><div class="beam"><i></i></div><div class="post"></div><button type="button" class="pan l" data-tap="l"><span class="ld">' + A.h + '</span><i class="dish"></i></button><button type="button" class="pan r" data-tap="r"><span class="ld">' + B.h + '</span><i class="dish"></i></button></div>',
            below: r.eq ? '<button type="button" class="eqB" data-tap="=">= &nbsp;pesano uguale</button>' : '', ans: ans, why: calc + '.', whyOk: /^(dots|num|big)$/.test(k) ? '' : calc + '.', tip: legend ? 'Cambia ogni anguria in tre mele e poi conta.' : 'Calcola prima un piatto, tieni a mente il risultato e poi calcola l’altro.', kind: k, sides: [A, B],
            after: function (root) { var s = root.querySelector('#scale'); if (s)
                s.classList.add(ans === 'l' ? 'tl' : ans === 'r' ? 'tr' : 'tq'); }
        };
    };
})(window.LogicLand);
