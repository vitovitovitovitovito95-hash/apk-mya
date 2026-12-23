#!/usr/bin/env python3
"""Registra TUTTE le voci offline dell'app con la voce SVOX Pico: inglese (en-GB), spagnolo (es-ES)
e voce guida italiana (it-IT). L'elenco delle frasi lo prepara tools/voices.js, facendo girare i giochi.
Requisiti sul PC di build: `pico2wave` (pacchetto libttspico-utils), `ffmpeg`, `node`. Sul dispositivo non serve nulla.
Scrive app/audio/<lingua>/*.mp3 e app/js/audio-index.js; i file non più usati vengono tolti."""
import hashlib, json, os, re, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
DEST = ROOT / 'app' / 'audio'; JS = ROOT / 'app' / 'js' / 'audio-index.js'
VOICE = {'en': 'en-GB', 'it': 'it-IT', 'es': 'es-ES'}
data = json.loads(subprocess.run(['node', str(ROOT / 'tools' / 'voices.js')], capture_output=True, text=True, check=True).stdout)
TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB'
def produce(entry):
    lang, key, text = entry
    norm = lang + '|' + key
    piece = lang == 'it' and not re.search(r'[.?!]$', text)  # pezzo di frase o numero: seguito subito da altro
    fn = f"{lang}/{hashlib.sha256((('pezzo|' if piece else 'pico|') + norm).encode()).hexdigest()[:20]}.mp3"
    dst = DEST / fn; dst.parent.mkdir(parents=True, exist_ok=True)
    if not dst.exists():
        with tempfile.TemporaryDirectory() as td:
            wav = os.path.join(td, 'a.wav')
            say = text if re.search(r'[.?!]$', text) else text + (',' if piece else '.')
            r = subprocess.run(['pico2wave', '-l', VOICE[lang], '-w', wav, say], capture_output=True)
            if r.returncode or not os.path.exists(wav): return norm, fn, 'pico2wave non riuscito'
            # nei pezzi si toglie anche il silenzio finale, così la frase scorre
            tail = f'areverse,{TRIM},areverse,apad=pad_dur=0.05' if piece else 'apad=pad_dur=0.12'
            p = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', wav, '-af', f'{TRIM},{tail},volume=1.5',
                                '-codec:a', 'libmp3lame', '-b:a', '40k', '-ar', '16000', '-ac', '1', str(dst)], capture_output=True)
            if p.returncode or dst.stat().st_size < 400: return norm, fn, p.stderr[:200]
    return norm, fn, None
index, errors = {}, []
with ThreadPoolExecutor(max_workers=8) as pool:
    for norm, fn, err in pool.map(produce, sorted((l, k, t) for l in data for k, t in data[l].items())):
        if err: errors.append((norm, err))
        else: index[norm] = fn
if errors: raise SystemExit('Errori audio: %r' % errors[:5])
used = set(index.values())
for f in DEST.rglob('*.mp3'):
    if f.relative_to(DEST).as_posix() not in used: f.unlink()
JS.write_text('/* Generato da tools/build_audio.py (voce SVOX Pico, offline). */\nwindow.LogicLand = window.LogicLand || {};\nwindow.LogicLand.AUDIO_INDEX = '
              + json.dumps(index, ensure_ascii=False, separators=(',', ':'), sort_keys=True) + ';\n', encoding='utf-8')
size = sum(f.stat().st_size for f in DEST.rglob('*.mp3'))
print(json.dumps({'file': len(index), 'per_lingua': {l: sum(1 for k in index if k.startswith(l + '|')) for l in VOICE}, 'MiB': round(size / 1048576, 2)}))
