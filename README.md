# LogicLand Kids 10.0

33 giochi × 15 livelli per bambini dai 6 anni: numeri, logica, memoria, attenzione, inglese e spagnolo.
Funziona senza internet, senza pubblicità e senza account.

| Dispositivo | Come si installa |
|---|---|
| Tablet Asus con Android 6.0.1 | `releases/v10.0/LogicLandKids-v10.0-Asus-Android6.0.1.apk` |
| Samsung S24 Ultra | `releases/v10.0/LogicLandKids-v10.0-Samsung-S24Ultra.apk` |
| iPhone e iPad | Aprire con Safari https://vitovitovitovitovito95-hash.github.io/apk-mya/ e scegliere *Condividi → Aggiungi alla schermata Home* |

I due APK si installano sopra la 9.x: stesse firme, stessi pacchetti, i progressi restano.

## Come si gioca

- Ogni livello dà fino a **1.000 punti**: 700 per la precisione, 200 per la velocità (o la bravura, nei giochi con il tavolo), 100 per le risposte giuste di fila. Una stella = superato, due = 700 punti, tre = 900 punti senza errori.
- Il livello 6 di ogni gioco si apre con 8 stelle di quel gioco, l'11 con 18. I livelli 5, 10 e 15 sono sfide e danno una medaglia; con 45 stelle arriva il diamante.
- Le stelle di tutti i giochi si sommano e aprono i giochi nuovi: 8 sono aperti subito, gli altri 25 da 3 a 140 stelle.
- I punti fanno salire di grado (12 gradi, dal Pulcino alla Leggenda). Con le monete si comprano aiuti, avatar e una vita in più.
- Che cosa cambia in ogni livello: [`docs/LIVELLI.md`](docs/LIVELLI.md).

## Com'è fatto

```
src/js/        il codice da modificare
app/           l'app finita: è quella che finisce negli APK e su iPhone (app/js è generato)
android/       guscio nativo e build dei due APK
tools/         trasformazione in ES5, figure, voci, schemi dei giochi, prove con il robot
tests/         controlli automatici
web/           pezzi in più per la pagina di riserva su claude.ai
docs/          livelli, iPhone, compatibilità; docs/storico = documenti delle versioni vecchie
```

| File in `src/js` | Contenuto |
|---|---|
| `core.js`, `rules.js`, `storage.js` | elenco dei giochi, punti, stelle, sblocchi, salvataggio e copie di sicurezza |
| `art.js`, `fx.js`, `audio.js` | copertine e paesaggi, suoni ed effetti, voci |
| `games-numbers.js`, `games-logic.js`, `games-visual.js`, `games-lang.js`, `games-brain.js` | i 26 giochi a domande |
| `games-action.js`, `games-puzzle.js`, `games-board.js` | Tetris e Macchia Sprint; Unlock Me, Connect the Dots e Water Sort; Dama e Scacchi |
| `puzzle-data.js`, `shadow-data.js`, `emoji-index.js` | dati generati da `tools/` |
| `app.js` | schermate |

## Costruire tutto

```bash
npm install --no-save typescript@5.9.3   # solo la prima volta
node tools/transpile_legacy.js           # src/js → app/js, per Android 6
python3 tools/build_pwa.py               # app/sw.js: va fatto per ultimo, dopo ogni modifica ad app/
node tests/run.js                        # tutti i controlli

export LLK_KEYSTORE=/percorso/LogicLandKids-v9-asus.jks
export LLK_S24_KEYSTORE=/percorso/LogicLandKids-v9-s24.p12
python3 android/build_apk.py             # i due APK in dist/
python3 tests/apk_checks.py              # li controlla con gli strumenti di Android
```

Solo se cambiano le frasi lette ad alta voce: `python3 tools/build_audio.py`. Solo se si usano figure nuove: `python3 tools/build_emoji.py`.
Gli strumenti che servono sono elencati all'inizio di ogni file.

Per pubblicare la versione iPhone basta il push: GitHub Pages ricarica la cartella `app/`.

Le **chiavi di firma non sono nel repository**. Servono sempre le stesse, altrimenti Android rifiuta l'aggiornamento.

## Risorse di altri autori

Figure 3D: [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) di Microsoft, licenza MIT. Carattere: [Fredoka](https://github.com/hafontia/Fredoka-One), licenza SIL OFL 1.1.
I testi delle licenze sono in [`app/LICENZE.txt`](app/LICENZE.txt). Voci create con SVOX Pico.
