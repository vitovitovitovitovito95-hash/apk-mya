#!/usr/bin/env python3
"""Crea i due APK di LogicLand Kids dagli stessi sorgenti: guscio nativo (android/native_app) + app web offline (app/).

    python3 android/build_apk.py              # tutti e due
    python3 android/build_apk.py asus         # solo il tablet Asus (Android 6.0.1)
    python3 android/build_apk.py s24          # solo il Samsung S24 Ultra

Risultato in dist/. Strumenti (Ubuntu/Debian):
    apt install aapt dalvik-exchange zipalign apksigner android-sdk-platform-23 default-jdk-headless
Con gli stessi strumenti il sorgente originale del guscio dà un classes.dex identico, byte per byte, a quello
dell'APK 5.0.1 già provato dall'utente sul suo S24 (android/working-v5.0.1.apk).

Firma: servono SEMPRE le stesse chiavi, altrimenti Android rifiuta l'aggiornamento. Non sono nel repository.
    LLK_KEYSTORE      chiave del tablet (LogicLandKids-v9-asus.jks)
    LLK_S24_KEYSTORE  chiave del telefono (LogicLandKids-v9-s24.p12)
    LLK_PASSWORD      password (di serie quella delle chiavi di prova: "android")
"""
import hashlib, json, os, re, shutil, subprocess, sys, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
APP, NATIVE, DIST = ROOT / 'app', ROOT / 'android' / 'native_app' / 'src', ROOT / 'dist'
ANDROID_JAR = os.environ.get('LLK_ANDROID_JAR', '/usr/lib/android-sdk/platforms/android-23/android.jar')
NAME = re.search(r"NS\.APP_VERSION\s*=\s*'([\d.]+)'", (APP / 'js' / 'core.js').read_text(encoding='utf-8')).group(1)
MAJOR, MINOR, PATCH = (int(x) for x in NAME.split('.'))
CODE, SHORT = MAJOR * 10000 + MINOR * 100 + PATCH, f'{MAJOR}.{MINOR}'
# i nomi dei pacchetti e delle schermate non si toccano: sono quelli delle versioni già installate
TARGETS = {
    'asus': dict(pkg='com.logicland.kids.v9asus', activity='com.logicland.kids.v9asus.MainActivity', java=['main', 'tablet'], min=23, target=23,
                 store='LLK_KEYSTORE', alias='logicland-debug', out=f'LogicLandKids-v{SHORT}-Asus-Android6.0.1.apk'),
    's24': dict(pkg='com.logicland.kids.v9s24', activity='com.logicland.kids.MainActivity', java=['main'], min=26, target=35,
                store='LLK_S24_KEYSTORE', alias='logicland-v8', out=f'LogicLandKids-v{SHORT}-Samsung-S24Ultra.apk'),
}
STORED = {'.png', '.webp', '.mp3', '.woff2', '.arsc'}  # già compressi (l'MP3 deve restare così: Android 6 lo legge direttamente dall'APK)
TIME = (1981, 1, 1, 1, 1, 2)


def run(*cmd):
    r = subprocess.run([str(c) for c in cmd], text=True, capture_output=True)
    if r.returncode: sys.exit('Comando non riuscito: ' + ' '.join(map(str, cmd)) + '\n' + r.stdout + r.stderr)
    return r.stdout + r.stderr


def build(kind):
    t, work = TARGETS[kind], DIST / ('build-' + kind)
    if work.exists(): shutil.rmtree(work)
    (work / 'classes').mkdir(parents=True)
    # 1. manifest e risorse
    man = (NATIVE / 'main' / 'AndroidManifest.xml').read_text(encoding='utf-8')
    assert 'package="com.logicland.kids"' in man and 'android:name=".MainActivity"' in man
    if 'tablet' in t['java']: man = re.sub(r'\s*<!--[^>]*sintesi vocale[^>]*-->\s*<queries>.*?</queries>', '', man, flags=re.S)  # Android 6 non lo conosce
    (work / 'AndroidManifest.xml').write_text(man.replace('package="com.logicland.kids"', f'package="{t["pkg"]}"').replace('android:name=".MainActivity"', f'android:name="{t["activity"]}"'), encoding='utf-8')
    run('aapt2', 'compile', '--dir', NATIVE / 'main' / 'res', '-o', work / 'res.zip')
    run('aapt2', 'link', '-o', work / 'base.apk', '-I', ANDROID_JAR, '--manifest', work / 'AndroidManifest.xml', '--min-sdk-version', t['min'], '--target-sdk-version', t['target'],
        '--version-code', CODE, '--version-name', NAME, work / 'res.zip')
    # 2. codice
    src = [f for d in t['java'] for f in sorted((NATIVE / d / 'java').rglob('*.java'))]
    run('javac', '-source', '8', '-target', '8', '-bootclasspath', ANDROID_JAR, '-encoding', 'UTF-8', '-Xlint:-options', '-g:source,lines', '-d', work / 'classes', *src)
    run('dalvik-exchange', '--dex', f'--min-sdk-version={t["min"]}', f'--output={work / "classes.dex"}', work / 'classes')
    # 3. tutto insieme, sempre nello stesso ordine e con le stesse date
    with zipfile.ZipFile(work / 'base.apk') as base, zipfile.ZipFile(work / 'unsigned.apk', 'w') as z:
        def add(name, data):
            i = zipfile.ZipInfo(name, TIME); i.external_attr = 0o100644 << 16
            i.compress_type = zipfile.ZIP_STORED if Path(name).suffix.lower() in STORED else zipfile.ZIP_DEFLATED
            z.writestr(i, data, compresslevel=9)
        add('AndroidManifest.xml', base.read('AndroidManifest.xml'))
        add('classes.dex', (work / 'classes.dex').read_bytes())
        for n in sorted(base.namelist()):
            if n != 'AndroidManifest.xml': add(n, base.read(n))
        for f in sorted(p for p in APP.rglob('*') if p.is_file()): add('assets/' + f.relative_to(APP).as_posix(), f.read_bytes())
    run('zipalign', '-f', '-p', '4', work / 'unsigned.apk', work / 'aligned.apk')
    # 4. firma: v1 per Android 6, v2 e v3 per i telefoni nuovi
    store, pw, out = Path(os.environ.get(t['store'], DIST / f'prova-{kind}.p12')), os.environ.get('LLK_PASSWORD', 'android'), DIST / t['out']
    if not store.exists():
        print(f'ATTENZIONE: {t["store"]} non indicato. Uso una chiave di prova: questo APK NON può aggiornare quello già installato.')
        run('keytool', '-genkeypair', '-storetype', 'PKCS12', '-keystore', store, '-storepass', pw, '-keypass', pw, '-alias', t['alias'], '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-dname', 'CN=LogicLand Kids prova')
    run('apksigner', 'sign', '--ks', store, '--ks-key-alias', t['alias'], '--ks-pass', 'pass:' + pw, '--key-pass', 'pass:' + pw, '--min-sdk-version', t['min'], '--v1-signing-enabled', 'true', '--v2-signing-enabled', 'true', '--out', out, work / 'aligned.apk')
    if Path(str(out) + '.idsig').exists(): Path(str(out) + '.idsig').unlink()
    print(json.dumps({'apk': str(out.relative_to(ROOT)), 'MB': round(out.stat().st_size / 1e6, 2), 'pacchetto': t['pkg'], 'versione': NAME, 'versionCode': CODE, 'sha256': hashlib.sha256(out.read_bytes()).hexdigest()}, ensure_ascii=False))


if __name__ == '__main__':
    DIST.mkdir(exist_ok=True)
    for k in sys.argv[1:] or list(TARGETS): build(k)
