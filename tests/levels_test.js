'use strict';
/* Ogni gioco ha 15 livelli e ogni livello è più difficile di quello prima, con passi simili tra loro.
   Il carico (NS.DIFF) è calcolato dalla tabella del livello: oggetti, passaggi, regole, tempo… (vedi core.js → defineLevels). */
const T=require('./load.js'),NS=T.load().NS,t=T.report('livelli');
t.ok(NS.GAMES.length===33,'i giochi devono essere 33');t.ok(new Set(NS.GAMES.map(g=>g.id)).size===33,'numeri di gioco ripetuti');
const worst=[];
NS.GAMES.forEach(g=>{
  const n=g.id+' '+g.name,L=NS.LEVELS[g.id];
  if(!t.ok(L&&L.length===15,n+': servono 15 livelli'))return;
  t.ok(g.play?typeof NS.PLAY[g.play]==='function':typeof NS.GEN[g.id]==='function',n+': manca il gioco');
  t.ok(g.name&&g.desc&&g.world&&(!g.play||g.how),n+': manca nome, descrizione o spiegazione');
  // la frase che dice che cosa cambia in quel livello
  L.forEach((r,i)=>t.ok(r.t&&r.t.length>=8&&r.t.length<=64,n+' L'+(i+1)+': descrizione mancante o troppo lunga «'+r.t+'»'));
  t.ok(new Set(L.map(r=>r.t)).size===15,n+': due livelli con la stessa descrizione');
  // crescita: sempre in salita, nessun gradino troppo piccolo o troppo alto
  const load=L.map(r=>r.load),step=load.slice(1).map((v,i)=>v-load[i]),mean=(load[14]-load[0])/14;
  step.forEach((s,i)=>{const k=s/mean;t.ok(s>0,n+': il livello '+(i+2)+' non è più difficile del '+(i+1));t.ok(k>=.42&&k<=(i===13?2.05:1.8),n+': gradino irregolare tra livello '+(i+1)+' e '+(i+2)+' ('+k.toFixed(2)+' volte la media)');});
  t.ok(load[14]>=load[0]*2.5,n+': tra il primo e l’ultimo livello cambia troppo poco');
  worst.push([Math.max.apply(null,step.map(s=>s/mean)),Math.min.apply(null,step.map(s=>s/mean))]);
  // il livello 15 dura almeno quanto il primo
  if(!g.play){const q=l=>NS.countFor(g.id,l);t.ok(q(1)>=2&&q(15)>=q(1)-1,n+': numero di domande');for(let l=1;l<=15;l++)t.ok(q(l)<=20,n+' L'+l+': troppe domande');}
});
t.end('33 giochi × 15 livelli, gradini tra '+Math.min.apply(null,worst.map(w=>w[1])).toFixed(2)+' e '+Math.max.apply(null,worst.map(w=>w[0])).toFixed(2)+' volte il passo medio.');
