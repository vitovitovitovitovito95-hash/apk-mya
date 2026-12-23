'use strict';
/* Un secondo programma, scritto a parte, legge ogni domanda come la vede il bambino (testo e figure) e calcola da solo la risposta.
   Deve trovare la stessa del gioco, e nelle scelte multiple UNA sola risposta deve poter essere giusta.
   Uso: node tests/questions_test.js [giochi] [ripetizioni]      es. node tests/questions_test.js 1,8,9 200 */
const T=require('./load.js'),NS=T.load().NS,t=T.report('domande'),R=n=>Array.from({length:n},(_,i)=>i);
const pics=h=>(NS.emojify(String(h)).match(/<img[^>]*alt="[^"]*"/g)||[]).map(x=>x.replace(/^.*alt="/,'').replace(/"$/,''));
const text=h=>String(h).replace(/<img[^>]*alt="([^"]*)"[^>]*>/g,'$1').replace(/<[^>]*>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
const all=(h,re)=>{const o=[];let m;re.lastIndex=0;while((m=re.exec(h)))o.push(m.slice(1));return o;},nums=h=>all(h,/<b[^>]*>(\d+)<\/b>/g).map(m=>+m[0]),uniq=a=>Array.from(new Set(a)),val=o=>String(o&&typeof o==='object'?o.v:o);
const count=a=>{const c={};a.forEach(x=>{c[x]=(c[x]||0)+1;});return c;},lone=a=>{const c=count(a),k=Object.keys(c);return k.length===2&&Math.min(c[k[0]],c[k[1]])===1&&a.length>2?a.findIndex(x=>c[x]===1):-1;};
const split=h=>String(h).split(/<button type="button" class="cd"/).slice(1).map(x=>x.split('</button>')[0]);
class Bad extends Error{}
const must=(c,m)=>{if(!c)throw new Bad(m);};
// una sola delle risposte proposte deve soddisfare la prova
const only=(q,f,why)=>{const ok=q.opts.map(val).filter(f);must(ok.length===1&&ok[0]===String(q.ans),(why||'risposte giuste possibili')+': '+JSON.stringify(ok)+', per il gioco è '+q.ans);};
const evalExp=s=>{const tk=s.replace(/×/g,'*').replace(/−/g,'-').replace(/:/g,'/').replace(/\s+/g,'');must(/^[\d+*\/().-]+$/.test(tk),'conto illeggibile '+s);return Function('return '+tk)();};

const SOLVE={
  /* Numero Mancante: quale numero rende tutta la fila spiegabile con una regola? */
  1(q){
    const s=all(q.vis,/data-n="([^"]*)"/g).map(m=>m[0]),at=s.indexOf('?'),fits=v=>{
      const a=s.map((x,i)=>i===at?Number(v):Number(x)),d=a.slice(1).map((x,i)=>x-a[i]),same=x=>x.every(y=>y===x[0]),alt=(x,k)=>same(x.filter((_,i)=>i%2===k));
      const dbl=i=>a[i+1]===2*a[i];
      return same(d)||(alt(d,0)&&alt(d,1))||(a.length>5&&same(d.slice(1).map((x,i)=>x-d[i])))||R(a.length-1).every(dbl)||(a.length>7&&same(a.filter((_,i)=>i%2===0).slice(1).map((x,i)=>x-a[2*i]))&&same(a.filter((_,i)=>i%2).slice(1).map((x,i)=>x-a[2*i+1])))
        ||(a.length>5&&a.slice(2).every((x,i)=>x===a[i]+a[i+1]))||(a.length>5&&R(a.length-1).every(i=>i%2||dbl(i))&&same(d.filter((_,i)=>i%2)));};
    only(q,fits,'numeri che rispettano una regola in '+s.join(' '));
  },
  /* Sudoku: una sola soluzione, trovata provando tutto */
  5(q,r){
    const z=r.z,g=R(z).map(()=>[]);all(q.vis,/data-tap="(\d),(\d)" data-val="(\d?)"/g).forEach(m=>{g[+m[0]][+m[1]]=+m[2]||0;});const bw=z===4?2:3,sols=[];let left=0;g.forEach(w=>w.forEach(v=>{if(!v)left++;}));
    must(left===q.holes&&left>=r.h-1,'caselle vuote '+left+' invece di '+r.h);
    (function go(){if(sols.length>1)return;let best=null;for(let y=0;y<z;y++)for(let x=0;x<z;x++)if(!g[y][x]){const c=R(z).map(i=>i+1).filter(v=>R(z).every(k=>g[y][k]!==v&&g[k][x]!==v)&&R(z).every(i=>g[Math.floor(y/2)*2+Math.floor(i/bw)][Math.floor(x/bw)*bw+i%bw]!==v));if(!best||c.length<best[2].length)best=[y,x,c];}
      if(!best){sols.push(JSON.stringify(g));return;}best[2].forEach(v=>{g[best[0]][best[1]]=v;go();});g[best[0]][best[1]]=0;})();
    must(sols.length===1&&sols[0]===JSON.stringify(q.full),'soluzioni: '+sols.length);
  },
  /* Chi è l'intruso */
  7(q){
    const c=split(q.vis);must(c.length===q.size&&c.length>=6,'carte '+c.length);let odd=-1;const k=q.kind;
    if(/cat|near|prop/.test(k)){const e=c.map(h=>pics(h)[0]);odd=Number(q.ans);must(e.filter(x=>x===e[odd]).length===1,'l’intruso compare due volte');must(e.every(Boolean),'manca una figura');return;}
    if(/easy|detail|tiny|order/.test(k))odd=lone(c.map(h=>h.replace(/^[^>]*>/,'')));
    else if(k==='count'){const n=c.map(h=>(h.match(/<circle/g)||[]).length);odd=lone(n);must(Math.abs(n[odd]-n[(odd+1)%n.length])===1,'la differenza deve essere di un pallino');}
    else if(k==='calc'){const x=c.map(h=>evalExp(all(h,/data-x="([^"]*)"/g)[0][0]));odd=lone(x);}
    else if(k==='rule'){ // nessun altro numero deve poter essere l'intruso per un'altra regola
      const v=c.map(h=>+text(h.replace(/^[^>]*>/,''))),rules=[x=>x%2===0,x=>x%2===1,x=>x%5===0,x=>x%3===0,x=>x>10&&x%11===0,x=>x>50,x=>x<50,x=>x<10,x=>x>=10,x=>x%10===0],o=uniq(rules.map(f=>v.map((x,i)=>f(x)?-1:i).filter(i=>i>=0)).filter(b=>b.length===1).map(b=>b[0]));must(o.length===1,'più di un intruso possibile tra '+v.join(' ')+': '+o.map(i=>v[i]));odd=o[0];}
    else{const m=c.map(h=>/scale\(-1 1\)/.test(h)),cells=c.map(h=>{const p=all(h,/<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"/g).map(m=>m.map(Number)),u=Math.min.apply(null,p.map(x=>x[2]))+1.6;return p.map(x=>[Math.round(x[0]/u*10)/10,Math.round(x[1]/u*10)/10]);}),mn=cells[0].map(x=>x[0]).sort((a,b)=>a-b)[0],my=cells[0].map(x=>x[1]).sort((a,b)=>a-b)[0],p=cells[0].map(x=>[Math.round(x[0]-mn),Math.round(x[1]-my)]);must(canon(p)!==canon(flip(p)),'la figura è uguale allo specchio');must(new Set(cells.map(x=>JSON.stringify(x))).size===1,'figure diverse');odd=lone(m.map(String));}
    must(String(odd)===q.ans,'intruso '+odd+' invece di '+q.ans);
  },
  /* Sequenze: ogni proprietà segue il ritmo più corto possibile, oppure è una crescita o uno specchio */
  8(q,r){
    const seq=q.seq,m=r.miss||1,at=q.at,fits=v=>{
      const a=seq.slice();String(v).split('|').forEach((x,i)=>{a[at+i]=x;});const F=a.map(x=>x.split('.')),n=a.length;
      if(r.mirror)return a.every((x,i)=>x===a[n-1-i]);
      if(r.grow){const g=[];a.forEach(x=>{const l=g[g.length-1];if(l&&l[0]===x)l[1]++;else g.push([x,1]);});const full=g.slice(0,-1),A=full.filter((_,i)=>i%2===0),B=full.filter((_,i)=>i%2),inc=(x,s)=>x.every((y,i)=>y[0]===x[0][0]&&y[1]===(s?i+1:1)),last=g[g.length-1],k=Math.floor((g.length-1)/2);return inc(A,1)&&inc(B,r.grow===2)&&last[1]<=((g.length-1)%2===0||r.grow===2?k+1:1)&&last[0]===((g.length-1)%2===0?A[0][0]:B[0][0]);}
      return R(5).every(f=>{const s=F.map(x=>x[f]),show=s.filter((_,i)=>i<at||i>=at+m);if(show.every(x=>x===show[0]))return s.every(x=>x===s[0]);if(f===4){const d=s.slice(1).map((x,i)=>x-s[i]);return d.every(x=>x===d[0]);}
        for(let p=2;p<=n/2;p++){let ok=true,cover=true;for(let i=0;i<n&&ok;i++)for(let j=i+p;j<n;j+=p)if(!(i>=at&&i<at+m)&&!(j>=at&&j<at+m)&&s[i]!==s[j]){ok=false;break;}if(ok)return s.every((x,i)=>i+p>=n||x===s[i+p]);}
        return false;});};
    must(seq.length===r.q,'perle '+seq.length);only(q,fits,'perle che continuano il ritmo');
  },
  /* Matrici: ogni proprietà deve seguire una regola di riga (o colonna) valida anche per la terza riga */
  9(q){
    const G=q.grid.map(w=>w.map(k=>{const a=k.split('.');return {s:a[0],c:a[1],n:+a[2],z:a[3],r:+a[4],g:a[6]};})),z=G.length,same=a=>a.every(x=>x===a[0]),row=f=>G.map(w=>w.map(m=>m[f])),col=f=>R(z).map(j=>G.map(w=>w[j][f]));
    const lat=a=>{const k=a[0].slice().sort().join();return new Set(a[0]).size===z&&a.every(w=>w.slice().sort().join()===k);},set=(a,b,x)=>{const A=a.split(''),B=b.split('');return x?A.filter(y=>!B.includes(y)).concat(B.filter(y=>!A.includes(y))).sort().join(''):uniq(A.concat(B)).sort().join('');};
    only(q,v=>{const a=v.split('.');G[z-1][z-1]={s:a[0],c:a[1],n:+a[2],z:a[3],r:+a[4],g:a[6]};
      return ['s','c','z'].every(f=>{const w=row(f);return w.every(same)||col(f).every(same)||z===3&&lat(w);})&&(()=>{const w=row('n');return w.every(same)||col('n').every(same)||z===3&&(lat(w)||w.every(x=>x[1]===x[0]+1&&x[2]===x[1]+1)||w.every(x=>x[0]+x[1]===x[2])||w.every(x=>x[0]-x[1]===x[2]));})()
        &&(()=>{const w=row('r');return w.every(same)||z===3&&[1,3].some(d=>w.every(x=>(x[0]+d)%4===x[1]&&(x[1]+d)%4===x[2]));})()&&(()=>{const w=row('g');return w.every(x=>!x[0])||w.every(x=>set(x[0],x[1],0)===x[2])||w.every(x=>set(x[0],x[1],1)===x[2]);})();},'tessere che rispettano le regole');
  },
  /* Blocchi logici: si legge la regola e si provano tutti i blocchi */
  11(q,r){
    const ch=all(q.vis,/data-a="(\w)" data-ref="(\d)" data-neg="(\d)"/g),or=+all(q.vis,/data-or="(\d)"/g)[0][0],b=all(q.vis,/data-tap="(\d+)" data-b="([\d,]+)"/g),ix={c:0,s:1,z:2,p:3};must(b.length===r.q&&ch.length===r.f.length,'blocchi o condizioni mancanti');
    const ok=b.filter(m=>{const x=m[1].split(','),v=ch.map(c=>(x[ix[c[0]]]===c[1])!==(c[2]==='1'));return or?(or===1?v[0]||v[1]:v[0]!==v[1])&&v.slice(2).every(Boolean):v.every(Boolean);}).map(m=>m[0]);
    must(ok.join()===q.need.join(),'blocchi giusti '+ok+' invece di '+q.need);must(ok.length>=3&&ok.length<b.length,'blocchi giusti: '+ok.length+' su '+b.length);
  },
  /* Memoria: struttura della domanda (la partita vera la gioca tools/qa) */
  14(q,r){const n=(q.vis.match(/class="fcd"/g)||[]).length;must(n===r.z,'carte '+n);must(q.targets.length&&q.targets.every(x=>x>=0&&x<n)&&new Set(q.targets).size===q.targets.length,'bersagli');const f=q.vis.split('class="fr">').slice(1).map(h=>h.split('</span>')[0]);must(new Set(f).size===n,'due carte uguali');if(q.kind==='gone'){const o=q.below.split('data-tap="o').slice(1).map(h=>h.replace(/^\d+">/,'').split('</button>')[0]);must(o.length===4&&o.filter(x=>f.includes(x)).length===1&&o.includes(f[q.targets[0]]),'figure da scegliere');}},
  /* Conta e Scegli: si contano davvero gli oggetti nella scena */
  31(q){
    const it=all(q.vis,/data-e="([^"]*)" data-z="(\d)"/g),n=(e,z)=>it.filter(m=>m[0]===e&&(!z||m[1]===z)).length,a=pics(q.ask),k=q.kind,b=nums(q.sub);let v;
    if(k==='count'||k==='twin'||k==='flash')v=n(a[0]);else if(k==='sum'||k==='sumtwin')v=n(a[0])+n(a[1]);else if(k==='diff'||k==='difftwin')v=n(a[0])-n(a[1]);else if(k==='story')v=n(a[0])+b[0]-b[1];
    else if(k==='flashop'){const m=text(q.sub).match(/\+(\d+) e −(\d+)/)||text(q.sub).match(/\+ ?(\d+) .*− ?(\d+)/);v=n(a[0])+ +m[1]- +m[2];}else if(k==='to')v=20-n(a[0]);else if(k==='zone')v=n(a[0],'1');else v=n(a[0],'1')+n(a[1],'2')- +q.ask.match(/− (\d+)/)[1];
    must(v===Number(q.ans),'contati '+v+' invece di '+q.ans);must(v>=0,'risultato negativo');
  },
  /* Ombra Giusta: l'ombra e la risposta sono lo stesso oggetto; gli altri non sono quasi identici */
  32(q){
    const L=NS.SHADOWS.list,near=NS.SHADOWS.near.map(s=>s.split(',').map(x=>x.split(':').map(Number))),sim=(a,b)=>{const x=(near[a]||[]).find(y=>y[0]===b);return x?x[1]:0;},on=pics(q.vis),o=q.opts.map(x=>[x.v,pics(x.h),x.h]),k=q.kind;
    if(/^(pick|rot|win|winrot)$/.test(k)){only(q,v=>pics(q.opts.find(x=>x.v===v).h)[0]===on[0],'oggetti con quell’ombra');o.forEach(x=>{if(x[0]!==q.ans)must(sim(+q.ans,+x[0])<=88,'ombre quasi uguali: '+L[+q.ans]+' '+x[1]);});}
    else if(k==='rev')only(q,v=>pics(q.opts.find(x=>x.v===v).h)[0]===on[0]);
    else if(/mir/.test(k))only(q,v=>{const x=q.opts.find(y=>y.v===v);return pics(x.h)[0]===on[0]&&!/scaleX\(-1\)/.test(x.h);},'ombre non allo specchio');
    else if(k==='not')only(q,v=>on.indexOf(pics(q.opts.find(x=>x.v===v).h)[0])<0,'oggetti che non ci sono');
    else only(q,v=>pics(q.opts.find(x=>x.v===v).h).sort().join()===on.slice().sort().join(),'gruppi con quell’ombra');
  },
  /* Coppie Gemelle: si confrontano tutti con tutti */
  33(q,r){const s=split(q.vis).map((h,i)=>r.col?q.list[i].filter((v,j)=>j!==1).join():h.replace(/^[^>]*>/,'').replace(/<span class="tl"[^>]*>/,'')),p=[];must(s.length===r.z,'mostriciattoli '+s.length);s.forEach((a,i)=>s.forEach((b,j)=>{if(j>i&&a===b)p.push(i+'-'+j);}));const want=q.pairs.map(x=>x.map(Number).sort((a,b)=>a-b).join('-')).sort();must(p.sort().join()===want.join(),'coppie '+p+' invece di '+want);},
  /* Somme di Oggetti: si rilegge il problema, parola per parola */
  40(q){
    const s=text(q.ask),n=(s.match(/\d+/g)||[]).map(Number);let v;
    if(/zampe/.test(s))v=all(q.vis,/data-n="(\d+)" data-legs="(\d+)"/g).reduce((a,m)=>a+m[0]*m[1],0);
    else if(/ne trova altr/.test(s))v=n[0]+n[1];else if(/^Servono/.test(s))v=n[0]-n[1];else if(/ne riceve \d+ e ne (mangia|perde)/.test(s))v=n[0]+n[1]-n[2];else if(/ne regala \d+ ?\. Quant[ie] ne restano/.test(s)&&/ ha /.test(s))v=n[0]-n[1];
    else if(/cestini con|pacchi, in ognuno/.test(s))v=n[0]*n[1];else if(/pacchi da .* fuori/.test(s))v=n[0]*n[1]+n[2];else if(/pacchi da .* ne regala/.test(s))v=n[0]*n[1]-n[2];else if(/divis[ei] in parti uguali/.test(s))v=n[0]/n[1];
    else if(/(mangia|perde) \d+ \S+( \S+)? e ne restano/.test(s))v=n[0]+n[1];else if(/ne riceve \d+ ?, ne perde \d+ e ora ne ha/.test(s))v=n[2]+n[1]-n[0];else if(/scatole da .* si? ?ne usano|Se ne usano/.test(s))v=n[0]*n[1]+n[2]*n[3]-n[4];else if(/scatole da/.test(s))v=n[0]*n[1]+n[2]*n[3];
    else if(/ne tiene/.test(s))v=(n[0]-n[1])/n[2];else if(/riempie/.test(s))v=n[0]+n[1]*n[2];else must(false,'problema non riconosciuto: '+s);
    must(v===Number(q.ans)&&v>=0&&Number.isInteger(v),'risultato '+v+' invece di '+q.ans+': '+s);if(q.eq)must(evalExp(q.eq)===v,'spiegazione sbagliata: '+q.eq);
  },
  /* Equazioni: si provano tutti i valori da 0 a 60 e il risultato deve essere uno solo */
  41(q){
    const rows=q.vis.split('<div class="erow').slice(1).map(h=>all(h,/<(?:b class="e[ns](?: q)?"|span class="ef" data-f="([^"]*)")>(?:([^<]*)<)?/g).map(m=>m[0]?m[0]:m[1])),ask=rows.pop().slice(0,-2),F=uniq([].concat.apply([],rows.concat([ask])).filter(x=>!/^[\d+−×=?]+$/.test(x)));
    const ev=(tk,env)=>{let v=null,op='+';for(const x of tk){if(/^[+−×]$/.test(x)){op=x;continue;}const y=/^\d+$/.test(x)?+x:env[x];if(y===undefined)return null;v=v===null?y:op==='+'?v+y:op==='−'?v-y:v*y;}return v;},side=w=>{const i=w.lastIndexOf('=');return [w.slice(0,i),w.slice(i+1)];},res=new Set();
    const chk=env=>rows.every(w=>{const s=side(w),a=ev(s[0],env),b=ev(s[1],env);return a===null||b===null||a===b;});
    // prima i frutti che si ricavano da una riga in cui compaiono da soli
    const order=[];while(order.length<F.length){const w=rows.map(w=>uniq(w.filter(x=>F.includes(x)&&!order.includes(x)))).filter(x=>x.length).sort((a,b)=>a.length-b.length)[0];order.push(w?w[0]:F.find(x=>!order.includes(x)));}
    (function go(i,env){if(i===order.length){res.add(ev(ask,env));return;}for(let v=0;v<=60;v++){env[order[i]]=v;if(chk(env))go(i+1,env);}delete env[order[i]];})(0,{});
    must(res.size===1&&res.has(Number(q.ans)),'valori possibili '+Array.from(res).slice(0,6)+' invece di '+q.ans);
  },
  /* Piramide: si riempie passo dopo passo con le terne */
  42(q){
    const op=all(q.vis,/data-op="([^"]*)"/g)[0][0],k={};let cur=null;all(q.vis,/data-c="(\d),(\d)" data-n="([^"]*)"/g).forEach(m=>{const c=m[0]+','+m[1];if(m[2]==='?')cur=c;else k[c]=m[2]===''?null:+m[2];});k[cur]=null;const c=Object.keys(k);let go=true;
    while(go&&k[cur]===null){go=false;c.forEach(x=>{const y=+x[0],i=+x[2],a=y+','+i,b=y+','+(i+1),u=(y+1)+','+i;if(!(b in k)||!(u in k))return;const A=k[a],B=k[b],U=k[u];
      if(A!==null&&B!==null&&U===null){k[u]=op==='-'?Math.abs(A-B):op==='x'?A*B:A+B;go=true;}else if(op!=='-'&&U!==null&&A!==null&&B===null){k[b]=op==='x'?U/A:U-A;go=true;}else if(op!=='-'&&U!==null&&B!==null&&A===null){k[a]=op==='x'?U/B:U-B;go=true;}});}
    must(k[cur]===Number(q.ans),'mattone '+cur+': '+k[cur]+' invece di '+q.ans);
  },
  73(q){let v=null;(' '+all(q.vis,/data-chain="([^"]*)"/g)[0][0]).split(/\s+/).filter(Boolean).reduce((op,x)=>{if(/^\d+$/.test(x)){const n=+x;v=v===null?n:op==='+'?v+n:op==='−'?v-n:op==='×'?v*n:v/n;must(v>=0&&Number.isInteger(v),'risultato intermedio '+v);return '';}return x;},'');must(v===Number(q.ans),v+' invece di '+q.ans);},
  /* Giochi per la mente */
  70(q,r){const N=q.grid[0]*q.grid[1];must(N===r.w*r.h,'palazzo '+q.grid);must(new Set(q.need).size===q.need.length&&q.need.every(x=>+x>=0&&+x<N),'finestre');must(!q.blue.some(b=>q.need.includes(b)),'finestra gialla e azzurra insieme');must((q.vis.match(/class="win"/g)||[]).length===N,'finestre disegnate');},
  71(q,r,cx,H){const h=H.cards||(H.cards=cx.mem.st.slice(0,r.b));must(q.card.join()===cx.mem.st[r.b+cx.i].join(),'carta mostrata');const ref=h[h.length-r.b];h.push(q.card);const c=q.card[1]===ref[1],s=q.card[0]===ref[0],pic=r.set==='pic',a=/COLORE/.test(q.ask)?'c':/FORMA/.test(q.ask)?'s':/Che cosa/.test(q.ask)?'w':'a',v=a==='c'?c:a==='s'?s:a==='w'?(s&&c?'tutto':s?'forma':c?'colore':'niente'):pic?s:s&&c;must((a==='w'?v:v?'si':'no')===q.ans,'risposta '+v+' invece di '+q.ans);must(new RegExp(r.b===1?'di prima':r.b+' carte fa').test(q.ask),'distanza scritta: '+q.ask);},
  72(q){
    const C={ROSSO:'r',BLU:'b',GIALLO:'y',VERDE:'g',VIOLA:'p',ARANCIONE:'o',ROSA:'k'},k=q.kind,cm={'🐘':300,'🐭':8,'🐳':2500,'🐟':20,'🦒':500,'🐱':30,'🐴':170,'🐸':8,'🏠':800,'🧸':30,'🚌':1200,'🚲':170,'🌳':1500,'🌷':40,'🐻':200,'🐝':1.5,'🐄':150,'🐤':12,'🚀':5000,'🎈':30,'🦖':600,'🐶':50,'✈️':4000,'🦋':6};let v;
    if(/ink|word|cue/.test(k)){const m=all(q.vis,/class="ink t-(\w)">([^<]+)</g)[0],ink=k==='cue'?/class="paper rnd"/.test(q.vis):/COLORE/.test(q.ask);if(k!=='cue')must(/COLORE|PAROLA/.test(q.ask),'regola non scritta');v=ink?m[0]:C[m[1]];}
    else if(k==='num')v=String(Math.max.apply(null,all(q.vis,/data-tap="(\d+)"/g).map(m=>+m[0])));else if(k==='big'){const e=q.vis.split('data-tap="').slice(1).map(h=>[h[0],cm[pics(h)[0]]]);must(e.every(x=>x[1]),'animale senza misura');v=e.sort((a,b)=>b[1]-a[1])[0][0];}else v=String((q.vis.match(/<b>\d<\/b>/g)||[]).length);
    must(v===q.ans,'risposta '+v+' invece di '+q.ans);if(q.opts)only(q,x=>x===v);
  },
  74(q,r){const P=(q.vis.match(/class="lily"/g)||[]).length;must(P===r.p&&q.seq.every(x=>x>=0&&x<P)&&q.seq.every((x,i)=>!i||x!==q.seq[i-1]),'salti');must(q.seq.length>=r.n1,'salti '+q.seq.length);},
  75(q){
    const f=q.vis.split('class="fbox"').slice(1).map(h=>({d:all(h,/data-d="(\w)"/g)[0][0],c:all(h,/data-c="(\w)"/g)[0][0],k:/crn/.test(h)})),O={l:'r',r:'l',u:'d',d:'u'},s=text(q.ask),mid=f[(f.length-1)/2];let v;
    if(/PIÙ PESCI/.test(s)){const c=count(f.map(x=>x.d)),m=Math.max.apply(null,Object.values(c)),w=Object.keys(c).filter(k=>c[k]===m);must(w.length===1,'parità tra le direzioni');v=w[0];}
    else if(/GIALLO/.test(s)){const y=f.filter(x=>x.c==='y');must(y.length===1,'pesci gialli '+y.length);v=y[0].d;}else if(/CORONA/.test(s)){const y=f.filter(x=>x.k);must(y.length===1,'corone '+y.length);v=y[0].c==='p'?O[y[0].d]:y[0].d;}
    else if(/viola/.test(s))v=mid.c==='p'?O[mid.d]:mid.d;else{must(/AL CENTRO/.test(s),'regola: '+s);v=mid.d;}must(v===q.ans,'direzione '+v+' invece di '+q.ans);must(new RegExp('data-tap="'+v+'"').test(q.below),'manca il pulsante '+v);
  },
  76(q,r){const L=q.list,me=canon(q.model.c,q.model.m),good=L.map((o,i)=>canon(o.c,o.m)===me?i:-1).filter(i=>i>=0),want=r.k==='odd'?L.map((o,i)=>i).filter(i=>!good.includes(i)):good,g=(q.need||[q.ans]).map(Number);must(want.join()===g.join(),'figure giuste '+want+' invece di '+g);must(L.length===r.o&&L.every(o=>o.c.length===r.q&&o.a%360!==0),'figure o rotazioni');if(r.k==='odd')must(canon(flip(q.model.c),q.model.m)===canon(L[want[0]].c,L[want[0]].m),'l’intruso non è lo specchio');},
  77(q,r,cx,H){const t=all(q.vis,/data-tap="(\d+)"/g).map(m=>m[0]);must(new Set(t).size===t.length,'carte doppie');if(r.m==='fresh'){const old=H.old||R(r.a).map(String),nu=t.filter(x=>!old.includes(x));must(nu.length===1&&nu[0]===q.ans,'nuovi arrivati '+nu);H.old=t;}else{const u=H.used||(H.used=[]);must(q.ans.split(',').every(x=>!u.includes(x))&&q.ans.split(',').length+u.length===t.length,'carte ancora libere');const p=q.ans.split(',')[0];u.push(p);cx.mem.used.push(+p);}},
  78(q,r){
    const W={'🍎':1,'🍉':3,'🍍':5},S=q.vis.split('<span class="ld">').slice(1).map(h=>h.split('<i class="dish">')[0]),w=S.map(h=>{const e=pics(h);if(e.length)return /wt/.test(q.kind)?e.reduce((a,x)=>a+W[x],0):e.length;return evalExp(text(h).trim());});if(/wt/.test(q.kind))must(/3 🍎/.test(text(NS.emojify(q.sub))),'manca la legenda');
    must(S.length===2&&(w[0]===w[1]?'=':w[0]>w[1]?'l':'r')===q.ans,'pesi '+w+', per il gioco '+q.ans);if(w[0]===w[1])must(r.eq,'pesano uguale ma il pulsante = non c’è');S.forEach(h=>must(pics(h).length<=10,'troppi oggetti sul piatto: '+pics(h).length));
  }
};
const flip=c=>c.map(p=>[-p[0],p[1]]);
function canon(c,m){let x=c.map((p,i)=>[p[0],p[1],i===m?1:0]);const o=[];for(let k=0;k<4;k++){const a=Math.min.apply(null,x.map(p=>p[0])),b=Math.min.apply(null,x.map(p=>p[1]));o.push(x.map(p=>[p[0]-a,p[1]-b,p[2]].join()).sort().join(' '));x=x.map(p=>[-p[1],p[0],p[2]]);}return o.sort()[0];}
/* Inglese e spagnolo: il dizionario dell'app riletto da un'altra parte */
const LANG=(q,r,lang)=>{
  const es=lang==='es',D=es?NS.WORDS_ES:NS.WORDS,by={};D.forEach(w=>{by[w.en]=w;});const say=w=>es?w.es:w.en,bare=w=>es?NS.esBare(w):w.en,k=q.kind,tag=()=>text(q.vis.match(/<div class="wtag[^>]*>([\s\S]*?)<\/div>/)[1]),word=x=>D.filter(w=>say(w)===x||bare(w)===x),only1=(f,m)=>only(q,f,m),shown=h=>pics(h)[0]||text(h.match(/class="txn">([^<]*)/)?h.match(/class="txn">([^<]*)/)[1]:'');
  const full=(s,w)=>s.s.replace('___',bare(w)).replace(' ?','?'),S=es?NS.SENTENCES_ES:NS.SENTENCES,emojiOk=(o,w)=>o.filter(x=>by[x.v].emoji===w.emoji).length===1;
  if(k==='w2p'||k==='lis'){const x=k==='w2p'?tag():q.speak[0],w=word(x);must(w.length&&w.some(y=>y.en===q.ans),'«'+x+'» non è '+q.ans);only1(v=>w.some(y=>y.en===v));must(emojiOk(q.opts,by[q.ans]),'due figure uguali');}
  else if(k==='p2w'){const e=shown(q.vis);only1(v=>by[v].emoji===e,'parole per la figura '+e);}
  else if(k==='tf'){const e=shown(q.vis),x=tag(),w=word(x);must((w.some(y=>y.emoji===e)?'si':'no')===q.ans,x+' '+e+' → '+q.ans);}
  else if(k==='odd'){const c=q.opts.map(o=>by[o.v].cat),i=lone(c);must(i>=0&&q.opts[i].v===q.ans,'gruppi '+c);}
  else if(k==='art'){const b=tag().replace(/^\? /,''),w=D.filter(x=>x.es===q.ans+' '+b);must(w.length===1,q.ans+' '+b);only1(v=>D.some(x=>x.es===v+' '+b));}
  else if(k==='rid'){const s=text(q.vis.match(/<p>([\s\S]*?)<\/p>/)[1]),x=NS.RIDDLES.filter(y=>y[lang]===s);must(x.length===1&&x[0].a===q.ans,'indovinello '+s);must(!q.opts.some(o=>x[0].x.includes(o.v)),'anche un’altra risposta va bene: '+s);must(emojiOk(q.opts,by[q.ans]),'due figure uguali');}
  else if(k==='lisw'){const w=word(q.speak[0]);must(w.some(y=>y.en===q.ans),'ascolto '+q.speak[0]);only1(v=>bare(by[v])===q.speak[0]);must(new Set(q.opts.map(o=>text(o.h))).size===q.opts.length,'parole scritte uguali');}
  else if(k==='two'){const e=split(q.below).map(h=>shown(h)),a=q.speak[0].split(', ').map(x=>word(x)[0]),i=a.map(w=>e.indexOf(w.emoji));must(i.join()===q.seq.join()&&new Set(e).size===e.length,'ordine '+i+' invece di '+q.seq);}
  else if(k==='match'){const p=q.vis.split('data-tap="').slice(1).map(h=>[h[0],h.slice(1,h.indexOf('"')),h.slice(h.indexOf('>')+1)]),P=p.filter(x=>x[0]==='p').map(x=>[x[1],shown(x[2])]),W=p.filter(x=>x[0]==='w').map(x=>[x[1],text(x[2].split('</button>')[0])]);must(P.length===W.length&&P.length>=4,'coppie');P.forEach(x=>{const w=W.filter(y=>word(y[1]).some(z=>z.emoji===x[1]));must(w.length===1&&w[0][0]===x[0],'figura '+x[1]+' con '+w.map(y=>y[1]));});}
  else if(k==='let'){const s=all(q.vis.split('class="spell"')[1],/<b(?: class="gp")?>([^<]*)<\/b>/g).map(m=>m[0]).join(''),w=by[q.word.en],n=s.match(/_+/)[0].length;must(q.ans.length===n,'lettere mancanti');only1(v=>D.some(x=>bare(x)===s.replace(/_+/,v)),'lettere che formano una parola in '+s);must(s.replace(/_+/,q.ans)===bare(w),s);}
  else if(k==='build'){must(q.parts.join('')===bare(q.word)&&q.ans===bare(q.word),'parola '+q.parts.join(''));const c=count(q.tiles);q.parts.forEach(x=>{c[x]--;});must(Object.values(c).every(v=>v>=0),'tessere mancanti');must(q.tiles.length===q.parts.length+(r.ex||0),'lettere di troppo');}
  else if(k==='gap'){const s=text(q.vis.match(/<p class="fo">([\s\S]*?)<\/p>/)[1]).replace(/ ([.,?!])/g,'$1'),it=text(q.vis.match(/<p class="itx">([\s\S]*?)<\/p>/)[1]),x=S.filter(y=>text(NS.escapeHtml(y.s).replace('___','?')).replace(/ ([.,?!])/g,'$1')===s&&y.it===it);must(x.length===1&&x[0].a===q.ans,'frase «'+s+'» ('+x.length+')');}
  else if(k==='ord'){const x=S.filter(y=>full(y,by[y.a]).replace(/^[¿¡]/,'').replace(/[.?!]$/,'')===q.parts.join(' '));must(x.length>=1,'frase '+q.parts.join(' '));const c=count(q.tiles);q.parts.forEach(y=>{c[y]--;});must(Object.values(c).every(v=>v>=0),'parole mancanti');}
  else if(k==='tr'){const it=text(q.vis.match(/<p class="itx big">([\s\S]*?)<\/p>/)[1]),x=S.filter(y=>y.it===it);must(x.length>=1,'traduzione '+it);only1(v=>x.some(y=>full(y,by[y.a])===v),'traduzioni di «'+it+'»');}
  else if(k==='lisS'){const x=S.filter(y=>full(y,by[y.a])===q.speak[0]);must(x.length>=1,'frase '+q.speak[0]);only1(v=>x.some(y=>y.it===v));}
  else if(k==='qa'){const x=NS.TALKS.filter(y=>y[lang][0]===q.speak[0]);must(x.length===1&&x[0][lang][1]===q.ans,'domanda '+q.speak[0]);must(q.opts.every(o=>o.v===q.ans||x[0][lang][2].includes(o.v)),'risposte');}
  else must(false,'tipo sconosciuto '+k);
  must(q.speak===undefined||NS.hasAudio(q.speak[0],q.speak[1]),'manca la voce: '+(q.speak||[])[0]);must(q.sayAfter===undefined||NS.hasAudio(q.sayAfter[0],q.sayAfter[1]),'manca la voce: '+(q.sayAfter||[])[0]);
};
[[16,'en'],[34,'en'],[60,'es'],[61,'es']].forEach(p=>{SOLVE[p[0]]=(q,r)=>LANG(q,r,p[1]);});

const pickIds=process.argv[2]?process.argv[2].split(',').map(Number):NS.GAMES.filter(g=>!g.play).map(g=>g.id),REP=+(process.argv[3]||12);let n=0;const t0=Date.now();
pickIds.forEach(id=>{const name=NS.GAMES.find(g=>g.id===id).name;for(let l=1;l<=15;l++){const row=NS.levelRow(id,l),N=NS.countFor(id,l);
  for(let k=0;k<REP;k++){const mem={},H={},st=NS.defaultState();for(let i=0;i<N;i++){const cx={i:i,n:N,mem:mem,state:st,row:row};let q;try{q=NS.GEN[id](l,cx);n++;}catch(e){t.ok(false,name+' L'+l+': errore '+e.message);break;}
    const s=[q.ask,q.sub,q.vis,q.below,q.why,q.whyOk,q.tip,q.say,JSON.stringify(q.opts||'')].join(' ');t.ok(!/undefined|NaN|\[object/.test(s),name+' L'+l+': testo rotto '+(s.match(/.{20}(undefined|NaN|\[object).{10}/)||[''])[0]);
    t.ok(q.ask&&q.why&&q.tip!==undefined,name+' L'+l+': manca domanda, spiegazione o aiuto');
    if(q.opts){const v=q.opts.map(val);t.ok(new Set(v).size===v.length,name+' L'+l+': risposte doppie');t.ok(v.includes(String(q.ans)),name+' L'+l+': manca la risposta giusta');const h=q.opts.map(o=>typeof o==='object'?o.h:o);t.ok(new Set(h).size===h.length,name+' L'+l+' '+(q.kind||'')+': due risposte identiche alla vista');}
    try{SOLVE[id](q,row,cx,H);t.ok(true);}catch(e){t.ok(false,name+' L'+l+(q.kind?' ('+q.kind+')':'')+': '+(e instanceof Bad?e.message:e.stack.split('\n').slice(0,2).join(' ')));}
  }}
}});
t.end(n+' domande ricalcolate da capo in '+((Date.now()-t0)/1000).toFixed(0)+' s.');
