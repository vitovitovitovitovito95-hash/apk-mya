# Compatibilità con Android 6.0.1 (tablet Asus)

Il WebView di Android 6.0.1 usa il motore di Chrome 44: l'app è scritta e provata per quello.

- **APK**: `minSdkVersion` e `targetSdkVersion` 23, firma v1, DEX 035, nessuna libreria nativa (va bene su ogni processore), nessun permesso.
- **JavaScript**: `src/js` viene trasformato in ES5; `polyfills.js` aggiunge le funzioni che Chrome 44 non ha (`Array.prototype.includes`, `Object.assign`, `padStart`…).
- **CSS**: niente variabili, grid, `gap` nei flex, `clamp()`, `aspect-ratio`; prefissi `-webkit-` dove servono.
- **Tocco**: eventi touch e mouse, non quelli pointer, che Chrome 44 non conosce.
- **Voci**: MP3 non compressi dentro l'APK, perché Android 6 li legge direttamente da lì. Sul tablet non si usa la voce del telefono.
- **Figure**: le emoji sono immagini WebP incluse nell'app; quelle di Android 6 sono vecchie e incomplete.

Controlli:
- `node tests/android6_compat_test.js`: JavaScript, CSS e manifest.
- Tutti i test in Node caricano l'app **senza** le funzioni nate dopo Chrome 44 (`tests/load.js`).
- Le schermate e i livelli sono stati aperti anche con Chromium 44.0.2403, lo stesso motore del tablet, a 600×960 e 960×600.

Resta da fare sul dispositivo vero: velocità, volume e tasto Indietro.
