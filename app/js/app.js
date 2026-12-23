'use strict';
/* v10 — L'app: casa, mappa dei 15 livelli, partita, risultato, premi e zona genitori.
   Le regole di punti, stelle e sblocchi stanno in rules.js; i giochi in games-*.js. */
(function (NS) {
    var state = NS.loadState(), view = 'home', tab = 'all', S = null, run = 0, mapSel = 1;
    NS.syncUnlocks(state);
    var $ = function (id) { return document.getElementById(id); }, esc = NS.escapeHtml;
    var gameOf = function (id) { return NS.GAMES.filter(function (g) { return g.id === Number(id); })[0]; };
    var save = function () { return NS.saveState(state); };
    var plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many); };
    function applySettings() { NS.fx.cfg.sound = state.settings.sound !== false; NS.fx.cfg.motion = state.settings.animations !== false; }
    applySettings();
    /* ===== Schermo ===== */
    function paint(html, cls) {
        var app = $('app');
        app.className = cls || '';
        app.innerHTML = NS.emojify(html);
        try {
            window.scrollTo(0, 0);
        }
        catch (_e) { }
        var w = /id="sky-(\w+)"/.exec(html);
        if (w)
            bars(w[1]);
    }
    // le barre del telefono (orologio, gesti) continuano il cielo e il terreno della schermata
    function bars(world) {
        var a = (NS.SKY[world] || NS.SKY.home)[0], b = NS.GROUND[world] || NS.GROUND.home, m = document.querySelector('meta[name="theme-color"]');
        if (m)
            m.setAttribute('content', a);
        try {
            if (window.LLKAndroid && window.LLKAndroid.bars)
                window.LLKAndroid.bars(a, b);
        }
        catch (_e) { }
    }
    function toast(msg) { var e = document.createElement('div'); e.className = 'toast'; e.innerHTML = NS.emojify(esc(msg)); document.body.appendChild(e); setTimeout(function () { return e.remove(); }, 2600); }
    function modal(html, cls) { closeModal(); var m = document.createElement('div'); m.id = 'modal'; m.className = 'modal ' + (cls || ''); m.innerHTML = '<div class="mbox">' + NS.emojify(html) + '</div>'; document.body.appendChild(m); return m; }
    function closeModal() { var m = $('modal'); if (m) {
        m.remove();
        return true;
    } return false; }
    function sizeRoot() {
        var w = window.innerWidth, h = window.innerHeight, short = Math.min(w, h);
        document.documentElement.style.fontSize = NS.clamp(short / 24, 14, 24).toFixed(2) + 'px';
        document.body.className = (w > h ? 'land' : 'port') + (short >= 560 ? ' tab' : w > h ? ' flat' : '');
        var p = $('play') || $('map');
        if (p)
            p.style.height = h + 'px';
    }
    // Chiude ciò che è in corso: timer, voci, partite interattive. Ogni partita ha un numero (run).
    function leave() {
        run++;
        stopTimer();
        NS.stopVoice();
        closeModal();
        if (S && S.play && S.play.destroy) {
            try {
                S.play.destroy();
            }
            catch (_e) { }
        }
        S = null;
    }
    /* ===== Casa ===== */
    var WORLDS = [['all', 'Tutti', '🌈'], ['math', 'Numeri', '🔢'], ['logic', 'Logica', '🧩'], ['brain', 'Mente', '🧠'], ['visual', 'Figure', '🎨'], ['english', 'English', '🇬🇧'], ['spanish', 'Español', '🇪🇸'], ['arcade', 'Abilità', '🎮']];
    function daily() {
        NS.ensureDaily(state);
        var d = state.daily, g = Math.min(3, d.gamesCompleted), w = Math.min(5, d.englishCorrect), done = g >= 3 && w >= 5;
        if (done && !d.claimed) {
            d.claimed = true;
            state.economy.coins += 30;
            state.economy.bonusStars += 2;
            save();
            setTimeout(function () { NS.fx.play('unlock'); toast('Missione completata! +2 ⭐ +30 🪙'); }, 300);
        }
        return '<section class="card daily' + (done ? ' done' : '') + '"><div class="dIco">' + (done ? '🎁' : '🎯') + '</div><div class="dTxt"><b>Missione di oggi</b><span>' + (done ? 'Completata! +2 ⭐ +30 🪙' : 'Vinci 3 livelli e indovina 5 parole straniere') + '</span><div class="dBars"><i><u style="width:' + g / 3 * 100 + '%"></u><em>' + g + '/3</em></i><i class="w"><u style="width:' + w / 5 * 100 + '%"></u><em>' + w + '/5</em></i></div></div></section>';
    }
    function topChips() { return '<button class="chip" data-act="rewards">⭐ ' + NS.totalStars(state) + '</button><button class="chip" data-act="rewards">🪙 ' + state.economy.coins + '</button>'; }
    function tile(g) {
        var open = NS.gameOpen(state, g.id), st = state.games[g.id], stars = NS.starsOfGame(state, g.id), l = NS.nextLevel(state, g.id), m = NS.medals(state, g.id), fresh = open && !stars && !st.wins && !st.wrong, left = NS.UNLOCK_AT[g.id] - NS.totalStars(state);
        var med = (m.bronze ? '🥉' : '') + (m.silver ? '🥈' : '') + (m.gold ? '🥇' : '') + (m.diamond ? '💎' : '');
        return '<button class="tile w-' + g.world + (open ? '' : ' lock') + '" data-act="' + (open ? 'game' : 'locked') + '" data-id="' + g.id + '"><span class="cv">' + NS.cover(g.id) + (open ? '' : '<span class="lockTag">' + NS.icon.lock + ' ' + NS.UNLOCK_AT[g.id] + ' ⭐</span>') + '</span>' + (open ? (fresh ? '<span class="tagNew">DA PROVARE</span>' : '') + (med ? '<span class="med">' + med + '</span>' : '') : '')
            + '<span class="tName">' + esc(g.name) + '</span><span class="tSub">' + (open ? 'Livello ' + l : (left === 1 ? 'Manca 1' : 'Mancano ' + left) + ' ' + NS.star(true)) + '</span><span class="tBar"><i class="bar"><u style="width:' + (open ? stars / 45 * 100 : NS.clamp(NS.totalStars(state) / NS.UNLOCK_AT[g.id] * 100, 0, 100)) + '%"></u></i><em>' + (open ? NS.star(true) + stars + '/45' : NS.totalStars(state) + '/' + NS.UNLOCK_AT[g.id]) + '</em></span></button>';
    }
    function lastGame() {
        var best = null;
        NS.GAMES.forEach(function (g) { var x = state.games[g.id]; if (NS.gameOpen(state, g.id) && x.lastPlayed && (!best || x.lastPlayed > state.games[best].lastPlayed))
            best = g.id; });
        return best || NS.STARTERS[0];
    }
    function renderHome() {
        leave();
        view = 'home';
        NS.ensureDaily(state);
        save();
        var rank = NS.rankOf(NS.totalPoints(state)), last = gameOf(lastGame()), lv = NS.nextLevel(state, last.id), nx = NS.nextGame(state);
        var list = NS.GAME_ORDER.map(gameOf).filter(function (g) { return tab === 'all' || g.world === tab; });
        paint('<div class="bg">' + NS.scene('home') + '</div><div class="page home"><header class="hbar"><button class="ava" data-act="rewards">' + NS.E(state.profile.avatar) + '</button><div class="who"><b id="hello">Ciao, ' + esc(state.profile.name) + '!</b><button class="rank" data-act="rewards">' + rank.icon + ' ' + rank.name + '<i><u style="width:' + Math.round(rank.pct * 100) + '%"></u></i></button></div>' + topChips() + '</header>'
            + '<div class="heroes"><button class="card cont" data-act="game" data-id="' + last.id + '">' + NS.cover(last.id) + '<span class="cTxt"><small>' + (state.games[last.id].lastPlayed ? 'Continua' : 'Comincia da qui') + '</small><b>' + esc(last.name) + '</b><em>Livello ' + lv + ' di 15</em></span><span class="goBtn">' + NS.icon.play + '</span></button>'
            + (nx ? '<button class="card nextU" data-act="locked" data-id="' + nx.id + '"><span class="nCov">' + NS.cover(nx.id) + NS.icon.lock + '</span><span class="cTxt"><small>Prossimo gioco da aprire</small><b>' + esc(gameOf(nx.id).name) + '</b><i class="bar"><u style="width:' + NS.clamp((nx.have - nx.from) / (nx.at - nx.from) * 100, 4, 100) + '%"></u></i><em>' + (nx.missing === 1 ? 'Manca 1 ⭐' : 'Mancano ' + nx.missing + ' ⭐') + ' · vinci altri livelli!</em></span></button>'
                : '<div class="card nextU all"><span class="big">🏆</span><span class="cTxt"><small>Fantastico!</small><b>Tutti i 33 giochi aperti</b><em>Ora punta ai 45 ⭐ di ogni gioco</em></span></div>') + daily() + '</div>'
            + '<nav class="tabs">' + WORLDS.map(function (w) { return '<button class="' + (tab === w[0] ? 'on' : '') + '" data-act="tab" data-id="' + w[0] + '">' + w[2] + '<span>' + w[1] + '</span></button>'; }).join('') + '</nav>'
            + '<div class="tiles">' + list.map(tile).join('') + '</div>'
            + '<footer class="foot"><button class="btn ghost" data-act="rewards">🏅 Premi e medaglie</button><button class="btn ghost" data-act="parents">👨‍👩‍👧 Genitori</button></footer><p class="ver">LogicLand <b>v10</b> · 33 giochi · 495 livelli</p></div>', 'v-home');
        var h = $('hello');
        if (h.scrollWidth > h.clientWidth + 1)
            h.textContent = state.profile.name + '!'; // se il saluto non ci sta, resta il nome
    }
    function lockedInfo(id) {
        var g = gameOf(id), at = NS.UNLOCK_AT[g.id], have = NS.totalStars(state), before = NS.GAME_ORDER.filter(function (x) { return !NS.gameOpen(state, x) && NS.UNLOCK_AT[x] < at; }).length;
        modal('<div class="mCov lock">' + NS.cover(g.id) + NS.icon.lock + '</div><h2>' + esc(g.name) + '</h2><p>' + esc(g.desc) + '</p><div class="bar big"><u style="width:' + NS.clamp(have / at * 100, 3, 100) + '%"></u><em>' + have + ' / ' + at + ' ⭐</em></div><p><b>' + (at - have === 1 ? 'Manca 1 stella.' : 'Mancano ' + (at - have) + ' stelle.') + '</b> ' + (before ? 'Prima si ' + (before === 1 ? 'apre 1 altro gioco' : 'aprono altri ' + before + ' giochi') + '.' : 'È il prossimo che si apre!') + '</p><button class="btn main" data-act="close">Vado a vincere stelle!</button>');
    }
    /* ===== Mappa dei livelli ===== */
    function openGame(id, l) {
        leave();
        var g = gameOf(id);
        if (!g)
            return renderHome();
        if (!NS.gameOpen(state, g.id))
            return lockedInfo(g.id);
        view = 'map';
        mapSel = l || NS.nextLevel(state, g.id);
        S = null;
        paint('<div class="bg">' + NS.scene(g.world) + '</div><div class="map w-' + g.world + '" id="map" data-id="' + g.id + '"><header class="ptop"><button class="rbtn" data-act="home" aria-label="Indietro">' + NS.icon.back + '</button><div class="ptitle"><b>' + esc(g.name) + '</b><span>' + esc(g.desc) + '</span></div><span class="chip">' + NS.star(true) + ' ' + NS.starsOfGame(state, g.id) + '/45</span></header><div class="path" id="path"></div><div class="lvcard" id="lvcard"></div></div>', 'v-map');
        sizeRoot();
        pathH = 0;
        selectLevel(mapSel);
    }
    var pathH = 0; // altezza per cui è disegnato il sentiero: se la scheda del livello cambia misura, si ridisegna
    function drawPath(id) {
        var box = $('path');
        if (!box)
            return;
        pathH = box.clientHeight;
        var W = box.clientWidth, H = box.clientHeight, land = W > H * 1.1, cols = land ? 5 : 3, rows = 15 / cols, size = Math.floor(Math.min(W / (cols + .75), H / (rows + .45), land ? 110 : 104)), px = (W - size) / (cols - 1), py = (H - size * 1.22) / (rows - 1);
        var pos = function (l) { var r = Math.floor((l - 1) / cols), c = (l - 1) % cols, x = r % 2 ? cols - 1 - c : c; return [size / 2 + x * px, H - size * .72 - r * py + (c % 2 ? -size * .1 : 0)]; };
        var d = '', nodes = '';
        var pts = NS.range(15, 1).map(pos), now = NS.nextLevel(state, id);
        pts.forEach(function (p, i) { if (!i) {
            d += 'M' + p[0] + ' ' + p[1];
            return;
        } var q = pts[i - 1], same = Math.abs(p[1] - q[1]) < py * .6; d += same ? 'Q' + (p[0] + q[0]) / 2 + ' ' + (Math.min(p[1], q[1]) - size * .16) + ' ' + p[0] + ' ' + p[1] : 'C' + (q[0] + (q[0] > W / 2 ? size * .62 : -size * .62)) + ' ' + q[1] + ' ' + (p[0] + (p[0] > W / 2 ? size * .62 : -size * .62)) + ' ' + p[1] + ' ' + p[0] + ' ' + p[1]; });
        NS.range(15, 1).forEach(function (l) {
            var s = NS.levelState(state, id, l), p = pts[l - 1], boss = NS.BOSS[l];
            nodes += '<button class="node' + (s.open ? s.stars ? ' won' : ' open' : ' shut') + (boss ? ' boss ' + boss : '') + (l === now && !s.stars ? ' now' : '') + '" data-act="pickLevel" data-id="' + l + '" style="left:' + (p[0] - size / 2).toFixed(1) + 'px;top:' + (p[1] - size / 2).toFixed(1) + 'px;width:' + size + 'px;height:' + size + 'px;font-size:' + (size / 4.6).toFixed(1) + 'px"><span class="disc">' + (boss ? '<i class="crown">' + (l === 5 ? '🥉' : l === 10 ? '🥈' : '🥇') + '</i>' : '') + (s.open ? '<b>' + l + '</b>' : s.why === 'gate' ? '<b class="gate">' + s.need + NS.star(true) + '</b>' : NS.icon.lock) + '</span>' + (s.open ? NS.stars(s.stars) : '') + '</button>';
        });
        box.innerHTML = NS.emojify('<svg class="trail" width="' + W + '" height="' + H + '"><path d="' + d + '" class="t1"/><path d="' + d + '" class="t2"/></svg>' + nodes);
    }
    function selectLevel(l) {
        var el = $('map');
        if (!el)
            return;
        var id = Number(el.getAttribute('data-id')), row = NS.levelRow(id, l), s = NS.levelState(state, id, l), g = gameOf(id), x = state.games[id], boss = NS.BOSS[l];
        mapSel = l;
        var n = NS.countFor(id, l), facts = g.play ? '<span>🎮 ' + (row.goal || 'sfida interattiva') + '</span>' : '<span>❓ ' + plural(n, row.unit || 'domanda', row.units || 'domande') + '</span>' + (row.s ? '<span>⏱️ ' + Math.round(row.s) + ' secondi</span>' : '');
        var foot;
        if (s.open)
            foot = '<button class="btn main go" data-act="play" data-id="' + l + '">' + NS.icon.play + (s.stars ? (s.stars < 3 ? ' Gioca per 3 stelle' : ' Rigioca') : ' Gioca') + '</button>';
        else if (s.why === 'gate')
            foot = '<div class="need">🔒 Servono <b>' + s.need + ' ⭐</b> nei livelli 1-' + (l - 1) + ': ne hai ' + s.before + '. Rigioca un livello e prendi più stelle!</div>';
        else
            foot = '<div class="need">🔒 Prima supera il livello ' + (l - 1) + '</div>';
        $('lvcard').innerHTML = NS.emojify('<div class="lvHead"><b>' + (boss ? 'Sfida ' + (l === 5 ? 'di bronzo' : l === 10 ? 'd’argento' : 'd’oro') : 'Livello ' + l) + '</b>' + (s.open ? NS.stars(s.stars, 'mid') : '') + (x.pts[l - 1] ? '<em>record ' + x.pts[l - 1] + '</em>' : '') + '</div><p>' + esc(row.t) + '</p><div class="diff"><span>Difficoltà</span><i><u style="width:' + NS.DIFF[id][l - 1] + '%"></u></i><b>' + NS.DIFF[id][l - 1] + '</b></div><div class="facts">' + facts + '</div>' + foot);
        if (Math.abs($('path').clientHeight - pathH) > 3)
            drawPath(id);
        [].forEach.call(document.querySelectorAll('.node'), function (n) { return n.classList.toggle('sel', Number(n.getAttribute('data-id')) === l); });
    }
    /* ===== Partita ===== */
    function startLevel(id, l) {
        var g = gameOf(id);
        if (!g)
            return;
        if (!NS.gameOpen(state, g.id))
            return lockedInfo(g.id);
        l = NS.clamp(Number(l) || NS.nextLevel(state, g.id), 1, 15);
        if (!NS.levelState(state, g.id, l).open)
            return openGame(g.id, l);
        leave();
        view = 'play';
        S = { run: run, id: g.id, g: g, l: l, row: NS.levelRow(g.id, l), n: NS.countFor(g.id, l), i: 0, lives: NS.STARTING_LIVES, errors: 0, streak: 0, best: 0, speed: 0, right: 0, mem: {}, coins: 0, extra: 0, locked: true };
        state.games[g.id].lastPlayed = new Date().toISOString();
        var segs = g.play ? '<div class="gbar"><i id="gbar"></i></div><span class="glabel" id="glabel"></span>' : '<div class="segs">' + NS.range(S.n).map(function () { return '<i></i>'; }).join('') + '</div>';
        paint('<div class="bg">' + NS.scene(g.world) + '</div><div class="play w-' + g.world + (g.play ? ' inter' : '') + '" id="play"><header class="ptop"><button class="rbtn" data-act="quit" aria-label="Esci">' + NS.icon.back + '</button><div class="ptitle"><b>' + esc(g.name) + '</b><span>Livello ' + l + (NS.BOSS[l] ? ' · Sfida' : '') + '</span></div><div class="lives" id="lives"></div></header><div class="pbar">' + segs + '<span class="fire" id="fire"></span></div><div class="pf" id="pf"><div class="pfi" id="pfi"></div></div><div class="pfoot" id="pfoot"></div><div class="sheet" id="sheet"></div></div>', 'v-play');
        sizeRoot();
        drawLives();
        if (g.play)
            return startInteractive();
        $('pfoot').innerHTML = NS.emojify('<button class="hintB" id="hintB" data-act="hint">💡<small>' + NS.COST.hint + ' 🪙</small></button><div class="timer" id="timer"><i id="tbar"></i><span id="trun">' + NS.E(state.profile.avatar) + '</span></div>');
        NS.preload((g.assets || []).concat(['🎉', '💡', '❤️']), null);
        nextQuestion();
    }
    function drawLives() { var e = $('lives'); if (e)
        e.innerHTML = NS.range(Math.max(3, S.lives)).map(function (i) { return NS.heart(i < S.lives); }).join(''); }
    function api(q) {
        var mine = S, alive = function () { return S === mine && S.q === q; };
        return {
            level: S.l, row: S.row, mem: S.mem, q: q, state: state,
            alive: alive,
            later: function (fn, ms) { return setTimeout(function () { if (alive())
                fn(); }, ms); },
            go: function () { if (alive() && !S.settled) {
                S.locked = false;
                startTimer((q.sec || S.row.s || 30) * 1000);
            } },
            unlock: function () { if (alive() && !S.settled)
                S.locked = false; },
            locked: function () { return !alive() || S.locked; },
            lock: function () { if (alive())
                S.locked = true; },
            win: function (info) { if (alive())
                settle(true, info); },
            lose: function (info) { if (alive())
                settle(false, info); },
            // errore che costa una vita ma lascia continuare la stessa domanda
            slip: function (msg) { if (!alive())
                return false; loseLife(); if (S.lives <= 0) {
                S.settled = true;
                S.locked = true;
                stopTimer();
                setTimeout(function () { if (S === mine)
                    fail(msg); }, 900);
                return false;
            } toastLife(msg); return true; },
            sound: NS.fx.play, fit: function () { return fit(); }
        };
    }
    function nextQuestion() {
        if (S.i >= S.n)
            return finish();
        var q = NS.GEN[S.id](S.l, { i: S.i, n: S.n, mem: S.mem, state: state, row: S.row });
        S.q = q;
        S.locked = true;
        S.settled = false;
        S.hinted = false;
        var box = $('pfi');
        hideSheet();
        var spoken = q.voice === false ? '' : voiceOf(q), hasVoice = !!spoken && NS.hasAudio(spoken, 'it-IT');
        var ans = '';
        if (q.opts) {
            var n = q.opts.length, cols = q.cols || (n === 2 || n === 4 ? 2 : n === 1 ? 1 : 3);
            ans = '<div class="opts c' + cols + ' ' + (q.okind || 'num') + '">' + q.opts.map(function (o) { var v = typeof o === 'object' ? o.v : o, h = typeof o === 'object' ? o.h : esc(o); return '<button type="button" class="opt" data-v="' + esc(v) + '">' + h + '</button>'; }).join('') + '</div>';
        }
        else if (q.pad)
            ans = '<div class="pad"><div class="padBox" id="padBox"><span></span></div><div class="keys">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map(function (k) { return '<button type="button" class="key' + (k === 'OK' ? ' ok' : k === 'C' ? ' del' : '') + '" data-key="' + k + '">' + (k === 'OK' ? NS.icon.ok : k === 'C' ? NS.icon.erase : k) + '</button>'; }).join('') + '</div></div>';
        box.innerHTML = NS.emojify('<div class="qa" id="qa"><div class="ask">' + (hasVoice ? '<button type="button" class="say" data-act="say">' + NS.icon.sound + '</button>' : '') + '<h3>' + q.ask + '</h3></div>' + (q.sub ? '<p class="sub">' + q.sub + '</p>' : '') + '<div class="vis" id="vis">' + (q.vis || '') + '</div></div><div class="qb" id="qb">' + ans + (q.below || '') + '</div>');
        if (!q.keep)
            NS.fx.replay(box, 'enter');
        S.pad = '';
        S.found = [];
        fit();
        var a = api(q);
        S.api = a;
        var hb = $('hintB');
        if (hb)
            hb.style.visibility = (q.tip || q.opts) && state.settings.hints !== false ? 'visible' : 'hidden';
        resetTimer();
        if (q.ready)
            q.ready(box, a);
        if (!q.hold)
            a.go();
        if (q.speak && state.settings.sound !== false)
            a.later(function () { return NS.speakLine(q.speak[0], q.speak[1], false, true); }, 420);
        else if (S.i === 0 && hasVoice && state.settings.voice !== false && state.settings.sound !== false)
            a.later(function () { return NS.guide(spoken); }, 350);
    }
    var voiceOf = function (q) { return NS.voiceKey(NS.plain(q.say || q.ask)); };
    /* Tocchi dentro la domanda: risposte, figure da toccare, tastierino */
    function onTap(t) {
        var q = S.q, a = S.api;
        if (!q || S.locked)
            return;
        if (t.hasAttribute('data-v'))
            return choose(t.getAttribute('data-v'), t);
        if (t.hasAttribute('data-key'))
            return key(t.getAttribute('data-key'));
        if (t.hasAttribute('data-tap')) {
            var v = t.getAttribute('data-tap');
            if (q.onTap)
                return q.onTap(v, t, a);
            if (q.need) { // toccare più figure
                if (S.found.indexOf(v) >= 0)
                    return;
                if (q.need.indexOf(v) >= 0) {
                    S.found.push(v);
                    t.classList.add('right');
                    NS.fx.play('pick');
                    if (S.found.length === q.need.length)
                        settle(true, { el: t });
                }
                else {
                    t.classList.add('wrong');
                    settle(false, { el: t });
                }
                return;
            }
            return choose(v, t);
        }
    }
    function choose(v, el) { var ok = String(v) === String(S.q.ans); if (el)
        el.classList.add(ok ? 'right' : 'wrong'); settle(ok, { el: el }); }
    function key(k) {
        var q = S.q;
        if (k === 'C')
            S.pad = S.pad.slice(0, -1);
        else if (k === 'OK') {
            if (!S.pad)
                return;
            var ok = S.pad === String(q.ans), b = $('padBox');
            b.classList.add(ok ? 'right' : 'wrong');
            return settle(ok, { el: b });
        }
        else if (S.pad.length < 3)
            S.pad = (S.pad === '0' ? '' : S.pad) + k;
        NS.fx.play('tap');
        $('padBox').firstChild.textContent = S.pad;
    }
    /* Fine di una domanda */
    function settle(ok, info) {
        if (!S || S.settled)
            return;
        info = info || {};
        var q = S.q, left = stopTimer(), st = state.games[S.id], seg = document.querySelectorAll('.segs i')[S.i];
        S.settled = true;
        S.locked = true;
        (q.words || (q.word ? [q.word] : [])).forEach(function (w) { return NS.recordWord(state, q.lang || 'en', w, ok); });
        if (ok) {
            var sp = S.hinted ? 0 : info.speed !== undefined ? info.speed : NS.quickness(left), gain = 2 + (sp > .6 ? 1 : 0);
            S.right++;
            S.streak++;
            S.best = Math.max(S.best, S.streak);
            S.speed += sp;
            S.coins += gain;
            state.economy.coins += gain;
            state.totals.correct++;
            st.correct++;
            if (seg)
                seg.className = 'ok';
            NS.fx.play('good');
            if (info.el)
                NS.fx.burst(info.el);
        }
        else {
            if (seg)
                seg.className = 'no';
            loseLife();
            if (info.el)
                NS.fx.shake(info.el);
            var right = document.querySelector('.opt[data-v="' + String(q.ans).replace(/["\\]/g, '\\$&') + '"]');
            if (right)
                right.classList.add('right');
            if (q.need)
                [].forEach.call(document.querySelectorAll('[data-tap]'), function (n) { if (q.need.indexOf(n.getAttribute('data-tap')) >= 0)
                    n.classList.add('right'); });
            else if (!q.opts && !q.onTap && q.ans !== undefined)
                [].forEach.call(document.querySelectorAll('[data-tap]'), function (n) { if (n.getAttribute('data-tap') === String(q.ans))
                    n.classList.add('right'); });
        }
        $('play').classList.add('settled');
        drawFire();
        save();
        if (q.after) {
            try {
                q.after($('pfi'), ok);
            }
            catch (_e) { }
        }
        if (q.sayAfter && state.settings.sound !== false)
            setTimeout(function () { if (S && S.q === q)
                NS.speakLine(q.sayAfter[0], q.sayAfter[1], false, true); }, 250);
        var mine = S;
        if (!ok && S.lives <= 0) {
            setTimeout(function () { if (S === mine)
                sheet(false, info.why || q.why, true); }, 420);
            return;
        }
        if (ok) {
            var quick = q.quick, wait = quick ? 420 : q.whyOk || q.after ? 1500 : 950;
            if (!quick)
                sheet(true, q.whyOk || '');
            setTimeout(function () { if (S === mine && S.q === q)
                advance(); }, wait);
        }
        else
            setTimeout(function () { if (S === mine && S.q === q)
                sheet(false, info.why || q.why); }, quickErr(q));
    }
    var quickErr = function (q) { return q.after ? 900 : 380; };
    function drawFire() { var f = $('fire'); if (!f)
        return; f.innerHTML = S.streak >= 3 ? NS.emojify('🔥' + S.streak) : ''; if (S.streak >= 3)
        NS.fx.replay(f, 'pop'); }
    function loseLife() {
        S.lives--;
        S.errors++;
        S.streak = 0;
        state.totals.wrong++;
        state.games[S.id].wrong++;
        state.economy.streak = 0;
        drawLives();
        NS.fx.play('bad');
        NS.fx.vibrate(60);
        var e = $('lives');
        if (e)
            NS.fx.replay(e, 'hit');
        drawFire();
        save();
    }
    function toastLife(msg) { toast((msg ? msg + ' ' : '') + (S.lives === 1 ? 'Ti resta 1 ❤️' : 'Ti restano ' + S.lives + ' ❤️')); }
    var CHEER = ['Esatto!', 'Bravissima mente!', 'Perfetto!', 'Centro!', 'Super!', 'Che occhio!', 'Giustissimo!', 'Ottimo!'];
    function sheet(ok, why, last) {
        var s = $('sheet');
        if (!s || !S)
            return;
        s.innerHTML = NS.emojify(ok ? '<div class="shRow"><span class="shI">' + (S.streak >= 5 ? '🔥' : S.streak >= 3 ? '🤩' : '🎉') + '</span><div><b>' + (S.streak >= 3 ? S.streak + ' di fila!' : CHEER[S.i % CHEER.length]) + '</b>' + (why ? '<span>' + why + '</span>' : '') + '</div></div>'
            : '<div class="shRow"><span class="shI">💡</span><div><b>' + (last ? 'Finite le vite…' : S.timeout ? 'Tempo scaduto!' : 'Guarda bene:') + '</b><span>' + (why || 'Riprova con calma, un passo alla volta.') + '</span></div></div><button class="btn main" data-act="' + (last ? 'failed' : 'next') + '">' + (last ? 'Continua' : 'Ho capito') + ' ' + NS.icon.next + '</button>');
        s.className = 'sheet show ' + (ok ? 'good' : 'bad');
        S.timeout = false;
    }
    function hideSheet() { var s = $('sheet'); if (s)
        s.className = 'sheet'; var p = $('play'); if (p)
        p.classList.remove('settled'); }
    function advance() { if (!S || !S.settled || S.lives <= 0)
        return; S.i++; nextQuestion(); }
    /* Aiuto a pagamento: consiglio + metà delle risposte sbagliate */
    function hint() {
        if (!S || S.locked && !S.g.play)
            return;
        if (S.g.play)
            return S.play && S.play.hint && S.play.hint();
        if (S.hinted)
            return toast('Hai già usato l’aiuto per questa domanda');
        if (!pay(NS.COST.hint))
            return;
        S.hinted = true;
        var q = S.q;
        NS.fx.play('coin');
        if (q.opts && q.opts.length > 2 && q.cut !== false) {
            var wrong = NS.shuffle([].filter.call(document.querySelectorAll('.opt'), function (b) { return b.getAttribute('data-v') !== String(q.ans); }));
            wrong.slice(0, Math.floor(q.opts.length / 2)).forEach(function (b) { return b.classList.add('gone'); });
        }
        if (q.tip) {
            var v = $('qa'), d = document.createElement('p');
            d.className = 'tip';
            d.innerHTML = NS.emojify('💡 ' + q.tip);
            v.appendChild(d);
            fit(true);
        }
    }
    function pay(cost) {
        if (state.economy.coins < cost) {
            toast('Servono ' + cost + ' 🪙: ne hai ' + state.economy.coins + '. Vinci altri livelli!');
            return false;
        }
        state.economy.coins -= cost;
        save();
        return true;
    }
    /* ===== Tempo ===== */
    var tId = null, tEnd = 0, tTotal = 1, tLeft = 0, tPaused = false;
    function resetTimer() { stopTimer(); var b = $('tbar'), r = $('trun'); if (b) {
        b.style.width = '100%';
        b.className = '';
    } if (r)
        r.style.left = '100%'; }
    function startTimer(ms) {
        stopTimer();
        tTotal = ms;
        tEnd = Date.now() + ms + (S.i === 0 ? 1500 : 0);
        tPaused = false;
        tId = setInterval(tick, 100);
        tick();
    }
    function tick() {
        var b = $('tbar'), r = $('trun');
        if (!b || !S) {
            stopTimer();
            return;
        }
        var left = Math.max(0, tEnd - Date.now()), f = Math.min(1, left / tTotal);
        b.style.width = (f * 100) + '%';
        r.style.left = (f * 100) + '%';
        b.className = f < .25 ? 'low' : f < .5 ? 'mid' : '';
        if (left <= 0) {
            stopTimer();
            if (!S.settled && !(S.q && S.q.soft)) {
                S.timeout = true;
                settle(false, {});
            }
        }
    }
    // ferma il tempo e dice quale parte era rimasta (0-1)
    function stopTimer() { var f = 0; if (tId) {
        clearInterval(tId);
        tId = null;
        f = NS.clamp((tEnd - Date.now()) / tTotal, 0, 1);
    } return f; }
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            NS.stopVoice();
            if (tId) {
                clearInterval(tId);
                tId = null;
                tLeft = tEnd - Date.now();
                tPaused = true;
            }
            if (S && S.play && S.play.pause)
                S.play.pause();
        }
        else if (tPaused && S && !S.settled) {
            tEnd = Date.now() + tLeft;
            tPaused = false;
            tId = setInterval(tick, 100);
        }
    });
    /* ===== Misure: il carattere più grande con cui tutto sta nello schermo, senza scorrere ===== */
    function fit(old) {
        var pf = $('pf'), a = $('qa'), b = $('qb'), v = $('vis');
        if (!pf || !a || !b)
            return;
        var W = pf.clientWidth, H = pf.clientHeight, land = W > H * 1.12, base = 'pf' + (land ? ' wide' : '');
        pf.className = base + (old === true ? ' calm' : ' still'); // si misura la posizione finale: figure nuove senza animazione d'ingresso, figure già in gioco senza spostamenti a metà
        if (v)
            v.style.fontSize = '';
        b.style.fontSize = '';
        var solo = !b.firstChild;
        a.className = 'qa' + (solo ? ' solo' : '');
        // di lato c'è posto in larghezza: si sceglie il numero di colonne che fa le carte più grandi
        var grid = a.querySelector('.cards');
        if (grid)
            grid.style.width = '';
        if (grid && land && solo && grid.children.length > 4) {
            pf.style.fontSize = '16px';
            var k0 = grid.children[0], st_1 = getComputedStyle(k0), r0 = k0.getBoundingClientRect(), m = function (p) { return parseFloat(st_1[p]) || 0; }, cw = r0.width + m('marginLeft') + m('marginRight'), ch = r0.height + m('marginTop') + m('marginBottom'), n = grid.children.length;
            var near = grid.previousElementSibling, side = near && near.offsetTop + near.offsetHeight > grid.offsetTop + 4 ? near.offsetWidth + 28 : 0, rest = a.offsetHeight - grid.offsetHeight;
            var bk = 0, bc = 2;
            for (var c = 2; c <= n; c++) {
                var k = Math.min((W * .96 - side) / (c * cw), H * .98 / (Math.ceil(n / c) * ch + rest));
                if (k > bk * 1.04) {
                    bk = k;
                    bc = c;
                }
            }
            grid.style.width = (bc * cw / parseFloat(getComputedStyle(grid).fontSize) + .15).toFixed(2) + 'em';
        }
        var col = land ? W * (solo ? .62 : .52) : W, okay = function () { return (!v || v.scrollWidth <= v.clientWidth + 1) && a.scrollWidth <= a.clientWidth + 1 && b.scrollWidth <= b.clientWidth + 1 && (land ? a.offsetHeight <= H && b.offsetHeight <= H : a.offsetHeight + b.offsetHeight <= H - 6); };
        // ogni risposta deve stare per intero nel suo pulsante
        var tight = function () { var o = b.querySelectorAll('.opt'); for (var i = 0; i < o.length; i++)
            if (o[i].scrollWidth > o[i].clientWidth + 1 || o[i].scrollHeight > o[i].clientHeight + 2)
                return false; return okay(); };
        var search = function (lo, hi, set, test) { set(hi); if (test())
            return hi; for (var k = 0; k < 7; k++) {
            var m = (lo + hi) / 2;
            set(m);
            if (test())
                lo = m;
            else
                hi = m;
        } set(lo); return lo; };
        search(6, Math.min(col / 22.5, 44), function (f) { pf.style.fontSize = f.toFixed(2) + 'px'; }, okay);
        // lo spazio che avanza va prima alla figura, poi alle risposte
        if (v && v.firstChild && (!S || !S.q || S.q.grow !== false))
            search(1, 1.6, function (k) { v.style.fontSize = k.toFixed(3) + 'em'; }, okay);
        var big = function (k) { b.style.fontSize = k.toFixed(3) + 'em'; };
        big(1);
        if (tight())
            search(1, 1.22, big, tight);
        else
            search(.7, 1, big, tight);
        if (pf.offsetWidth)
            pf.className = base; // leggere la larghezza fissa le misure prima di riaccendere le animazioni
    }
    /* ===== Giochi interattivi (tetris, corse, enigmi, scacchiere) ===== */
    function startInteractive() {
        var mine = S, box = $('pfi');
        box.innerHTML = '<div class="mount" id="mount"></div>';
        var ctx = {
            level: S.l, row: S.row, mount: $('mount'), state: state, world: S.g.world,
            size: function () { var pf = $('pf'); return { w: pf.clientWidth, h: pf.clientHeight, land: pf.clientWidth > pf.clientHeight * 1.12 }; },
            alive: function () { return S === mine && !S.settled; },
            later: function (fn, ms) { return setTimeout(function () { if (S === mine && !S.settled)
                fn(); }, ms); },
            progress: function (f, label) { var b = $('gbar'), t = $('glabel'); if (b)
                b.style.width = NS.clamp(f * 100, 0, 100) + '%'; if (t && label !== undefined)
                t.innerHTML = NS.emojify(label); },
            tools: function (html) { $('pfoot').innerHTML = NS.emojify(html); },
            mistake: function (msg) { if (S !== mine || S.settled)
                return false; loseLife(); if (S.lives <= 0) {
                S.settled = true;
                setTimeout(function () { if (S === mine)
                    fail(msg); }, 1100);
                return false;
            } toastLife(msg); return true; },
            win: function (r) { if (S !== mine || S.settled)
                return; S.settled = true; S.perf = NS.clamp((r && r.perf) === undefined ? .6 : r.perf, 0, 1); state.totals.correct++; state.games[S.id].correct++; NS.fx.play('good'); setTimeout(function () { if (S === mine)
                finish(); }, (r && r.wait) || 900); },
            pay: pay, toast: toast, emojify: NS.emojify
        };
        S.settled = false;
        S.play = NS.PLAY[S.g.play](ctx) || {};
        S.locked = false;
        if (S.l === 1 && !state.games[S.id].wins && S.g.how)
            modal('<div class="mCov">' + NS.cover(S.id) + '</div><h2>' + esc(S.g.name) + '</h2><p class="how">' + S.g.how + '</p><button class="btn main" data-act="close">' + NS.icon.play + ' Ho capito</button>');
    }
    /* ===== Fine livello ===== */
    function finish() {
        var s = S, g = s.g, inter = !!g.play;
        stopTimer();
        if (inter && s.play && s.play.destroy) {
            try {
                s.play.destroy();
            }
            catch (_e) { }
        }
        var r = { errors: s.errors, speed: inter ? s.perf : s.speed / s.n };
        if (!inter)
            r.streak = s.best / s.n;
        var res = NS.recordWin(state, g.id, s.l, r);
        save();
        view = 'result';
        var nx = NS.nextGame(state), l = s.l, P = res.points, low = NS.nextLevel(state, g.id);
        S = null;
        run++;
        var boss = NS.BOSS[l], canNext = l < 15 && res.nextOpen;
        var tips = res.stars === 3 ? 'Nessun errore e ritmo da campioni!' : s.errors ? 'Per 3 stelle: nessun errore e ' + (inter ? 'poche mosse' : 'risposte veloci') + '.' : 'Per 3 stelle: ancora un po’ più ' + (inter ? 'preciso' : 'veloce') + ' (servono 900 punti).';
        paint('<div class="bg">' + NS.scene(g.world) + '</div><div class="page result w-' + g.world + '"><div class="card rcard"><div class="rTop">' + (res.medal ? '<div class="medal">' + (l === 5 ? '🥉' : l === 10 ? '🥈' : '🥇') + '</div>' : '') + '<h2>' + (boss ? 'Sfida superata!' : 'Livello ' + l + ' superato!') + '</h2><div class="rStars">' + [0, 1, 2].map(function (i) { return '<span class="' + (i < res.stars ? 'on' : '') + '" style="animation-delay:' + (.25 + i * .35) + 's">' + NS.star(i < res.stars) + '</span>'; }).join('') + '</div><div class="rPts" id="rPts">0</div>' + (res.record ? '<div class="recd">🏅 Nuovo record!</div>' : '') + '</div>'
            + '<div class="rRows"><div><span>' + NS.heart(true) + ' Precisione</span><i><u style="width:' + P.precision / 7 + '%"></u></i><b>' + P.precision + '</b></div><div><span>' + (inter ? '🧠 Bravura' : '⚡ Velocità') + '</span><i><u style="width:' + P.speed / 2 + '%"></u></i><b>' + P.speed + '</b></div><div><span>🔥 Serie</span><i><u style="width:' + P.streak + '%"></u></i><b>' + P.streak + '</b></div></div>'
            + '<p class="rTip">' + tips + '</p><div class="rGain"><span>⭐ ' + (res.gained ? '+' + res.gained : '0 nuove') + '</span><span>🪙 +' + (res.coins + s.coins) + '</span></div>'
            + (nx ? '<div class="rNext"><span class="nCov">' + NS.cover(nx.id) + NS.icon.lock + '</span><div><b>' + esc(gameOf(nx.id).name) + '</b><i class="bar"><u style="width:' + NS.clamp((nx.have - nx.from) / (nx.at - nx.from) * 100, 4, 100) + '%"></u></i><em>' + (nx.missing === 1 ? 'Manca 1 ⭐' : 'Mancano ' + nx.missing + ' ⭐') + ' per aprirlo</em></div></div>' : '')
            + (l < 15 && !res.nextOpen && res.gate ? '<div class="need">🔒 Il livello ' + (l + 1) + ' si apre con <b>' + res.gate.need + ' ⭐</b> in questo gioco: ne hai ' + res.gate.before + '. Migliora un livello già fatto!</div>' : '')
            + '<div class="rBtns">' + (canNext ? '<button class="btn main" data-act="again" data-id="' + (l + 1) + '">Livello successivo ' + NS.icon.next + '</button>' : l === 15 ? '<button class="btn main" data-act="again" data-id="' + low + '">' + (res.diamond ? 'Rigioca' : 'Migliora il livello ' + low) + '</button>' : '<button class="btn main" data-act="again" data-id="' + low + '">Migliora il livello ' + low + '</button>')
            + '<div class="two">' + '<button class="btn ghost" data-act="again" data-id="' + l + '">' + NS.icon.retry + (res.stars < 3 ? ' Voglio 3 stelle' : ' Rigioca') + '</button><button class="btn ghost" data-act="mapBack">Mappa</button></div></div></div></div>', 'v-result');
        var rc = document.querySelector('.rcard');
        if (document.documentElement.scrollHeight > window.innerHeight + 1)
            rc.className += ' tight'; // la scheda sta sempre tutta nello schermo
        $('app').setAttribute('data-game', g.id);
        NS.fx.play(res.stars === 3 ? 'win' : 'star');
        if (res.stars > 1)
            setTimeout(function () { return NS.fx.confetti(res.stars === 3 ? 60 : 28); }, 300);
        countUp($('rPts'), P.total);
        var news = [];
        res.gatesOpened.forEach(function (k) { return news.push(function () { return modal('<div class="huge">🔓</div><h2>Cancello aperto!</h2><p>Hai raccolto abbastanza stelle: ora puoi giocare dal livello ' + k + ' in poi.</p><button class="btn main" data-act="more">Evviva!</button>', 'party'); }); });
        res.unlocked.forEach(function (id) { return news.push(function () { var u = gameOf(id); NS.fx.play('unlock'); NS.fx.confetti(50); modal('<div class="mTag">NUOVO GIOCO APERTO</div><div class="mCov pop">' + NS.cover(id) + '</div><h2>' + esc(u.name) + '</h2><p>' + esc(u.desc) + '</p><button class="btn main" data-act="game" data-id="' + id + '">' + NS.icon.play + ' Provalo subito</button><button class="btn ghost" data-act="more">Dopo</button>', 'party'); }); });
        if (res.rankUp)
            news.push(function () { return modal('<div class="huge">' + res.rankUp.icon + '</div><h2>Nuovo grado: ' + res.rankUp.name + '!</h2><p>I tuoi punti crescono: ' + NS.totalPoints(state) + ' in tutto.</p><button class="btn main" data-act="more">Evviva!</button>', 'party'); });
        if (res.diamond)
            news.push(function () { return modal('<div class="huge">💎</div><h2>45 stelle su 45!</h2><p>Hai conquistato il diamante di ' + esc(g.name) + '.</p><button class="btn main" data-act="more">Evviva!</button>', 'party'); });
        queue = news;
        var mine = run;
        setTimeout(function () { if (run === mine)
            more(); }, 1900);
    }
    var queue = [];
    function more() { closeModal(); var f = queue.shift(); if (f)
        f(); }
    function countUp(el, to) { if (!el)
        return; if (NS.fx.still()) {
        el.textContent = to;
        return;
    } var k = 0; var t = setInterval(function () { k++; if (!document.body.contains(el)) {
        clearInterval(t);
        return;
    } el.textContent = Math.round(to * (1 - Math.pow(1 - k / 24, 2))); if (k >= 24) {
        clearInterval(t);
        el.textContent = to;
    } }, 45); }
    function fail(reason) {
        if (!S)
            return;
        var s = S, g = s.g, l = s.l, canPay = !g.play && !s.extra && s.i < s.n;
        stopTimer();
        NS.stopVoice();
        if (g.play && s.play && s.play.destroy) {
            try {
                s.play.destroy();
            }
            catch (_e) { }
        }
        state.totals.sessions++;
        save();
        view = 'fail';
        NS.fx.play('fail');
        var done = g.play ? '' : '<p>Hai risposto bene a <b>' + s.right + '</b> domande su ' + s.n + '.</p>';
        modal('<div class="huge">💪</div><h2>Ci sei quasi!</h2>' + (reason ? '<p>' + esc(reason) + '</p>' : '') + done + (canPay ? '<button class="btn gold" data-act="life"' + (state.economy.coins < NS.COST.life ? ' disabled' : '') + '>❤️ Una vita in più · ' + NS.COST.life + ' 🪙</button>' : '') + '<button class="btn main" data-act="again" data-id="' + l + '">' + NS.icon.retry + ' Riprova il livello ' + l + '</button><button class="btn ghost" data-act="mapBack">Mappa</button>', 'failBox');
        $('app').setAttribute('data-game', g.id);
    }
    function extraLife() {
        if (!S || S.extra)
            return;
        if (!pay(NS.COST.life))
            return;
        S.extra = 1;
        S.lives = 1;
        closeModal();
        view = 'play';
        drawLives();
        NS.fx.play('unlock');
        S.i++;
        if (S.i >= S.n)
            return finish();
        nextQuestion();
    }
    /* ===== Premi ===== */
    function renderRewards() {
        leave();
        view = 'rewards';
        var pts = NS.totalPoints(state), rank = NS.rankOf(pts);
        paint('<div class="bg">' + NS.scene('home') + '</div><div class="page"><header class="hbar"><button class="rbtn" data-act="home">' + NS.icon.back + '</button><div class="who"><b>Premi e medaglie</b></div>' + topChips() + '</header>'
            + '<section class="card pad1"><h3>Il tuo grado</h3><div class="rankBig"><span>' + rank.icon + '</span><div><b>' + rank.name + '</b><i class="bar"><u style="width:' + Math.max(3, Math.round(rank.pct * 100)) + '%"></u></i><em>' + pts + ' punti' + (rank.next ? ' · ' + rank.next.icon + ' ' + rank.next.name + ' a ' + rank.next.at : '') + '</em></div></div><div class="ranks">' + NS.RANKS.map(function (r, i) { return '<span class="' + (i <= rank.index ? 'on' : '') + '">' + r[0] + '<small>' + r[1] + '</small></span>'; }).join('') + '</div><p class="tiny">I punti di ogni livello contano una volta sola: vale il tuo record. Migliora un record e il grado sale.</p></section>'
            + '<section class="card pad1"><h3>Avatar</h3><p class="tiny">Si comprano con le monete 🪙 che vinci giocando.</p><div class="avas">' + NS.AVATARS.map(function (a) { var own = NS.ownsAvatar(state, a[0]); return '<button class="' + (state.profile.avatar === a[0] ? 'on ' : '') + (own ? 'own' : state.economy.coins >= a[1] ? 'can' : 'no') + '" data-act="avatar" data-id="' + a[0].codePointAt(0) + '">' + a[0] + (own ? '' : '<small>' + a[1] + ' 🪙</small>') + '</button>'; }).join('') + '</div></section>'
            + '<section class="card pad1"><h3>Medaglie</h3><p class="tiny">Vinci le sfide 5, 10 e 15. Con tutte le 45 stelle arriva il diamante.</p><div class="meds">' + NS.GAME_ORDER.map(function (id) { var m = NS.medals(state, id); return '<div><span class="mc' + (NS.gameOpen(state, id) ? '' : ' lock') + '">' + NS.cover(id) + '</span><span class="mm">' + ['🥉', '🥈', '🥇', '💎'].map(function (x, i) { return '<i class="' + ([m.bronze, m.silver, m.gold, m.diamond][i] ? 'on' : '') + '">' + x + '</i>'; }).join('') + '</span></div>'; }).join('') + '</div></section></div>', 'v-page');
    }
    function buyAvatar(code) {
        var a = NS.AVATARS.filter(function (x) { return x[0].codePointAt(0) === Number(code); })[0];
        if (!a)
            return;
        if (!NS.ownsAvatar(state, a[0])) {
            if (!pay(a[1]))
                return;
            state.avatars[a[0]] = 1;
            NS.fx.play('unlock');
            NS.fx.confetti(24);
        }
        else
            NS.fx.play('pick');
        state.profile.avatar = a[0];
        save();
        var y = window.pageYOffset;
        renderRewards();
        window.scrollTo(0, y);
    }
    /* ===== Zona genitori ===== */
    var accuracy = function (c, w) { return c + w ? Math.round(c / (c + w) * 100) : 0; };
    function renderParents() {
        leave();
        view = 'parents';
        var words = Object.keys(state.english.words).map(function (k) { return state.english.words[k]; }), learned = words.filter(function (x) { return (x.box || 1) >= 4 && (x.correct || 0) >= 3; }).length, acc = accuracy(state.totals.correct, state.totals.wrong);
        var lv = NS.sum(NS.GAMES.map(function (g) { return state.games[g.id].stars.filter(Boolean).length; }));
        var toggle = function (id, label, on, note) { return '<label class="set"><span>' + label + (note ? '<small>' + note + '</small>' : '') + '</span><input type="checkbox" id="' + id + '" ' + (on ? 'checked' : '') + '><i></i></label>'; };
        paint('<div class="bg">' + NS.scene('home') + '</div><div class="page"><header class="hbar"><button class="rbtn" data-act="home">' + NS.icon.back + '</button><div class="who"><b>Zona genitori</b></div></header>'
            + '<section class="card pad1"><h3>Profilo</h3><div class="row"><input id="pName" maxlength="14" value="' + esc(state.profile.name) + '" aria-label="Nome"><button class="btn main" data-act="saveName">Salva</button></div></section>'
            + '<section class="card pad1"><h3>Progressi</h3><div class="stats"><div><b>' + lv + '</b>livelli superati su 495</div><div><b>' + NS.totalStars(state) + '</b>stelle</div><div><b>' + acc + '%</b>risposte giuste</div><div><b>' + learned + '</b>parole imparate</div></div>'
            + WORLDS.slice(1).map(function (w) { var ids = NS.GAMES.filter(function (g) { return g.world === w[0]; }).map(function (g) { return g.id; }), c = NS.sum(ids.map(function (i) { return state.games[i].correct; })), e = NS.sum(ids.map(function (i) { return state.games[i].wrong; })), s = NS.sum(ids.map(function (i) { return NS.starsOfGame(state, i); })); return '<div class="wrow"><span>' + w[2] + ' ' + w[1] + '</span><i class="bar"><u style="width:' + s / (ids.length * 45) * 100 + '%"></u></i><em>' + (c + e ? accuracy(c, e) + '% giuste' : 'da provare') + '</em></div>'; }).join('') + '</section>'
            + '<section class="card pad1"><h3>Impostazioni</h3>' + toggle('sSound', 'Suoni e voci', state.settings.sound !== false) + toggle('sVoice', 'Voce guida', 'voice' in state.settings ? state.settings.voice !== false : true, 'legge le istruzioni in italiano') + toggle('sAnim', 'Animazioni e coriandoli', state.settings.animations !== false) + toggle('sHint', 'Aiuti con le monete', state.settings.hints !== false) + toggle('sAll', 'Sblocca tutti i giochi e i livelli', !!state.settings.unlockAll, 'senza bisogno di stelle') + '</section>'
            + '<section class="card pad1"><h3>Come si sale di livello</h3><p class="tiny">Ogni livello dà fino a 1000 punti: <b>700 per la precisione</b> (560 con un errore, 420 con due), <b>200 per la velocità</b> e <b>100 per le risposte giuste di fila</b>. Una stella = livello superato, due stelle = 700 punti, tre stelle = 900 punti senza errori.<br>Il livello 6 di ogni gioco si apre con 8 stelle, l’11 con 18. Le stelle di tutti i giochi, sommate, aprono i giochi nuovi. La difficoltà di ogni livello è misurata da 1 a 100 e cresce sempre.</p></section>'
            + '<section class="card pad1"><h3>Copia di sicurezza</h3><p class="tiny">Il codice contiene livelli, stelle, monete e parole. Valgono anche i codici delle versioni precedenti.</p><textarea id="backup" placeholder="Qui compare o si incolla il codice"></textarea><div class="two"><button class="btn main" data-act="backup">Crea e copia</button><button class="btn ghost" data-act="restore">Ripristina</button></div></section>'
            + '<section class="card pad1"><h3>Informazioni</h3><p class="tiny">LogicLand Kids ' + NS.APP_VERSION + ' · dati versione ' + NS.SCHEMA_VERSION + ' · tutto funziona senza internet, senza pubblicità. Immagini 3D: Fluent Emoji di Microsoft (licenza MIT). Carattere: Fredoka (licenza OFL).</p><button class="btn danger" id="resetB" data-act="reset">Azzera tutti i progressi</button></section></div>', 'v-page');
        [['sSound', 'sound'], ['sVoice', 'voice'], ['sAnim', 'animations'], ['sHint', 'hints'], ['sAll', 'unlockAll']].forEach(function (p) { $(p[0]).addEventListener('change', function () { state.settings[p[1]] = this.checked; applySettings(); save(); toast('Impostazione salvata ✅'); }); });
    }
    function makeBackup() {
        var code = NS.exportBackup(state), box = $('backup');
        box.value = code;
        box.focus();
        box.select();
        var said = function () { return toast('Codice creato: copialo e conservalo ✅'); };
        try {
            if (window.LLKAndroid && window.LLKAndroid.copyText && window.LLKAndroid.copyText(code))
                toast('Codice copiato ✅');
            else if (navigator.clipboard && navigator.clipboard.writeText)
                navigator.clipboard.writeText(code).then(function () { return toast('Codice copiato ✅'); }, said);
            else {
                document.execCommand('copy');
                said();
            }
        }
        catch (_e) {
            said();
        }
    }
    function restoreBackup() {
        var raw = $('backup').value.trim();
        if (!raw)
            return toast('Incolla prima il codice');
        try {
            state = NS.importBackup(raw);
            NS.syncUnlocks(state);
            applySettings();
            save();
            toast('Progressi ripristinati ✅');
            setTimeout(function () { if (view === 'parents')
                renderParents(); }, 500);
        }
        catch (err) {
            toast(err.message || 'Codice non valido');
        }
    }
    var armed = 0;
    function resetProgress() {
        var b = $('resetB');
        if (Date.now() - armed > 5000) {
            armed = Date.now();
            if (b)
                b.textContent = 'Tocca di nuovo per azzerare tutto';
            return;
        }
        armed = 0;
        var keep = { profile: state.profile, settings: state.settings };
        state = NS.defaultState();
        state.profile = keep.profile;
        state.settings = keep.settings;
        NS.syncUnlocks(state);
        save();
        renderParents();
        toast('Progressi azzerati');
    }
    /* ===== Tocchi ===== */
    var curGame = function () { return S ? S.id : Number($('app').getAttribute('data-game')) || ($('map') ? Number($('map').getAttribute('data-id')) : 0); };
    var ACT = {
        home: renderHome, game: function (id) { return openGame(id); }, locked: function (id) { return lockedInfo(id); }, tab: function (id) { tab = id; var y = window.pageYOffset; renderHome(); window.scrollTo(0, y); }, rewards: renderRewards, parents: renderParents, close: closeModal, more: more,
        pickLevel: function (l) { NS.fx.play('tap'); selectLevel(Number(l)); }, play: function (l) { return startLevel(Number($('map').getAttribute('data-id')), Number(l)); }, again: function (l) { return startLevel(curGame(), Number(l)); }, mapBack: function () { return openGame(curGame()); },
        quit: function () { return openGame(S ? S.id : curGame()); }, next: function () { return advance(); }, failed: function () { return fail(); }, life: extraLife, hint: hint, say: function () { if (S && S.q)
            NS.guide(voiceOf(S.q)); },
        avatar: buyAvatar, saveName: function () { state.profile.name = $('pName').value.trim().slice(0, 14) || 'Esploratrice'; save(); toast('Nome salvato ✅'); }, backup: makeBackup, restore: restoreBackup, reset: resetProgress
    };
    function up(el, test) { while (el && el !== document) {
        if (el.nodeType === 1 && test(el))
            return el;
        el = el.parentNode;
    } return null; }
    document.addEventListener('click', function (ev) {
        var a = up(ev.target, function (n) { return n.hasAttribute('data-act'); });
        if (a) {
            if (a.disabled)
                return;
            var f = ACT[a.getAttribute('data-act')];
            if (f) {
                if (a.getAttribute('data-act') !== 'pickLevel')
                    NS.fx.play('tap');
                f(a.getAttribute('data-id'));
            }
            return;
        }
        if (S && !S.g.play) {
            var t = up(ev.target, function (n) { return n.hasAttribute('data-v') || n.hasAttribute('data-tap') || n.hasAttribute('data-key'); });
            if (t)
                onTap(t);
        }
    });
    function handleBack() {
        if (closeModal()) {
            if (view === 'fail')
                openGame(curGame());
            return true;
        }
        if (view === 'play' || view === 'result' || view === 'fail') {
            openGame(curGame());
            return true;
        }
        if (view !== 'home') {
            renderHome();
            return true;
        }
        return false;
    }
    var rz = null;
    function onResize() { sizeRoot(); clearTimeout(rz); rz = setTimeout(function () { sizeRoot(); if ($('map')) {
        pathH = 0;
        selectLevel(mapSel);
    }
    else if (S && S.g.play) {
        if (S.play && S.play.resize)
            S.play.resize();
    }
    else if (S)
        fit(true); }, 120); }
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    NS.toast = toast;
    NS.getState = function () { return state; };
    NS.session = function () { return S; };
    NS.applyExternalState = function (raw) { try {
        state = NS.normalizeState(raw);
        NS.syncUnlocks(state);
        applySettings();
        if (view !== 'play' && view !== 'result')
            renderHome();
        return true;
    }
    catch (_e) {
        return false;
    } };
    NS.renderHome = renderHome;
    NS.openGame = openGame;
    NS.startLevel = startLevel;
    NS.renderParents = renderParents;
    NS.renderRewards = renderRewards;
    NS.handleBack = handleBack;
    NS.advance = advance;
    NS.fit = fit;
    NS.answer = function (v) { if (S && S.q && !S.locked)
        choose(v, document.querySelector('.opt[data-v="' + String(v).replace(/["\\]/g, '\\$&') + '"]')); };
    document.body.insertAdjacentHTML('afterbegin', NS.artDefs());
    sizeRoot();
    renderHome();
    setTimeout(NS.warm, 700);
    // iPhone/iPad nel browser: come metterla sulla schermata Home (così funziona come un'app, anche senza rete).
    try {
        var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        var standalone = navigator.standalone === true || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
        var seen = false;
        try {
            seen = localStorage.getItem('llk_ios_hint') === '1';
        }
        catch (_e) { }
        if (ios && !standalone && !seen && !window.LLK_NO_SW && /^https?:$/.test(location.protocol))
            setTimeout(function () {
                var d = document.createElement('div');
                d.className = 'iosHint';
                d.setAttribute('role', 'note');
                d.innerHTML = '<b>Per averla come app:</b> tocca <b>Condividi</b> <span class="iosShare">' + NS.icon.up + '</span> e poi <b>«Aggiungi alla schermata Home»</b>.<button type="button" aria-label="Chiudi">' + NS.icon.close + '</button>';
                d.querySelector('button').addEventListener('click', function () { try {
                    localStorage.setItem('llk_ios_hint', '1');
                }
                catch (_e) { } d.remove(); });
                document.body.appendChild(d);
            }, 1200);
    }
    catch (_e) { }
    /* App installata dal browser: si salva per l'uso senza rete e, quando esce una versione nuova,
       si aggiorna da sola alla prima occasione (mai durante una partita). Nell'APK non si attiva. */
    try {
        if (!window.LLK_NO_SW && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
            var had_1 = !!navigator.serviceWorker.controller;
            var due_1 = false;
            var reload_1 = function () { if (due_1 && (view === 'home' || view === 'page')) {
                due_1 = false;
                location.reload();
            } };
            navigator.serviceWorker.addEventListener('controllerchange', function () { if (had_1) {
                due_1 = true;
                reload_1();
            } });
            var r = navigator.serviceWorker.register('sw.js');
            if (r && r.then)
                r.then(function (x) { if (x && x.update)
                    document.addEventListener('visibilitychange', function () { if (!document.hidden) {
                        try {
                            x.update();
                        }
                        catch (_e) { }
                    } }); }, function () { });
            setTimeout(function () { var c = navigator.serviceWorker.controller; if (c)
                c.postMessage('voci'); }, 6000); // le voci si salvano un po' alla volta
            var home_1 = NS.renderHome;
            NS.renderHome = function () { home_1(); reload_1(); };
            ACT.home = NS.renderHome;
        }
    }
    catch (_e) { }
})(window.LogicLand);
