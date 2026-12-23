# APK Android

`python3 android/build_apk.py [asus] [s24]` crea i due APK in `dist/` dallo stesso codice: guscio nativo in `native_app/`, gioco in `app/`.

| | Tablet Asus | Samsung S24 Ultra |
|---|---|---|
| Android | 6.0.1 (API 23, minSdk e targetSdk 23) | da 8.0 (minSdk 26, targetSdk 35) |
| Pacchetto | `com.logicland.kids.v9asus` | `com.logicland.kids.v9s24` |
| Classe | `v9asus/MainActivity` (in `src/tablet`), che usa quella comune senza la voce del telefono | `MainActivity` |
| Firma | v1 | v1, v2, v3 |
| Chiave | `LLK_KEYSTORE`, alias `logicland-debug` | `LLK_S24_KEYSTORE`, alias `logicland-v8` |

Pacchetti, nome della classe e chiavi devono restare questi: altrimenti Android non aggiorna l'app già installata e i progressi restano nella vecchia.
Le chiavi non stanno nel repository. Senza le variabili il programma crea una chiave di prova e lo dice.

Strumenti: `apt install aapt dalvik-exchange zipalign apksigner android-sdk-platform-23 default-jdk-headless`.
Con questi strumenti il codice del guscio produce un `classes.dex` identico a quello di `working-v5.0.1.apk`, l'APK già provato sul S24.

Dopo la build: `python3 tests/apk_checks.py` controlla manifest, firme, codice, allineamento e file dell'app.

Il guscio mostra il gioco in una WebView senza accesso a internet e offre al JavaScript `LLKAndroid`: `bars` (colori delle barre del telefono),
`copyText` (appunti) e la voce del telefono come riserva. Il tasto Indietro chiama `LogicLand.handleBack()`. Girando lo schermo la partita non riparte.
