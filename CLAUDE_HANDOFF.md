# Istruzioni per gli aggiornamenti (10.0)

Le istruzioni delle versioni vecchie, ora superate, sono in `docs/storico/`.

## Che cosa ha chiesto chi usa l'app
- Restano **33 giochi**, con questi nomi: non aggiungerne. 15 livelli, 3 vite, pulsante «Livello successivo», nessuna pubblicità.
- Livelli con difficoltà seria e proporzionata; punti e stelle devono servire ad aprire livelli e altri giochi.
- I cambiamenti si devono vedere aprendo l'app: versione nel nome sotto l'icona e nella schermata iniziale.
- Dama sempre con 24 pedine e Scacchi con 32 pezzi, dal livello 1, con caselle quadrate. Unlock Me solo trascinando i blocchi, niente frecce.
- Griglia Lampo cresce fino a 8×12; in Uguale o Diverso si deve vedere bene quando cambia la carta, con livelli a 2 e 3 carte indietro.
- Giochi originali: non copiare nomi, disegni o codice di altri prodotti.

## Regole tecniche
- Si modifica `src/js/`, mai `app/js/` (generato, tranne `polyfills.js`). Il CSS sta in `app/css/styles.css`.
- Il tablet ha **Android 6.0.1, motore Chrome 44**. Niente variabili CSS, grid, `gap` nei flex, `clamp()`, `inset`, `aspect-ratio`, eventi pointer;
  servono i prefissi `-webkit-`. In JavaScript niente funzioni nate dopo Chrome 44 se non sono in `polyfills.js`. Lo controlla `tests/android6_compat_test.js`.
- Niente `alert/confirm/prompt`. `NS.saveState` non deve mai lanciare errori. Un solo elemento `Audio` riutilizzato (iPhone).
- Le emoji nel testo diventano figure con `NS.emojify`: una figura nuova va aggiunta con `tools/build_emoji.py`.
- Frasi lette ad alta voce: devono avere il loro MP3 (`tools/build_audio.py`), lo controlla `tests/audio_test.js`.
- Ultimo passo di ogni modifica: `python3 tools/build_pwa.py`, altrimenti gli iPhone già installati non vedono la versione nuova.
- Ogni push sul ramo pubblicato aggiorna subito il gioco su iPhone: si fa push solo quando i test passano.
- Le chiavi di firma stanno fuori dal repository, che è pubblico. Pacchetti e chiavi non cambiano; `versionCode` deve sempre crescere
  (lo calcola `android/build_apk.py` da `NS.APP_VERSION` in `src/js/core.js`).

## Dove si cambia che cosa
| Cosa | Dove |
|---|---|
| Livelli di un gioco | la tabella `NS.defineLevels(id, …)` in testa al gioco; poi `node tools/build_docs.js` |
| Punti, stelle, sblocchi, gradi, prezzi | `src/js/rules.js` |
| Schemi di Unlock Me, Dots, Water Sort | `tools/puzzles/genera.sh`, che riscrive `src/js/puzzle-data.js` |
| Schemi di Tetris (pietre, gemme, ordine dei pezzi) | `node tools/puzzles/tetris.js`; i numeri scelti stanno in `NS.TETRIS`, in `src/js/games-action.js` |
| Forza degli avversari di Dama e Scacchi | campo `ai` dei livelli in `src/js/games-board.js`; misurarla con `node tests/boards_test.js 60` |
| Copertine e paesaggi | `src/js/art.js` |
