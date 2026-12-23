#!/usr/bin/env python3
"""Controlla i due APK appena creati con gli strumenti ufficiali di Android (aapt, apksigner, dexdump).
Uso: python3 tests/apk_checks.py [cartella]        (di serie dist/)
Non sostituisce una prova sul dispositivo, ma trova pacchetti sbagliati, file mancanti e firme diverse."""
import hashlib, re, subprocess, sys, zipfile
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / 'app'
DIR = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'dist'
name = re.search(r"NS\.APP_VERSION\s*=\s*'([\d.]+)'", (APP / 'js' / 'core.js').read_text(encoding='utf-8')).group(1)
a, b, c = (int(x) for x in name.split('.')); short, code = f'{a}.{b}', a * 10000 + b * 100 + c
# impronte dei certificati delle versioni già installate: se cambiano, Android rifiuta l'aggiornamento
WANT = [
    dict(file=f'LogicLandKids-v{short}-Asus-Android6.0.1.apk', pkg='com.logicland.kids.v9asus', act='com.logicland.kids.v9asus.MainActivity', sdk='23', target='23', cert='a47e05913f9d3e0a022c437cbe3c1b8af79c701997386e138322169d03c969f1', scheme='v1 scheme (JAR signing): true'),
    dict(file=f'LogicLandKids-v{short}-Samsung-S24Ultra.apk', pkg='com.logicland.kids.v9s24', act='com.logicland.kids.MainActivity', sdk='26', target='35', cert='397f7ada2e024c3a0fef895163ee1b13c4a03d7a6764c8e9894fdd197213736b', scheme='v2 scheme (APK Signature Scheme v2): true'),
]
run = lambda *x: (lambda r: r.stdout + r.stderr)(subprocess.run([str(i) for i in x], text=True, capture_output=True))
bad = []
ok = lambda cond, msg: None if cond else bad.append(msg)
here = {f.relative_to(APP).as_posix(): hashlib.sha256(f.read_bytes()).hexdigest() for f in APP.rglob('*') if f.is_file()}
for w in WANT:
    f = DIR / w['file']
    if not f.exists(): bad.append(f'manca {f}'); continue
    with zipfile.ZipFile(f) as z:
        ok(z.testzip() is None, w['file'] + ': archivio rovinato')
        inside = {n[7:]: hashlib.sha256(z.read(n)).hexdigest() for n in z.namelist() if n.startswith('assets/')}
        ok(inside == here, w['file'] + ': i file dell\'app non sono quelli di app/ (' + ', '.join(sorted(k for k in set(inside) | set(here) if inside.get(k) != here.get(k))[:5]) + ')')
        ok(all(i.compress_type == zipfile.ZIP_STORED for i in z.infolist() if i.filename.endswith('.mp3')), w['file'] + ': gli MP3 devono restare non compressi, altrimenti Android 6 non li suona')
        ok(z.read('classes.dex')[:8] == (b'dex\n035\0' if w['sdk'] == '23' else z.read('classes.dex')[:8]), w['file'] + ': formato DEX non adatto ad Android 6')
        ok(z.getinfo('resources.arsc').compress_type == zipfile.ZIP_STORED, w['file'] + ': resources.arsc compresso')
        for d in ('mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'): ok(f'res/mipmap-{d}-v4/ic_launcher.png' in z.namelist(), w['file'] + ': manca l\'icona ' + d)
    info, tree = run('aapt', 'dump', 'badging', f), run('aapt', 'dump', 'xmltree', f, 'AndroidManifest.xml')
    for x in (f"name='{w['pkg']}' versionCode='{code}' versionName='{name}'", f"sdkVersion:'{w['sdk']}'", f"targetSdkVersion:'{w['target']}'", f"application-label:'LogicLand v{a}", f"launchable-activity: name='{w['act']}'"): ok(x in info, w['file'] + ': atteso ' + x)
    ok('uses-permission' not in info, w['file'] + ': chiede permessi')
    ok(re.search(r'configChanges\(0x0101001f\)=\(type 0x11\)0xff0', tree), w['file'] + ': girando lo schermo la partita si perderebbe')
    sign = run('apksigner', 'verify', '-v', '--print-certs', '--min-sdk-version', w['sdk'], *(['--max-sdk-version', '23'] if w['sdk'] == '23' else []), f)
    ok('Verifies' in sign and w['scheme'] in sign, w['file'] + ': firma non valida ' + sign[:200])
    ok('certificate SHA-256 digest: ' + w['cert'] in sign, w['file'] + ': firmato con una chiave diversa da quella delle versioni installate')
    ok(run('dexdump', '-f', f).count("Class descriptor  : 'Lcom/logicland/kids/") >= 9, w['file'] + ': codice del guscio incompleto')
    ok('Verification successful' in run('zipalign', '-c', '-v', '4', f), w['file'] + ': non allineato')
if bad: sys.exit('NO  APK:\n   - ' + '\n   - '.join(bad))
print(f'OK  APK {short}: {len(WANT)} file, versionCode {code}, stesse firme delle versioni installate, {len(here)} file identici a app/')
for w in WANT: print('    ' + w['file'], round((DIR / w['file']).stat().st_size / 1e6, 1), 'MB', hashlib.sha256((DIR / w['file']).read_bytes()).hexdigest())
