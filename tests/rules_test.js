'use strict';
/* Punti, stelle, cancelli, sblocco dei giochi, medaglie, gradi e monete: quello che si vince deve servire, e non ci si deve mai bloccare. */
const T=require('./load.js'),NS=T.load().NS,t=T.report('punti e sblocchi'),eq=(a,b,m)=>t.ok(JSON.stringify(a)===JSON.stringify(b),m+': '+JSON.stringify(a)+' invece di '+JSON.stringify(b));
const P=(errors,speed,streak)=>NS.levelPoints({errors,speed,streak}).total,S=(e,sp,st)=>NS.starsFor(P(e,sp,st),e);
// punti: precisione prima di tutto, poi velocità e serie
eq([P(0,1,1),P(0,0,0),P(1,1,1),P(2,1,1),P(2,0,0)],[1000,700,860,720,420],'punti');
eq([S(0,1,1),S(0,.5,1),S(0,0,0),S(1,1,1),S(1,.5,.5),S(2,0,0),S(2,1,1)],[3,3,2,2,2,1,2],'stelle');
t.ok(S(1,1,1)<3,'con un errore non si possono avere tre stelle');
for(let e=0;e<3;e++)for(let v=0;v<=10;v++){t.ok(P(e,v/10,.5)>=P(e,Math.max(0,v-1)/10,.5),'più veloce non deve valere meno');if(e)t.ok(P(e,v/10,.5)<P(e-1,v/10,.5),'un errore in più deve valere meno');}
// ordine di apertura dei giochi
const A=NS.GAME_ORDER.map(id=>NS.UNLOCK_AT[id]),ids=NS.GAMES.map(g=>g.id);
eq(NS.GAME_ORDER.slice().sort((a,b)=>a-b),ids.slice().sort((a,b)=>a-b),'tutti i giochi hanno una soglia');
eq(A.filter(v=>v===0).length,8,'giochi aperti all’inizio');
const G=A.filter(v=>v>0);G.forEach((v,i)=>{if(i)t.ok(v>G[i-1],'le soglie devono crescere');if(i>1)t.ok(v-G[i-1]>=G[i-1]-G[i-2]-1,'le distanze tra una soglia e l’altra devono crescere piano');});
const worlds=new Set(NS.STARTERS.map(id=>NS.GAMES.find(g=>g.id===id).world));t.ok(worlds.size>=6,'i giochi iniziali devono venire da mondi diversi');
// un bambino che gioca: sceglie il gioco aperto con meno livelli fatti e prende sempre le stesse stelle
function child(res){
  const s=NS.defaultState();NS.syncUnlocks(s);const log=[];let plays=0,wait=0,flat=0;
  while(plays<3000){
    const open=NS.GAMES.filter(g=>NS.gameOpen(s,g.id)).map(g=>[NS.sum(s.games[g.id].stars),g.id]).filter(x=>x[0]<45).sort((a,b)=>a[0]-b[0]);if(!open.length)break;
    const id=open[0][1],l=NS.nextLevel(s,id),before=NS.totalStars(s);t.ok(NS.levelState(s,id,l).open,'il livello proposto deve essere aperto');
    const r=NS.recordWin(s,id,l,res(plays));plays++;wait++;if(r.unlocked.length||r.gatesOpened.length||r.medal||r.rankUp||r.nextJustOpened){log.push(wait);wait=0;}
    flat=NS.totalStars(s)===before?flat+1:0;if(flat>=33)break; // non prende più stelle: è arrivato dove poteva
  }
  return {s:s,plays:plays,open:NS.GAMES.filter(g=>NS.gameOpen(s,g.id)).length,stars:NS.totalStars(s),log:log};
}
const ace=child(()=>({errors:0,speed:1,streak:1}));eq([ace.open,ace.stars],[33,33*45],'chi gioca benissimo apre tutto e arriva a 1485 stelle');
t.ok(ace.log.every(w=>w<=2),'ogni vittoria deve portare subito qualcosa: livello, cancello, gioco, medaglia o grado');
eq(NS.rankOf(NS.totalPoints(ace.s)).name,'Leggenda','grado finale');t.ok(NS.GAMES.every(g=>NS.medals(ace.s,g.id).diamond),'45 stelle danno il diamante');
const mid=child(()=>({errors:1,speed:.6,streak:.6}));t.ok(mid.open===33,'con due stelle a livello si aprono tutti i giochi');t.ok(NS.GAMES.every(g=>mid.s.games[g.id].stars[14]>0),'con due stelle a livello si arriva al livello 15 di ogni gioco');
const low=child(()=>({errors:2,speed:0,streak:0}));t.ok(low.open===33,'anche con una stella sola a livello si aprono tutti i giochi ('+low.open+')');
// cancelli: con cinque stelle nei primi cinque livelli il 6 resta chiuso, e la mappa dice quante ne mancano
let s=NS.defaultState();for(let l=1;l<=5;l++)NS.recordWin(s,1,l,{errors:2,speed:0,streak:0});let L=NS.levelState(s,1,6);eq([L.open,L.why,L.missing],[false,'gate',3],'cancello del livello 6');
eq(NS.nextLevel(s,1),1,'davanti a un cancello chiuso si propone di migliorare un livello');
let r=NS.recordWin(s,1,1,{errors:0,speed:1,streak:1});eq([r.gained,r.gatesOpened.length,r.stars],[2,0,3],'migliorare un livello dà stelle nuove');r=NS.recordWin(s,1,2,{errors:1,speed:1,streak:1});eq(r.gatesOpened,[6],'il cancello si apre appena bastano le stelle');
// ripetere un livello già perfetto non regala stelle, ma dà comunque qualche moneta
s=NS.defaultState();r=NS.recordWin(s,1,1,{errors:0,speed:1,streak:1});const c=s.economy.coins;r=NS.recordWin(s,1,1,{errors:0,speed:1,streak:1});eq([r.gained,r.coins,s.economy.coins-c],[0,15,15],'rigiocare');
r=NS.recordWin(s,1,1,{errors:2,speed:0,streak:0});eq([s.games[1].stars[0],s.games[1].pts[0]],[3,1000],'un risultato peggiore non cancella quello migliore');
// medaglie ai livelli 5, 10, 15
s=NS.defaultState();const md=[];for(let l=1;l<=15;l++){r=NS.recordWin(s,7,l,{errors:0,speed:1,streak:1});if(r.medal)md.push(l+r.medal);}eq(md,['5bronzo','10argento','15oro'],'medaglie');t.ok(r.diamond,'diamante al quindicesimo livello perfetto');
// gradi raggiungibili e in ordine; monete: gli avatar costano sempre di più
NS.RANKS.forEach((x,i)=>{if(i)t.ok(x[2]>NS.RANKS[i-1][2],'gradi in ordine');});t.ok(NS.RANKS[11][2]<33*15*1000,'l’ultimo grado deve essere raggiungibile');
NS.AVATARS.forEach((x,i)=>{if(i)t.ok(x[1]>=NS.AVATARS[i-1][1],'avatar in ordine di prezzo');});t.ok(NS.sum(NS.AVATARS.map(a=>a[1]))<ace.s.economy.coins,'giocando si possono comprare tutti gli avatar');
s=NS.defaultState();s.settings.unlockAll=true;t.ok(NS.GAMES.every(g=>NS.gameOpen(s,g.id)&&NS.levelState(s,g.id,15).open),'l’interruttore dei genitori apre tutto');
t.end('Simulati tre bambini: '+ace.plays+', '+mid.plays+' e '+low.plays+' partite, mai bloccati.');
