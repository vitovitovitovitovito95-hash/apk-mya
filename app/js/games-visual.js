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
/* v10 — Laguna delle figure: Memoria Visiva (14), Ombra Giusta (32), Coppie Gemelle (33), Gira e Trova (76). */
(function (NS) {
    var rnd = NS.rnd, pick = NS.pick, sh = NS.shuffle, E = NS.E, R = NS.range, bagPick = NS.bagPick;
    /* ==================== 14. MEMORIA VISIVA ====================
       Le carte si guardano, si coprono e poi si interrogano: dov'era, chi manca, chi è nuovo, chi si è spostato.
       Carico = carte da ricordare × tipo di domanda × somiglianza delle figure, meno il tempo per guardarle. */
    var THINGS = '🐶 🐱 🐰 🦊 🐼 🐸 🐵 🐷 🦁 🐢 🦋 🐝 🐙 🐳 🍎 🍌 🍓 🍉 🍩 🍦 🚗 🚲 🚀 ⛵ ⚽ 🎈 🎁 🔔 🔑 👑 🌵 🌻 🍄 ☂️ 🎸 🧸 🏠 👟 🎒 💎'.split(' ');
    var K14 = { where1: 1, gone: 1.4, where2: 1.8, new: 1.95, where3: 2.15, swap: 2.4, move: 2.4 };
    NS.defineLevels(14, [
        { t: 'Quattro carte: ricorda dov’era', k: 'where', q: 1, z: 4, ms: 3200, s: 12 }, { t: 'Sei carte: ricorda dov’era', k: 'where', q: 1, z: 6, ms: 3800, s: 12 }, { t: 'Sei carte: chi è sparito?', k: 'gone', z: 6, ms: 4200, s: 14 },
        { t: 'Sei carte, due da ritrovare', k: 'where', q: 2, z: 6, ms: 4200, s: 16 }, { t: 'Sfida: otto carte, dov’era e chi manca', k: 'mix', of: ['where2', 'gone'], z: 8, ms: 5600, s: 18 }, { t: 'Nove carte: chi è arrivato di nascosto?', k: 'new', z: 9, ms: 6000, s: 18 },
        { t: 'Nove figure che si somigliano, due da ritrovare', k: 'where', q: 2, z: 9, sim: 1, ms: 6300, s: 20 }, { t: 'Due carte si sono scambiate: quali?', k: 'swap', z: 9, ms: 6300, s: 22 }, { t: 'Le carte coperte si spostano: seguile con gli occhi!', k: 'move', mv: 2, q: 1, z: 9, ms: 6000, s: 16 },
        { t: 'Sfida: dodici carte, domande diverse', k: 'mix', of: ['where3', 'new', 'swap'], z: 12, ms: 8400, s: 28 }, { t: 'Dodici carte simili, tre da ritrovare', k: 'where', q: 3, z: 12, sim: 1, ms: 8400, s: 30 }, { t: 'Dodici carte simili: quali due si sono scambiate?', k: 'swap', z: 12, sim: 1, ms: 8600, s: 30 },
        { t: 'Dodici carte che si spostano quattro volte', k: 'move', mv: 4, q: 2, z: 12, ms: 7800, s: 22 }, { t: 'Dodici carte simili in movimento', k: 'move', mv: 3, q: 1, z: 12, sim: 1, ms: 7800, s: 22 }, { t: 'Sfida d’oro: sedici carte', k: 'mix', of: ['where3', 'swap', 'move'], mv: 3, q: 2, z: 16, ms: 12000, s: 36 }
    ], function (r) {
        var one = function (k) { return k === 'move' ? K14.move + .13 * r.mv + .2 * ((r.q || 1) - 1) : K14[k === 'where' ? 'where' + r.q : k]; }, w = r.of ? Math.max.apply(null, r.of.map(one)) : one(r.k);
        return w * (r.z + 1) * (r.sim ? 1.22 : 1) * (1 + Math.max(0, 900 - r.ms / r.z) / 2600);
    });
    var LOOK = function (n) {
        var S = sh(['circle', 'square', 'triangle', 'star', 'heart', 'diamond']).slice(0, n > 9 ? 4 : 3), C = sh(['r', 'b', 'y', 'g', 'p']).slice(0, n > 12 ? 4 : n > 9 ? 3 : 3), o = [];
        S.forEach(function (s) { return C.forEach(function (c) { return o.push(NS.shape(s, c)); }); });
        return sh(o);
    };
    NS.GEN[14] = function (l, cx) {
        var r = cx.row;
        var kind = r.of ? bagPick(cx.mem, 'k', r.of) : r.k === 'where' ? 'where' + r.q : r.k, q = /^where(\d)/.test(kind) ? Number(kind.slice(5)) : r.q || 1;
        if (q && /^where/.test(kind))
            kind = 'where';
        var n = r.z, wide = NS.isLand() && kind !== 'gone', cols = n === 4 ? 2 : wide && n >= 12 ? n / 2 : n === 6 || n === 9 || n === 12 && !NS.isLand() ? 3 : 4, rows = n / cols, cw = cols === 2 ? 7.6 : cols === 3 ? 6.7 : 5.3, ch = cols === 2 ? 7.2 : rows === 4 ? cols === 3 ? 6 : 5.3 : 5.9, pool = r.sim ? LOOK(n + 2) : sh(THINGS).map(function (e) { return E(e); }), items = pool.slice(0, n), extra = pool.slice(n, n + 4);
        var spot = function (i) { return 'left:' + ((i % cols) * cw + .15).toFixed(2) + 'em;top:' + (Math.floor(i / cols) * ch + .15).toFixed(2) + 'em;width:' + (cw - .4) + 'em;height:' + (ch - .4) + 'em'; };
        var card = function (h, i) { return '<button type="button" class="fcd" data-tap="' + i + '" style="' + spot(i) + '"><span class="fr">' + h + '</span><span class="bk"></span></button>'; };
        var ASK = { gone: 'Chi è sparito?', new: 'Chi è arrivato di nascosto?', swap: 'Quali due carte si sono scambiate?' };
        var targets = sh(R(n)).slice(0, kind === 'swap' ? 2 : kind === 'where' || kind === 'move' ? q : 1), goneOpts = kind === 'gone' ? sh([items[targets[0]]].concat(extra.slice(0, 3))) : null;
        var pics = (r.sim ? 1.0 : 1);
        return {
            ask: 'Guarda bene le carte!', say: kind === 'gone' || kind === 'new' || kind === 'swap' ? ASK[kind] : 'Guarda bene le carte!', vis: '<div class="mem" style="width:' + (cols * cw) + 'em;height:' + (rows * ch) + 'em">' + items.map(card).join('') + '<i class="look" style="-webkit-animation-duration:' + r.ms + 'ms;animation-duration:' + r.ms + 'ms"></i></div>',
            below: kind === 'gone' ? '<div class="goneO" style="visibility:hidden">' + goneOpts.map(function (h, i) { return '<button type="button" class="opt" data-tap="o' + i + '">' + h + '</button>'; }).join('') + '</div>' : '', hold: true, kind: kind, targets: targets, pics: pics,
            why: kind === 'swap' ? 'Queste due si sono scambiate di posto.' : kind === 'gone' ? 'Mancava questa carta.' : kind === 'new' ? 'Questa carta prima non c’era.' : 'Era qui!', tip: 'Dai un nome a ogni riga di carte e ripetilo a bassa voce.',
            ready: function (root, api) {
                var st = this, cs = [].slice.call(root.querySelectorAll('.fcd')), h3 = root.querySelector('.ask h3'), mem = root.querySelector('.mem'), say = function (h) { h3.innerHTML = NS.emojify(h); NS.fx.replay(h3, 'popq'); }, turn = function (c, down) { return c.classList.toggle('down', down); };
                st.found = 0;
                st.cs = cs;
                st.pos = R(n);
                st.askNext = function () { say('Dov’è ' + '<span class="aim">' + items[targets[st.found]] + '</span>' + ' ?' + (q > 1 ? ' <small>' + (st.found + 1) + '/' + q + '</small>' : '')); };
                api.later(function () {
                    mem.classList.add('go');
                    cs.forEach(function (c, i) { return setTimeout(function () { return turn(c, true); }, i * 28); });
                    api.sound('flip');
                    var t0 = 420 + n * 28;
                    if (kind === 'where')
                        api.later(function () { st.askNext(); api.go(); }, t0);
                    else if (kind === 'move') {
                        var k_1 = 0;
                        say('Segui le carte!');
                        var hop_1 = function () {
                            if (k_1 >= r.mv) {
                                st.askNext();
                                api.go();
                                return;
                            }
                            var a = k_1 === 0 ? targets[0] : rnd(0, n - 1), b;
                            do {
                                b = rnd(0, n - 1);
                            } while (b === a);
                            k_1++;
                            var pa = st.pos[a], pb = st.pos[b];
                            st.pos[a] = pb;
                            st.pos[b] = pa;
                            [a, b].forEach(function (x) { cs[x].classList.add('mv'); cs[x].style.left = ((st.pos[x] % cols) * cw + .15) + 'em'; cs[x].style.top = (Math.floor(st.pos[x] / cols) * ch + .15) + 'em'; });
                            api.sound('slide');
                            api.later(function () { cs[a].classList.remove('mv'); cs[b].classList.remove('mv'); api.later(hop_1, 160); }, 760);
                        };
                        api.later(hop_1, t0 + 250);
                    }
                    else
                        api.later(function () {
                            var _a = __read(targets, 2), a = _a[0], b = _a[1];
                            if (kind === 'gone') {
                                cs[a].querySelector('.fr').innerHTML = '<b class="who">?</b>';
                                cs[a].classList.add('void');
                                root.querySelector('.goneO').style.visibility = 'visible';
                            }
                            else if (kind === 'new')
                                cs[a].querySelector('.fr').innerHTML = NS.emojify(extra[0]);
                            else {
                                var x = cs[a].querySelector('.fr'), y = cs[b].querySelector('.fr'), t = x.innerHTML;
                                x.innerHTML = y.innerHTML;
                                y.innerHTML = t;
                            }
                            cs.forEach(function (c, i) { return setTimeout(function () { return turn(c, false); }, i * 22); });
                            api.sound('flip');
                            say(ASK[kind]);
                            api.later(function () { return api.go(); }, 260);
                        }, t0 + 500);
                }, r.ms);
            },
            onTap: function (v, el, api) {
                var st = this, cs = st.cs;
                if (kind === 'gone') {
                    if (v.charAt(0) !== 'o')
                        return;
                    var ok = goneOpts[Number(v.slice(1))] === items[targets[0]];
                    el.classList.add(ok ? 'right' : 'wrong');
                    cs[targets[0]].querySelector('.fr').innerHTML = NS.emojify(items[targets[0]]);
                    cs[targets[0]].classList.remove('void');
                    return ok ? api.win({ el: el }) : api.lose({ el: el });
                }
                var i = Number(v);
                if (kind === 'new' || kind === 'swap') {
                    if (el.classList.contains('right'))
                        return;
                    if (targets.indexOf(i) < 0) {
                        el.classList.add('wrong');
                        targets.forEach(function (t) { return cs[t].classList.add('right'); });
                        return api.lose({ el: el });
                    }
                    el.classList.add('right');
                    api.sound('pick');
                    if (++st.found >= targets.length)
                        api.win({ el: el });
                    return;
                }
                var t = targets[st.found];
                if (i !== t) {
                    cs[i].classList.remove('down');
                    cs[i].classList.add('wrong');
                    cs[t].classList.remove('down');
                    cs[t].classList.add('right');
                    return api.lose({ el: cs[i] });
                }
                if (!el.classList.contains('down'))
                    return;
                el.classList.remove('down');
                el.classList.add('right');
                st.found++;
                if (st.found >= q)
                    return api.win({ el: el });
                api.sound('pick');
                st.askNext();
            }
        };
    };
    /* ==================== 32. OMBRA GIUSTA ====================
       Le ombre sono le sagome vere degli oggetti 3D. Quanto si somigliano è misurato (shadow-data.js):
       carico = tipo di ombra × risposte × somiglianza dei sosia. */
    var SD = NS.SHADOWS, NEAR = SD.near.map(function (s) { return s.split(',').map(function (x) { return x.split(':').map(Number); }); });
    var K32 = { pick: .8, rev: 1.25, rot: 1.8, two: 2.15, mir: 2.5, win: 2.6, not: 3.5, rotmir: 3.85, three: 4.1, winrot: 4.3 };
    NS.defineLevels(32, [
        { t: 'Di chi è l’ombra? Tre oggetti molto diversi', k: 'pick', o: 3, sim: [0, 45], s: 16 }, { t: 'Quattro oggetti: guarda bene il bordo', k: 'pick', o: 4, sim: [45, 64], s: 18 }, { t: 'Sei oggetti con ombre che si somigliano', k: 'pick', o: 6, sim: [64, 82], s: 24 },
        { t: 'Al contrario: scegli l’ombra dell’oggetto', k: 'rev', o: 4, sim: [60, 78], s: 24 }, { t: 'Sfida: ombre quasi uguali', k: 'mix', of: ['pick', 'rev'], o: 6, sim: [70, 87], s: 28 }, { t: 'L’ombra è girata', k: 'rot', o: 4, sim: [55, 74], s: 28 },
        { t: 'Due oggetti, una sola ombra', k: 'two', o: 4, sim: [50, 72], s: 32 }, { t: 'Attento al verso: destra o sinistra?', k: 'mir', o: 4, sim: [50, 74], s: 32 }, { t: 'Si vede solo un pezzo di ombra', k: 'win', o: 6, sim: [45, 70], s: 34 },
        { t: 'Sfida: girate, doppie o allo specchio', k: 'mix', of: ['rot', 'two', 'mir', 'win'], o: 6, sim: [60, 82], s: 38 }, { t: 'Tre oggetti nell’ombra: chi NON c’è?', k: 'not', o: 4, sim: [45, 72], s: 40 }, { t: 'Ombra girata E allo specchio', k: 'rotmir', o: 4, sim: [45, 72], s: 44 },
        { t: 'Tre oggetti insieme: scegli il gruppo giusto', k: 'three', o: 4, sim: [55, 78], s: 50 }, { t: 'Un pezzo di ombra, e per di più girato', k: 'winrot', o: 6, sim: [50, 72], s: 52 }, { t: 'Sfida d’oro: tutte le ombre più difficili', k: 'mix', of: ['rotmir', 'three', 'winrot'], o: 6, sim: [62, 84], s: 58 }
    ], function (r) { return (r.of ? Math.max.apply(null, r.of.map(function (k) { return K32[k]; })) * 1.04 : K32[r.k]) * (1 + r.o / 16) * (1 + (r.sim[0] + r.sim[1]) / 300); });
    // vicini di un oggetto entro una fascia di somiglianza (mai quasi identici)
    function sosia(i, n, band, ban) {
        var ok = NEAR[i].filter(function (x) { return x[1] >= band[0] && x[1] <= Math.min(band[1], 88) && (ban || []).indexOf(x[0]) < 0; }).map(function (x) { return x[0]; });
        var o = sh(ok).slice(0, n);
        if (o.length < n) {
            var rest = sh(NEAR[i].filter(function (x) { return x[1] < Math.min(band[1], 88) && o.indexOf(x[0]) < 0 && (ban || []).indexOf(x[0]) < 0; }).map(function (x) { return x[0]; }));
            o = o.concat(rest.slice(0, n - o.length));
        }
        var twin = NEAR[i].filter(function (x) { return x[1] > Math.min(band[1], 88); }).map(function (x) { return x[0]; }); // troppo simili per questo livello
        var g = 0;
        while (o.length < n) {
            var j = rnd(0, SD.list.length - 1);
            if (j !== i && o.indexOf(j) < 0 && (ban || []).indexOf(j) < 0 && (twin.indexOf(j) < 0 || ++g > 400))
                o.push(j);
        }
        return o;
    }
    var im = function (i, css, cls) { return '<span class="si' + (cls ? ' ' + cls : '') + '"' + (css ? ' style="' + css + '"' : '') + '>' + E(SD.list[i]) + '</span>'; }, tf = function (t) { return '-webkit-transform:' + t + ';transform:' + t; };
    NS.GEN[32] = function (l, cx) {
        var r = cx.row, k = r.of ? bagPick(cx.mem, 'k', r.of) : r.k, turn = pick([90, 180, 270]), all = R(SD.list.length);
        var vis, opts, ans, ask = 'A chi appartiene l’ombra?', why = '';
        // oggetti usati da poco non tornano subito
        cx.mem.seen = cx.mem.seen || [];
        var fresh = function (f) { var c = all.filter(function (i) { return cx.mem.seen.indexOf(i) < 0 && f(i); }); if (!c.length)
            c = all.filter(f); var i = pick(c); cx.mem.seen.push(i); if (cx.mem.seen.length > 40)
            cx.mem.seen.shift(); return i; };
        var crowd = function (i) { return NEAR[i].filter(function (x) { return x[1] >= r.sim[0] && x[1] <= Math.min(r.sim[1], 88); }).length >= 3; };
        var one = function (i, css) { return '<div class="wall"><span class="shade">' + im(i, css) + '</span></div>'; }, obj = function (i) { return ({ v: String(i), h: im(i) }); };
        if (k === 'pick' || k === 'rot' || k === 'win' || k === 'winrot') {
            var i = fresh(function (j) { return (r.sim[0] === 0 || crowd(j)) && (k === 'pick' || SD.rot[j] < 78); }), al = [i].concat(sosia(i, r.o - 1, r.sim));
            ans = String(i);
            opts = sh(al).map(obj);
            if (k === 'rot')
                ask = 'L’ombra è girata: di chi è?';
            if (/win/.test(k))
                ask = 'Si vede solo un pezzo di ombra: di chi è?';
            var w = pick([[-6, -6], [-28, -6], [-6, -28], [-28, -28]]);
            vis = /win/.test(k) ? '<div class="wall oblo"><span class="shade" style="left:' + w[0] + '%;top:' + w[1] + '%">' + im(i, k === 'winrot' ? tf('rotate(' + turn + 'deg)') : '') + '</span></div>' : one(i, k === 'rot' ? tf('rotate(' + turn + 'deg)') : '');
            why = 'Segui il bordo dell’ombra: è proprio ' + SD.list[i] + '.';
        }
        else if (k === 'rev' || k === 'mir' || k === 'rotmir') {
            var i = fresh(function (j) { return k === 'rev' ? crowd(j) : SD.mir[j] < 74 && SD.rot[j] < 80; }), T_1 = k === 'rotmir' ? turn : 0, al_1 = [{ i: i, m: 0, t: T_1 }];
            if (k !== 'rev')
                al_1.push({ i: i, m: 1, t: T_1 });
            if (k === 'rotmir' && r.o > 4)
                al_1.push({ i: i, m: 1, t: (T_1 + 180) % 360 });
            sosia(i, r.o - al_1.length, r.sim).forEach(function (j) { return al_1.push({ i: j, m: 0, t: T_1 }); });
            ans = i + '.0.' + T_1;
            ask = k === 'rev' ? 'Qual è la sua ombra?' : k === 'mir' ? 'Qual è la sua ombra? Attento al verso!' : 'Trova la sua ombra: è girata!';
            opts = sh(al_1).map(function (a) { return ({ v: a.i + '.' + a.m + '.' + a.t, h: '<span class="shade">' + im(a.i, a.m || a.t ? tf('rotate(' + a.t + 'deg) scaleX(' + (a.m ? -1 : 1) + ')') : '') + '</span>' }); });
            vis = '<div class="wall lit">' + im(i) + '</div>';
            why = k === 'rev' ? 'Il bordo è lo stesso.' : 'Quella allo specchio guarda dall’altra parte.';
        }
        else { // ombre di gruppo
            var m = k === 'two' ? 2 : 3, g_1 = [];
            while (g_1.length < m) {
                var j = fresh(function (x) { return g_1.indexOf(x) < 0 && crowd(x) && SD.rot[x] < 88; });
                g_1.push(j);
            }
            var P_1 = m === 2 ? [[4, 14, 58], [38, 30, 58]] : [[0, 24, 50], [28, 4, 50], [50, 32, 50]], grp = '<div class="wall"><span class="shade grp">' + g_1.map(function (i, j) { return im(i, 'left:' + P_1[j][0] + '%;top:' + P_1[j][1] + '%;width:' + P_1[j][2] + '%;height:' + P_1[j][2] + '%'); }).join('') + '</span></div>';
            vis = grp;
            if (k === 'not') {
                var x = sosia(g_1[0], 1, r.sim, g_1)[0];
                ask = 'Chi NON c’è nell’ombra?';
                ans = String(x);
                opts = sh(g_1.concat(x)).map(obj);
                why = SD.list[x] + ' non c’è: gli altri tre sì.';
            }
            else {
                ask = m === 2 ? 'Quali due oggetti fanno l’ombra?' : 'Quali tre oggetti fanno l’ombra?';
                var key_1 = function (a) { return a.slice().sort(function (x, y) { return x - y; }).join('.'); }, sets = [g_1], seen = {};
                seen[key_1(g_1)] = 1;
                var guard = 0;
                while (sets.length < r.o && guard++ < 200) {
                    var s = g_1.slice(), p = rnd(0, m - 1);
                    s[p] = sosia(g_1[p], 1, r.sim, g_1)[0];
                    if (sets.length > 2 && rnd(0, 1)) {
                        var p2 = (p + 1) % m;
                        s[p2] = sosia(g_1[p2], 1, r.sim, s)[0];
                    }
                    var kk = key_1(s);
                    if (!seen[kk]) {
                        seen[kk] = 1;
                        sets.push(s);
                    }
                }
                ans = key_1(g_1);
                opts = sh(sets).map(function (s) { return ({ v: key_1(s), h: '<span class="gset">' + s.map(function (i) { return im(i); }).join('') + '</span>' }); });
                why = 'Nell’ombra ci sono ' + g_1.map(function (i) { return SD.list[i]; }).join(' ') + '.';
            }
        }
        return {
            ask: ask, vis: vis, opts: opts, ans: ans, cols: /two|three/.test(k) ? 2 : undefined, okind: 'sil' + (/two|three/.test(k) ? ' set' : ''), why: why, tip: 'Cerca una punta, un manico o un orecchio: di solito basta un particolare.', kind: k,
            after: function (root) {
                [].forEach.call(root.querySelectorAll('.wall .shade'), function (s) { return s.classList.add('on'); });
                var p = root.querySelector('.oblo');
                if (p)
                    p.classList.add('open');
                var o = root.querySelector('.opt.right .shade');
                if (o)
                    o.classList.add('on');
            }
        };
    };
    /* ==================== 33. COPPIE GEMELLE ====================
       Carico = mostriciattoli da confrontare × quanto sono simili, più le regole speciali. */
    NS.defineLevels(33, [
        { t: 'Quattro mostriciattoli molto diversi', z: 4, d: 4, s: 16 }, { t: 'Sei mostriciattoli', z: 6, d: 4, s: 20 }, { t: 'Sei mostriciattoli più simili', z: 6, d: 2, s: 24 }, { t: 'Otto mostriciattoli', z: 8, d: 2, s: 28 }, { t: 'Sfida: nove, tutti dello stesso colore', z: 9, d: 2, one: 1, s: 32 },
        { t: 'Dodici mostriciattoli', z: 12, d: 2, s: 36 }, { t: 'Nove, e cambia un solo dettaglio', z: 9, d: 1, one: 1, s: 38 }, { t: 'Dodici con un solo dettaglio diverso', z: 12, d: 1, s: 44 }, { t: 'Trova due coppie di gemelli', z: 12, d: 1, p: 2, s: 54 },
        { t: 'Sfida: sedici, un solo dettaglio diverso', z: 16, d: 1, s: 56 }, { t: 'I gemelli sono storti: gira la testa!', z: 12, d: 1, tilt: 1, s: 58 }, { t: 'Gemelli di forma: il colore non conta', z: 12, d: 1, col: 1, s: 62 }, { t: 'Sedici mostriciattoli storti', z: 16, d: 1, tilt: 1, s: 72 },
        { t: 'Sedici storti, due coppie da trovare', z: 16, d: 1, p: 2, tilt: 1, s: 86 }, { t: 'Sfida d’oro: venti, e il colore non conta', z: 20, d: 1, col: 1, s: 92 }
    ], function (r) { return r.z * ({ 4: .62, 2: 1.05, 1: 1.42 }[r.d]) * (r.one ? 1.1 : 1) + (r.p ? 3.4 : 0) + (r.tilt ? 7.6 : 0) + (r.col ? 10 : 0); });
    NS.GEN[33] = function (l, cx) {
        var r = cx.row, Z = NS.MON_SIZE, p = r.p || 1, key = function (a) { return (r.col ? a.filter(function (v, i) { return i !== 1; }) : a).join(''); }, feats = r.one || r.d === 1 ? [2, 3, 4, 5] : [0, 1, 2, 3, 4, 5];
        var twins, list, guard = 0;
        var _loop_1 = function () {
            var base = Z.map(function (z) { return rnd(0, z - 1); }), seen = {};
            list = [];
            twins = [];
            var make = function () { var a = base.slice(), k = r.d === 1 ? rnd(1, 2) : r.d === 2 ? rnd(2, 3) : rnd(4, 5); sh(feats).slice(0, k).forEach(function (f) { var v; do {
                v = rnd(0, Z[f] - 1);
            } while (v === a[f]); a[f] = v; }); if (r.d === 4) {
                a[0] = rnd(0, Z[0] - 1);
                a[1] = rnd(0, Z[1] - 1);
            } if (r.col)
                a[1] = rnd(0, Z[1] - 1); return a; };
            var g2 = 0;
            var uniqueN = r.z - p;
            while (list.length < uniqueN && g2++ < 900) {
                var a = list.length ? make() : base.slice(), k = key(a);
                if (!seen[k]) {
                    seen[k] = 1;
                    list.push(a);
                }
            }
            if (list.length < uniqueN)
                return "continue";
            var chosen = sh(R(uniqueN)).slice(0, p);
            chosen.forEach(function (i) { var b = list[i].slice(); if (r.col) {
                do {
                    b[1] = rnd(0, Z[1] - 1);
                } while (b[1] === list[i][1]);
            } twins.push([list[i], b]); list.push(b); });
            return "break";
        };
        do {
            var state_1 = _loop_1();
            if (state_1 === "break")
                break;
        } while (++guard < 60);
        list = sh(list);
        var pairs = twins.map(function (t) { return [String(list.indexOf(t[0])), String(list.indexOf(t[1]))]; }), cols = r.z === 4 ? 2 : r.z <= 6 || r.z === 9 || r.z === 12 && !NS.isLand() ? 3 : 4, tilt = r.tilt ? list.map(function () { return pick([-1, 1]) * rnd(35, 170); }) : null;
        return {
            ask: p === 2 ? 'Trova le due coppie di gemelli' : r.col ? 'Trova i gemelli: il colore non conta!' : 'Trova i due gemelli identici', vis: NS.cards(list.map(function (a, i) { return tilt ? '<span class="tl" style="' + tf('rotate(' + tilt[i] + 'deg)') + '">' + NS.monster(a) + '</span>' : NS.monster(a); }), cols, 'mons z' + r.z),
            pairs: pairs, list: list, why: 'I gemelli hanno gli stessi occhi, la stessa bocca, la stessa testa e lo stesso disegno' + (r.col ? ', anche se il colore cambia' : '') + '.', tip: 'Scegli un particolare, per esempio la bocca, e controlla solo quello.',
            // si toccano due carte: se non sono gemelle si perde una vita
            onTap: function (v, el, api) {
                var st = this;
                st.done = st.done || [];
                if (st.done.indexOf(v) >= 0)
                    return;
                if (st.first === v) {
                    el.classList.remove('sel');
                    st.first = null;
                    api.sound('tap');
                    return;
                }
                if (!st.first) {
                    st.first = v;
                    st.el = el;
                    el.classList.add('sel');
                    api.sound('pick');
                    return;
                }
                var pr = st.pairs.filter(function (x) { return x.indexOf(v) >= 0 && x.indexOf(st.first) >= 0; })[0];
                st.el.classList.remove('sel');
                if (!pr) {
                    st.el.classList.add('wrong');
                    el.classList.add('wrong');
                    st.pairs.forEach(function (x) { return x.forEach(function (i) { var n = document.querySelector('[data-tap="' + i + '"]'); if (n)
                        n.classList.add('right'); }); });
                    return api.lose({ el: el });
                }
                st.el.classList.add('right');
                el.classList.add('right');
                st.done = st.done.concat(pr);
                st.first = null;
                if (st.done.length === st.pairs.length * 2)
                    api.win({ el: el });
                else {
                    api.sound('pick');
                    NS.fx.burst(el);
                }
            }
        };
    };
    /* ==================== 76. GIRA E TROVA ====================
       Rotazione mentale: carico = quadretti × angolo × trappole allo specchio. La soluzione si raddrizza sotto gli occhi. */
    NS.defineLevels(76, [
        { t: 'Tre figure facili, girate', q: 4, o: 3, k: 'same', easy: 1, s: 18 }, { t: 'Figure da quattro quadretti', q: 4, o: 3, k: 'same', s: 20 }, { t: 'Cinque quadretti, risposte quasi uguali', q: 5, o: 4, k: 'same', s: 24 }, { t: 'Attento allo specchio!', q: 4, o: 4, k: 'same', mir: 1, s: 28 },
        { t: 'Sfida: cinque quadretti e specchi', q: 5, o: 4, k: 'same', mir: 1, s: 30 }, { t: 'Uno è allo specchio: qual è?', q: 5, o: 4, k: 'odd', s: 32 }, { t: 'Un quadretto speciale: dov’è finito?', q: 5, o: 4, k: 'same', mir: 1, mark: 1, s: 36 }, { t: 'Girate di traverso', q: 5, o: 4, k: 'same', mir: 1, step: 45, s: 38 },
        { t: 'Trova le due figure giuste', q: 5, o: 6, k: 'two', mir: 1, s: 44 }, { t: 'Sfida: sei quadretti di traverso', q: 6, o: 6, k: 'same', mir: 1, step: 45, s: 48 }, { t: 'Di traverso con il quadretto speciale', q: 6, o: 6, k: 'same', mir: 1, step: 45, mark: 1, s: 52 }, { t: 'Sei figure di traverso: una è allo specchio', q: 6, o: 6, k: 'odd', step: 45, mark: 1, s: 56 },
        { t: 'Due figure giuste e il quadretto speciale', q: 6, o: 6, k: 'two', mir: 1, step: 45, mark: 1, s: 62 }, { t: 'Sette quadretti, angoli strani', q: 7, o: 6, k: 'same', mir: 1, step: 15, mark: 1, s: 66 }, { t: 'Sfida d’oro: sette quadretti, due giuste', q: 7, o: 6, k: 'two', mir: 1, step: 15, mark: 1, s: 76 }
    ], function (r) { return r.q * .7 + (r.o - 3) * .5 + (r.mir ? 1.5 : 0) + (r.mark ? .75 : 0) + ({ 45: 1.15, 15: 2.1 }[r.step] || 0) + ({ odd: 1.9, two: 1.2 }[r.k] || 0) - (r.easy ? 1.9 : 1.1); });
    var norm = function (cs) { var mx = Math.min.apply(null, cs.map(function (c) { return c[0]; })), my = Math.min.apply(null, cs.map(function (c) { return c[1]; })); return cs.map(function (c) { return [c[0] - mx, c[1] - my]; }); };
    var code = function (cs, mk) { return norm(cs).map(function (c, i) { return c.join(',') + (i === mk ? '*' : ''); }).sort().join(' '); };
    var rot90 = function (cs) { return cs.map(function (c) { return [-c[1], c[0]]; }); }, flip = function (cs) { return cs.map(function (c) { return [-c[0], c[1]]; }); };
    var canon = function (cs, mk) { var x = cs, o = []; for (var i = 0; i < 4; i++) {
        o.push(code(x, mk));
        x = rot90(x);
    } return o.sort()[0]; }; // uguale per tutte le rotazioni
    NS.polyCanon = canon;
    function grow(n) { var cs = [[0, 0]]; var _loop_2 = function () {
        var c = pick(cs), d = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), x = [c[0] + d[0], c[1] + d[1]];
        if (!cs.some(function (y) { return y[0] === x[0] && y[1] === x[1]; }))
            cs.push(x);
    }; while (cs.length < n) {
        _loop_2();
    } return norm(cs); }
    var wide = function (cs) { return Math.max(Math.max.apply(null, cs.map(function (c) { return c[0]; })), Math.max.apply(null, cs.map(function (c) { return c[1]; }))) + 1; };
    NS.GEN[76] = function (l, cx) {
        var r = cx.row, needMir = r.mir || r.k === 'odd', C = pick(['b', 'g', 'p', 'o', 'r']);
        var a, mk;
        do {
            a = r.easy ? pick([[[0, 0], [0, 1], [0, 2], [1, 2]], [[0, 0], [1, 0], [2, 0], [1, 1]]]) : grow(r.q);
            mk = r.mark ? rnd(0, r.q - 1) : undefined;
        } while (wide(a) > (r.q > 5 ? 4 : Math.min(4, r.q)) || (needMir ? canon(a, mk) === canon(flip(a), mk) || canon(a) === canon(flip(a)) : r.q < 4 ? false : wide(a) < 2) || (!r.easy && cx.mem.last === canon(a, mk)));
        cx.mem.last = canon(a, mk);
        var me = canon(a, mk), seen = {};
        seen[me] = 1;
        var EASY = [[[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 2]]];
        var other = function () {
            var e_1, _a;
            if (r.easy)
                try {
                    for (var _b = __values(sh(EASY)), _c = _b.next(); !_c.done; _c = _b.next()) {
                        var c = _c.value;
                        var k = canon(c);
                        if (!seen[k]) {
                            seen[k] = 1;
                            return { c: c, m: undefined, ok: false };
                        }
                    }
                }
                catch (e_1_1) { e_1 = { error: e_1_1 }; }
                finally {
                    try {
                        if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
                    }
                    finally { if (e_1) throw e_1.error; }
                }
            var _loop_3 = function (t) {
                var b = a.map(function (c) { return c.slice(); }), m2 = mk;
                if (r.mark && rnd(0, 2) === 0) {
                    m2 = rnd(0, r.q - 1);
                }
                else {
                    var i = rnd(0, r.q - 1);
                    b.splice(i, 1);
                    var x_1, g = 0;
                    do {
                        var c = pick(b), d = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
                        x_1 = [c[0] + d[0], c[1] + d[1]];
                    } while (b.some(function (y) { return y[0] === x_1[0] && y[1] === x_1[1]; }) && ++g < 30);
                    b.splice(i, 0, x_1);
                }
                // resta un pezzo unico
                var has = function (x, y) { return b.some(function (c) { return c[0] === x && c[1] === y; }); }, q_1 = [b[0]], vis = {};
                vis[b[0].join()] = 1;
                var _loop_4 = function () {
                    var c = q_1.pop();
                    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(function (d) { var x = c[0] + d[0], y = c[1] + d[1], k = x + ',' + y; if (has(x, y) && !vis[k]) {
                        vis[k] = 1;
                        q_1.push([x, y]);
                    } });
                };
                while (q_1.length) {
                    _loop_4();
                }
                if (Object.keys(vis).length < r.q || wide(norm(b)) > 4)
                    return "continue";
                var k = canon(b, m2);
                if (!seen[k] && (r.mir || canon(flip(b), m2) !== me)) {
                    seen[k] = 1;
                    return { value: { c: norm(b), m: m2, ok: false } };
                }
            };
            for (var t = 0; t < 200; t++) {
                var state_2 = _loop_3(t);
                if (typeof state_2 === "object")
                    return state_2.value;
            }
            return null;
        };
        var step = r.step || 90, ang = function () { var v; do {
            v = rnd(1, 360 / step - 1) * step;
        } while (step < 90 && v % 90 === 0); return v; }, mirror = { c: norm(flip(a)), m: mk, ok: false, mir: true }, same = function () { return ({ c: a, m: mk, ok: true }); }, L = [];
        if (r.k === 'odd') {
            L.push(mirror);
            while (L.length < r.o)
                L.push(same());
        }
        else {
            L.push(same());
            if (r.k === 'two')
                L.push(same());
            if (r.mir) {
                L.push(mirror);
                seen[canon(flip(a), mk)] = 1;
                if (r.o > 4)
                    L.push(Object.assign({}, mirror));
            }
            while (L.length < r.o) {
                var o = other();
                if (!o)
                    break;
                L.push(o);
            }
        }
        var used = {}, list = sh(L).map(function (o) { var v, g = 0; do {
            v = ang();
        } while (used[v] && ++g < 20); used[v] = 1; return Object.assign(o, { a: v }); }), D = Math.max.apply(null, [a].concat(L.map(function (o) { return o.c; })).map(function (cs) { var w = Math.max.apply(null, cs.map(function (c) { return c[0]; })) + 1, h = Math.max.apply(null, cs.map(function (c) { return c[1]; })) + 1; return Math.sqrt(w * w + h * h); })), draw = function (o) { return '<span class="rt" style="' + tf('rotate(' + o.a + 'deg)') + '">' + NS.poly(o.c, C, { mark: o.m, d: D }) + '</span>'; };
        var good = list.map(function (o, i) { return (r.k === 'odd' ? !o.ok : o.ok) ? String(i) : null; }).filter(function (v) { return v !== null; }), fix = function (root) { return [].forEach.call(root.querySelectorAll('.g76 .cd'), function (b, i) { if (good.indexOf(String(i)) >= 0) {
            var s = b.querySelector('.rt');
            s.classList.add('go');
            s.style.webkitTransform = s.style.transform = 'rotate(0deg)';
        } }); };
        var q = {
            ask: r.k === 'odd' ? 'Una è allo specchio: qual è?' : r.k === 'two' ? 'Quali due sono uguali al modello?' : 'Quale è uguale al modello, solo girata?',
            vis: '<div class="model">' + NS.poly(a, C, { mark: mk, d: D }) + '</div>' + NS.cards(list.map(draw), r.o === 3 ? 3 : r.o === 4 ? 2 : 3, 'g76 o' + r.o), why: r.k === 'odd' ? 'Guarda: anche se la giri, non diventa mai come il modello.' : 'Guarda come si raddrizza: diventa identica al modello.', tip: 'Scegli un angolo della figura e segui da che parte gira.', after: fix, list: list.map(function (o) { return ({ c: o.c, m: o.m, ok: o.ok, a: o.a }); }), model: { c: a, m: mk }
        };
        if (good.length > 1)
            q.need = good;
        else
            q.ans = good[0];
        return q;
    };
})(window.LogicLand);
