#!/usr/bin/env python3
"""v10 — Misura quanto si somigliano le sagome degli oggetti di "Ombra Giusta" e scrive src/js/shadow-data.js.

Per ogni oggetto si confronta la sagoma (canale alfa dell'immagine 3D) con quella di tutti gli altri:
somiglianza = area in comune / area totale, da 0 a 100, dopo averle portate alla stessa grandezza.
Il gioco sceglie i "sosia" in base a questi numeri, così la difficoltà è misurata e mai ingiusta.
Uso: EMOJI_PACK=/percorso/package/assets python3 tools/build_shadows.py"""
import os, sys
from pathlib import Path
import numpy as np
from PIL import Image
ROOT = Path(__file__).resolve().parents[1]
PACK = Path(os.environ.get('EMOJI_PACK') or ROOT / 'app' / 'emoji')
# oggetti con una sagoma riconoscibile
LIST = ('🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐺 🦄 🐴 🐘 🐄 🐕 🐎 🐖 🐈 🐇 🦌 🦒 🐪 🦘 🦔 🐢 🐍 🦎 🐊 🦖 🦕 🐓 🦆 🦢 🦉 🦜 🐧 🐦 🦅 🐟 🐠 🐬 🐳 🦈 🐙 🦀 🦐 🐝 🦋 🐌 🐞 🦇 '
        '🍎 🍐 🍊 🍋 🍌 🍇 🍓 🍒 🍍 🥝 🍉 🥕 🌽 🍆 🥦 🍄 🍕 🍔 🌭 🍦 🧁 🍰 🍩 🍪 🥐 🥨 🌵 🌳 🌲 🌴 🌷 🌹 🌻 '
        '🚗 🚌 🚲 🚜 🚑 🚒 🚕 🛵 🛴 🚁 ✈️ 🚀 ⛵ 🚂 🎸 🎻 🎺 🥁 🎹 🔔 ⚽ 🏀 🏈 🎈 🧸 🪁 🔑 🔨 🔧 ✂️ ☂️ 👟 👢 👒 🧢 👑 👕 👖 👗 🧤 🧦 🎒 🪑 🛋️ 🏠 🏰 ⛺ ⚓ 🎁 🏆 💎 🕯️ 🔦 📏 ✏️ 🖍️').split()
code = lambda e: '-'.join('%04x' % ord(c) if ord(c) < 0x1000 else '%x' % ord(c) for c in e if c != '\ufe0f')
N = 72
def mask(img):
    a = np.array(img)[:, :, 3] > 96
    ys, xs = np.where(a)
    a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    h, w = a.shape; s = N / max(h, w)
    im = Image.fromarray((a * 255).astype('uint8')).resize((max(1, round(w * s)), max(1, round(h * s))), Image.BILINEAR)
    b = np.zeros((N, N), bool); m = np.array(im) > 127; y, x = (N - m.shape[0]) // 2, (N - m.shape[1]) // 2
    b[y:y + m.shape[0], x:x + m.shape[1]] = m
    return b
iou = lambda a, b: int(round(100 * (a & b).sum() / max(1, (a | b).sum())))
M, miss = {}, []
for e in LIST:
    p = PACK / (code(e) + '.webp')
    if not p.exists(): p = PACK / ('-'.join('%x' % ord(c) for c in e) + '.webp')
    if not p.exists(): miss.append(e); continue
    M[e] = mask(Image.open(p).convert('RGBA'))
if miss: print('mancano', ' '.join(miss))
keys = [e for e in LIST if e in M]
rows = [[iou(M[a], M[b]) for b in keys] for a in keys]
mir = [iou(M[a], M[a][:, ::-1]) for a in keys]
turn = [max(iou(M[a], np.rot90(M[a], k)) for k in (1, 2, 3)) for a in keys]
# solo i vicini utili: per ogni oggetto i 24 più simili (indice e somiglianza)
out = []
for i, a in enumerate(keys):
    near = sorted((j for j in range(len(keys)) if j != i), key=lambda j: -rows[i][j])[:24]
    out.append(','.join('%d:%d' % (j, rows[i][j]) for j in near))
js = ("'use strict';\n/* Generato da tools/build_shadows.py: per ogni oggetto, i 24 con la sagoma più simile (indice:somiglianza 0-100),\n   quanto somiglia a sé stesso allo specchio (mir) e girato (rot). */\n"
      "(function(NS){NS.SHADOWS={list:'%s'.split(' '),mir:[%s],rot:[%s],near:'%s'.split('|')};})(window.LogicLand);\n") % (' '.join(keys), ','.join(map(str, mir)), ','.join(map(str, turn)), '|'.join(out))
(ROOT / 'src' / 'js' / 'shadow-data.js').write_text(js, encoding='utf-8')
print(len(keys), 'sagome,', round(len(js) / 1024, 1), 'KB')
if '-v' in sys.argv:
    for i, a in enumerate(keys): print(a, 'specchio', mir[i], 'girato', turn[i], ' '.join('%s%d' % (keys[int(x.split(':')[0])], int(x.split(':')[1])) for x in out[i].split(',')[:9]))
