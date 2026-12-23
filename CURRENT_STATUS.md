# LogicLand Kids — Stato 10.0

- **Versione**: 10.0.0, versionCode 100000. 33 giochi × 15 livelli, 3 vite, dati nel formato 9 (importa i codici da LLK2 a LLK9).
- **Android**: `android/build_apk.py` crea i due APK dallo stesso guscio nativo. Pacchetti `com.logicland.kids.v9asus` e `com.logicland.kids.v9s24`,
  stesse chiavi della 9.x. Da provare sui dispositivi veri: qui sono stati controllati con aapt, apksigner e dexdump.
- **iPhone**: GitHub Pages pubblica la cartella `app/` a ogni push sul ramo `claude/project-thread-pm5h75`.
- **Prove fatte sui 26 giochi a domande**: tutti i 390 livelli giocati da un robot su 384×832, 390×844, 600×960, 800×1280, 1280×800, 360×640
  e con il telefono girato (832×384); tutti anche a 600×960 su Chromium 44, il motore di Android 6, più livelli campione a 960×600.
- **Prove fatte sui 7 giochi interattivi**: tutti i livelli con il tocco vero su 384×832 e 600×960; livelli campione su 1280×800, 832×384
  e girando lo schermo a metà partita. I controlli automatici si ripetono con `node tests/run.js`.

Gli stati delle versioni precedenti sono in `docs/storico/`.
