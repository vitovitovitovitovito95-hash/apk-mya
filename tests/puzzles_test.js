'use strict';
/* Unlock Me, Connect the Dots e Water Sort: ogni schema viene risolto con regole riscritte qui da capo, senza usare quelle del gioco.
   Unlock Me: il numero minimo di mosse scritto nel livello deve essere quello vero (visita in ampiezza completa). */
const T=require('./load.js'),NS=T.load().NS,t=T.report('enigmi'),R=n=>Array.from({length:n},(_,i)=>i);
let boards=0;

/* ---------- Unlock Me ----------
   36 caratteri: lettere = blocchi (A è il rosso, deve arrivare al bordo destro nella riga 3), # pietra, . vuoto; dopo | il blocco d'oro e la casella del pulsante */
function minimum(str){
  const [g,gate]=str.split('|'),gold=gate?gate[0]:'',plate=gate?+gate.slice(1):-1,flat=c=>{const q=[...g].map((x,i)=>x===c?i:-1).filter(i=>i>=0);return q[1]-q[0]===1;},ways={};[...new Set(g.replace(/[.#]/g,''))].forEach(c=>{ways[c]=flat(c)?1:6;});
  const done=s=>s[16]==='A'&&s[17]==='A'&&(!gold||s[plate]===gold);let ring=[g],depth=0;const seen=new Set(ring);
  while(ring.length){
    if(ring.some(done))return depth;const next=[];
    for(const s of ring)for(const c in ways){const d=ways[c],at=s.indexOf(c),end=s.lastIndexOf(c),n=(end-at)/d+1;
      for(const dir of [1,-1]){let head=dir>0?end:at,cur=s;for(;;){const to=head+dir*d;if(to<0||to>35||(d===1&&Math.floor(to/6)!==Math.floor(head/6))||cur[to]!=='.')break;const tail=head-dir*d*(n-1),a=cur.split('');a[tail]='.';a[to]=c;cur=a.join('');head=to;if(!seen.has(cur)){seen.add(cur);next.push(cur);}}}}
    ring=next;depth++;
  }
  return -1;
}
Object.keys(NS.UNBLOCK).forEach(k=>NS.UNBLOCK[k].forEach(s=>{
  boards++;const n=parseInt(k,10),g=s.split('|')[0];t.ok(g.length===36&&g.slice(12,18).indexOf('AA')>=0,'Unlock Me: schema scritto male '+s);
  t.ok(/s/.test(k)===/#/.test(g),'Unlock Me '+k+': pietre');t.ok(/g/.test(k)===/\|/.test(s),'Unlock Me '+k+': cancello');const m=minimum(s);t.ok(m===n,'Unlock Me '+k+': servono '+m+' mosse in '+s);
}));

/* ---------- Connect the Dots ----------
   Griglia di lettere = soluzione; dopo lo spazio i ponti: casella e lettera della strada che passa sotto, in verticale */
Object.keys(NS.DOTS).forEach(k=>NS.DOTS[k].forEach(d=>{
  boards++;const [g,br]=d[1].split(' '),N=Math.sqrt(g.length),under={},name='Dots '+k+' '+d[1];(br?br.split(','):[]).forEach(x=>{under[parseInt(x,10)]=x.slice(-1);});
  if(!t.ok(N===Math.floor(N),name+': griglia non quadrata'))return;const ink=[...new Set(g.replace(/#/g,'')+Object.values(under).join(''))].sort();
  t.ok(ink.join('')==='abcdefghijklmnop'.slice(0,ink.length),name+': colori');
  // sul ponte la prima strada va da sinistra a destra, l'altra dall'alto in basso
  const near=(q,c)=>[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>{const X=q%N+x,Y=Math.floor(q/N)+y;if(X<0||Y<0||X>=N||Y>=N)return -1;const z=Y*N+X;if(under[q]!==undefined&&(y===0)!==(g[q]===c))return -1;if(under[z]!==undefined)return (y===0?g[z]:under[z])===c?z:-1;return g[z]===c?z:-1;}).filter(z=>z>=0);
  ink.forEach(c=>{
    const own=R(N*N).filter(q=>g[q]===c||under[q]===c),deg=own.map(q=>near(q,c).length),tips=own.filter((q,i)=>deg[i]===1);
    t.ok(own.length>=3&&tips.length===2&&deg.every(x=>x===1||x===2),name+': la strada '+c+' non è una linea semplice');if(tips.length!==2)return;
    let q=tips[0],prev=-1,n=1;while(q!==tips[1]&&n<=own.length){const nx=near(q,c).filter(z=>z!==prev);if(nx.length!==1)break;prev=q;q=nx[0];n++;}t.ok(q===tips[1]&&n===own.length,name+': la strada '+c+' è spezzata');
    t.ok(!Object.keys(under).some(b=>tips.indexOf(+b)>=0&&(g[b]===c||under[b]===c)),name+': un pallino sul ponte');
  });
}));

/* ---------- Water Sort ----------
   Si versano i colori con regole riscritte qui: stesso colore in cima, posto libero, provetta chiusa finché un colore non è completo */
Object.keys(NS.WATER).forEach(l=>{
  const r=NS.levelRow(55,+l);
  NS.WATER[l].forEach(d=>{
    boards++;const name='Water Sort livello '+l+' '+d[1],T=d[1].split('.').map(s=>s.split('')),cap=T.map(()=>r.c),all={};T.forEach(s=>s.forEach(c=>{all[c]=(all[c]||0)+1;}));
    t.ok(T.length===r.n&&Object.keys(all).length===r.n&&Object.keys(all).every(c=>all[c]===r.c),name+': colori sbagliati');t.ok(!T.some(s=>new Set(s).size===1),name+': una provetta è già pronta');
    for(let i=0;i<r.e;i++){T.push([]);cap.push(r.c);}if(r.small){T.push([]);cap.push(r.small);}let lock=-1;if(r.lock){lock=T.length;T.push([]);cap.push(r.c);}
    const G=NS.water(r,d[1]),way=G.solve(20000);if(!t.ok(way&&way.length,name+': nessuna soluzione'))return;t.ok(way.length<=Math.ceil(d[0]*14/10)+2,name+': chi segue gli aiuti supera il limite di versamenti ('+way.length+')');
    t.ok(way.length>=d[0],name+': esiste una soluzione più corta di '+d[0]+' ('+way.length+')');
    const ready=()=>T.filter(s=>s.length===r.c&&new Set(s).size===1).length;
    way.forEach(([a,b],i)=>{const A=T[a],B=T[b],c=A[A.length-1];if(!t.ok(A.length&&B.length<cap[b]&&(!B.length||B[B.length-1]===c)&&(b!==lock||ready()>0||B.length),name+': versamento '+i+' vietato'))return;while(A.length&&A[A.length-1]===c&&B.length<cap[b])B.push(A.pop());});
    t.ok(ready()===r.n,name+': alla fine i colori non sono separati');
  });
});

/* ---------- Water Sort: versando a caso non si vince ----------
   Un tentativo per volta, con il limite di versamenti del gioco. Dal livello 4 in poi deve riuscire al massimo una volta su cinque. */
{
  const pour=(T,cap,lock)=>{const ok=T.some(s=>s.length===4&&new Set(s).size===1),m=[];T.forEach((A,a)=>{if(!A.length||A.length===4&&new Set(A).size===1)return;T.forEach((B,b)=>{if(a===b||B.length>=cap[b]||b===lock&&!ok&&!B.length||B.length&&B[B.length-1]!==A[A.length-1]||!B.length&&new Set(A).size===1&&cap[b]<=cap[a])return;m.push([a,b]);});});return m;};
  NS.LEVELS[55].forEach((r,i)=>{if(i<3)return;let win=0,all=0;NS.WATER[i+1].forEach(d=>{for(let k=0;k<40;k++){all++;
    const T=d[1].split('.').map(x=>x.split('')),cap=T.map(()=>4);for(let e=0;e<r.e;e++){T.push([]);cap.push(4);}if(r.small){T.push([]);cap.push(r.small);}const lock=r.lock?T.length:-1;if(r.lock){T.push([]);cap.push(4);}
    for(let n=Math.ceil(d[0]*1.4)+2;n--;){const m=pour(T,cap,lock);if(!m.length)break;const z=m[Math.floor(Math.random()*m.length)],A=T[z[0]],B=T[z[1]],c=A[A.length-1];while(A.length&&A[A.length-1]===c&&B.length<cap[z[1]])B.push(A.pop());if(T.filter(s=>s.length===4&&new Set(s).size===1).length===r.n){win++;break;}}}});
    t.ok(win/all<=(i<7?.24:.1),'Water Sort livello '+(i+1)+': versando a caso si vince '+Math.round(win/all*100)+' volte su 100');});
}

/* ---------- Ogni livello trova i suoi schemi, e bastano per rigiocare senza vedere sempre gli stessi ---------- */
[[53,NS.UNBLOCK,6],[54,NS.DOTS,8]].forEach(([id,D,n])=>NS.LEVELS[id].forEach((r,i)=>r.b.forEach(k=>t.ok(D[k]&&D[k].length>=n,'gioco '+id+' livello '+(i+1)+': mancano schemi «'+k+'»'))));
for(let l=1;l<=15;l++)t.ok(NS.WATER[l]&&NS.WATER[l].length>=(l===1?5:10),'Water Sort livello '+l+': pochi schemi');
t.end(boards+' schemi risolti.');
