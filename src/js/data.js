'use strict';
(function(NS){
  /* v10: 33 giochi (gli stessi della 9.3). play = gioco interattivo (modulo NS.PLAY), gli altri sono a domande (NS.GEN).
     how = come si gioca, mostrato la prima volta. */
  NS.GAMES = [
    {id:1,name:'Numero Mancante',desc:'Scopri la regola del trenino e trova il numero nascosto.',world:'math'},
    {id:5,name:'Sudoku Junior',desc:'Riempi la griglia: niente doppioni in riga, colonna e riquadro.',world:'math'},
    {id:7,name:'Chi è l’intruso?',desc:'Uno non c’entra con gli altri: trovalo e toccalo.',world:'logic'},
    {id:8,name:'Sequenze di Figure',desc:'Quale perla continua la collana?',world:'visual'},
    {id:9,name:'Matrici Logiche',desc:'Scopri le regole di righe e colonne e completa il quadro.',world:'visual'},
    {id:11,name:'Blocchi Logici',desc:'Tocca solo i blocchi che rispettano la regola: E, NON, OPPURE.',world:'logic'},
    {id:14,name:'Memoria Visiva',desc:'Guarda le carte, poi ricorda dov’erano.',world:'visual'},
    {id:16,name:'English Picture Match',desc:'Parole inglesi con immagini, coppie e ascolto.',world:'english',eng:true},
    {id:31,name:'Conta e Scegli',desc:'Conta, confronta e fai due conti: attento ai sosia!',world:'math'},
    {id:32,name:'Ombra Giusta',desc:'A chi appartiene l’ombra?',world:'visual'},
    {id:33,name:'Coppie Gemelle',desc:'Trova i due mostriciattoli identici.',world:'visual'},
    {id:34,name:'Prime Parole Inglesi',desc:'Lettere, parole e frasi: scrivi in inglese!',world:'english',eng:true},
    {id:40,name:'Somme di Oggetti',desc:'Piccoli problemi illustrati: aggiungi, togli, moltiplica, dividi.',world:'math'},
    {id:41,name:'Equazioni con Figure',desc:'Ogni frutto vale un numero: scopri quale.',world:'logic'},
    {id:42,name:'Piramide dei Numeri',desc:'Ogni mattone nasce dai due sotto di lui: costruiscila tutta.',world:'math'},
    {id:73,name:'Calcolo Lampo',desc:'I conti appaiono e spariscono: falli a mente!',world:'brain'},
    {id:70,name:'Griglia Lampo',desc:'Ricorda quali finestre si accendono.',world:'brain'},
    {id:71,name:'Uguale o Diverso',desc:'La carta è uguale a quella di prima? E a due, tre carte fa?',world:'brain'},
    {id:72,name:'Colori Furbi',desc:'Colore o parola? La regola cambia: non farti ingannare!',world:'brain'},
    {id:74,name:'Sequenza Luminosa',desc:'Ripeti i salti della rana sulle ninfee.',world:'brain'},
    {id:75,name:'Frecce in Fila',desc:'Da che parte nuota il pesce al centro?',world:'brain'},
    {id:76,name:'Gira e Trova',desc:'Quale figura è la stessa, solo girata?',world:'brain'},
    {id:77,name:'Mai Visto',desc:'Tocca sempre qualcosa che non hai ancora toccato.',world:'brain'},
    {id:78,name:'Più o Meno?',desc:'Quale piatto della bilancia pesa di più?',world:'brain'},
    {id:60,name:'Parole Spagnole',desc:'Parole spagnole con immagini, coppie e ascolto.',world:'spanish',eng:true},
    {id:61,name:'Español: Frasi e Ascolto',desc:'Scrivi parole e frasi in spagnolo e capiscile ascoltando.',world:'spanish',eng:true},
    {id:51,name:'Tetris Junior',desc:'Incastra i pezzi e completa le righe.',world:'arcade',play:'tetris',how:'Sposta e gira i pezzi con i pulsanti, oppure trascinali con il dito. Quando una riga è piena sparisce. Completa tutte le righe richieste!'},
    {id:52,name:'Macchia Sprint',desc:'Guida la macchia tra gli ostacoli e raccogli le stelle.',world:'arcade',play:'dodge',how:'Tieni il dito sullo schermo e muovilo su e giù: la macchia lo segue. Passa nei varchi e non toccare gli ostacoli!'},
    {id:53,name:'Unlock Me',desc:'Libera il blocco rosso spostando gli altri.',world:'logic',play:'unblock',how:'Trascina i blocchi di legno con il dito. Ognuno scorre solo nel suo verso. Fai uscire il blocco rosso dall’apertura a destra!'},
    {id:54,name:'Connect the Dots',desc:'Unisci i colori uguali e riempi tutta la griglia.',world:'logic',play:'dots',how:'Trascina il dito da un pallino all’altro dello stesso colore. Le strade non si incrociano e tutta la griglia deve essere piena.'},
    {id:55,name:'Water Sort Puzzle',desc:'Versa l’acqua finché ogni provetta ha un colore solo.',world:'logic',play:'water',how:'Tocca una provetta e poi quella dove versare. Si versa solo sopra lo stesso colore o in una provetta vuota.'},
    {id:56,name:'Dama Junior',desc:'Muovi in diagonale, salta e cattura.',world:'logic',play:'checkers',how:'Muovi le pedine chiare in diagonale. Se puoi mangiare, devi farlo. In fondo alla damiera la pedina diventa dama e si muove anche all’indietro!'},
    {id:57,name:'Scacchi Junior',desc:'Impara i pezzi, cattura e dai scacco matto.',world:'logic',play:'chess',how:'Tocca un pezzo bianco e poi una casella illuminata. Completa la missione scritta in alto entro le mosse indicate.'}
  ];

  const rows = [
    ['cat','gatto','🐱','animals',1,'A1'],['dog','cane','🐶','animals',1,'A1'],['bird','uccello','🐦','animals',1,'A1'],['fish','pesce','🐟','animals',1,'A1'],['horse','cavallo','🐴','animals',2,'A1'],['rabbit','coniglio','🐰','animals',2,'A1'],['lion','leone','🦁','animals',3,'A1'],['tiger','tigre','🐯','animals',3,'A1'],['monkey','scimmia','🐵','animals',4,'A2'],['elephant','elefante','🐘','animals',4,'A2'],['bear','orso','🐻','animals',3,'A1'],['duck','anatra','🦆','animals',2,'A1'],['frog','rana','🐸','animals',3,'A1'],['mouse','topo','🐭','animals',2,'A1'],['cow','mucca','🐄','animals',2,'A1'],['turtle','tartaruga','🐢','animals',5,'A2'],['whale','balena','🐋','animals',6,'B1'],['eagle','aquila','🦅','animals',7,'B1'],
    ['apple','mela','🍎','food',1,'A1'],['banana','banana','🍌','food',1,'A1'],['bread','pane','🍞','food',2,'A1'],['milk','latte','🥛','food',2,'A1'],['cheese','formaggio','🧀','food',3,'A1'],['carrot','carota','🥕','food',3,'A1'],['strawberry','fragola','🍓','food',4,'A2'],['water','acqua','💧','food',1,'A1'],['cake','torta','🍰','food',2,'A1'],['egg','uovo','🥚','food',2,'A1'],['rice','riso','🍚','food',3,'A1'],['pizza','pizza','🍕','food',2,'A1'],['grape','uva','🍇','food',3,'A1'],['lemon','limone','🍋','food',3,'A1'],['ice cream','gelato','🍦','food',3,'A1'],['breakfast','colazione','🥣','food',4,'A2'],['lunch','pranzo','🍱','food',4,'A2'],['dinner','cena','🍽️','food',4,'A2'],['vegetables','verdure','🥦','food',5,'A2'],['sandwich','panino','🥪','food',5,'A2'],['bottle','bottiglia','🧴','food',6,'B1'],
    ['red','rosso','🔴','colors',1,'A1'],['blue','blu','🔵','colors',1,'A1'],['green','verde','🟢','colors',1,'A1'],['yellow','giallo','🟡','colors',1,'A1'],['orange','arancione','🟠','colors',2,'A1'],['purple','viola','🟣','colors',2,'A1'],['black','nero','⚫','colors',2,'A1'],['white','bianco','⚪','colors',2,'A1'],['pink','rosa','🩷','colors',2,'A1'],['brown','marrone','🟤','colors',3,'A1'],['grey','grigio','🩶','colors',3,'A1'],['gold','oro','🟨','colors',5,'A2'],['silver','argento','⬜','colors',6,'B1'],
    ['sun','sole','☀️','nature',1,'A1'],['moon','luna','🌙','nature',1,'A1'],['star','stella','⭐','nature',1,'A1'],['tree','albero','🌳','nature',2,'A1'],['flower','fiore','🌸','nature',2,'A1'],['rain','pioggia','🌧️','nature',3,'A1'],['snow','neve','❄️','nature',3,'A1'],['sea','mare','🌊','nature',3,'A1'],['cloud','nuvola','☁️','nature',2,'A1'],['mountain','montagna','⛰️','nature',4,'A2'],['river','fiume','🏞️','nature',4,'A2'],['forest','foresta','🌲','nature',5,'A2'],['weather','tempo atmosferico','🌦️','nature',6,'B1'],
    ['house','casa','🏠','home',1,'A1'],['bed','letto','🛏️','home',2,'A1'],['chair','sedia','🪑','home',2,'A1'],['door','porta','🚪','home',2,'A1'],['table','tavolo','🪵','home',2,'A1'],['window','finestra','🪟','home',3,'A1'],['lamp','lampada','💡','home',3,'A1'],['kitchen','cucina','🍳','home',4,'A2'],['bathroom','bagno','🛁','home',4,'A2'],['garden','giardino','🪴','home',5,'A2'],['living room','salotto','🛋️','home',6,'B1'],
    ['book','libro','📘','school',1,'A1'],['pencil','matita','✏️','school',2,'A1'],['school','scuola','🏫','school',2,'A1'],['teacher','insegnante','👩‍🏫','school',3,'A1'],['backpack','zaino','🎒','school',3,'A1'],['pen','penna','🖊️','school',2,'A1'],['ruler','righello','📏','school',3,'A1'],['notebook','quaderno','📓','school',3,'A1'],['classroom','classe','🏫','school',4,'A2'],['homework','compiti','📝','school',5,'A2'],['lesson','lezione','📚','school',6,'B1'],['question','domanda','❓','school',7,'B1'],['answer','risposta','💬','school',7,'B1'],
    ['mother','mamma','👩','family',1,'A1'],['father','papà','👨','family',1,'A1'],['sister','sorella','👧','family',2,'A1'],['brother','fratello','👦','family',2,'A1'],['family','famiglia','👨‍👩‍👧','family',2,'A1'],['grandmother','nonna','👵','family',3,'A1'],['grandfather','nonno','👴','family',3,'A1'],['baby','bebè','👶','family',2,'A1'],['parents','genitori','👪','family',4,'A2'],['cousin','cugino','🧒','family',5,'A2'],
    ['one','uno','1️⃣','numbers',1,'A1'],['two','due','2️⃣','numbers',1,'A1'],['three','tre','3️⃣','numbers',1,'A1'],['four','quattro','4️⃣','numbers',1,'A1'],['five','cinque','5️⃣','numbers',1,'A1'],['six','sei','6️⃣','numbers',2,'A1'],['seven','sette','7️⃣','numbers',2,'A1'],['eight','otto','8️⃣','numbers',2,'A1'],['nine','nove','9️⃣','numbers',2,'A1'],['ten','dieci','🔟','numbers',2,'A1'],['eleven','undici','11','numbers',3,'A1'],['twelve','dodici','12','numbers',3,'A1'],['thirteen','tredici','13','numbers',4,'A2'],['twenty','venti','20','numbers',5,'A2'],['thirty','trenta','30','numbers',6,'B1'],
    ['head','testa','🙂','body',2,'A1'],['hand','mano','✋','body',2,'A1'],['foot','piede','🦶','body',2,'A1'],['eye','occhio','👁️','body',2,'A1'],['ear','orecchio','👂','body',2,'A1'],['nose','naso','👃','body',2,'A1'],['mouth','bocca','👄','body',2,'A1'],['arm','braccio','💪','body',3,'A1'],['leg','gamba','🦵','body',3,'A1'],['shoulder','spalla','🫲','body',5,'A2'],['finger','dito','☝️','body',5,'A2'],
    ['shirt','maglietta','👕','clothes',2,'A1'],['dress','vestito','👗','clothes',2,'A1'],['shoe','scarpa','👟','clothes',2,'A1'],['hat','cappello','🧢','clothes',3,'A1'],['sock','calzino','🧦','clothes',3,'A1'],['jacket','giacca','🧥','clothes',3,'A1'],['trousers','pantaloni','👖','clothes',4,'A2'],['coat','cappotto','🧥','clothes',5,'A2'],['boots','stivali','🥾','clothes',6,'B1'],
    ['run','correre','🏃','actions',3,'A1'],['jump','saltare','🤸','actions',3,'A1'],['read','leggere','📖','actions',3,'A1'],['write','scrivere','✍️','actions',3,'A1'],['eat','mangiare','🍽️','actions',3,'A1'],['drink','bere','🥤','actions',3,'A1'],['sleep','dormire','😴','actions',3,'A1'],['play','giocare','🎮','actions',3,'A1'],['walk','camminare','🚶','actions',4,'A2'],['swim','nuotare','🏊','actions',4,'A2'],['listen','ascoltare','🎧','actions',5,'A2'],['carry','portare','👜','actions',6,'B1'],['choose','scegliere','✅','actions',7,'B1'],['finish','finire','🏁','actions',7,'B1'],
    ['happy','felice','😊','feelings',3,'A1'],['sad','triste','😢','feelings',3,'A1'],['angry','arrabbiato','😠','feelings',4,'A2'],['tired','stanco','🥱','feelings',4,'A2'],['hungry','affamato','😋','feelings',4,'A2'],['scared','spaventato','😨','feelings',4,'A2'],['excited','entusiasta','🤩','feelings',5,'A2'],['worried','preoccupato','😟','feelings',6,'B1'],
    ['park','parco','🌳','places',3,'A1'],['shop','negozio','🏪','places',3,'A1'],['hospital','ospedale','🏥','places',4,'A2'],['station','stazione','🚉','places',4,'A2'],['library','biblioteca','📚','places',4,'A2'],['beach','spiaggia','🏖️','places',4,'A2'],['city','città','🏙️','places',5,'A2'],['village','villaggio','🏘️','places',6,'B1'],['museum','museo','🏛️','places',7,'B1'],
    ['yesterday','ieri','📆','time',5,'A2'],['today','oggi','🗓️','time',3,'A1'],['tomorrow','domani','📅','time',5,'A2'],['morning','mattina','🌅','time',4,'A2'],['afternoon','pomeriggio','🌇','time',5,'A2'],['evening','sera','🌆','time',5,'A2'],['weekend','fine settimana','🎉','time',6,'B1'],
    ['bus','autobus','🚌','transport',4,'A2'],['train','treno','🚆','transport',4,'A2'],['car','auto','🚗','transport',3,'A1'],['plane','aereo','✈️','transport',5,'A2'],['bicycle','bicicletta','🚲','transport',4,'A2'],['ticket','biglietto','🎫','transport',6,'B1']
  ];

  NS.WORDS = rows.map((w,id)=>({id,en:w[0],it:w[1],emoji:w[2],cat:w[3],lvl:w[4],cefr:w[5]}));

  NS.SENTENCES = [
    {lvl:1,a:'cat',s:'The ___ is sleeping.',it:'Il gatto sta dormendo.'},
    {lvl:1,a:'dog',s:'The ___ can run.',it:'Il cane può correre.'},
    {lvl:1,a:'apple',s:'I eat an ___.',it:'Io mangio una mela.'},
    {lvl:1,a:'book',s:'This is my ___.',it:'Questo è il mio libro.'},
    {lvl:2,a:'sun',s:'The ___ is yellow.',it:'Il sole è giallo.'},
    {lvl:2,a:'water',s:'I drink ___.',it:'Io bevo acqua.'},
    {lvl:2,a:'school',s:'I go to ___.',it:'Io vado a scuola.'},
    {lvl:2,a:'family',s:'I love my ___.',it:'Amo la mia famiglia.'},
    {lvl:3,a:'blue',s:'The sky is ___.',it:'Il cielo è blu.'},
    {lvl:3,a:'chair',s:'Sit on the ___.',it:'Siediti sulla sedia.'},
    {lvl:3,a:'read',s:'I like to ___.',it:'Mi piace leggere.'},
    {lvl:3,a:'happy',s:'I am ___.',it:'Io sono felice.'},
    {lvl:4,a:'teacher',s:'The ___ is in the classroom.',it:'L’insegnante è in classe.'},
    {lvl:4,a:'jacket',s:'Wear your ___.',it:'Indossa la giacca.'},
    {lvl:4,a:'library',s:'We read books at the ___.',it:'Leggiamo libri in biblioteca.'},
    {lvl:5,a:'mountain',s:'The ___ is very high.',it:'La montagna è molto alta.'},
    {lvl:5,a:'swim',s:'I can ___ in the sea.',it:'So nuotare nel mare.'},
    {lvl:5,a:'grandmother',s:'My ___ tells great stories.',it:'Mia nonna racconta belle storie.'},
    {lvl:6,a:'homework',s:'I do my ___ after school.',it:'Faccio i compiti dopo scuola.'},
    {lvl:6,a:'forest',s:'We walk in the ___.',it:'Camminiamo nella foresta.'},
    {lvl:6,a:'bicycle',s:'She rides her ___.',it:'Lei va in bicicletta.'},
    {lvl:7,a:'question',s:'Can you answer this ___ ?',it:'Sai rispondere a questa domanda?'},
    {lvl:7,a:'ticket',s:'Please keep your train ___.',it:'Per favore conserva il biglietto del treno.'},
    {lvl:7,a:'museum',s:'We visit the ___ on Saturday.',it:'Visitiamo il museo sabato.'},
    {lvl:8,a:'choose',s:'You must ___ the correct picture.',it:'Devi scegliere l’immagine corretta.'},
    {lvl:8,a:'weekend',s:'At the ___ we play together.',it:'Nel fine settimana giochiamo insieme.'},
    {lvl:8,a:'worried',s:'She feels ___ before the test.',it:'Si sente preoccupata prima della prova.'}
  ];
})(window.LogicLand);
