# Prove sull'app vera

Servono Playwright e Chromium. Ogni programma apre l'app in uno o più schermi, gioca e scrive tutto quello che non va.

- `node tools/qa/qa_all.js app`: i 26 giochi a domande. Risponde a ogni domanda e controlla errori, testi tagliati, pulsanti coperti o piccoli,
  elementi fuori dallo schermo, figure mancanti.
- `node tools/qa/qa_play.js app`: Tetris, Macchia Sprint, Unlock Me, Connect the Dots, Water Sort, Dama e Scacchi, giocati fino alla fine; poi prova a perdere.

| Variabile | Significato |
|---|---|
| `VW`, `VH` | schermo (di serie 384×832) |
| `LEVELS=1,5,15`, `ONLY=53,54` | solo alcuni livelli o giochi |
| `WORKERS=4` | partite in parallelo |
| `TOUCH=1` | tocco vero invece del mouse (`qa_play`) |
| `ROTATE=1` | gira lo schermo a metà partita (`qa_play`) |
| `SHOT=cartella` | salva una foto di ogni livello |

Le prove senza browser (regole, risposte, livelli, schemi, voci) sono in `tests/`: `node tests/run.js`.

## Motore di Android 6 (tablet Asus)

Il tablet usa il motore di Chrome 44, troppo vecchio per Playwright. `qa_android6.js` rigioca lì i 26 giochi a domande, con le stesse variabili
(di serie 600×960). Preparazione, una volta sola, su Linux con `xvfb`:

```bash
mkdir -p ~/chrome44 && cd ~/chrome44
curl -LO https://storage.googleapis.com/chromium-browser-snapshots/Linux_x64/330230/chrome-linux.zip && unzip -q chrome-linux.zip
apt-get download libgtk2.0-0t64 libgconf-2-4 libdbus-glib-1-2 && for d in *.deb; do dpkg -x "$d" lib; done
```

Poi, dalla cartella del progetto: `CHROME44=~/chrome44 node tools/qa/qa_android6.js app`.
