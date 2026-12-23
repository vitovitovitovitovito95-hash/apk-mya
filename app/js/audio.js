'use strict';
/* v10 — Voci offline: inglese, spagnolo e voce guida italiana (file MP3 inclusi nell'app).
   Un SOLO lettore riutilizzato: su iPhone un lettore "sbloccato" dal primo tocco può poi suonare
   anche le frasi lette in automatico. Se un file manca si prova la voce del dispositivo. */
(function (NS) {
    var BASE = 'audio/';
    var playing = null, serial = 0, player = null;
    function getPlayer() { if (!player && typeof Audio !== 'undefined') {
        player = new Audio();
        player.preload = 'auto';
    } return player; }
    function silence() {
        var u32 = function (n) { return String.fromCharCode(n & 255, n >> 8 & 255, n >> 16 & 255, n >> 24 & 255); }, u16 = function (n) { return String.fromCharCode(n & 255, n >> 8 & 255); }, n = 800;
        return 'data:audio/wav;base64,' + btoa('RIFF' + u32(36 + n) + 'WAVEfmt ' + u32(16) + u16(1) + u16(1) + u32(8000) + u32(8000) + u16(1) + u16(8) + 'data' + u32(n) + new Array(n + 1).join('\x80'));
    }
    function unlock() {
        document.removeEventListener('touchend', unlock, true);
        document.removeEventListener('click', unlock, true);
        try {
            var a = getPlayer();
            if (!a || playing)
                return;
            a.src = silence();
            var r = a.play();
            if (r && r.catch)
                r.catch(function () { });
        }
        catch (_e) { }
    }
    if (typeof document !== 'undefined' && document.addEventListener) {
        document.addEventListener('touchend', unlock, true);
        document.addEventListener('click', unlock, true);
    }
    function deviceVoice(text, lang) {
        try {
            if ((lang || '').indexOf('en') === 0 && window.LLKAndroid && typeof window.LLKAndroid.speak === 'function' && window.LLKAndroid.speak(String(text)))
                return true;
        }
        catch (_e) { }
        try {
            if (!('speechSynthesis' in window))
                return false;
            window.speechSynthesis.cancel();
            var u = new SpeechSynthesisUtterance(text);
            u.lang = lang || 'en-GB';
            u.rate = .82;
            window.speechSynthesis.speak(u);
            return true;
        }
        catch (_e) {
            return false;
        }
    }
    NS.stopVoice = function () {
        serial++;
        if (playing) {
            try {
                playing.onended = null;
                playing.onerror = null;
                playing.pause();
            }
            catch (_e) { }
            playing = null;
        }
    };
    var langKey = function (lang) { var l = (lang || 'en-GB').toLowerCase(); return l.indexOf('it') === 0 ? 'it' : l.indexOf('es') === 0 ? 'es' : 'en'; };
    NS.voiceKey = function (text) { return String(text || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().toLowerCase(); };
    // «Luna ha 7 fragole e ne trova altre 4. Quante sono?» → luna ha · 7 · fragole e ne trova altre · 4 · quante sono?
    NS.sayParts = function (text) { return NS.voiceKey(text).replace(/(\d+)/g, '|$1|').replace(/([.,?!])\s+/g, '$1|').split('|').map(function (p) { return p.replace(/^[\s.,;:]+/, '').replace(/[\s,;:]+$/, ''); }).filter(function (p) { return /[\wà-ú]/.test(p); }); };
    function files(text, lang) {
        var k = langKey(lang), index = NS.AUDIO_INDEX || {}, norm = NS.voiceKey(text), direct = index[k + '|' + norm] || index[k + '|' + norm + '.'];
        if (direct)
            return [BASE + direct];
        if (k === 'it') {
            var p = NS.sayParts(norm).map(function (x) { return index['it|' + x]; });
            return p.length > 1 && p.every(Boolean) ? p.map(function (f) { return BASE + f; }) : [];
        } // problemi con i numeri: pezzi di frase e numeri, uno dopo l'altro
        if (norm.indexOf(', ') > 0) {
            var parts = norm.split(', ').map(function (p) { return files(p, lang); });
            if (parts.every(function (p) { return p.length; }))
                return [].concat.apply([], parts);
        }
        return (norm.match(/[a-zà-ÿñ]+(?:['’][a-zà-ÿ]+)?/g) || []).map(function (p) { return index[k + '|' + p]; }).filter(Boolean).map(function (f) { return BASE + f; });
    }
    NS.hasAudio = function (text, lang) { return files(text, lang).length > 0; };
    NS.speakLine = function (text, lang, slow, quiet) {
        if (!text)
            return false;
        if (langKey(lang) !== 'it')
            NS.lastSpoken = [text, lang];
        NS.stopVoice();
        var mine = serial, list = files(text, lang), oops = function () { if (quiet)
            return; if (!deviceVoice(text, lang) && NS.toast)
            NS.toast('Tocca di nuovo 🔊 per ascoltare.'); };
        if (!list.length) {
            oops();
            return false;
        }
        var i = 0;
        (function next() {
            if (mine !== serial)
                return;
            if (i >= list.length) {
                playing = null;
                return;
            }
            var a = getPlayer();
            if (!a) {
                oops();
                return;
            }
            var src = list[i];
            if (typeof NS.audioSource === 'function') { // versione web: i suoni arrivano da un pacchetto per lingua
                var packed = NS.audioSource(src);
                if (packed === null) {
                    NS.audioReady(src).then(function (ok) { if (mine === serial) {
                        if (ok)
                            next();
                        else
                            oops();
                    } });
                    return;
                }
                src = packed;
            }
            playing = a;
            a.onended = function () { if (mine === serial) {
                i++;
                next();
            } };
            a.onerror = function () { if (mine === serial) {
                playing = null;
                oops();
            } };
            a.src = src;
            try {
                a.playbackRate = slow ? .72 : 1;
                if ('preservesPitch' in a)
                    a.preservesPitch = true;
            }
            catch (_e) { }
            try {
                var r = a.play();
                if (r && r.catch)
                    r.catch(function () { if (mine === serial) {
                        playing = null;
                        oops();
                    } });
            }
            catch (_e) {
                oops();
            }
        })();
        return true;
    };
    NS.speakSlow = function () { if (NS.lastSpoken)
        NS.speakLine(NS.lastSpoken[0], NS.lastSpoken[1], true); };
    // Voce guida italiana: legge le istruzioni (solo se la registrazione esiste).
    NS.guide = function (text) { return NS.hasAudio(text, 'it-IT') && NS.speakLine(text, 'it-IT', false, true); };
    // Pulsanti di ascolto nelle domande di lingua.
    NS.listenBtns = function (text, lang, big) {
        var t = NS.jsArg(text);
        return '<div class="listen' + (big ? ' big' : '') + '"><button type="button" class="lsn" onclick="LogicLand.speakLine(\'' + t + '\',\'' + lang + '\')">' + NS.icon.sound + '<span>Ascolta</span></button><button type="button" class="lsn slow" onclick="LogicLand.speakLine(\'' + t + '\',\'' + lang + '\',true)">' + NS.E('🐢') + '<span>Lento</span></button></div>';
    };
})(window.LogicLand);
