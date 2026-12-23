'use strict';
/* v10 — Grafica dell'app: immagini 3D al posto delle emoji (uguali su ogni dispositivo), figure lucide,
   mostriciattoli, paesaggi dei mondi e copertine dei 33 giochi. Tutto in SVG semplice (Android 6). */
(function (NS) {
    /* ===== Immagini 3D ===== */
    var ONE = '(?:[\\u2600-\\u27bf\\u2b00-\\u2bff\\u2300-\\u23ff\\u25aa-\\u25fe\\u3030\\u303d]|\\ud83c[\\udc00-\\udfff]|\\ud83d[\\udc00-\\udfff]|\\ud83e[\\udc00-\\udfff])';
    var RX = new RegExp('(?:\\ud83c[\\udde6-\\uddff]){2}|[0-9#*]\\ufe0f?\\u20e3|' + ONE + '\\ufe0f?(?:\\ud83c[\\udffb-\\udfff])?(?:\\u200d' + ONE + '\\ufe0f?)*', 'g');
    NS.emojiCode = function (ch) {
        var out = [];
        for (var i = 0; i < ch.length; i++) {
            var c = ch.charCodeAt(i);
            if (c >= 0xd800 && c < 0xdc00 && i + 1 < ch.length) {
                c = (c - 0xd800) * 0x400 + (ch.charCodeAt(++i) - 0xdc00) + 0x10000;
            }
            if (c !== 0xfe0f)
                out.push(('000' + c.toString(16)).slice(c < 0x1000 ? -4 : -(c.toString(16).length)));
        }
        return out.join('-');
    };
    NS.hasEmoji = function (ch) { return !!(NS.EMOJI && NS.EMOJI[NS.emojiCode(ch)]); };
    NS.emojiSrc = function (ch) { return 'emoji/' + NS.emojiCode(ch) + '.webp'; };
    NS.E = function (ch, cls) {
        return NS.hasEmoji(ch) ? '<img class="e' + (cls ? ' ' + cls : '') + '" src="' + NS.emojiSrc(ch) + '" alt="' + ch + '" draggable="false">' : '<span class="et' + (cls ? ' ' + cls : '') + '">' + ch + '</span>';
    };
    // Sostituisce le emoji nel testo (non dentro i tag) con le immagini.
    NS.emojify = function (html) {
        return String(html).split(/(<[^>]*>)/).map(function (part, i) { return i % 2 ? part : part.replace(RX, function (m) { return NS.hasEmoji(m) ? NS.E(m) : m; }); }).join('');
    };
    // Solo il testo, senza tag né emoji (per la voce guida).
    NS.plain = function (html) { return String(html).replace(/<[^>]*>/g, ' ').replace(RX, ' ').replace(/\s+/g, ' ').replace(/\s+([?!.,:])/g, '$1').trim(); };
    // Carica un po' alla volta tutte le figure appena l'app è aperta: durante le partite compaiono subito.
    NS.warm = function () {
        var l = Object.keys(NS.EMOJI || {}), keep = NS.warmed = [];
        var i = 0;
        (function go() { for (var k = 0; k < 8 && i < l.length; k++) {
            var im = new Image();
            im.src = 'emoji/' + l[i++] + '.webp';
            keep.push(im);
        } if (i < l.length)
            setTimeout(go, 70); })();
    };
    NS.preload = function (list, done) {
        var left = 0, called = false;
        var end = function () { if (!called) {
            called = true;
            done && done();
        } };
        NS.uniq(list).forEach(function (ch) { if (!NS.hasEmoji(ch))
            return; left++; var im = new Image(); im.onload = im.onerror = function () { if (--left <= 0)
            end(); }; im.src = NS.emojiSrc(ch); });
        if (!left)
            end();
        else
            setTimeout(end, 900);
    };
    /* ===== Colori: chiaro, base, scuro ===== */
    var C = { r: ['#ff8a93', '#ff3d52', '#c2182c', 'rosso'], b: ['#7db8ff', '#2b7fff', '#1553c0', 'blu'], g: ['#6fe0a0', '#1fb765', '#0f7f43', 'verde'], y: ['#ffe680', '#ffc21f', '#d48c00', 'giallo'],
        p: ['#c9a2ff', '#9450f5', '#6128bd', 'viola'], o: ['#ffb877', '#ff7f17', '#c95500', 'arancione'], k: ['#ffb3da', '#ff5fae', '#cc2f7d', 'rosa'], c: ['#8eeaf2', '#14bfd1', '#0a8492', 'azzurro'],
        n: ['#cbb09a', '#9b6a43', '#6b4425', 'marrone'], w: ['#ffffff', '#eef1f8', '#a9b3c9', 'bianco'], x: ['#8d97ad', '#5b6579', '#363e4f', 'grigio'] };
    NS.COL = C;
    NS.colorName = function (c, fem) { var n = C[c][3]; return fem && /o$/.test(n) ? n.replace(/o$/, 'a') : n; };
    function star(n, R, r, cx, cy, rot) { var s = ''; for (var i = 0; i < n * 2; i++) {
        var a = Math.PI * i / n - Math.PI / 2 + (rot || 0), q = i % 2 ? r : R;
        s += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1);
    } return s + 'Z'; }
    function poly(n, R, cx, cy, rot) { var s = ''; for (var i = 0; i < n; i++) {
        var a = 2 * Math.PI * i / n - Math.PI / 2 + (rot || 0);
        s += (i ? 'L' : 'M') + (cx + R * Math.cos(a)).toFixed(1) + ' ' + (cy + R * Math.sin(a)).toFixed(1);
    } return s + 'Z'; }
    var PATHS = {
        circle: 'M50 8A42 42 0 1 1 49.9 8Z',
        square: 'M24 10H76Q90 10 90 24V76Q90 90 76 90H24Q10 90 10 76V24Q10 10 24 10Z',
        rect: 'M16 26H84Q94 26 94 36V64Q94 74 84 74H16Q6 74 6 64V36Q6 26 16 26Z',
        triangle: 'M50 12L92 86H8Z',
        diamond: 'M50 5L90 50L50 95L10 50Z',
        star: star(5, 48, 21, 50, 53),
        pentagon: poly(5, 46, 50, 53),
        hexagon: poly(6, 45, 50, 50),
        heart: 'M50 90C18 66 6 50 6 32C6 17 17 9 28 9C38 9 46 14 50 23C54 14 62 9 72 9C83 9 94 17 94 32C94 50 82 66 50 90Z',
        cross: 'M35 8H65V35H92V65H65V92H35V65H8V35H35Z',
        drop: 'M50 5C64 28 84 44 84 64A34 32 0 0 1 16 64C16 44 36 28 50 5Z',
        moon: 'M62 8A43 43 0 1 0 90 66A36 36 0 0 1 62 8Z',
        flower: 'M50 30A17 17 0 1 1 69 44A17 17 0 1 1 62 67A17 17 0 1 1 38 67A17 17 0 1 1 31 44A17 17 0 1 1 50 30Z',
        arrow: 'M52 12L92 50L52 88V66H10V34H52Z',
        ell: 'M14 10H46V58H88V90H14Z'
    };
    NS.PATHS = PATHS;
    NS.starPath = star;
    NS.polyPath = poly;
    NS.SHAPE_NAME = { circle: 'cerchio', square: 'quadrato', rect: 'rettangolo', triangle: 'triangolo', diamond: 'rombo', star: 'stella', pentagon: 'pentagono', hexagon: 'esagono', heart: 'cuore', cross: 'croce', drop: 'goccia', moon: 'luna', flower: 'fiore', arrow: 'freccia' };
    /* Definizioni condivise (sfumature e motivi): inserite una sola volta nella pagina. */
    NS.artDefs = function () {
        var d = '';
        Object.keys(C).forEach(function (k) { d += '<linearGradient id="gr-' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + C[k][0] + '"/><stop offset=".55" stop-color="' + C[k][1] + '"/><stop offset="1" stop-color="' + C[k][1] + '"/></linearGradient>'; });
        d += '<linearGradient id="gr-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a3"/><stop offset=".5" stop-color="#ffc81f"/><stop offset="1" stop-color="#f29b00"/></linearGradient>';
        d += '<linearGradient id="gr-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0c48c"/><stop offset="1" stop-color="#d49a57"/></linearGradient>';
        d += '<pattern id="pt-stripe" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="16" fill="#fff" fill-opacity=".72"/></pattern>';
        d += '<pattern id="pt-dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="5.6" fill="#fff" fill-opacity=".85"/></pattern>';
        return '<svg id="artDefs" width="0" height="0" style="position:absolute;left:-9px;top:-9px" aria-hidden="true"><defs>' + d + '</defs></svg>';
    };
    /* Figura lucida. o: {rot, pat:'stripe'|'dots', ghost (solo contorno), face, cls, em (dimensione)} */
    NS.shapeInner = function (kind, col, o) {
        o = o || {};
        var p = PATHS[kind], c = C[col] || C.b;
        if (o.ghost)
            return '<path d="' + p + '" fill="' + (o.fill || '#2b2f55') + '" stroke="' + (o.fill || '#2b2f55') + '" stroke-width="5" stroke-linejoin="round"/>';
        var s = '<path d="' + p + '" fill="url(#gr-' + col + ')" stroke="' + c[2] + '" stroke-width="5" stroke-linejoin="round"/>';
        if (o.pat)
            s += '<path d="' + p + '" fill="url(#pt-' + o.pat + ')"/>';
        if (o.face)
            s += face(o.face, kind);
        return s;
    };
    NS.shape = function (kind, col, o) {
        o = o || {};
        return '<svg class="sv' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 100 100"' + (o.em ? ' style="width:' + o.em + 'em;height:' + o.em + 'em"' : '') + '><g' + (o.rot || o.mir ? ' transform="' + (o.rot ? 'rotate(' + o.rot + ' 50 50)' : '') + (o.mir ? ' translate(100 0) scale(-1 1)' : '') + '"' : '') + '>' + NS.shapeInner(kind, col, o) + '</g></svg>';
    };
    function face(f, kind) {
        var y = kind === 'triangle' ? 62 : kind === 'star' ? 52 : 46, m = f === 'sad' ? 'M40 ' + (y + 20) + 'Q50 ' + (y + 12) + ' 60 ' + (y + 20) : 'M39 ' + (y + 12) + 'Q50 ' + (y + 23) + ' 61 ' + (y + 12);
        return '<circle cx="38" cy="' + y + '" r="5" fill="#222a45"/><circle cx="62" cy="' + y + '" r="5" fill="#222a45"/><circle cx="36.5" cy="' + (y - 2) + '" r="1.6" fill="#fff"/><circle cx="60.5" cy="' + (y - 2) + '" r="1.6" fill="#fff"/><path d="' + m + '" fill="none" stroke="#222a45" stroke-width="4" stroke-linecap="round"/>';
    }
    /* ===== Mostriciattoli: a = [corpo, colore, occhi, bocca, testa, disegno] ===== */
    var MB = ['M50 24C78 24 92 44 92 66C92 90 74 102 50 102C26 102 8 90 8 66C8 44 22 24 50 24Z', 'M50 18C70 18 80 32 80 52V84C80 96 72 102 50 102C28 102 20 96 20 84V52C20 32 30 18 50 18Z',
        'M26 28H74Q88 28 88 42V88Q88 102 74 102H26Q12 102 12 88V42Q12 28 26 28Z', 'M50 20C76 20 88 40 88 62V102L75 92L63 102L50 92L37 102L25 92L12 102V62C12 40 24 20 50 20Z'];
    var MC = ['g', 'p', 'o', 'c', 'k', 'y'];
    NS.MON_SIZE = [4, 6, 3, 4, 4, 3];
    NS.MON_FEAT = ['corpo', 'colore', 'occhi', 'bocca', 'testa', 'disegno'];
    NS.monster = function (a, cls) {
        var col = MC[a[1]], c = C[col];
        var s = '';
        // testa
        if (a[4] === 0)
            s += '<path d="M28 32L16 6L42 24Z" fill="#ffe9b8" stroke="' + c[2] + '" stroke-width="4" stroke-linejoin="round"/><path d="M72 32L84 6L58 24Z" fill="#ffe9b8" stroke="' + c[2] + '" stroke-width="4" stroke-linejoin="round"/>';
        else if (a[4] === 1)
            s += '<path d="M36 28Q30 12 24 10M64 28Q70 12 76 10" fill="none" stroke="' + c[2] + '" stroke-width="5" stroke-linecap="round"/><circle cx="23" cy="9" r="7" fill="#ff4d6a" stroke="#b3203a" stroke-width="3"/><circle cx="77" cy="9" r="7" fill="#ff4d6a" stroke="#b3203a" stroke-width="3"/>';
        else if (a[4] === 2)
            s += '<circle cx="22" cy="28" r="13" fill="' + c[1] + '" stroke="' + c[2] + '" stroke-width="5"/><circle cx="78" cy="28" r="13" fill="' + c[1] + '" stroke="' + c[2] + '" stroke-width="5"/><circle cx="22" cy="28" r="5.5" fill="' + c[0] + '"/><circle cx="78" cy="28" r="5.5" fill="' + c[0] + '"/>';
        else
            s += '<path d="M32 28L36 8L46 20L51 3L57 20L67 8L68 28Z" fill="' + c[2] + '" stroke="' + c[2] + '" stroke-width="4" stroke-linejoin="round"/>';
        s += '<path d="M30 100V110M70 100V110" stroke="' + c[2] + '" stroke-width="11" stroke-linecap="round"/>';
        s += '<path d="' + MB[a[0]] + '" fill="url(#gr-' + col + ')" stroke="' + c[2] + '" stroke-width="5" stroke-linejoin="round"/>';
        // disegno sul corpo
        if (a[5] === 1)
            s += '<circle cx="27" cy="82" r="6" fill="' + c[2] + '" fill-opacity=".55"/><circle cx="73" cy="84" r="7" fill="' + c[2] + '" fill-opacity=".55"/><circle cx="44" cy="92" r="5" fill="' + c[2] + '" fill-opacity=".55"/><circle cx="60" cy="90" r="4" fill="' + c[2] + '" fill-opacity=".55"/>';
        else if (a[5] === 2)
            s += '<path d="M24 84Q50 94 76 84M29 94Q50 101 71 94" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round"/>';
        // occhi
        var eye = function (x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="' + c[2] + '" stroke-width="3"/><circle cx="' + x + '" cy="' + (y + 1) + '" r="' + (r * .48) + '" fill="#1f2542"/><circle cx="' + (x - r * .2) + '" cy="' + (y - r * .2) + '" r="' + (r * .17) + '" fill="#fff"/>'; };
        s += a[2] === 0 ? eye(50, 48, 15) : a[2] === 1 ? eye(36, 49, 11) + eye(64, 49, 11) : eye(29, 52, 8.5) + eye(50, 45, 8.5) + eye(71, 52, 8.5);
        // bocca
        s += a[3] === 0 ? '<path d="M36 70Q50 82 64 70" fill="none" stroke="#1f2542" stroke-width="5" stroke-linecap="round"/>' :
            a[3] === 1 ? '<path d="M34 68H66Q64 84 50 84Q36 84 34 68Z" fill="#7a1230" stroke="#1f2542" stroke-width="3.5" stroke-linejoin="round"/><path d="M42 69H50V76H42Z" fill="#fff"/>' :
                a[3] === 2 ? '<circle cx="50" cy="74" r="7" fill="#7a1230" stroke="#1f2542" stroke-width="3.5"/>' :
                    '<path d="M35 74L42 69L50 76L58 69L65 74" fill="none" stroke="#1f2542" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>';
        return '<svg class="mon' + (cls ? ' ' + cls : '') + '" viewBox="0 -2 100 118">' + s + '</svg>';
    };
    /* ===== Icone dell'interfaccia ===== */
    var ico = function (body, vb) { return '<svg class="ico" viewBox="' + (vb || '0 0 24 24') + '">' + body + '</svg>'; };
    var L = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
    NS.icon = {
        back: ico('<path d="M15 5L8 12L15 19" ' + L + '/>'), next: ico('<path d="M9 5L16 12L9 19" ' + L + '/>'),
        close: ico('<path d="M6 6L18 18M18 6L6 18" ' + L + '/>'), retry: ico('<path d="M19 12A7 7 0 1 1 16.5 6.6M17 2.5V7H12.5" ' + L + '/>'),
        undo: ico('<path d="M9 5L4 10L9 15M4.5 10H14A5 5 0 0 1 14 20H10" ' + L + '/>'), play: ico('<path d="M8 5L19 12L8 19Z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>'),
        pause: ico('<path d="M8.5 5V19M15.5 5V19" ' + L + '/>'), left: ico('<path d="M14 5L7 12L14 19" ' + L + '/>'), right: ico('<path d="M10 5L17 12L10 19" ' + L + '/>'), down: ico('<path d="M5 9L12 16L19 9" ' + L + '/>'), up: ico('<path d="M5 15L12 8L19 15" ' + L + '/>'),
        drop: ico('<path d="M5 4L12 11L19 4M5 12L12 19L19 12" ' + L + '/>'), turn: ico('<path d="M5 13A7 7 0 1 0 8 6.5M9 2.5L7.5 6.8L12 8" ' + L + '/>'),
        ok: ico('<path d="M5 13L10 18L19 7" ' + L + '/>'), sound: ico('<path d="M4 9.5H8L13 5V19L8 14.5H4Z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 9A4.4 4.4 0 0 1 16 15M18.6 6.4A8 8 0 0 1 18.6 17.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
        lock: ico('<rect x="5" y="10.5" width="14" height="10" rx="3" fill="currentColor"/><path d="M8 10.5V8A4 4 0 0 1 16 8V10.5" fill="none" stroke="currentColor" stroke-width="2.6"/>'),
        erase: ico('<path d="M9 6H20V18H9L3.5 12Z" ' + L + ' style="stroke-width:2.2"/><path d="M12 9.5L16.5 14.5M16.5 9.5L12 14.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>')
    };
    var SP = star(5, 11, 5, 12, 12.6);
    NS.star = function (on, cls) { return '<svg class="st' + (on ? ' on' : '') + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24"><path d="' + SP + '" fill="' + (on ? 'url(#gr-gold)' : '#fff') + '" fill-opacity="' + (on ? 1 : .55) + '" stroke="' + (on ? '#d98200' : '#8f97b8') + '" stroke-opacity="' + (on ? 1 : .55) + '" stroke-width="1.7" stroke-linejoin="round"/></svg>'; };
    NS.stars = function (n, cls) { return '<span class="stars' + (cls ? ' ' + cls : '') + '">' + [0, 1, 2].map(function (i) { return NS.star(i < n); }).join('') + '</span>'; };
    NS.heart = function (on) { return '<svg class="ht' + (on ? ' on' : '') + '" viewBox="0 0 100 100"><path d="' + PATHS.heart + '" fill="' + (on ? 'url(#gr-r)' : '#fff') + '" fill-opacity="' + (on ? 1 : .35) + '" stroke="' + (on ? '#b0152a' : '#fff') + '" stroke-width="7"/>' + (on ? '<ellipse cx="30" cy="28" rx="10" ry="7" fill="#fff" fill-opacity=".6" transform="rotate(-35 30 28)"/>' : '') + '</svg>'; };
    /* ===== Paesaggi dei mondi (400×800, ancorati in basso) ===== */
    var cloud = function (x, y, s, o) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M20 40A18 18 0 0 1 24 6A24 24 0 0 1 68 2A20 20 0 0 1 96 40Z" fill="#fff" fill-opacity="' + (o || .8) + '"/>'; };
    var pine = function (x, y, s, f) { return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 -90L26 -44H14L34 -8H-34L-14 -44H-26ZM-6 -8H6V8H-6Z" fill="' + f + '"/>'; };
    var dots = function (n, seed, f) { var s = '', v = seed; for (var i = 0; i < n; i++) {
        v = (v * 9301 + 49297) % 233280;
        var x = v / 233280 * 400;
        v = (v * 9301 + 49297) % 233280;
        var y = v / 233280 * 640;
        s += '<circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + (i % 4 ? 1.4 : 2.4) + '" fill="' + f + '" fill-opacity="' + (.35 + (i % 5) * .13).toFixed(2) + '"/>';
    } return s; };
    var SKY = { math: ['#5cc4ff', '#c9f0ff'], logic: ['#4a2f9c', '#b07bff'], visual: ['#17c3d6', '#0a6fb0'], brain: ['#17154a', '#5a35ab'], english: ['#5a7be0', '#ffc59a'], spanish: ['#ff9a56', '#ffe08a'], arcade: ['#ff6fb8', '#ffc6e3'], home: ['#6f63ff', '#ffb0dc'] };
    NS.SKY = SKY;
    // il colore più in basso di ogni paesaggio (sull'app Android continua nella barra di navigazione)
    NS.GROUND = { math: '#36a84b', logic: '#372179', visual: '#d9b06a', brain: '#5c40b8', english: '#4f67c9', spanish: '#f3d08c', arcade: '#ff9ccd', home: '#ffb0dc' };
    var LAND = {
        math: cloud(30, 90, 1, .9) + cloud(250, 170, .8, .75) + cloud(150, 300, .6, .6) + '<circle class="orb" cx="256" cy="58" r="36" fill="#ffe26b"/><path d="M0 640Q100 560 210 620T400 590V800H0Z" fill="#8fdd6a"/><path d="M0 700Q120 630 240 690T400 660V800H0Z" fill="#5cc653"/><path d="M0 760Q140 710 260 750T400 735V800H0Z" fill="#36a84b"/>' + pine(48, 668, .6, '#2f9a4a') + pine(356, 664, .7, '#2f9a4a'),
        logic: dots(34, 7, '#fff') + '<g class="orb"><circle cx="320" cy="110" r="46" fill="#ffe9a8"/><circle cx="302" cy="98" r="40" fill="#5a3bb0"/></g><path d="M0 620Q90 560 200 610T400 580V800H0Z" fill="#6b47c9"/>' + pine(30, 660, 1.1, '#4a2f9c') + pine(110, 675, .9, '#53359f') + pine(300, 668, 1.05, '#4a2f9c') + pine(375, 680, 1.25, '#432a90') + '<path d="M0 700Q120 650 230 690T400 675V800H0Z" fill="#4a2f9c"/><path d="M0 765Q150 725 260 755T400 745V800H0Z" fill="#372179"/>',
        visual: '<path d="M60 0L120 0L40 800H-60ZM210 0L250 0L200 800H120ZM340 0L400 0V300L330 800H260Z" fill="#fff" fill-opacity=".08"/>' + [[60, 520, 7], [82, 440, 4], [330, 360, 6], [350, 300, 3.5], [200, 240, 5], [120, 180, 3], [290, 560, 5]].map(function (b) { return '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#fff" fill-opacity=".45"/>'; }).join('') + '<path d="M0 720Q100 690 200 715T400 700V800H0Z" fill="#e9c98a"/><path d="M0 765Q130 735 260 760T400 750V800H0Z" fill="#d9b06a"/><path d="M40 730Q20 690 44 660Q26 630 48 600M64 735Q86 700 62 676" fill="none" stroke="#1fb765" stroke-width="12" stroke-linecap="round"/><path d="M345 730V676M345 700Q322 694 322 670M345 712Q370 704 370 680" fill="none" stroke="#ff6b81" stroke-width="13" stroke-linecap="round"/>',
        brain: dots(70, 3, '#fff') + '<g class="orb"><circle cx="322" cy="120" r="44" fill="#ff9d5c"/><ellipse cx="322" cy="122" rx="74" ry="13" fill="none" stroke="#ffd9a0" stroke-width="7" transform="rotate(-18 322 122)"/></g><circle cx="60" cy="230" r="20" fill="#56d4e8"/><circle cx="54" cy="224" r="6" fill="#2ba7c0"/><path d="M0 725Q110 680 210 712T400 695V800H0Z" fill="#7a5cd6"/><path d="M0 768Q150 735 270 760T400 748V800H0Z" fill="#5c40b8"/><ellipse cx="90" cy="752" rx="26" ry="7" fill="#4a3199"/><ellipse cx="300" cy="736" rx="20" ry="5" fill="#5b41b5"/>',
        english: cloud(40, 120, .9, .6) + cloud(250, 220, .7, .5) + '<g fill="#3c4a8c"><path d="M40 800V640H76V800ZM84 800V670H130V800ZM300 800V650H352V800ZM352 800V690H400V800Z"/><path d="M196 800V520H236V800ZM190 520H242L236 500H196ZM204 500L216 455L228 500Z"/></g><circle cx="216" cy="546" r="14" fill="#fff4c9"/><path d="M216 546V537M216 546H223" stroke="#3c4a8c" stroke-width="3" stroke-linecap="round"/><path d="M0 730H400V800H0Z" fill="#2c3874"/><g fill="#ffd98a"><path d="M48 660H56V670H48ZM60 660H68V670H60ZM48 684H56V694H48ZM96 690H104V700H96ZM112 690H120V700H112ZM310 672H318V682H310ZM330 672H338V682H330ZM310 700H318V710H310Z"/></g><path d="M0 768Q100 758 200 768T400 768V800H0Z" fill="#4f67c9"/>',
        spanish: '<circle cx="200" cy="600" r="110" fill="#fff3b8" fill-opacity=".9"/><circle cx="200" cy="600" r="80" fill="#ffd34d"/><path d="M0 650H400V800H0Z" fill="#2aa7c9"/><path d="M130 668H270M110 690H290M140 712H260" stroke="#ffe9a0" stroke-width="7" stroke-linecap="round" stroke-opacity=".8"/><path d="M0 750Q120 715 240 745T400 735V800H0Z" fill="#f3d08c"/><path d="M52 760Q58 690 78 640" fill="none" stroke="#9b6a43" stroke-width="11" stroke-linecap="round"/><path d="M78 640Q40 610 14 632Q48 628 78 640Q60 596 26 590Q64 606 78 640Q92 596 126 594Q92 612 78 640Q114 616 138 640Q108 632 78 640Z" fill="#1f9d55" stroke="#1f9d55" stroke-width="5" stroke-linejoin="round"/>',
        arcade: cloud(20, 110, .8, .7) + cloud(270, 60, .9, .7) + '<g fill="none" stroke="#fff" stroke-opacity=".75"><circle cx="300" cy="560" r="86" stroke-width="7"/><path d="M300 474V646M214 560H386M239 499L361 621M361 499L239 621" stroke-width="4"/><path d="M300 560L262 740M300 560L338 740" stroke-width="8"/></g>' + [[300, 474, '#ffd23f'], [386, 560, '#5ce1e6'], [300, 646, '#ff5d73'], [214, 560, '#9b6bff'], [239, 499, '#7ee081'], [361, 621, '#ffa552'], [361, 499, '#ff8fd1'], [239, 621, '#6fb1ff']].map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="13" fill="' + c[2] + '"/>'; }).join('') + '<path d="M40 740V660L96 616L152 660V740Z" fill="#fff"/><path d="M40 660L96 616L152 660Z" fill="#e0399b"/><path d="M62 740V664H80V740ZM112 740V664H130V740Z" fill="#ff8fc7"/><path d="M0 732Q120 705 240 728T400 720V800H0Z" fill="#c4418f"/><path d="M0 770Q140 745 270 765T400 758V800H0Z" fill="#9d2c74"/>',
        home: cloud(24, 120, 1, .55) + cloud(240, 60, .8, .5) + cloud(160, 260, .6, .35) + '<path d="M-20 800A220 220 0 0 1 420 800" fill="none" stroke="#ff6b81" stroke-opacity=".5" stroke-width="22"/><path d="M2 800A198 198 0 0 1 398 800" fill="none" stroke="#ffd24d" stroke-opacity=".5" stroke-width="22"/><path d="M24 800A176 176 0 0 1 376 800" fill="none" stroke="#6ee08c" stroke-opacity=".5" stroke-width="22"/><path d="M46 800A154 154 0 0 1 354 800" fill="none" stroke="#6fb7ff" stroke-opacity=".5" stroke-width="22"/>'
    };
    NS.scene = function (world) {
        var k = SKY[world] || SKY.home, id = 'sky-' + world;
        return '<svg class="scene" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + k[0] + '"/><stop offset="1" stop-color="' + k[1] + '"/></linearGradient></defs><rect width="400" height="800" fill="url(#' + id + ')"/>' + (LAND[world] || LAND.home) + '</svg>';
    };
    /* ===== Copertine 160×112: e = immagine 3D, t = testo, s = figura, r = riquadro, h = SVG libero ===== */
    var e = function (ch, x, y, s, r) { return '<image xlink:href="' + NS.emojiSrc(ch) + '" x="' + (x - s / 2) + '" y="' + (y - s / 2) + '" width="' + s + '" height="' + s + '"' + (r ? ' transform="rotate(' + r + ' ' + x + ' ' + y + ')"' : '') + '/>'; };
    var t = function (v, x, y, s, f, w) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" fill="' + (f || '#2b2f55') + '" text-anchor="middle" font-weight="600"' + (w ? ' stroke="#fff" stroke-width="' + w + '" paint-order="stroke" stroke-linejoin="round"' : '') + '>' + v + '</text>'; };
    var s = function (k, c, x, y, z, r, o) { return '<g transform="translate(' + (x - z / 2) + ' ' + (y - z / 2) + ') scale(' + z / 100 + ')' + (r ? ' rotate(' + r + ' 50 50)' : '') + '">' + NS.shapeInner(k, c, o) + '</g>'; };
    var r = function (x, y, w, h, rx, f, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rx + '" fill="' + f + '"' + (o || '') + '/>'; };
    var tile = function (x, y, w, f, b) { return r(x, y + 3, w, w, w * .2, b || 'rgba(0,0,0,.22)') + r(x, y, w, w, w * .2, f || '#fff'); };
    var wood = function (x, y, w, h) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="5" fill="url(#gr-wood)" stroke="#a56a2c" stroke-width="2.5"/>'; };
    var card = function (x, y, w, h, rot, inner, f) { return '<g transform="rotate(' + rot + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + r(x, y + 3, w, h, 7, 'rgba(0,0,0,.25)') + r(x, y, w, h, 7, f || '#fff') + inner + '</g>'; };
    var piece = function (x, y, z, c, crown) { return '<ellipse cx="' + x + '" cy="' + (y + z * .12) + '" rx="' + z / 2 + '" ry="' + z * .42 + '" fill="' + c[1] + '"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + z / 2 + '" ry="' + z * .42 + '" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="2"/><ellipse cx="' + x + '" cy="' + y + '" rx="' + z * .31 + '" ry="' + z * .25 + '" fill="none" stroke="' + c[1] + '" stroke-width="2"/>' + (crown ? '<path transform="translate(' + (x - z * .27) + ' ' + (y - z * .24) + ') scale(' + z * .027 + ')" d="M1 17V3L6 8L10 0L14 8L19 3V17Z" fill="#ffc81f" stroke="#b97700" stroke-width="1.5" stroke-linejoin="round"/>' : ''); };
    var board = function (x, y, c, n, m, A, B, F) { var q = ''; for (var j = 0; j < m; j++)
        for (var i = 0; i < n; i++)
            q += r(x + i * c, y + j * c, c, c, 0, (i + j) % 2 ? B : A); return r(x - 4, y - 4, n * c + 8, m * c + 8, 6, F || '#7c4517') + q; };
    var tube = function (x, y, cols) { var q = r(x, y, 22, 70, 11, '#ffffff', ' fill-opacity=".45"'); cols.forEach(function (c, i) { q += i ? r(x + 3, y + 66 - 15 * (i + 1), 16, 15, 0, C[c][1]) : '<path d="M' + (x + 3) + ' ' + (y + 51) + 'H' + (x + 19) + 'V' + (y + 58) + 'A8 8 0 0 1 ' + (x + 3) + ' ' + (y + 58) + 'Z" fill="' + C[c][1] + '"/>'; }); return q + '<rect x="' + x + '" y="' + y + '" width="22" height="70" rx="11" fill="none" stroke="#fff" stroke-width="3"/>'; };
    var COVER = {
        1: function () { return r(0, 86, 160, 5, 0, '#7a4a21') + [[8, '7', 'r'], [56, '9', 'y'], [104, '?', 'b']].map(function (w) { return r(w[0], 44, 42, 34, 7, C[w[2]][1], ' stroke="' + C[w[2]][2] + '" stroke-width="3"') + t(w[1], w[0] + 21, 70, 25, '#fff') + '<circle cx="' + (w[0] + 11) + '" cy="82" r="7" fill="#2b2f55"/><circle cx="' + (w[0] + 31) + '" cy="82" r="7" fill="#2b2f55"/>'; }).join('') + e('🐰', 29, 30, 32) + e('🐱', 77, 30, 32) + e('🦊', 125, 30, 32); },
        5: function () { var v = ['🐱', '🐶', '🐸', '', '🐸', '', '🐱', '🐶', '', '🐱', '', '🐸', '🐶', '🐸', '', '🐱']; var q = r(31, 8, 98, 98, 10, '#fff'); for (var i = 0; i < 16; i++) {
            var x = 36 + (i % 4) * 23, y = 13 + Math.floor(i / 4) * 23;
            q += r(x, y, 20, 20, 5, (Math.floor(i / 8) + Math.floor((i % 4) / 2)) % 2 ? '#dff3ff' : '#fff0cf');
            if (v[i])
                q += e(v[i], x + 10, y + 10, 17);
            else
                q += t('?', x + 10, y + 16, 16, '#ff7f17');
        } return q; },
        7: function () { return [[30, 34], [62, 34], [94, 34], [30, 76], [94, 76]].map(function (p) { return e('🐥', p[0], p[1], 34); }).join('') + '<circle cx="78" cy="76" r="0"/>' + e('🐸', 62, 76, 34) + '<circle cx="62" cy="76" r="22" fill="none" stroke="#ff3d52" stroke-width="5" stroke-dasharray="9 6"/>' + e('🔎', 128, 74, 56, 0); },
        8: function () { return '<path d="M0 54Q40 78 80 56T160 56" fill="none" stroke="#fff" stroke-width="5" stroke-opacity=".8"/>' + s('circle', 'r', 18, 60, 28) + s('square', 'y', 49, 66, 26) + s('circle', 'r', 80, 58, 28) + s('square', 'y', 111, 50, 26) + '<circle cx="142" cy="54" r="15" fill="#fff"/>' + t('?', 142, 62, 24, '#9450f5'); },
        9: function () { var q = r(26, 6, 108, 100, 12, '#fff'); var k = ['circle', 'square', 'triangle'], c = ['r', 'b', 'g']; for (var j = 0; j < 3; j++)
            for (var i = 0; i < 3; i++) {
                var x = 46 + i * 34, y = 24 + j * 32;
                q += r(x - 14, y - 13, 28, 27, 6, '#eef1ff');
                q += i === 2 && j === 2 ? t('?', x, y + 10, 24, '#9450f5') : s(k[i], c[j], x, y, 21);
            } return q; },
        11: function () { return s('triangle', 'r', 34, 34, 42) + s('circle', 'b', 80, 34, 40) + s('square', 'y', 126, 34, 38) + s('rect', 'g', 46, 82, 54, 0, { pat: 'stripe' }) + s('square', 'p', 96, 82, 28, 0, { pat: 'dots' }) + s('triangle', 'b', 130, 84, 30); },
        14: function () { return card(12, 26, 38, 52, -10, e('🍓', 31, 52, 30)) + card(54, 18, 38, 52, -2, t('?', 73, 56, 32, '#fff'), '#9450f5') + card(96, 22, 38, 52, 6, e('🚀', 115, 48, 30)) + card(112, 50, 34, 46, 14, t('?', 129, 83, 28, '#fff'), '#ff5fae') + card(24, 60, 34, 42, 6, e('⭐', 41, 81, 26)); },
        16: function () { return card(14, 18, 62, 74, -5, e('🐱', 45, 52, 48)) + r(86, 30, 62, 24, 12, '#fff') + t('cat', 117, 48, 19) + r(86, 62, 62, 24, 12, '#ffd9d9') + t('dog', 117, 80, 19, '#c2182c') + '<path d="M76 46H86" stroke="#ffc21f" stroke-width="5" stroke-linecap="round"/>'; },
        31: function () { return [[26, 30], [60, 26], [94, 30], [42, 60], [78, 58], [24, 88], [60, 90]].map(function (p, i) { return e(i === 4 ? '🍐' : '🍎', p[0], p[1], 30); }).join('') + '<circle cx="126" cy="66" r="27" fill="#fff"/><circle cx="126" cy="66" r="27" fill="none" stroke="#1fb765" stroke-width="5"/>' + t('6', 126, 79, 37, '#1fb765'); },
        32: function () { return e('🐘', 44, 56, 68) + '<g transform="translate(116 56)"><path d="M-30 26V-2Q-30 -26 -4 -26Q8 -30 20 -20Q32 -18 30 2Q34 14 26 18Q22 14 24 6Q14 10 12 8V26H0V14H-14V26Z" fill="#2b2f55"/></g>' + t('?', 116, 62, 24, '#fff'); },
        33: function () { var m = function (a, x, y, z) { return '<svg x="' + (x - z / 2) + '" y="' + (y - z * .59) + '" width="' + z + '" height="' + z * 1.18 + '" viewBox="0 -2 100 118">' + NS.monster(a).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>'; }; return m([0, 0, 1, 0, 1, 1], 36, 58, 56) + m([2, 1, 0, 1, 0, 0], 80, 66, 44) + m([0, 0, 1, 0, 1, 1], 124, 58, 56); },
        34: function () { return e('🐶', 36, 58, 54) + r(66, 14, 84, 32, 10, '#fff') + t('dog', 108, 38, 24) + tile(70, 62, 22, '#ffd24d') + t('D', 81, 79, 18) + tile(97, 62, 22, '#8eeaf2') + t('O', 108, 79, 18) + tile(124, 62, 22, '#ffb3da') + t('G', 135, 79, 18); },
        40: function () { return e('🧺', 34, 66, 52) + e('🍎', 24, 46, 20) + e('🍎', 42, 44, 20) + t('+', 68, 68, 32, '#fff') + e('🧺', 98, 66, 52) + e('🍎', 90, 46, 20) + e('🍎', 108, 44, 20) + e('🍎', 99, 36, 20) + t('= ?', 140, 68, 26, '#fff'); },
        41: function () { return '<path d="M80 96V30M58 98H102M26 38H134" stroke="#7a4a21" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M8 66H46L38 80H16ZM114 66H152L144 80H122Z" fill="#ffc21f"/><path d="M27 38L10 66M27 38L44 66M133 38L116 66M133 38L150 66" stroke="#7a4a21" stroke-width="2.5"/>' + e('🍌', 20, 54, 26) + e('🍒', 36, 54, 24) + t('7', 133, 62, 26, '#fff'); },
        42: function () { return [[62, 8, '?', '#ffc21f'], [42, 40, '7', '#7db8ff'], [82, 40, '9', '#7db8ff'], [22, 72, '3', '#6fe0a0'], [62, 72, '4', '#6fe0a0'], [102, 72, '5', '#6fe0a0']].map(function (b) { return r(b[0], b[1] + 3, 36, 28, 7, 'rgba(0,0,0,.22)') + r(b[0], b[1], 36, 28, 7, b[3]) + t(b[2], b[0] + 18, b[1] + 22, 21); }).join(''); },
        51: function () { var q = r(30, 4, 100, 104, 8, '#1b1e44'); [['c', 0, 3, 4, 1], ['r', 4, 3, 2, 1], ['g', 0, 2, 2, 1], ['y', 4, 2, 2, 2], ['p', 2, 0, 3, 1], ['p', 3, 1, 1, 1], ['b', 1, 4, 5, 1], ['o', 0, 4, 1, 1]].forEach(function (b) { for (var i = 0; i < b[3]; i++)
            for (var j = 0; j < (b[4] > 1 && b[0] === 'y' ? 1 : b[4]); j++) {
                var x = 34 + (b[1] + i) * 15.4, y = 22 + (b[2] + j) * 16;
                if (x < 122)
                    q += r(x, y, 14.4, 14.4, 3, 'url(#gr-' + b[0] + ')', ' stroke="' + C[b[0]][2] + '" stroke-width="1.5"');
            } }); return q; },
        52: function () { return r(108, -6, 20, 42, 4, C.r[1], ' stroke="' + C.r[2] + '" stroke-width="3"') + r(104, 30, 28, 9, 4, C.r[0], ' stroke="' + C.r[2] + '" stroke-width="3"') + r(108, 84, 20, 40, 4, C.r[1], ' stroke="' + C.r[2] + '" stroke-width="3"') + r(104, 77, 28, 9, 4, C.r[0], ' stroke="' + C.r[2] + '" stroke-width="3"') + e('⭐', 146, 58, 22) + '<path d="M22 62H36M14 74H34M20 50H34" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M64 36C84 34 94 48 92 62C92 78 78 86 64 84C48 86 38 74 40 60C40 46 50 36 64 36Z" fill="url(#gr-p)" stroke="#6128bd" stroke-width="4"/><circle cx="60" cy="54" r="6" fill="#fff"/><circle cx="76" cy="54" r="6" fill="#fff"/><circle cx="62" cy="55" r="3" fill="#1f2542"/><circle cx="78" cy="55" r="3" fill="#1f2542"/><path d="M58 69Q68 78 78 69" fill="none" stroke="#1f2542" stroke-width="3.5" stroke-linecap="round"/>'; },
        53: function () { return r(26, 6, 108, 100, 10, '#8a5526') + r(32, 12, 96, 88, 6, '#f7e2bd') + wood(35, 15, 22, 44) + wood(82, 15, 44, 20) + wood(60, 64, 20, 33) + '<rect x="84" y="72" width="42" height="20" rx="5" fill="url(#gr-gold)" stroke="#b97700" stroke-width="2.5"/><g transform="translate(105 82) scale(.3)"><circle cx="-19" r="14" fill="none" stroke="#7d4b00" stroke-width="9"/><path d="M-5 0H32M20 0V14M31 0V12" fill="none" stroke="#7d4b00" stroke-width="9" stroke-linecap="round"/></g><rect x="59" y="40" width="44" height="20" rx="5" fill="url(#gr-r)" stroke="#9c1020" stroke-width="2.5"/><circle cx="84" cy="48.5" r="4" fill="#fff"/><circle cx="94" cy="48.5" r="4" fill="#fff"/><circle cx="85.2" cy="49" r="2" fill="#2b1230"/><circle cx="95.2" cy="49" r="2" fill="#2b1230"/><path d="M85 54.5Q89 58 93 54.5" fill="none" stroke="#5a0714" stroke-width="1.8" stroke-linecap="round"/><path d="M108 50H152M142 40L153 50L142 60" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'; },
        54: function () { return r(30, 6, 100, 100, 12, '#1b1e44') + '<path d="M48 26H92V48H70V88" fill="none" stroke="' + C.r[1] + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M48 48V88" stroke="' + C.b[1] + '" stroke-width="11" stroke-linecap="round"/><path d="M114 26V88H92V70" fill="none" stroke="' + C.y[1] + '" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>' + [[48, 26, 'r'], [70, 88, 'r'], [48, 48, 'b'], [48, 88, 'b'], [114, 26, 'y'], [92, 70, 'y']].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="9.5" fill="url(#gr-' + p[2] + ')" stroke="#fff" stroke-width="2"/>'; }).join(''); },
        55: function () { return tube(26, 26, ['r', 'b', 'y']) + tube(60, 26, ['b', 'b', 'b', 'b']) + tube(94, 26, ['y', 'r']) + '<g transform="rotate(38 138 40)">' + tube(124, 4, ['p', 'p']) + '</g>'; },
        56: function () { return board(20, 14, 20, 6, 4, '#f6e2bb', '#a8683a') + piece(50, 24, 17, ['#fff6e2', '#c9a873']) + piece(90, 24, 17, ['#fff6e2', '#c9a873']) + piece(70, 44, 17, ['#5d6390', '#1f2342']) + piece(110, 44, 17, ['#5d6390', '#1f2342']) + piece(90, 64, 19, ['#fff6e2', '#c9a873'], 1) + piece(30, 84, 17, ['#5d6390', '#1f2342']); },
        57: function () { return board(20, 14, 20, 6, 4, '#eef3f7', '#7d9fc0', '#33506b') + NS.chessPiece('n', 'w', 42, 22, 52) + NS.chessPiece('q', 'b', 88, 18, 54); },
        60: function () { return card(14, 18, 62, 74, -5, e('🐟', 45, 52, 48)) + r(84, 30, 66, 24, 12, '#fff') + t('el pez', 117, 48, 18) + r(84, 62, 66, 24, 12, '#fff3c4') + t('el sol', 117, 80, 18, '#c95500'); },
        61: function () { return '<path d="M16 14H144Q152 14 152 22V58Q152 66 144 66H64L44 84V66H16Q8 66 8 58V22Q8 14 16 14Z" fill="#fff"/>' + t('¡Hola, amigo!', 80, 47, 20, '#c2182c') + e('💃', 122, 86, 44) + e('🎸', 26, 90, 34); },
        70: function () { var q = r(30, 6, 100, 100, 12, '#1d2150'); var on = [1, 5, 6, 10, 12]; for (var i = 0; i < 16; i++) {
            var x = 36 + (i % 4) * 22.6, y = 12 + Math.floor(i / 4) * 22.6, l = on.indexOf(i) >= 0;
            q += r(x, y, 19.6, 19.6, 5, l ? '#ffe066' : '#3b4290') + (l ? '<circle cx="' + (x + 9.8) + '" cy="' + (y + 9.8) + '" r="5" fill="#fff8d6"/>' : '');
        } return q; },
        71: function () { return card(14, 28, 44, 58, -8, s('star', 'y', 36, 57, 34)) + card(58, 22, 44, 58, 0, s('star', 'y', 80, 51, 34)) + card(104, 28, 44, 58, 8, t('?', 126, 68, 38, '#fff'), '#9450f5'); },
        72: function () { return '<path d="M18 24H142Q152 24 152 34V62Q152 72 142 72H18Q8 72 8 62V34Q8 24 18 24Z" fill="#fff"/>' + t('ROSSO', 80, 60, 34, C.b[1]) + [['r', 34], ['b', 64], ['g', 94], ['y', 124]].map(function (b) { return '<circle cx="' + b[1] + '" cy="92" r="12" fill="url(#gr-' + b[0] + ')" stroke="#fff" stroke-width="3"/>'; }).join(''); },
        73: function () { return [[34, '8', 0], [62, '+5', 1], [90, '−3', 2]].map(function (b) { return r(b[0] - 28 + 4, 28 + b[2] * 4, 50, 38, 9, '#fff', ' fill-opacity="' + (.45 + .27 * b[2]) + '"') + t(b[1], b[0] + 1, 55 + b[2] * 4, 24); }).join('') + e('⚡', 132, 46, 52); },
        74: function () { return [[30, 34, '1'], [78, 24, ''], [128, 38, '2'], [50, 80, ''], [102, 84, '3']].map(function (p) { return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="22" ry="13" fill="' + (p[2] ? '#6fe0a0' : '#1f9d6a') + '" stroke="#0f7f43" stroke-width="3"/>' + (p[2] && p[2] !== '3' ? t(p[2], p[0], p[1] + 7, 18, '#0f5f33') : ''); }).join('') + e('🐸', 102, 66, 38); },
        75: function () { return [19, 49, 111, 141].map(function (x) { return e('🐟', x, 58, 29); }).join('') + '<circle cx="80" cy="58" r="19" fill="#fff" fill-opacity=".22" stroke="#ffc21f" stroke-width="4.5"/><g transform="translate(160 0) scale(-1 1)">' + e('🐟', 80, 58, 29) + '</g>' + t('?', 80, 28, 22, '#fff'); },
        76: function () { var f = function (x, y, ro, c, m) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ro + ')' + (m ? ' scale(-1 1)' : '') + '">' + [[-14, -14], [-14, 0], [0, 0], [0, 14]].map(function (p) { return r(p[0] - 7, p[1] - 7, 14, 14, 3, 'url(#gr-' + c + ')', ' stroke="' + C[c][2] + '" stroke-width="2"'); }).join('') + '</g>'; }; return f(42, 56, 0, 'o') + f(120, 56, 90, 'o') + '<path d="M64 36Q82 18 100 34M101 21V35H87" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'; },
        77: function () { return e('🧸', 30, 34, 34) + e('🚗', 80, 30, 34) + e('🎁', 130, 34, 34) + e('🍩', 46, 78, 34) + '<circle cx="104" cy="72" r="21" fill="#fff" fill-opacity=".92"/>' + e('🦋', 104, 72, 32) + r(76, 91, 56, 16, 8, '#ff3d52') + t('NUOVO!', 104, 103, 11, '#fff'); },
        78: function () { return '<path d="M80 100V34M54 102H106M24 28L136 46" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M4 54H46L38 70H12ZM114 72H156L148 88H122Z" fill="#ffc21f"/>' + t('3 + 4', 25, 52, 15, '#fff') + t('9', 135, 68, 22, '#fff'); }
    };
    var CW = { math: ['#7ad3ff', '#c4f0ff'], logic: ['#6a45cc', '#b993ff'], visual: ['#19c3d6', '#1489c4'], brain: ['#2a2670', '#6a43c4'], english: ['#ff7d86', '#ffc1a8'], spanish: ['#ff9838', '#ffd76e'], arcade: ['#ff66b3', '#ffb0d9'] };
    NS.cover = function (id) {
        var g = NS.GAMES.filter(function (x) { return x.id === Number(id); })[0], k = CW[g.world], gid = 'cv' + id;
        return '<svg class="cover" viewBox="0 0 160 112" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + k[0] + '"/><stop offset="1" stop-color="' + k[1] + '"/></linearGradient></defs><rect width="160" height="112" fill="url(#' + gid + ')"/><circle cx="150" cy="4" r="34" fill="#fff" fill-opacity=".13"/><circle cx="8" cy="112" r="30" fill="#fff" fill-opacity=".13"/>' + COVER[id]() + '</svg>';
    };
    /* ===== Pezzi degli scacchi (disegno originale, 45×45) ===== */
    var CP = {
        p: 'M22.5 9A5.4 5.4 0 0 1 26 18.5C29.6 20.4 30.4 25 28 28.4C31.6 31 33.4 34 33.6 38.5H11.4C11.6 34 13.4 31 17 28.4C14.6 25 15.4 20.4 19 18.5A5.4 5.4 0 0 1 22.5 9Z',
        r: 'M10.5 38.5V34.5H13.5L15 18.5H11.5V8.5H16.5V12H20V8.5H25V12H28.5V8.5H33.5V18.5H30L31.5 34.5H34.5V38.5Z',
        n: 'M12 38.5C12 30 21 27 20.5 20.5C17.5 22.5 14.5 24.5 11.8 26C9.6 27 7.6 24.6 8.8 22.6C11.6 18.4 12.4 15.4 14.8 12.4L14 7L19 10.2C28.5 9.6 35.5 19 34.5 38.5Z',
        b: 'M22.5 5.2A2.8 2.8 0 0 1 24.6 9.8C30.4 13.8 32 20.5 28 27L29.4 31H15.6L17 27C13 20.5 14.6 13.8 20.4 9.8A2.8 2.8 0 0 1 22.5 5.2ZM11 38.5C11.4 35.4 15 34 22.5 34C30 34 33.6 35.4 34 38.5Z',
        q: 'M10.6 38.5V34.8L13 30L8.6 14.6A2.6 2.6 0 1 1 11.4 14L16.2 20.6L16 10.6A2.6 2.6 0 1 1 19 10.4L22.5 19.5L26 10.4A2.6 2.6 0 1 1 29 10.6L28.8 20.6L33.6 14A2.6 2.6 0 1 1 36.4 14.6L32 30L34.4 34.8V38.5Z',
        k: 'M21 4.5H24V7.5H27V10.5H24V14C29.8 10.6 37.6 14.4 35.6 22.4C34.8 25.6 32.4 28.4 32 31L33.6 34.6V38.5H11.4V34.6L13 31C12.6 28.4 10.2 25.6 9.4 22.4C7.4 14.4 15.2 10.6 21 14V10.5H18V7.5H21Z'
    };
    var CD = { p: '', r: '<path d="M15 18.5H30M13.8 34.5H31.2" fill="none" stroke-width="1.6"/>', n: '<circle cx="17.2" cy="16.4" r="1.5" stroke="none" class="cpEye"/><path d="M24 14C28.5 18 30 25 29.8 33" fill="none" stroke-width="1.6"/>', b: '<path d="M22.5 14.5V22M19 18H26M15.6 31H29.4" fill="none" stroke-width="1.8"/>', q: '<path d="M13 30Q22.5 27 32 30M11.6 34.8H33.4" fill="none" stroke-width="1.6"/>', k: '<path d="M13 31Q22.5 27.6 32 31M11.8 34.8H33.2M22.5 14V27.6" fill="none" stroke-width="1.6"/>' };
    NS.chessInner = function (k, col) { return '<g fill="' + (col === 'w' ? '#fffaf0' : '#3a3f5e') + '" stroke="' + (col === 'w' ? '#5a4a3a' : '#0f1228') + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="' + CP[k] + '"/><g fill="' + (col === 'w' ? '#5a4a3a' : '#fff') + '" stroke="' + (col === 'w' ? '#b9a184' : '#8f97c4') + '">' + CD[k] + '</g></g>'; };
    NS.chessPiece = function (k, col, x, y, z) { return '<svg x="' + x + '" y="' + y + '" width="' + z + '" height="' + z + '" viewBox="0 0 45 45">' + NS.chessInner(k, col) + '</svg>'; };
    NS.chessSvg = function (k, col) { return '<svg class="cp" viewBox="0 0 45 45">' + NS.chessInner(k, col) + '</svg>'; };
    NS.manSvg = function (col, king) { var c = col === 'w' ? ['#fff8e8', '#d8b98a', '#b08d58'] : ['#5d6390', '#3a3f66', '#1f2342']; return '<svg class="cp" viewBox="0 0 45 45"><ellipse cx="22.5" cy="26" rx="17.5" ry="15" fill="' + c[2] + '"/><ellipse cx="22.5" cy="21.5" rx="17.5" ry="15" fill="' + c[0] + '" stroke="' + c[2] + '" stroke-width="1.6"/><ellipse cx="22.5" cy="21.5" rx="12" ry="10" fill="none" stroke="' + c[1] + '" stroke-width="2.2"/>' + (king ? '<path d="M13.5 28V16.5L18.4 21L22.5 13.5L26.6 21L31.5 16.5V28Z" fill="url(#gr-gold)" stroke="#b97700" stroke-width="1.6" stroke-linejoin="round"/>' : '') + '</svg>'; };
})(window.LogicLand);
