#!/bin/bash
# Rigenera gli schemi di Unlock Me, Connect the Dots e Water Sort e li scrive in src/js/puzzle-data.js.
#   bash tools/puzzles/genera.sh [cartella di lavoro]
# Serve g++. Dura circa mezz'ora. Gli schemi cambiano a ogni versione di g++: poi rifare `node tests/run.js` e `node tools/build_docs.js`.
set -e
QUI="$(cd "$(dirname "$0")" && pwd)"; DIR="${1:-$(mktemp -d)}"; mkdir -p "$DIR"/{ub,dt,wt,cand}; cd "$DIR"
for p in unblock dots water; do g++ -O2 -o $p "$QUI/$p.cpp"; done
forma(){ awk -v k="$1" '$1==k{print $2}' "$QUI/masks.txt"; }
export QUI

# --- Unlock Me: mosse, blocchi min e max, pietre, cancello. Sei schemi per tipo, con semi diversi finché non bastano.
xargs -P 4 -L 1 bash -c 'f=ub/$0-$3-$4.txt;: > $f;for seme in 11 22 33 44 55;do n=$(wc -l < $f);[ $n -ge 6 ] && break;./unblock $0 $((6-n)) $1 $2 $3 $4 $seme >> $f;done' <<'J'
2 4 5 0 0
3 5 6 0 0
5 6 8 0 0
6 6 9 0 0
7 7 10 0 0
8 7 10 0 0
9 8 11 0 0
8 6 9 2 0
9 7 10 2 0
10 7 10 2 0
12 7 10 2 0
9 6 10 0 1
11 7 10 0 1
12 7 10 0 1
14 8 11 0 1
9 6 9 1 1
12 7 10 1 1
15 8 11 1 1
13 8 11 2 0
17 8 11 2 0
18 9 12 0 1
16 8 11 1 1
19 8 12 1 1
17 9 12 0 1
21 9 12 0 1
14 8 11 1 1
17 8 12 1 1
22 9 12 1 1
J

# --- Connect the Dots: livello, lato, colori, schemi, seme, secondi, forma, ponti, sforzo min e max
xargs -P 4 -L 1 bash -c './dots $1 $2 $3 $4 $5 $6 $7 $8 $9 > dt/$0.txt' <<J
1 4 3 8 1 10 . 0 14 20
2 5 4 8 2 10 . 0 22 40
3 6 6 8 3 10 . 0 31 60
4 6 5 8 4 20 . 0 45 90
5a 7 6 8 5 20 $(forma heart) 0 29 90
5b 7 7 8 5 20 . 0 70 120
6 7 6 8 6 25 . 0 100 170
7 7 6 8 7 30 . 1 110 220
8 8 8 8 8 45 . 0 170 280
9 8 7 8 9 45 . 0 280 420
10a 8 8 8 9 45 . 0 200 300
10b 8 7 8 10 60 . 2 420 640
11 9 8 8 11 30 $(forma donut) 0 500 1100
12 9 8 8 12 80 . 0 900 1400
13 9 8 8 13 90 . 2 1300 2200
14 9 7 8 14 100 . 2 2600 4400
15a 9 8 8 15 90 $(forma flower) 0 300 900
15b 10 9 8 15 110 . 3 3400 7000
J

# --- Water Sort: livello, colori, strati, vuote, boccetta, lucchetto, vittorie a caso su 1.000 (min e max), candidati, seme, secondi; poi si scelgono i migliori
xargs -P 4 -L 1 bash -c './water $1 $2 $3 $4 $5 $6 $7 $8 $9 ${10} > cand/$0.txt && node "$QUI/water_scegli.js" $0 cand/$0.txt > wt/$0.txt' <<'J'
1 2 3 1 0 0 0 1000 10 1 6
2 3 3 1 0 0 330 700 80 14 20
3 3 4 1 0 0 260 520 80 21 20
4 4 4 1 0 0 70 170 80 28 60
5 5 4 1 0 0 40 110 80 35 100
6 6 4 2 0 0 110 230 80 42 100
7 7 4 2 0 0 50 140 80 49 100
8 7 4 1 0 1 22 75 80 56 100
9 8 4 2 0 0 25 95 100 63 120
10 8 4 1 0 1 13 45 80 70 100
11 9 4 1 2 0 2 14 80 77 120
12 9 4 2 0 0 12 45 160 84 200
13 10 4 1 0 1 2 13 100 91 200
14 10 4 1 2 0 1 8 100 98 200
15 11 4 1 0 1 1 9 100 105 240
J
node "$QUI/pack.js" "$DIR"
