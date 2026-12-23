'use strict';
/* Salvataggi: chi aggiorna dalla 9.3 (o da versioni più vecchie) non perde niente, e un codice di backup passa da un dispositivo all'altro. */
const vm=require('vm'),T=require('./load.js'),old=T.load(),neu=T.load({modern:true}),t=T.report('salvataggi'),eq=(a,b,m)=>t.ok(JSON.stringify(a)===JSON.stringify(b),m+': '+JSON.stringify(a)+' invece di '+JSON.stringify(b));
[['Android 6',old],['moderno',neu]].forEach(([n,X])=>{
  const NS=X.NS,d=NS.loadState();eq([d.schema,Object.keys(d.games).length,d.economy.coins],[9,33,20],n+': primo avvio');
  // salvataggio della 9.3 (schema 8): solo livello raggiunto e stelle totali
  const v93={schema:8,profile:{name:'Sofia',age:6,avatar:'🦄'},settings:{sound:true,hints:true},economy:{coins:77,stars:64,streak:3,xp:1200},totals:{correct:300,wrong:20,sessions:41},games:{1:{level:8,wins:9,best:3,correct:80,wrong:4},31:{level:15,wins:20,best:2,correct:90,wrong:9},51:{level:1,wins:0,best:0,correct:0,wrong:0}},english:{words:{cat:{correct:7,wrong:2,box:4,due:123,lastSeen:456}}}};
  X.mem.logicland_kids_v8=JSON.stringify(v93);delete X.mem.logicland_kids_v9;const s=NS.loadState();
  eq([s.schema,s.profile.name,s.profile.avatar,s.economy.coins],[9,'Sofia','🦄',77],n+': dati della 9.3');
  eq(s.games[1].stars,[2,2,2,2,2,2,3,0,0,0,0,0,0,0,0],n+': livelli già superati nella 9.3');eq(s.games[31].stars.filter(x=>x>0).length,15,n+': gioco già finito nella 9.3');
  t.ok(NS.levelState(s,1,8).open,n+': il livello raggiunto resta aperto');t.ok(NS.totalStars(s)>=64,n+': le stelle di prima non si perdono');t.ok(s.unlocked[1]&&s.unlocked[31],n+': i giochi già provati restano aperti');eq(s.english.words.cat.correct,7,n+': parole imparate');
  NS.saveState(s);const again=NS.loadState();eq(again.games[1].stars,s.games[1].stars,n+': salva e ricarica');eq(NS.totalStars(again),NS.totalStars(s),n+': stelle dopo il ricarico');
  // memoria rovinata, piena o vietata: si gioca lo stesso
  X.mem.logicland_kids_v9='{rotto';delete X.mem.logicland_kids_v8;let ok=true;try{eq(NS.loadState().schema,9,n+': memoria rovinata');}catch(e){ok=false;}t.ok(ok,n+': memoria rovinata');
  const set=X.box.localStorage.setItem;X.box.localStorage.setItem=()=>{throw new Error('QuotaExceededError');};const w=console.warn;console.warn=()=>{};ok=true;try{NS.saveState(s);}catch(e){ok=false;}console.warn=w;X.box.localStorage.setItem=set;t.ok(ok,n+': memoria piena, saveState non deve bloccare il gioco');
  // valori impossibili
  const x=NS.normalizeState({schema:9,games:{1:{level:99,stars:[9,-2,'a'],pts:[5000,-1]}},economy:{coins:-5}});eq([x.games[1].stars.slice(0,3),x.games[1].pts.slice(0,2),x.games[1].level,x.economy.coins],[[3,0,0],[1000,0],15,0],n+': valori fuori scala');
});
// backup: codice fatto su un dispositivo e ripristinato sull'altro, con un avatar emoji dentro
const mk=X=>{const s=X.NS.defaultState();s.profile.avatar='🦄';s.profile.name='Zoë 🌟';X.NS.recordWin(s,1,1,{errors:0,speed:1,streak:1});return X.NS.exportBackup(s);};
[[old,neu,'tablet → S24/iPhone'],[neu,old,'S24/iPhone → tablet']].forEach(([a,b,n])=>{let r;try{r=b.NS.importBackup(mk(a));}catch(e){t.ok(false,'backup '+n+': '+e.message);return;}eq([r.profile.avatar,r.profile.name,r.games[1].stars[0]],['🦄','Zoë 🌟',3],'backup '+n);});
// codici delle versioni precedenti, con tutti e due i modi di contare le emoji
const st={schema:8,profile:{avatar:'🐼'},games:{1:{level:4,wins:3,best:2}},economy:{stars:6}};
for(let v=2;v<=8;v++)[x=>Array.from(x),x=>x.split('')].forEach((cut,i)=>{const j=JSON.stringify({app:'LogicLandKids',schema:v,state:st}),sum=cut(j).reduce((a,c)=>(a+c.charCodeAt(0))%65535,0).toString(16),code='LLK'+v+'.'+sum+'.'+Buffer.from(j,'utf8').toString('base64');[old,neu].forEach(X=>{let r=null;try{r=X.NS.importBackup(code);}catch(e){}t.ok(r&&r.games[1].stars[2]===2&&r.profile.avatar==='🐼','codice LLK'+v+' (conteggio '+(i+1)+') non ripristinato');});});
['','ciao','LLK9.1.xx','LLK1.0.aa','LLK9.ff.'+Buffer.from('{}').toString('base64')].forEach(c=>{let e=null;try{old.NS.importBackup(c);}catch(x){e=x;}t.ok(e,'il codice sbagliato «'+c+'» deve essere rifiutato');});
t.end('Aggiornamento dalla 9.3, memoria piena o rovinata, codici LLK2–LLK9 tra dispositivi diversi.');
