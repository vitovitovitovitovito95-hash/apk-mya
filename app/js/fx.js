'use strict';
/* v10 — Suoni sintetici, coriandoli, scintille e vibrazione. Un solo AudioContext riutilizzato.
   Si spengono con "Suoni" o "Animazioni" disattivati e con prefers-reduced-motion. */
(function (NS) {
    var ctx = null;
    var cfg = { sound: true, motion: true };
    function audio() {
        if (ctx)
            return ctx;
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C)
            return null;
        try {
            ctx = new C();
        }
        catch (_e) {
            ctx = null;
        }
        return ctx;
    }
    function tone(c, n, vol) {
        var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + n[1];
        o.type = n[3] || 'sine';
        o.frequency.setValueAtTime(n[0], t);
        if (n[4])
            o.frequency.linearRampToValueAtTime(n[4], t + n[2]);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + n[2]);
        o.connect(g);
        g.connect(c.destination);
        o.start(t);
        o.stop(t + n[2] + 0.03);
    }
    var TUNES = {
        tap: [[540, 0, .05]], pick: [[620, 0, .05], [780, .04, .06]], good: [[660, 0, .09], [880, .07, .15]], bad: [[250, 0, .13, 'triangle'], [185, .1, .2, 'triangle']],
        pop: [[420, 0, .08, 'sine', 720]], step: [[500, 0, .06]], flip: [[380, 0, .05, 'triangle', 520]], drop: [[300, 0, .1, 'triangle', 170]], line: [[523, 0, .08], [659, .06, .08], [784, .12, .08], [988, .18, .16]],
        pour: [[300, 0, .28, 'sine', 620]], slide: [[260, 0, .07, 'triangle', 300]], star: [[784, 0, .1], [1175, .08, .24]], coin: [[988, 0, .06], [1319, .05, .16]], tick: [[880, 0, .04]],
        win: [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .34]], fail: [[392, 0, .16, 'triangle'], [330, .14, .16, 'triangle'], [262, .28, .32, 'triangle']],
        unlock: [[523, 0, .1], [784, .09, .1], [1047, .18, .12], [1319, .28, .36]]
    };
    function play(name) {
        if (!cfg.sound)
            return;
        var c = audio();
        if (!c)
            return;
        try {
            if (c.state === 'suspended' && c.resume)
                c.resume();
            (TUNES[name] || TUNES.tap).forEach(function (n) { return tone(c, n, name === 'bad' || name === 'fail' ? .06 : .045); });
        }
        catch (_e) { }
    }
    // Nota di una scala (serve alla Sequenza Luminosa: ogni foglia ha il suo suono).
    function note(i) { if (!cfg.sound)
        return; var c = audio(); if (!c)
        return; var s = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093]; try {
        if (c.state === 'suspended' && c.resume)
            c.resume();
        tone(c, [s[i % s.length], 0, .28, 'triangle'], .07);
    }
    catch (_e) { } }
    function still() {
        if (!cfg.motion)
            return true;
        try {
            return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        }
        catch (_e) {
            return false;
        }
    }
    function vibrate(ms) { try {
        if (cfg.sound && navigator.vibrate)
            navigator.vibrate(ms);
    }
    catch (_e) { } }
    var drop = function (el, ms) { return setTimeout(function () { if (el.parentNode)
        el.parentNode.removeChild(el); }, ms); };
    function confetti(amount) {
        if (still())
            return;
        var colors = ['#ff5d73', '#ffb547', '#ffe066', '#4cd685', '#4aa8ff', '#8f7bff', '#ff8fd1'], layer = document.createElement('div');
        layer.className = 'confettiLayer';
        for (var i = 0; i < (amount || 40); i++) {
            var p = document.createElement('i'), z = 7 + Math.random() * 7;
            p.style.left = Math.random() * 100 + '%';
            p.style.width = z + 'px';
            p.style.height = (i % 4 ? z * .55 : z) + 'px';
            p.style.background = colors[i % colors.length];
            if (i % 4 === 0)
                p.style.borderRadius = '50%';
            p.style.animationDelay = (Math.random() * .4).toFixed(2) + 's';
            p.style.animationDuration = (1.6 + Math.random() * 1.3).toFixed(2) + 's';
            p.className = 'c' + (i % 3);
            layer.appendChild(p);
        }
        document.body.appendChild(layer);
        drop(layer, 3500);
    }
    function burst(el) {
        if (!el || still())
            return;
        var r = el.getBoundingClientRect(), layer = document.createElement('div');
        layer.className = 'sparkLayer';
        layer.style.left = (r.left + r.width / 2) + 'px';
        layer.style.top = (r.top + r.height / 2) + 'px';
        var h = '';
        for (var i = 0; i < 8; i++)
            h += '<i class="spark s' + i + '">' + NS.star(true) + '</i>';
        layer.innerHTML = h;
        document.body.appendChild(layer);
        drop(layer, 800);
    }
    // Scritta che sale dal punto toccato ("+95").
    function rise(el, text, cls) {
        if (!el)
            return;
        var r = el.getBoundingClientRect(), n = document.createElement('div');
        n.className = 'riseText ' + (cls || '');
        n.textContent = text;
        n.style.left = (r.left + r.width / 2) + 'px';
        n.style.top = (r.top + r.height * .3) + 'px';
        document.body.appendChild(n);
        drop(n, 1000);
    }
    function replay(el, cls) { if (!el)
        return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
    NS.fx = { cfg: cfg, play: play, note: note, confetti: confetti, burst: burst, rise: rise, vibrate: vibrate, still: still, replay: replay, shake: function (el) { return replay(el, 'fxShake'); } };
})(window.LogicLand);
