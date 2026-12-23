'use strict';
/* Tetris e Macchia Sprint giocati da giocatori automatici con le stesse regole dell'app (senza grafica).
   Tetris: chi gioca con calma deve finire ogni livello. Sprint: con riflessi normali ce la si fa, e il campo è sempre attraversabile.
   Uso: node tests/action_test.js [partite per livello] */
const T=require('./load.js'),NS=T.load().NS,t=T.report('tetris e sprint'),R=n=>Array.from({length:n},(_,i)=>i),GAMES=+process.argv[2]||10,med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],rows=[];

/* ---------- Tetris: regole di base ---------- */
{
  const G=NS.tetris({c:6,h:8,set:'O',m:3,k:'lines',ms:900});G.spawn();const put=x=>{while(G.piece.x>x)G.move(-1);while(G.piece.x<x)G.move(1);while(G.down());const f=G.lock();const n=G.clear(f);G.spawn();return n;};
  t.ok(put(0)===0&&put(2)===0&&put(4)===2,'tre quadrati affiancati completano due righe');t.ok(G.grid.every(r=>r.every(v=>!v)),'dopo le due righe il campo è vuoto');t.ok(!G.move(-9)&&G.done===2&&!G.won(),'righe contate');
  put(0);put(2);put(4);t.ok(G.won(),'obiettivo raggiunto');
  const H=NS.tetris({c:7,h:9,set:'I',m:3,k:'lines',ms:900});H.spawn();t.ok(H.turn()&&H.piece.m.length===4,'il bastone si gira');while(H.move(1));t.ok(H.piece.x===6,'il bastone in piedi arriva al bordo');t.ok(H.turn()&&H.piece.x+3<=6,'girando vicino al muro il pezzo si sposta di lato');
  const M=NS.tetris({c:6,h:10,set:'IO',m:1,k:'multi',mul:2,ms:900,garb:[2]});t.ok(M.grid.slice(-2).every(r=>r.filter(v=>v).length===5),'righe già piene con un buco');
  const J=NS.tetris({c:8,h:12,set:'IO',m:4,k:'gems',ms:900,garb:[1,1,1]});t.ok(NS.sum(J.grid.map(r=>r.filter(v=>v==='*').length))===4,'gemme sepolte');
  const K=NS.tetris({c:6,h:10,set:'O',m:9,k:'lines',ms:900,rise:1});K.spawn();while(K.down());K.lock();t.ok(K.rise()&&K.grid[9].filter(v=>v).length===5&&!K.rise(),'il pavimento sale una volta sola');
}
/* ---------- Tetris: 15 livelli ---------- */
// Gioca l'aiuto dell'app. Dove ci sono pietre o righe da fare insieme si provano tutti gli schemi scelti: nessuno si vince per fortuna, nessuno è infinito.
NS.LEVELS[51].forEach((r,i)=>{
  const n='Tetris L'+(i+1),seeds=NS.TETRIS[i+1]||R(GAMES).map(()=>0),used=[];t.ok(!r.garb===!NS.TETRIS[i+1],n+': gli schemi provati servono dove ci sono pietre');let falls=0;
  seeds.forEach(seed=>{const G=NS.tetris(r,seed);G.spawn();let k=0;while(!G.won()&&k++<300){const b=G.best();if(b){const p=G.piece;p.m=b.m;p.x=b.x;p.y=b.y;G.clear(G.lock());G.rise();}if(!b||!G.spawn()){falls++;G.wipe();G.spawn();}}used.push(G.won()?G.used:999);});
  const m=med(used),lo=Math.min.apply(null,used),hi=Math.max.apply(null,used);
  t.ok(!falls,n+': la torre arriva al soffitto '+falls+' volte');t.ok(m<=r.par&&m>=r.par*.6,n+': servono '+m+' pezzi, previsti '+r.par);t.ok(lo>=r.par*.5&&hi<=r.par*(r.garb?1:1.5),n+': pezzi da '+lo+' a '+hi+', previsti '+r.par);
  t.ok(new Set(seeds).size===seeds.length||!seeds[0],n+': schema ripetuto');rows.push(n+' '+r.goal+': da '+lo+' a '+hi+' pezzi, di solito '+m+' (punti pieni fino a '+r.par+')');
});

/* ---------- Sprint: 15 livelli, in verticale e in orizzontale ---------- */
// giocatore con un ritardo di reazione e una mira imprecisa
function run(r,ahead,delay,noise){
  const G=NS.sprint(r,ahead),dt=1/60,q=[];let hits=0,time=0,off=0,seen=null,stuck='';
  while(!G.ended&&time<400){time+=dt;const b=G.next();if(b!==seen){seen=b;off=(Math.random()+Math.random()+Math.random()-1.5)*noise*1.4;if(b&&b.k==='p'){const c=G.gap(b);if(c-b.g/2<0||c+b.g/2>100)stuck='varco fuori dal campo';}}q.push(G.aim()+off);if(q.length>delay/dt)G.to=q.shift();G.step(dt).forEach(e=>{if(e[0]==='hit')hits++;});}
  return {hits:hits,time:time,ok:G.ended,stuck:stuck};
}
const slow={};
NS.LEVELS[52].forEach((r,i)=>[['verticale',54],['orizzontale',118]].forEach(v=>{
  const n='Sprint L'+(i+1)+' '+v[0],fail=a=>a.filter(x=>x.hits>2).length/a.length,mean=a=>NS.sum(a.map(x=>x.hits))/a.length;
  // bravissimo · riflessi normali · bambino piccolo (quasi mezzo secondo per reagire, mira incerta)
  const good=R(GAMES).map(()=>run(r,v[1],.05,0)),fair=R(GAMES*2).map(()=>run(r,v[1],.32,10)),kid=R(GAMES*2).map(()=>run(r,v[1],.42,14)),all=good.concat(fair,kid);
  t.ok(all.every(x=>x.ok),n+': non finisce');t.ok(!all.some(x=>x.stuck),n+': varco fuori dal campo');t.ok(mean(good)<=.4,n+': un giocatore perfetto urta '+mean(good)+' volte');
  t.ok(fail(fair)<=(i<10?.35:.8),n+': riflessi normali, perso '+Math.round(fail(fair)*100)+'%');if(i<3)t.ok(fail(kid)<=.15,n+': troppo difficile per cominciare, perso '+Math.round(fail(kid)*100)+'%');
  (slow[v[0]]=slow[v[0]]||[]).push(mean(kid));const s=med(fair.map(x=>x.time));t.ok(s>=13&&s<=75,n+': dura '+Math.round(s)+' s');rows.push(n+' '+r.goal+': '+Math.round(s)+' s · urti e partite perse: '+[good,fair,kid].map(x=>mean(x).toFixed(1)+' '+Math.round(fail(x)*100)+'%').join(' | '));
}));
Object.keys(slow).forEach(k=>{const m=(a,b)=>NS.sum(slow[k].slice(a,b))/(b-a);t.ok(m(0,5)<m(5,10)&&m(5,10)<m(10,15),'Sprint '+k+': gli urti devono crescere da un mondo all’altro: '+[m(0,5),m(5,10),m(10,15)].map(x=>x.toFixed(1)));});
if(process.argv[2])console.log(rows.join('\n'));
t.end(NS.sum(R(15).map(i=>(NS.TETRIS[i+1]||R(GAMES)).length))+' partite di Tetris e '+GAMES*150+' corse di Sprint.');
