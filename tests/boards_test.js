'use strict';
/* Dama e Scacchi: regole controllate con un secondo generatore di mosse scritto a parte e con i conteggi pubblicati,
   e bravura di ogni avversario misurata facendogli giocare centinaia di partite contro tre "bambini" automatici.
   Uso: node tests/boards_test.js [partite per livello] [solo questi livelli: D8,S8…]     (di serie 8; 60 per misure precise) */
const T=require('./load.js'),NS=T.load().NS,t=T.report('dama e scacchi'),R=n=>Array.from({length:n},(_,i)=>i),GAMES=+process.argv[2]||8,ONLY=(process.argv[3]||'').split(',').filter(Boolean);

/* ---------- Partenza: sempre tutti i pezzi ---------- */
const start=NS.damaRules(),king=NS.chessRules();
t.ok(start.count(1)===12&&start.count(-1)===12,'la Dama comincia con 24 pedine');t.ok(king.count(1)===16&&king.count(-1)===16,'gli Scacchi cominciano con 32 pezzi');
R(64).forEach(q=>{if(start.at(q))t.ok(start.dark(q),'pedina su una casella chiara');});t.ok(start.dark(63),'Dama italiana: casella scura in basso a destra');t.ok(!king.dark(63),'Scacchi: casella chiara in basso a destra');

/* ---------- Dama italiana: secondo generatore ----------
   Scacchiera come testo di 64 caratteri: w W pedina e dama chiara, b B scure, punto = vuota. */
const rot=s=>s.split('').reverse().join('').replace(/[wWbB]/g,c=>({w:'b',b:'w',W:'B',B:'W'})[c]);
function eats(s,q){ // tutte le prese complete della pedina chiara in q
  const k=s[q]==='W',out=[],go=(board,at,len,kings,first)=>{
    let more=false;for(const [dy,dx] of k?[[-1,-1],[-1,1],[1,-1],[1,1]]:[[-1,-1],[-1,1]]){
      const y=Math.floor(at/8),x=at%8,ty=y+2*dy,tx=x+2*dx;if(ty<0||tx<0||ty>7||tx>7)continue;const m=(y+dy)*8+x+dx,c=board[m],to=ty*8+tx;
      if((c==='b'||c==='B'&&k)&&board[to]==='.'){more=true;const n=board.split('');n[m]='-';go(n.join(''),to,len+1,kings+(c==='B'?1:0),first<0&&c==='B'?len:first);}
    }
    if(!more&&len)out.push({len,k:k?1:0,kings,first:first<0?99:first,end:put(board,at,k?'W':at<8?'W':'w')});
  };
  const b=s.split('');b[q]='.';go(b.join(''),q,0,0,-1);return out;
}
const put=(b,q,c)=>{const n=b.replace(/-/g,'.').split('');n[q]=c;return n.join('');};
function after(s){ // posizioni raggiungibili muovendo le chiare
  let e=[];R(64).forEach(q=>{if(/[wW]/.test(s[q]))e=e.concat(eats(s,q));});
  if(e.length){['len','k','kings'].forEach(f=>{const m=Math.max(...e.map(x=>x[f]));e=e.filter(x=>x[f]===m);});const m=Math.min(...e.map(x=>x.first));return e.filter(x=>x.first===m).map(x=>x.end);}
  const o=[];R(64).forEach(q=>{const c=s[q];if(!/[wW]/.test(c))return;for(const [dy,dx] of c==='W'?[[-1,-1],[-1,1],[1,-1],[1,1]]:[[-1,-1],[-1,1]]){const y=Math.floor(q/8)+dy,x=q%8+dx;if(y<0||x<0||y>7||x>7||s[y*8+x]!=='.')continue;const b=s.split('');b[q]='.';o.push(put(b.join(''),y*8+x,c==='W'||y===0?'W':'w'));}});return o;
}
const D=NS.dama,text=b=>b.map(p=>p===1?'w':p===2?'W':p===-1?'b':p===-2?'B':'.').join('');
let seen=0,big=0,royal=0;
R(400).forEach(g=>{
  let b=D.start(),s=1;if(g%2){b=R(64).map(q=>((q>>3)+q%8)%2?0:Math.random()<.42?(Math.random()<.5?1:-1)*(Math.random()<.4?2:1):0).map((p,q)=>p===1&&q<8?2:p===-1&&q>55?-2:p);}
  for(let k=0;k<70;k++){
    const ms=D.moves(b,s),mine=ms.map(m=>text(D.apply(b,m))).map(x=>s>0?x:rot(x)).sort(),his=after(s>0?text(b):rot(text(b))).sort();
    if(!t.ok(mine.join()===his.join(),'Dama: mosse diverse dal secondo generatore, es. '+text(b)+' tocca a '+s))return;seen++;if(!ms.length)break;if(ms[0].x.length>1)big++;if(ms.length&&ms[0].x.some(x=>Math.abs(b[x])===2))royal++;
    b=D.apply(b,ms[Math.floor(Math.random()*ms.length)]);s=-s;
  }
});
t.ok(big>200&&royal>200,'Dama: poche prese multiple provate ('+big+', '+royal+')');

/* ---------- Scacchi: numero di posizioni raggiungibili, confrontato con i valori pubblicati ----------
   (posizioni senza promozioni ai livelli usati: qui il pedone diventa sempre regina) */
[['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -',[20,400,8902]],['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq -',[48,2039,97862]],['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - -',[14,191,2812,43238]]].forEach(x=>{const G=NS.chess();G.fen(x[0]);x[1].forEach((v,i)=>{const n=G.perft(i+1);t.ok(n===v,'Scacchi: '+n+' posizioni invece di '+v+' a profondità '+(i+1)+' in '+x[0]);});});
const pos=(f,s)=>{const G=NS.chess();G.fen(f);t.ok(G.state()===s,'Scacchi: «'+f+'» deve dare '+(s||'partita aperta')+', non '+G.state());};
pos('R5k1/5ppp/8/8/8/8/8/6K1 b - -','mate');pos('7k/5Q2/6K1/8/8/8/8/8 b - -','stale');pos('8/8/4k3/8/8/3NK3/8/8 w - -','bare');pos('8/8/4k3/8/8/3QK3/8/8 w - -','');
{const G=NS.chess(),key=()=>JSON.stringify([G.b.slice(0,128),G.turn()]);R(60).forEach(()=>{G.reset();const stack=[];for(let k=0;k<80;k++){const ms=G.moves();if(!ms.length)break;stack.push(key());G.play(ms[Math.floor(Math.random()*ms.length)]);}while(stack.length){G.undo();if(!t.ok(key()===stack.pop(),'Scacchi: tornando indietro la posizione cambia'))break;}});}

/* ---------- Avversari: quanto spesso vince un bambino a ogni livello ---------- */
const KIDS=[{n:'principiante',d:1,rnd:.35,slack:80},{n:'medio',d:2,rnd:.14,slack:30},{n:'bravo',d:3,rnd:.04,slack:10}];
// il bambino guarda anche la missione del livello
function kidMove(A,r,kid,chess){
  const ms=A.moves();let c=[];
  if(r.k==='king'||r.k==='both')c=ms.filter(m=>m.up);else if(r.k==='promo')c=ms.filter(m=>m.up);else if(r.k==='castle')c=ms.filter(m=>m.side);else if(r.k==='queen')c=ms.filter(m=>m.hits.length&&A.at(m.hits[0])===-5);
  else if(r.k==='check')c=ms.filter(m=>{const G=A.game;G.play(m.ref);const y=G.check();G.undo();return y&&A.score(m,1)>-150;});
  if(c[0])return c[0];
  // per portare un pedone (o una pedina) in fondo lo spinge avanti, se non lo perde
  if((r.k==='promo'||r.k==='king')&&Math.random()>=kid.rnd){const v=ms.map(m=>[A.score(m,Math.min(kid.d,2)),m]),top=Math.max(...v.map(x=>x[0])),ok=v.filter(x=>A.at(x[1].f)===1&&x[0]>=top-60).map(x=>x[1]).sort((a,b)=>a.t-b.t);if(ok.length&&ok[0].t<40)return ok[0];}
  return NS.boardPick(A,kid);
}
function play(chess,r,kid){
  const A=chess?NS.chessRules():NS.damaRules(),st=NS.boardStat();let n=0;
  for(;;){
    A.play(kidMove(A,r,kid,chess),st);n++;const g=NS.boardGoal(st,r);if(g&&g[0]>=1)return [1,n];const o=A.over();if(o==='lost')return [1,n];if(o)return [!chess&&A.worth(1)>A.worth(-1)?1:.5,n];
    if(r.T&&n>=r.T)return [0,n];if(n>130)return [.5,n];
    A.play(NS.boardPick(A,r.ai),st);const p=A.over();if(p==='lost')return [0,n];if(p)return [!chess&&A.worth(1)>A.worth(-1)?1:.5,n];
  }
}
const table=[];
[56,57].forEach(id=>{
  const chess=id===57,rate=NS.LEVELS[id].map((r,i)=>KIDS.map(k=>{let w=0,len=[];const T0=Date.now();for(let g=0;g<GAMES&&!(ONLY.length&&ONLY.indexOf((chess?'S':'D')+(i+1))<0);g++){const x=play(chess,r,Object.assign({},k,{d:chess?Math.min(k.d,2+(k.d>2?1:0)):k.d}));w+=x[0];len.push(x[1]);}len.sort((a,b)=>a-b);return {w:w/GAMES,n:len[len.length>>1],ms:Date.now()-T0};}));
  rate.forEach((x,i)=>x[0].n&&table.push((chess?'S':'D')+(i+1)+' '+x.map((y,k)=>KIDS[k].n+' '+Math.round(y.w*100)+'% ('+y.n+')').join('  ')+'  '+NS.LEVELS[id][i].goal+'  '+x.reduce((a,y)=>a+y.ms,0)+' ms'));
  if(ONLY.length)return;const all=rate.map(x=>(x[0].w+x[1].w+x[2].w)/3),name=chess?'Scacchi':'Dama',mean=(a,b)=>NS.sum(all.slice(a,b))/(b-a);
  t.ok(rate[0][0].w>=.6,name+': il primo livello deve riuscire anche a chi comincia ('+rate[0][0].w+')');
  t.ok(mean(0,5)>mean(5,10)&&mean(5,10)>mean(10,15),name+': più avanti si va, meno si vince: '+[mean(0,5),mean(5,10),mean(10,15)].map(x=>x.toFixed(2)));
  // poche partite possono andare male per caso: prima di dire che è impossibile se ne giocano altre 24
  let last=rate[14][2].w;if(last<.12){let w=last*GAMES;for(let g=0;g<24;g++)w+=play(chess,NS.LEVELS[id][14],Object.assign({},KIDS[2],{d:3}))[0];last=w/(GAMES+24);}
  t.ok(last>=.08&&(GAMES<40||last<=.85),name+': l’ultimo livello deve essere difficile ma possibile per chi è bravo ('+last+')');
  t.ok(rate[14][0].w<=.4,name+': il Drago non si batte giocando a caso ('+rate[14][0].w+')');
});
if(process.argv[2])console.log(table.join('\n'));
t.end(seen+' posizioni di Dama confrontate; '+GAMES*90+' partite giocate dai bambini automatici.');
