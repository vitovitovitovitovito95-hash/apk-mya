'use strict';
/* Voci: ogni parola e ogni frase che l'app può leggere ad alta voce ha la sua registrazione dentro l'app (quindi funziona senza internet),
   non ci sono file inutili, e le frasi con i numeri si dividono in pezzi che esistono tutti.
   Uso: node tests/audio_test.js [ripetizioni per livello] */
const fs=require('fs'),path=require('path'),T=require('./load.js'),NS=T.load().NS,t=T.report('voci'),REP=+process.argv[2]||60,AUDIO=path.join(T.APP,'audio');
const need=require('../tools/voices.js').collect(REP),INDEX=NS.AUDIO_INDEX,name={en:'inglese',es:'spagnolo',it:'italiano'},code={en:'en-GB',es:'es-ES',it:'it-IT'};let n=0;

Object.keys(need).forEach(l=>Object.keys(need[l]).forEach(k=>{n++;t.ok(INDEX[l+'|'+k],'manca la voce '+name[l]+' «'+need[l][k]+'»');}));
// ogni voce dell'indice ha un file MP3 vero, e ogni file è usato
const used={};Object.keys(INDEX).forEach(k=>{const f=INDEX[k],p=path.join(AUDIO,f);used[f]=1;if(!t.ok(fs.existsSync(p),'manca il file '+f+' per «'+k+'»'))return;const b=fs.readFileSync(p);t.ok(b.length>=400&&(b.slice(0,3).toString()==='ID3'||(b[0]===255&&(b[1]&224)===224)),'file audio rovinato '+f);});
['en','es','it'].forEach(l=>{const list=fs.readdirSync(path.join(AUDIO,l));t.ok(list.length>250,'poche voci in '+name[l]);list.forEach(f=>t.ok(used[l+'/'+f],'file mai usato '+l+'/'+f));});
t.ok(fs.readdirSync(AUDIO).every(f=>['en','es','it'].indexOf(f)>=0),'cartella audio: c’è qualcosa di troppo');

// ogni domanda: la frase che si ascolta da sola e quella detta dopo la risposta si possono leggere davvero
const st=NS.defaultState();let spoken=0;
NS.GAMES.filter(g=>!g.play).forEach(g=>{for(let l=1;l<=15;l++){const c=NS.countFor(g.id,l),row=NS.levelRow(g.id,l);for(let r=0;r<Math.min(REP,12);r++){const mem={};for(let i=0;i<c;i++){
  const q=NS.GEN[g.id](l,{i:i,n:c,mem:mem,state:st,row:row}),w='gioco '+g.id+' livello '+l;[q.speak,q.sayAfter].forEach(s=>{if(s){spoken++;t.ok(NS.hasAudio(s[0],s[1]),w+': non si può ascoltare «'+s[0]+'»');}});
  if(q.voice!==false){spoken++;t.ok(NS.hasAudio(NS.plain(q.say||q.ask),'it-IT'),w+': la guida non sa leggere «'+NS.plain(q.say||q.ask)+'»');}}}}});
NS.WORDS.forEach(w=>t.ok(NS.hasAudio(w.en,code.en),'parola inglese '+w.en));NS.WORDS_ES.forEach(w=>t.ok(NS.hasAudio(w.es,code.es)&&NS.hasAudio(NS.esBare(w),code.es),'parola spagnola '+w.es));

// frasi con i numeri: pezzi nell'ordine giusto
[['Luna ha 7 fragole e ne trova altre 4. Quante sono?',['luna ha','7','fragole e ne trova altre','4','quante sono?']],['Quante mele ci sono?',['quante mele ci sono?']],['3 + 4',['3','4']]].forEach(x=>t.ok(JSON.stringify(NS.sayParts(x[0]))===JSON.stringify(x[1]),'pezzi sbagliati: '+JSON.stringify(NS.sayParts(x[0]))));
t.end(n+' frasi da leggere, '+Object.keys(INDEX).length+' registrazioni, '+spoken+' ascolti provati nelle domande.');
