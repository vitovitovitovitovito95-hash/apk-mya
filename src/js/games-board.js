'use strict';
/* v10 — Dama Junior (56) e Scacchi Junior (57): 24 pedine e 32 pezzi fin dal primo livello.
   NS.dama e NS.chess sono le regole e il giocatore automatico, senza grafica: li usano il gioco e le prove. */
(function(NS){
  const R=NS.range,rnd=NS.rnd,pick=NS.pick,clamp=NS.clamp,$=id=>document.getElementById(id);

  /* ==================== DAMA ITALIANA ====================
     Casella = riga*8+colonna, si gioca sulle scure (riga+colonna pari: casella scura in basso a destra).
     1 pedina chiara, 2 dama chiara, -1 e -2 le scure. Le chiare partono in basso e salgono.
     Prese obbligatorie: si prende il massimo; a parità con la dama, poi più dame, poi la dama che si incontra prima.
     La pedina va e mangia solo in avanti e non può mangiare la dama. */
  NS.dama=(function(){
    const step=(q,dr,dc)=>{const r=(q>>3)+dr,c=(q&7)+dc;return r<0||c<0||r>7||c>7?-1:r*8+c;},UP=[[-1,-1],[-1,1]],DN=[[1,-1],[1,1]],ALL=UP.concat(DN);
    // vicini e caselle di arrivo di ogni salto, calcolati una volta sola
    const NEAR=R(64).map(q=>ALL.map(d=>step(q,d[0],d[1]))),JUMP=R(64).map(q=>ALL.map(d=>{const m=step(q,d[0],d[1]);return m<0?-1:step(m,d[0],d[1]);})),DIR=p=>p===1?[0,1]:p===-1?[2,3]:[0,1,2,3];
    const start=()=>R(64).map(q=>{const r=q>>3;return (r+(q&7))%2?0:r<3?-1:r>4?1:0;});
    function jumps(b,f,out){
      const p=b[f],s=p>0?1:-1,king=p*s===2,dirs=DIR(p),path=[],hit=[];
      (function go(q){
        let any=false;for(let i=0;i<dirs.length;i++){const m=NEAR[q][dirs[i]],t=JUMP[q][dirs[i]];if(t<0)continue;const v=b[m]*s;if(v>=0||(!king&&v===-2)||hit.indexOf(m)>=0||(b[t]&&t!==f))continue;any=true;path.push(t);hit.push(m);go(t);path.pop();hit.pop();}
        if(!any&&hit.length)out.push({f:f,t:q,p:path.slice(),x:hit.slice(),k:king});
      })(f);
    }
    function moves(b,s){
      let c=[];for(let q=0;q<64;q++)if(b[q]*s>0)jumps(b,q,c);
      if(c.length){
        const best=(list,f)=>{let m=-1e9;list.forEach(x=>{const v=f(x);if(v>m)m=v;});return list.filter(x=>f(x)===m);},isK=q=>b[q]*b[q]===4;
        c=best(c,m=>m.x.length);if(c.length>1)c=best(c,m=>m.k?1:0);if(c.length>1)c=best(c,m=>m.x.filter(isK).length);if(c.length>1)c=best(c,m=>{const i=m.x.map(isK).indexOf(true);return i<0?-99:-i;});return c;
      }
      for(let q=0;q<64;q++)if(b[q]*s>0){const d=DIR(b[q]);for(let i=0;i<d.length;i++){const t=NEAR[q][d[i]];if(t>=0&&!b[t])c.push({f:q,t:t,p:[t],x:[],k:b[q]*s===2});}}
      return c;
    }
    function apply(b,m){const n=b.slice(),p=n[m.f];n[m.f]=0;for(let i=0;i<m.x.length;i++)n[m.x[i]]=0;n[m.t]=p===1&&m.t<8?2:p===-1&&m.t>55?-2:p;return n;}
    const count=(b,s)=>{let n=0;for(let q=0;q<64;q++)if(b[q]*s>0)n++;return n;};
    // valutazione dal punto di vista di s: pezzi, avanzamento, centro, ultima riga difesa
    function value(b,s){
      let v=0,a=0,z=0;for(let q=0;q<64;q++){const p=b[q];if(!p)continue;const r=q>>3,c=q&7,mid=c>1&&c<6&&r>1&&r<6?4:0;if(p===1){a++;v+=100+(7-r)*3+mid+(r===7?9:0);}else if(p===-1){z++;v-=100+r*3+mid+(r===0?9:0);}else if(p===2){a++;v+=175+mid*2;}else{z++;v-=175+mid*2;}}
      if(a!==z)v+=(a>z?1:-1)*Math.round(60*Math.abs(a-z)/(a+z)); // chi è in vantaggio cerca i cambi
      return v*s;
    }
    let nodes=0;
    function search(b,s,d,al,be,ply){
      nodes++;const m=moves(b,s);if(!m.length)return -9000+ply;if(d<=0&&(!m[0].x.length||ply>14))return value(b,s);
      for(let i=0;i<m.length;i++){const v=-search(apply(b,m[i]),-s,d-1,-be,-al,ply+1);if(v>al)al=v;if(al>=be)return al;}
      return al;
    }
    return {start:start,moves:moves,apply:apply,count:count,value:value,search:search,nodes:()=>nodes,kings:(b,s)=>b.filter(p=>p===2*s).length,
      score:(b,s,m,d,floor)=>-search(apply(b,m),-s,d-1,-1e5,-(floor===undefined?-1e5:floor),1)};
  })();

  /* ==================== SCACCHI ====================
     Scacchiera 0x88: casella = riga*16+colonna, riga 0 in alto. Pezzi: 1 pedone, 2 cavallo, 3 alfiere, 4 torre, 5 regina, 6 re;
     positivi i bianchi (in basso), negativi i neri. Mossa = {f,t,x catturato,pr promozione,e presa al varco,c arrocco}. */
  NS.chess=(function(){
    const N=[-33,-31,-18,-14,14,18,31,33],BI=[-17,-15,15,17],RO=[-16,-1,1,16],KI=BI.concat(RO),VAL=[0,100,320,330,500,900,20000];
    const PST=[null,
      [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
      [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
      [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
      [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
      [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
      [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20]];
    function Game(){
      const b=[];let s=1,cr=15,ep=-1,half=0,hist=[],K=[0,0],seen={};// cr: 1 re-lato corto bianco, 2 lungo bianco, 4 corto nero, 8 lungo nero; K = re bianco, re nero
      const G={b:b,turn:()=>s,hist:hist,VAL:VAL};
      const keyOf=()=>{let k=s+'/'+cr+'/'+ep+'/';for(let r=0;r<8;r++)for(let c=0;c<8;c++)k+=String.fromCharCode(77+b[r*16+c]);return k;};
      G.reset=()=>{const row=[4,2,3,5,6,3,2,4];for(let i=0;i<128;i++)b[i]=0;for(let c=0;c<8;c++){b[c]=-row[c];b[16+c]=-1;b[96+c]=1;b[112+c]=row[c];}s=1;cr=15;ep=-1;half=0;hist.length=0;K=[116,4];seen={};seen[keyOf()]=1;return G;};
      // posizione di prova: 8 righe come nella notazione FEN
      G.fen=f=>{const a=f.split(' '),m=' pnbrqk';for(let i=0;i<128;i++)b[i]=0;a[0].split('/').forEach((row,r)=>{let c=0;row.split('').forEach(ch=>{if(/\d/.test(ch))c+=+ch;else{const v=m.indexOf(ch.toLowerCase())*(ch===ch.toLowerCase()?-1:1);b[r*16+c]=v;if(v===6)K[0]=r*16+c;if(v===-6)K[1]=r*16+c;c++;}});});s=a[1]==='b'?-1:1;cr=0;(a[2]||'').split('').forEach(ch=>{const i='KQkq'.indexOf(ch);if(i>=0)cr|=1<<i;});ep=a[3]&&a[3]!=='-'?(8-+a[3].charAt(1))*16+a[3].charCodeAt(0)-97:-1;half=0;hist.length=0;seen={};seen[keyOf()]=1;return G;};
      const hits=(q,w)=>{ // la casella q è attaccata dal colore w?
        let i,t;const p=w>0?16:-16;t=q+p-1;if(!(t&136)&&b[t]===w)return true;t=q+p+1;if(!(t&136)&&b[t]===w)return true;
        for(i=0;i<8;i++){t=q+N[i];if(!(t&136)&&b[t]===2*w)return true;t=q+KI[i];if(!(t&136)&&b[t]===6*w)return true;}
        for(i=0;i<4;i++){t=q+BI[i];while(!(t&136)){const v=b[t]*w;if(v){if(v===3||v===5)return true;break;}t+=BI[i];}t=q+RO[i];while(!(t&136)){const v=b[t]*w;if(v){if(v===4||v===5)return true;break;}t+=RO[i];}}
        return false;
      };
      G.hits=hits;G.king=w=>K[w>0?0:1];G.check=w=>hits(G.king(w||s),-(w||s));
      function pseudo(caps){
        const o=[],put=(f,t,x,e)=>{if(b[f]*s===1&&(t<16||t>111))o.push({f:f,t:t,x:x,pr:5,e:0,c:0});else o.push({f:f,t:t,x:x,pr:0,e:e||0,c:0});};
        for(let f=0;f<120;f++){
          if(f&136){f+=7;continue;}const p=b[f]*s;if(p<=0)continue;let t;
          if(p===1){const d=s>0?-16:16;t=f+d;if(!caps||t<16||t>111){if(!(t&136)&&!b[t]){put(f,t,0);if(!caps&&(s>0?f>=96:f<32)&&!b[t+d])put(f,t+d,0);}}for(let k=-1;k<2;k+=2){t=f+d+k;if(t&136)continue;if(b[t]*s<0)put(f,t,b[t]);else if(t===ep)put(f,t,-s,1);}continue;}
          const dirs=p===2?N:p===3?BI:p===4?RO:KI,slide=p>2&&p<6;
          for(let i=0;i<dirs.length;i++){t=f+dirs[i];while(!(t&136)){const v=b[t]*s;if(v>0)break;if(v<0){put(f,t,b[t]);break;}if(!caps)put(f,t,0);if(!slide)break;t+=dirs[i];}}
          if(p===6&&!caps){const h=s>0?112:0,sh=s>0?1:4;if(f===h+4&&!hits(f,-s)){if(cr&sh&&!b[f+1]&&!b[f+2]&&b[f+3]*s===4&&!hits(f+1,-s)&&!hits(f+2,-s))o.push({f:f,t:f+2,x:0,pr:0,e:0,c:1});if(cr&sh*2&&!b[f-1]&&!b[f-2]&&!b[f-3]&&b[f-4]*s===4&&!hits(f-1,-s)&&!hits(f-2,-s))o.push({f:f,t:f-2,x:0,pr:0,e:0,c:2});}}
        }
        return o;
      }
      const LOSE={0:8,7:4,112:2,119:1,4:12,116:3};
      function make(m){
        hist.push({m:m,cr:cr,ep:ep,half:half,p:b[m.f]});const p=b[m.f];b[m.t]=m.pr?m.pr*s:p;b[m.f]=0;if(m.e)b[m.t+(s>0?16:-16)]=0;if(m.c===1){b[m.t-1]=b[m.t+1];b[m.t+1]=0;}else if(m.c===2){b[m.t+1]=b[m.t-2];b[m.t-2]=0;}
        if(p===6)K[0]=m.t;else if(p===-6)K[1]=m.t;if(LOSE[m.f])cr&=~LOSE[m.f];if(LOSE[m.t])cr&=~LOSE[m.t];ep=p*s===1&&Math.abs(m.t-m.f)===32?(m.f+m.t)/2:-1;half=m.x||p*s===1?0:half+1;s=-s;
      }
      function back(){
        const h=hist.pop(),m=h.m;s=-s;cr=h.cr;ep=h.ep;half=h.half;b[m.f]=h.p;b[m.t]=m.e?0:m.x;if(m.e)b[m.t+(s>0?16:-16)]=-s;if(m.c===1){b[m.t+1]=b[m.t-1];b[m.t-1]=0;}else if(m.c===2){b[m.t-2]=b[m.t+1];b[m.t+1]=0;}if(h.p===6)K[0]=m.f;else if(h.p===-6)K[1]=m.f;
      }
      const legal=m=>{make(m);const ok=!hits(K[s>0?1:0],s);back();return ok;};
      G.moves=f=>pseudo().filter(m=>(f===undefined||m.f===f)&&legal(m));
      G.play=m=>{make(m);const k=keyOf();seen[k]=(seen[k]||0)+1;return m;};
      G.undo=()=>{if(!hist.length)return null;const k=keyOf();seen[k]--;const m=hist[hist.length-1].m;back();return m;};
      G.state=()=>{const m=G.moves();if(!m.length)return G.check()?'mate':'stale';let big=0,min=0;for(let q=0;q<120;q++){if(q&136){q+=7;continue;}const p=Math.abs(b[q]);if(p===1||p>3&&p<6)big++;else if(p===2||p===3)min++;}if(!big&&min<2)return 'bare';if(half>=100)return 'fifty';if(seen[keyOf()]>=3)return 'three';return '';};
      G.perft=d=>{if(!d)return 1;let n=0;pseudo().forEach(m=>{make(m);if(!hits(K[s>0?1:0],s))n+=G.perft(d-1);back();});return n;};
      // valutazione per chi deve muovere: materiale, posizione e, nel finale, re avversario spinto verso il bordo
      function value(){
        let v=0,w=0,k=0;for(let q=0;q<120;q++){if(q&136){q+=7;continue;}const p=b[q];if(!p)continue;const i=(q>>4)*8+(q&7);if(p>0){v+=VAL[p]+PST[p][i];if(p<6)w+=VAL[p];}else{v-=VAL[-p]+PST[-p][(7-(q>>4))*8+(q&7)];if(p>-6)k+=VAL[-p];}}
        const lone=(a,z,me,he)=>{const r=he>>4,c=he&7;return z<600&&a>z+400?(Math.max(3-r,r-4)+Math.max(3-c,c-4))*14+(14-Math.abs((me>>4)-r)-Math.abs((me&7)-c))*5+(PST[6][(me>>4)*8+(me&7)]<-35?40:0):0;};
        v+=lone(w,k,K[0],K[1])-lone(k,w,K[1],K[0]);return v*s-w*0;
      }
      let nodes=0;const order=l=>{for(let i=0;i<l.length;i++){const m=l[i];m.o=m.x?1000+VAL[Math.abs(m.x)]-VAL[Math.abs(b[m.f])]/50:m.pr?900:m.c?50:0;}return l.sort((a,z)=>z.o-a.o);};
      function quiet(al,be,d){
        nodes++;const v=value();if(v>=be)return v;if(v>al)al=v;if(d<=0)return al;const l=order(pseudo(true));
        for(let i=0;i<l.length;i++){if(v+VAL[Math.abs(l[i].x)]+200+(l[i].pr?800:0)<al)continue;make(l[i]);if(hits(K[s>0?1:0],s)){back();continue;}const r=-quiet(-be,-al,d-1);back();if(r>=be)return r;if(r>al)al=r;}
        return al;
      }
      function search(d,al,be,ply){
        nodes++;const chk=hits(K[s>0?0:1],-s);if(chk&&ply<8)d++;if(d<=0)return quiet(al,be,5);const l=order(pseudo());let any=false;
        for(let i=0;i<l.length;i++){make(l[i]);if(hits(K[s>0?1:0],s)){back();continue;}any=true;const v=-search(d-1,-be,-al,ply+1);back();if(v>=be)return v;if(v>al)al=v;}
        return any?(half>=100?0:al):chk?-19000+ply:0;
      }
      // valore di una mossa a profondità d (floor: sotto questo punteggio non serve essere precisi)
      G.score=(m,d,floor)=>{make(m);const k=keyOf(),v=(seen[k]||0)>=2?0:-search(d-1,-1e5,-(floor===undefined?-1e5:floor),1);back();return v;};
      G.nodes=()=>nodes;G.value=value;
      // pezzi del colore w che si possono perdere: attaccati e non difesi, oppure attaccati da un pezzo che vale meno
      G.threats=w=>{const old=s,oe=ep;s=-w;ep=-1;const l=pseudo(true),min={};s=old;ep=oe;l.forEach(m=>{const v=VAL[Math.abs(b[m.f])];if(min[m.t]===undefined||v<min[m.t])min[m.t]=v;});return Object.keys(min).map(Number).filter(q=>Math.abs(b[q])<6&&b[q]*w>0&&(!hits(q,w)||min[q]<VAL[Math.abs(b[q])]));};
      return G.reset();
    }
    return Game;
  })();

  /* ===== Il computer sceglie =====
     ai = {d: mosse in avanti, rnd: quante volte gioca a caso, slack: quanto può sbagliare (100 = una pedina)}.
     Lavora a pezzetti di pochi millisecondi, così lo schermo non si ferma mai; se il tempo finisce vale l'ultima profondità completa. */
  function thinker(A,ai,ms){
    let d=1,i=0,best=-1e9,out=null,list=ms.map(m=>({m:m,v:0,n:0}));
    return {out:()=>out,step:()=>{ // una mossa valutata; true = finito
      const x=list[i];x.n=A.score(x.m,d,d>1?best-ai.slack-1:undefined);if(x.n>best)best=x.n;if(++i<list.length)return false;
      list.forEach(y=>{y.v=y.n;});list.sort((a,b)=>b.v-a.v);out=list.filter(y=>y.v>=best-ai.slack).map(y=>y.m);if(d>=ai.d||best>8000||best<-8000)return true;d++;i=0;best=-1e9;return false;
    }};
  }
  NS.boardPick=function(A,ai){const ms=A.moves();if(ms.length<2||Math.random()<ai.rnd)return pick(ms);const t=thinker(A,ai,ms);while(!t.step());return pick(t.out());};
  NS.boardThink=function(A,ai,done){
    const ms=A.moves();let on=true,id=0;const end=m=>{if(on){on=false;done(m);}},stop=()=>{on=false;clearTimeout(id);};
    if(ms.length<2||Math.random()<ai.rnd){id=setTimeout(()=>end(pick(ms)),30);return stop;}
    const t=thinker(A,ai,ms),t0=Date.now(),cap=ai.ms||1800;
    (function slice(){if(!on)return;const t1=Date.now();for(;;){if(t.step())return end(pick(t.out()));const now=Date.now();if(t.out()&&now-t0>cap)return end(pick(t.out()));if(now-t1>18)break;}id=setTimeout(slice,3);})();
    return stop;
  };

  /* ===== Regole viste dal tavolo ===== caselle 0-63 (riga*8+colonna); mossa = {f,t,path,hits,up (nuovo valore),side (torre dell'arrocco)} */
  NS.damaRules=function(){
    const E=NS.dama;let b,s,quiet,h;
    const A={
      reset:()=>{b=E.start();s=1;quiet=0;h=[];},turn:()=>s,at:q=>b[q],svg:v=>NS.manSvg(v>0?'w':'b',v*v===4),dark:q=>((q>>3)+(q&7))%2===0,
      moves:()=>E.moves(b,s).map(m=>({f:m.f,t:m.t,path:m.p,hits:m.x,up:b[m.f]===s&&(s>0?m.t<8:m.t>55)?2*s:0,ref:m})),
      play:(m,st)=>{const me=s>0;h.push({b:b,q:quiet});if(st){if(me){st.take+=m.hits.length;if(m.up)st.king++;}else st.lost+=m.hits.length;}quiet=m.hits.length||!m.ref.k?0:quiet+1;b=E.apply(b,m.ref);s=-s;},
      back:()=>{const o=h.pop();b=o.b;quiet=o.q;s=-s;},score:(m,d,f)=>E.score(b,s,m.ref,d,f),
      // fine partita vista da chi deve muovere: 'lost' se non può muovere, 'draw' dopo 25 mosse a testa senza prese
      over:()=>!E.moves(b,s).length?'lost':quiet>=50?'draw':'',count:w=>E.count(b,w),worth:w=>{let v=0;for(let q=0;q<64;q++)if(b[q]*w>0)v+=b[q]*w===2?1.7:1;return v;},full:12,
      danger:()=>[],alarm:()=>-1,must:()=>true
    };A.reset();return A;
  };
  const POINT=[0,1,3,3,5,9,0];
  NS.chessRules=function(){
    const G=NS.chess(),to=q=>(q>>4)*8+(q&7),ex=q=>(q>>3)*16+(q&7);
    const A={
      game:G,reset:()=>{G.reset();},turn:G.turn,at:q=>G.b[ex(q)],svg:v=>NS.chessSvg(' pnbrqk'.charAt(Math.abs(v)),v>0?'w':'b'),dark:q=>((q>>3)+(q&7))%2===1,
      moves:()=>G.moves().map(m=>({f:to(m.f),t:to(m.t),path:[to(m.t)],hits:m.x?[to(m.e?m.t+(G.turn()>0?16:-16):m.t)]:[],up:m.pr?m.pr*G.turn():0,side:m.c===1?[to(m.t+1),to(m.t-1)]:m.c===2?[to(m.t-2),to(m.t+1)]:null,ref:m})),
      play:(m,st)=>{const me=G.turn()>0,x=Math.abs(m.ref.x);G.play(m.ref);if(!st)return;if(!me){st.lost+=POINT[x];return;}if(x){st.take++;st.pts+=POINT[x];if(x===5)st.queen++;}if(m.side)st.castle++;if(m.up)st.promo++;if(G.check())st.check++;},
      back:()=>{G.undo();},score:(m,d,f)=>G.score(m.ref,d,f),over:()=>{const s=G.state();return s==='mate'?'lost':s?'draw':'';},why:G.state,
      count:w=>{let n=0;for(let q=0;q<64;q++)if(A.at(q)*w>0)n++;return n;},worth:w=>{let v=0;for(let q=0;q<64;q++)if(A.at(q)*w>0)v+=POINT[Math.abs(A.at(q))];return v;},full:39,
      danger:()=>G.threats(1).map(to),alarm:()=>G.check()?to(G.king(G.turn())):-1,must:()=>false
    };return A;
  };

  /* ===== Livelli =====
     k = missione, n = quanto, T = mosse a disposizione (0 = partita intera), undo = mosse che si possono rifare.
     Le percentuali di vittoria sono state misurate facendo giocare centinaia di partite a tre giocatori automatici (tests/boards_test.js). */
  const FOE=[['🐣','il Pulcino'],['🐣','il Pulcino'],['🐰','il Coniglio'],['🐰','il Coniglio'],['🐱','il Gatto'],['🐱','il Gatto'],['🐻','l’Orso'],['🐻','l’Orso'],['🦝','il Procione'],['🦝','il Procione'],['🐺','il Lupo'],['🐺','il Lupo'],['🦉','il Gufo'],['🦁','il Leone'],['🐲','il Drago']];
  const AI=(d,rnd,slack)=>({d:d,rnd:rnd,slack:slack===undefined?25:slack}),UNDO=[9,9,9,9,9,4,4,4,3,3,3,2,2,2,2];
  NS.FOES=FOE;
  const power=a=>a.d*1.15+(1-a.rnd)*5.2;
  NS.defineLevels(56,[
    {t:'Le prime due prese',k:'take',n:2,T:14,ai:AI(1,.92)},{t:'Prendi quattro pedine',k:'take',n:4,T:18,ai:AI(1,.78)},{t:'Prendine sei',k:'take',n:6,T:22,ai:AI(1,.64)},{t:'La tua prima dama',k:'king',n:1,T:26,ai:AI(1,.52)},{t:'Sfida: nove prese e una dama',k:'both',n:9,T:36,ai:AI(1,.46)},
    {t:'La prima partita intera',k:'win',ai:AI(1,.42)},{t:'Non regalare pedine',k:'win',ai:AI(1,.3)},{t:'L’Orso ragiona',k:'win',ai:AI(2,.34)},{t:'Il Procione prepara trappole',k:'win',ai:AI(2,.23)},{t:'Sfida: batti il Procione',k:'win',ai:AI(2,.15)},
    {t:'Il Lupo vede lontano',k:'win',ai:AI(3,.15,15)},{t:'Ogni pedina conta',k:'win',ai:AI(3,.07,15)},{t:'La saggezza del Gufo',k:'win',ai:AI(4,.11,10)},{t:'La forza del Leone',k:'win',ai:AI(4,.03,10)},{t:'Sfida d’oro: il Drago',k:'win',ai:AI(5,.02,8)}
  ].map((r,i)=>{r.undo=UNDO[i];r.goal=r.k==='take'?'mangia '+r.n+' pedine in '+r.T+' mosse':r.k==='king'?'fai una dama in '+r.T+' mosse':r.k==='both'?'mangia '+r.n+' pedine e fai una dama':'batti '+FOE[i][1];return r;}),
  r=>power(r.ai)+(r.k==='take'?r.n*.42:r.k==='king'?3:r.k==='both'?4.2:4.9));
  NS.defineLevels(57,[
    {t:'I primi due pezzi',k:'take',n:2,T:16,ai:AI(1,.92,60)},{t:'Mangia quattro pezzi',k:'take',n:4,T:20,ai:AI(1,.82,60)},{t:'Attacca il re: scacco!',k:'check',n:2,T:22,ai:AI(1,.74,60)},{t:'Quanto valgono i pezzi?',k:'pts',n:14,T:26,ai:AI(1,.68,60)},{t:'Sfida: cattura la regina nera',k:'queen',n:1,T:28,ai:AI(1,.55,50)},
    {t:'Arrocca e metti al sicuro il re',k:'castle',n:5,T:32,ai:AI(1,.52,50)},{t:'Vinci dieci punti in più',k:'lead',n:10,T:36,ai:AI(1,.44,50)},{t:'Un pedone diventa regina',k:'promo',n:1,T:40,ai:AI(1,.34,50)},{t:'Il primo scacco matto',k:'mate',ai:AI(1,.5,50)},{t:'Sfida: matto al Procione',k:'mate',ai:AI(1,.39,50)},
    {t:'Il Lupo si difende',k:'mate',ai:AI(1,.28,45)},{t:'Un piano in due mosse',k:'mate',ai:AI(1,.16,40)},{t:'La saggezza del Gufo',k:'mate',ai:AI(2,.2,40)},{t:'La forza del Leone',k:'mate',ai:AI(2,.1,30)},{t:'Sfida d’oro: matto al Drago',k:'mate',ai:AI(3,.08,20)}
  ].map((r,i)=>{r.undo=UNDO[i];r.goal=r.k==='take'?'mangia '+r.n+' pezzi in '+r.T+' mosse':r.k==='check'?'dai '+r.n+' volte scacco al re':r.k==='pts'?'mangia pezzi per '+r.n+' punti':r.k==='queen'?'cattura la regina in '+r.T+' mosse':r.k==='castle'?'arrocca e mangia '+r.n+' pezzi':r.k==='lead'?'vantaggio di '+r.n+' punti':r.k==='promo'?'porta un pedone in fondo':'scacco matto: batti '+FOE[i][1];return r;}),
  r=>power(r.ai)+({take:r.n*.4,check:2.2,pts:2.6,queen:3,castle:3.9,lead:4.4,promo:4.9,mate:7.4})[r.k]);

  // Obiettivo del livello: quanto manca e come si dice
  const MISSION={
    take:(st,r)=>[st.take/r.n,'Presi <b>'+Math.min(st.take,r.n)+'</b>/'+r.n],king:st=>[st.king,'👑 <b>'+Math.min(st.king,1)+'</b>/1'],both:(st,r)=>[(Math.min(st.take,r.n)+Math.min(st.king,1)*3)/(r.n+3),'Prese <b>'+Math.min(st.take,r.n)+'</b>/'+r.n+' · 👑 <b>'+Math.min(st.king,1)+'</b>/1'],
    check:(st,r)=>[st.check/r.n,'Scacchi <b>'+Math.min(st.check,r.n)+'</b>/'+r.n],pts:(st,r)=>[st.pts/r.n,'Punti <b>'+Math.min(st.pts,r.n)+'</b>/'+r.n],queen:st=>[st.queen,'Regina <b>'+Math.min(st.queen,1)+'</b>/1'],castle:(st,r)=>[(Math.min(st.take,r.n)+Math.min(st.castle,1)*3)/(r.n+3),'Arrocco <b>'+Math.min(st.castle,1)+'</b>/1 · Presi <b>'+Math.min(st.take,r.n)+'</b>/'+r.n],
    lead:(st,r)=>[Math.max(0,st.pts-st.lost)/r.n,'Vantaggio <b>'+(st.pts-st.lost)+'</b>/'+r.n],promo:st=>[st.promo,'Promossi <b>'+Math.min(st.promo,1)+'</b>/1']
  };
  NS.boardGoal=(st,r)=>MISSION[r.k]?MISSION[r.k](st,r):null;
  NS.boardStat=()=>({take:0,king:0,lost:0,check:0,pts:0,queen:0,castle:0,promo:0});

  /* ===== Partita: grafica e turni, uguale per dama e scacchi ===== */
  const TALK={start:['Comincia tu!','Pronto? Tocca a te!'],turn:['Tocca a te','Vediamo che fai…','Ora tu!'],eat:['Gnam!','Preso!','Questo è mio!'],ouch:['Ahi!','Ops…','Bella presa!','Non l’avevo visto!'],check:['Scacco!'],win:['Che partita!'],lose:['Bravo, hai vinto!']};
  const MOVE_TIP={1:'Il pedone va avanti di una casella e mangia in diagonale',2:'Il cavallo salta a elle: due e uno',3:'L’alfiere corre in diagonale',4:'La torre corre dritta',5:'La regina va dritta e in diagonale: è la più forte',6:'Il re si muove di una casella alla volta'};
  const INTRO={take:'Le pedine cerchiate possono muovere. Se puoi mangiare, devi farlo!',king:'Porta una pedina fino in fondo: diventa dama!',both:'Nove prese e una dama: gioca con pazienza',win:'Vince chi mangia o blocca tutte le pedine'},INTRO2={take:'Tocca un pezzo bianco: le caselle verdi sono le sue mosse',check:'Scacco: metti un tuo pezzo che minaccia il re nero',pts:'Pedone 1, cavallo e alfiere 3, torre 5, regina 9',queen:'La regina nera è il pezzo più forte: prendila!',castle:'Arrocco: libera le caselle fra re e torre, poi muovi il re di due',lead:'Mangia più di quanto ti mangiano: servono dieci punti in più',promo:'Un pedone che arriva in fondo diventa regina!',mate:'Attacca il re in modo che non possa più scappare'};
  function match(ctx,A,skin){
    const r=ctx.row,D=NS.desk,box=D.frame(ctx.mount,'pzB '+skin),foe=FOE[ctx.level-1],sound=NS.fx.play,chess=skin==='chs',name=foe[1].replace(/^(il |la |l’)/,''),T0=$('pzT');
    let cs=40,pad=8,busy=true,sel=-1,opts=[],n=0,st=NS.boardStat(),log=[],undo=r.undo,used=0,view=[],stopThink=null,brd=null,layer,marks,ghost=null,last=null,help=null,moves=[],dead=false,games=0,stale=false;
    const say=(t,pop)=>{T0.innerHTML='<span>'+NS.emojify(t)+'</span>';if(pop)NS.fx.replay(T0,'pop1');},talk=k=>{const e=$('bdS');if(!e)return;e.textContent=k==='think'?'Ci penso…':pick(TALK[k]);NS.fx.replay(e,'pop1');};
    const xy=q=>[(q&7)*cs,(q>>3)*cs],put=(e,q)=>D.place(e,(q&7)*cs,(q>>3)*cs);
    function label(){
      const g=NS.boardGoal(st,r),mine=A.count(1),his=A.count(-1);
      D.pills(g?g[1]:'Tu <b>'+mine+'</b> · '+NS.E(foe[0])+' <b>'+his+'</b>',r.T?'Mosse <b>'+n+'</b>/'+r.T:chess?'Vantaggio <b>'+(st.pts-st.lost>0?'+':'')+(st.pts-st.lost)+'</b>':'Mossa <b>'+n+'</b>','',r.T&&r.T-n<=3);
      const f=g?g[0]:(A.full-A.worth(-1))/A.full;ctx.progress(clamp(f,0,1)*(g?1:.96),name);
      const lost=[],won=[];for(let v=1;v<7;v++){let a=0,z=0;for(let q=0;q<64;q++){const p=A.at(q);if(p===v)a++;if(p===-v)z++;}const all=chess?[0,8,2,2,2,1,1][v]:v===1?12:0,ka=chess?a:v===1?mine:0,kz=chess?z:v===1?his:0;for(let i=ka;i<all;i++)lost.push(A.svg(v));for(let i=kz;i<all;i++)won.push(A.svg(-v));}
      $('bdK1').innerHTML=lost.reverse().join('');$('bdK2').innerHTML=won.reverse().join('');
      const u=document.querySelector('#pfoot [data-tool="undo"]');if(u){u.disabled=busy||undo<1||log.length<2;u.querySelector('span').innerHTML='Indietro'+(undo<9?' ×'+undo:'');}
    }
    function paint(){
      const s=D.room(ctx),rem=parseFloat(document.documentElement.style.fontSize)||16,tray=(s.land?2:2.3)*rem,flat=Math.min(s.w-10,s.h-tray*2-8),tall=s.land?Math.min(s.w-10-10.6*rem,s.h-8):0,side=tall>flat;cs=Math.floor(Math.max(flat,tall)/8.44);pad=Math.round(cs*.2);const S=cs*8,W=S+pad*2;let sq='';
      for(let q=0;q<64;q++)if(A.dark(q))sq+='<rect x="'+(q&7)+'" y="'+(q>>3)+'" width="1.01" height="1.01"/>';
      let co='';if(chess)for(let i=0;i<8;i++)co+='<text x=".06" y="'+(i+.25)+'" class="'+(i%2?'bcD':'bcL')+'">'+(8-i)+'</text><text x="'+(i+.94)+'" y="7.93" text-anchor="end" class="'+(i%2?'bcL':'bcD')+'">'+'abcdefgh'.charAt(i)+'</text>';
      box.style.width=W+'px';box.style.marginRight=side?'10.6rem':'';box.className='pzF'+(side?' bdSide':'');box.innerHTML='<div class="bdR"><span class="bdA">'+NS.E(foe[0])+'</span><b>'+name+'</b><i id="bdS"></i><span class="bdK" id="bdK1"></span></div><div class="bdB" id="bd" style="width:'+W+'px;height:'+W+'px"><div class="bdG" style="left:'+pad+'px;top:'+pad+'px;width:'+S+'px;height:'+S+'px"><svg viewBox="0 0 8 8">'+'<g class="bdQ">'+sq+'</g>'+co+'</svg><div id="bdM"></div><div id="bdP"></div></div></div><div class="bdR me"><span class="bdA">'+NS.E(ctx.state.profile.avatar)+'</span><b>Tu</b><span class="bdK" id="bdK2"></span></div>';
      brd=$('bd');layer=$('bdP');marks=$('bdM');view=[];ghost=null;stale=false;
      for(let q=0;q<64;q++){const v=A.at(q);if(v)view[q]=piece(v,q);}
      show();label();
    }
    function piece(v,q){const e=document.createElement('div');e.className='bp';e.style.width=e.style.height=cs+'px';e.innerHTML=A.svg(v);put(e,q);layer.appendChild(e);return e;}
    // segni sulle caselle: ultima mossa, pezzo scelto, arrivi possibili, pezzi che possono muovere, pericoli, scacco, aiuto
    function show(){
      const h=[],m=(q,c,inn)=>{const p=xy(q);h.push('<div class="bkq '+c+'" style="left:'+p[0]+'px;top:'+p[1]+'px;width:'+cs+'px;height:'+cs+'px">'+(inn||'')+'</div>');};
      if(last){m(last[0],'bkL');m(last[1],'bkL');}
      const al=chess&&!dead?A.alarm():-1;if(al>=0)m(al,'bkC');
      if(!busy){
        if(chess&&ctx.level<=6)A.danger().forEach(q=>m(q,'bkD'));if(A.must()&&sel<0)NS.uniq(moves.map(x=>x.f)).forEach(q=>m(q,'bkV'));
        if(sel>=0){m(sel,'bkS');opts.forEach(x=>{m(x.t,x.hits.length?'bkT bkH':'bkT','<i></i>');x.path.slice(0,-1).forEach(q=>m(q,'bkP','<i></i>'));});}
        if(help){m(help.f,'bkZ');m(help.t,'bkZ bkZ2');}
      }
      marks.innerHTML=h.join('');
    }
    // sposta il pezzo lungo il percorso, togliendo le prese una alla volta
    function glide(m,then){
      const e=view[m.f],drop=m.dragged;view[m.f]=undefined;if(e)e.className='bp up';let i=0;
      const off=q=>{const k=view[q];if(!k)return;view[q]=undefined;k.className='bp ko';setTimeout(()=>{if(k.parentNode)k.parentNode.removeChild(k);},320);sound('pop');NS.fx.vibrate(12);};
      (function hop(){
        if(i>=m.path.length){if(e){e.className='bp';view[m.t]=e;if(m.up){e.innerHTML=A.svg(m.up);NS.fx.replay(e.firstChild,'pop1');sound('unlock');}}if(m.side){const k=view[m.side[0]];if(k){put(k,m.side[1]);view[m.side[1]]=k;view[m.side[0]]=undefined;}}if(stale)paint();then();return;}
        if(e)put(e,m.path[i]);sound('step');const x=m.hits[i];i++;ctx.later(()=>{if(x!==undefined)off(x);hop();},drop&&i===1?60:215);
      })();
    }
    function begin(){ // nuova partita, sempre con tutti i pezzi
      A.reset();st=NS.boardStat();log=[];n=0;last=null;sel=-1;help=null;dead=false;busy=true;paint();NS.fx.replay(brd,'pzIn');games++;intro();ctx.later(()=>{busy=false;mine();talk('start');},350);
    }
    const intro=()=>say(games>1&&n===0?'Nuova partita: ripensa alla strategia':(chess?INTRO2:INTRO)[r.k]);
    function mine(){moves=A.moves();sel=-1;opts=[];show();label();if(n)intro();}
    function select(q){const l=moves.filter(m=>m.f===q);if(!l.length)return false;sel=q;opts=l;help=null;show();sound('pick');if(chess&&ctx.level<=9)say(MOVE_TIP[Math.abs(A.at(q))]);return true;}
    function commit(m){
      busy=true;help=null;log.push({st:JSON.stringify(st),last:last});A.play(m,st);n++;last=[m.f,m.t];sel=-1;opts=[];show();
      glide(m,()=>{
        label();if(m.hits.length)talk('ouch');const g=NS.boardGoal(st,r);if(g&&g[0]>=1)return victory();const o=A.over();if(o==='lost')return g?victory():victory(chess?'Scacco matto!':'');if(o)return draw();
        if(chess&&A.alarm()>=0){say('Scacco! Il re nero è sotto attacco',1);sound('line');show();}
        if(r.T&&n>=r.T)return defeat('Mosse finite!');foeTurn();
      });
    }
    function foeTurn(){
      talk('think');const t0=Date.now();
      stopThink=NS.boardThink(A,r.ai,m=>{stopThink=null;const wait=Math.max(0,520-(Date.now()-t0));ctx.later(()=>{
        log.push({st:JSON.stringify(st),last:last});A.play(m,st);last=[m.f,m.t];show();
        glide(m,()=>{busy=false;const o=A.over();label();if(o==='lost')return defeat(chess?'Scacco matto: ha vinto '+foe[1]+'.':'Ha vinto '+foe[1]+'.');if(o)return draw();
          mine();if(chess&&A.alarm()>=0){talk('check');say('Scacco! Metti al sicuro il tuo re',1);sound('bad');}else if(m.hits.length)talk('eat');else talk('turn');});
      },wait);});
    }
    function victory(msg){
      busy=true;dead=true;show();talk('lose');say(msg||'Missione compiuta!',1);sound('win');NS.fx.confetti(40);
      const keep=A.worth(1)/A.full,pf=r.T?1.12-n/r.T*.95:chess?keep*1.15:keep*1.35;ctx.win({perf:clamp(pf-used*.03,0,1),wait:1500});
    }
    function defeat(why){busy=true;dead=true;show();talk('win');say(why,1);sound('bad');if(ctx.mistake(why))ctx.later(begin,1700);}
    function draw(){
      busy=true;dead=true;show();const w=chess?A.why():'',me=A.worth(1),he=A.worth(-1);
      if(!chess&&me>he)return victory('Partita finita: hai più pedine tu!');
      say(w==='stale'?'Stallo: il re non è attaccato ma non può muovere. Pari!':'Pari! Nessuna vita persa: si rigioca',1);sound('flip');ctx.later(begin,2600);
    }
    const at=p=>{const x=Math.floor((p.x-pad)/cs),y=Math.floor((p.y-pad-brd.offsetTop)/cs);return x<0||y<0||x>7||y>7?-1:y*8+x;};
    let from=null;
    const off=NS.drag(box,{
      down:p=>{
        if(busy||!ctx.alive())return false;const q=at(p);if(q<0)return false;const hit=opts.filter(m=>m.t===q)[0];if(sel>=0&&hit){from=null;commit(hit);return false;}
        if(A.at(q)>0){const again=sel===q;if(select(q)){from={q:q,p:p,again:again,go:false};return true;}say(chess?'Questo pezzo ora non può muovere':'Muovi una delle pedine cerchiate',1);sound('tap');sel=-1;opts=[];show();return false;}
        if(sel>=0){sel=-1;opts=[];show();}return false;
      },
      move:p=>{if(!from||busy)return;if(!from.go&&Math.abs(p.x-from.p.x)+Math.abs(p.y-from.p.y)>cs*.22){from.go=true;ghost=view[from.q];if(ghost)ghost.className='bp up dr';}if(from.go&&ghost)D.place(ghost,p.x-pad-cs/2,p.y-pad-brd.offsetTop-cs*.62);},
      up:p=>{if(!from)return;const f=from;from=null;const g=ghost;ghost=null;if(!f.go){if(f.again){sel=-1;opts=[];show();}return;}if(g)g.className='bp';const q=at(p),m=busy?null:opts.filter(x=>x.t===q)[0];if(m){m.dragged=true;commit(m);}else if(g)put(g,f.q);}
    });
    ctx.tools(NS.toolBtn('undo',NS.icon.undo,'Indietro')+NS.toolBtn('hint','💡','Aiuto',NS.COST.hint));
    const api={
      undo:()=>{if(busy||undo<1||log.length<2)return;if(undo<9)undo--;used++;A.back();A.back();log.pop();const o=log.pop();st=JSON.parse(o.st);last=o.last;n--;help=null;paint();mine();sound('flip');talk('turn');},
      hint:()=>{if(busy||help||!ctx.pay(NS.COST.hint))return;busy=true;label();stopThink=NS.boardThink(A,{d:chess?3:6,rnd:0,slack:5,ms:1500},m=>{stopThink=null;busy=false;if(!ctx.alive())return;sel=-1;opts=[];help=m;show();label();sound('pick');say('Prova questa mossa',1);});},
      resize:()=>{if(busy&&!dead)stale=true;else paint();},pause:()=>{},destroy:()=>{if(stopThink)stopThink();off();},
      rules:()=>A,busy:()=>busy,play:m=>{if(busy)return false;commit(m);return true;},moves:()=>moves,stat:()=>st,left:()=>undo
    };
    NS.bindTools(api);begin();return api;
  }
  NS.PLAY.checkers=ctx=>match(ctx,NS.damaRules(),'chk');
  NS.PLAY.chess=ctx=>match(ctx,NS.chessRules(),'chs');
})(window.LogicLand);
