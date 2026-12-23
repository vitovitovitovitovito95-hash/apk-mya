#!/usr/bin/env python3
"""v10 — Copia in app/emoji/ solo le immagini 3D usate dai sorgenti e scrive src/js/emoji-index.js.

Le immagini sono le "Fluent Emoji 3D" di Microsoft (licenza MIT), prese dal pacchetto npm
@lobehub/fluent-emoji-3d (MIT). Così le figure sono identiche su tablet Android 6, S24 e iPhone.
Uso: EMOJI_PACK=/percorso/package/assets python3 tools/build_emoji.py
Senza EMOJI_PACK controlla soltanto che ogni emoji dei sorgenti abbia già la sua immagine."""
import os, re, shutil, sys, unicodedata
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
SRC, OUT = ROOT / 'src' / 'js', ROOT / 'app' / 'emoji'
PACK = os.environ.get('EMOJI_PACK')
BASE = '[\u2600-\u27bf\u2b00-\u2bff\u2300-\u23ff\u25aa-\u25fe\u3030\u303d\U0001f000-\U0001faff]'
RX = re.compile('(?:[\U0001f1e6-\U0001f1ff]{2}|[0-9#*]\ufe0f?\u20e3|' + BASE + '\ufe0f?[\U0001f3fb-\U0001f3ff]?(?:\u200d' + BASE + '\ufe0f?[\U0001f3fb-\U0001f3ff]?)*)')
code = lambda e: '-'.join('%04x' % ord(c) if ord(c) < 0x1000 else '%x' % ord(c) for c in e if c != '\ufe0f')
used = {}
for f in sorted(SRC.glob('*.js')):
    if f.name in ('emoji-index.js', 'audio-index.js'): continue
    for m in RX.finditer(f.read_text(encoding='utf-8')): used.setdefault(code(m.group(0)), set()).add((m.group(0), f.name))
pack = {}
if PACK:
    for p in Path(PACK).glob('*.webp'): pack[p.stem.replace('-fe0f', '')] = p
have = {p.stem for p in OUT.glob('*.webp')} if OUT.exists() else set()
found, missing = [], []
OUT.mkdir(parents=True, exist_ok=True)
for c, where in sorted(used.items()):
    if c in pack: shutil.copyfile(pack[c], OUT / (c + '.webp')); found.append(c)
    elif not PACK and c in have: found.append(c)
    else: missing.append((c, sorted(where)))
if PACK:
    for p in OUT.glob('*.webp'):
        if p.stem not in found: p.unlink()
if missing:
    print('Senza immagine (restano testo):', ', '.join('%s %s [%s]' % (c, w[0][0], ','.join(sorted({x[1] for x in w}))) for c, w in missing))
if not PACK and missing: sys.exit(1)
if PACK:
    (SRC / 'emoji-index.js').write_text("'use strict';\n/* Generato da tools/build_emoji.py: codici delle immagini presenti in app/emoji/. */\n(function(NS){NS.EMOJI={};'"
        + ' '.join(found) + "'.split(' ').forEach(function(c){NS.EMOJI[c]=1;});})(window.LogicLand);\n", encoding='utf-8')
print(len(found), 'immagini,', round(sum((OUT / (c + '.webp')).stat().st_size for c in found) / 1024), 'KB')
