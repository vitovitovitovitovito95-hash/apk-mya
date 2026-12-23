package com.logicland.kids.v9asus;

/**
 * Tablet Asus con Android 6.0.1: stesso guscio del telefono, con il nome che aveva nelle versioni precedenti
 * (così l'icona già messa nella schermata del tablet resta al suo posto dopo l'aggiornamento).
 * La sintesi vocale del tablet non si avvia: tutte le voci sono registrate nell'app e si risparmia memoria.
 */
public class MainActivity extends com.logicland.kids.MainActivity {
    @Override
    protected boolean usesDeviceVoice() {
        return false;
    }
}
