'use strict';
/* Elenca tutte le frasi che l'app legge ad alta voce, per lingua. La usa tools/build_audio.py per registrarle.
   Inglese e spagnolo: parole, frasi, indovinelli e botta e risposta. Italiano (voce guida): si fanno girare i giochi
   e si raccolgono le istruzioni; i problemi con i numeri si registrano a pezzi (NS.sayParts).   node tools/voices.js > voci.json */
const T=require('../tests/load.js');
exports.collect=function(rep){
  const NS=T.load({modern:true}).NS,out={en:{},es:{},it:{}},add=(l,t)=>{t=String(t||'').trim();if(t)out[l][NS.voiceKey(t)]=t;};
  const by={};NS.WORDS.forEach(w=>{by[w.en]=w;add('en',w.en);});NS.WORDS_ES.forEach(w=>{add('es',w.es);add('es',NS.esBare(w));});
  const fill=(s,b)=>s.s.replace('___',b).replace(' ?','?');
  NS.SENTENCES.forEach(s=>add('en',fill(s,s.a)));NS.SENTENCES_ES.forEach(s=>add('es',fill(s,NS.esBare(by[s.a]))));
  NS.RIDDLES.forEach(r=>{add('en',r.en);add('es',r.es);});
  NS.TALKS.forEach(t=>['en','es'].forEach(l=>{add(l,t[l][0]);add(l,t[l][1]);}));
  for(let n=0;n<=100;n++)add('it',n);
  const st=NS.defaultState();
  NS.GAMES.filter(g=>!g.play).forEach(g=>{for(let l=1;l<=15;l++){const n=NS.countFor(g.id,l),row=NS.levelRow(g.id,l);let quiet=0;
    // si continua finché per un bel po' non esce nessuna frase nuova
    for(let k=0;k<(rep||4000)&&quiet<(g.id===40||g.id===31?500:40);k++){const mem={};let fresh=false;for(let i=0;i<n;i++){const q=NS.GEN[g.id](l,{i:i,n:n,mem:mem,state:st,row:row}),t=NS.plain(q.say||q.ask);if(q.voice===false)continue;
      (/\d/.test(t)?NS.sayParts(t):[t]).forEach(p=>{const key=NS.voiceKey(p);if(!out.it[key]){out.it[key]=p;fresh=true;}});}quiet=fresh?0:quiet+1;}}});
  return out;
};
if(require.main===module)process.stdout.write(JSON.stringify(exports.collect()));
