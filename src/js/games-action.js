'use strict';
/* v10 — Sala giochi: Tetris Junior (51) e Macchia Sprint (52).
   Ogni gioco ha un "modello" senza grafica (regole, usato anche dalle prove automatiche) e la sua tela. */
(function(NS){
  const rnd=NS.rnd,R=NS.range,sh=NS.shuffle,pick=NS.pick,clamp=NS.clamp,E=NS.E;

  /* ===== Attrezzi comuni ai giochi interattivi ===== */
  // Tela nitida: misure in pixel della pagina, disegno alla densità dello schermo.
  NS.makeCanvas=function(w,h,max){
    const d=Math.min(max||2,window.devicePixelRatio||1),c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*d));c.height=Math.max(1,Math.round(h*d));c.style.width=w+'px';c.style.height=h+'px';
    const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return {el:c,g:g,w:w,h:h,d:d};
  };
  NS.loop=function(step){
    let on=true,last=0,id=0;const raf=window.requestAnimationFrame||(f=>setTimeout(()=>f(Date.now()),16)),f=t=>{if(!on)return;const dt=last?Math.min(50,Math.max(0,t-last)):16;last=t;step(dt/1000);if(on)id=raf(f);};
    id=raf(f);return ()=>{on=false;(window.cancelAnimationFrame||clearTimeout)(id);};
  };
  // Il gioco deve poter fermare lo scorrimento della pagina. I motori nuovi lo vogliono scritto; quello di Android 6 capisce solo vero/falso.
  const LIVE=(()=>{let o=false;try{window.addEventListener('liveTest',null,Object.defineProperty({},'passive',{get:()=>{o={passive:false};return false;}}));}catch(_e){}return o;})();
  // Dito o mouse sullo stesso codice. down può rifiutare restituendo false.
  NS.drag=function(el,h){
    let on=false,id=null,touch=0;
    const pt=t=>{const r=el.getBoundingClientRect();return {x:t.clientX-r.left,y:t.clientY-r.top,w:r.width,h:r.height};},find=l=>{for(let i=0;i<l.length;i++)if(l[i].identifier===id)return l[i];return null;},stop=e=>{if(e.cancelable!==false)e.preventDefault();};
    const ts=e=>{touch=Date.now();if(on)return;const t=e.changedTouches[0];if(h.down(pt(t),e)===false)return;id=t.identifier;on=true;stop(e);},tm=e=>{if(!on)return;const t=find(e.changedTouches);stop(e);if(t&&h.move)h.move(pt(t),e);},te=e=>{touch=Date.now();if(!on)return;const t=find(e.changedTouches);if(!t)return;on=false;stop(e);if(h.up)h.up(pt(t),e);},tc=e=>{if(on&&find(e.changedTouches)){on=false;if(h.cancel)h.cancel();else if(h.up)h.up(pt(find(e.changedTouches)),e);}};
    const mm=e=>{if(on&&h.move){h.move(pt(e),e);}},mu=e=>{if(!on)return;on=false;off();if(h.up)h.up(pt(e),e);},off=()=>{document.removeEventListener('mousemove',mm);document.removeEventListener('mouseup',mu);},md=e=>{if(Date.now()-touch<700||e.button||h.down(pt(e),e)===false)return;on=true;e.preventDefault();document.addEventListener('mousemove',mm);document.addEventListener('mouseup',mu);};
    const O=LIVE;el.addEventListener('touchstart',ts,O);el.addEventListener('touchmove',tm,O);el.addEventListener('touchend',te,O);el.addEventListener('touchcancel',tc,O);el.addEventListener('mousedown',md);
    return ()=>{off();el.removeEventListener('touchstart',ts,O);el.removeEventListener('touchmove',tm,O);el.removeEventListener('touchend',te,O);el.removeEventListener('touchcancel',tc,O);el.removeEventListener('mousedown',md);};
  };
  // Pulsante che risponde subito al tocco e, se serve, si ripete tenendolo premuto.
  NS.press=function(el,fn,rep){
    let t=null,touch=0;const end=()=>{if(t){clearTimeout(t);t=null;}el.classList.remove('dn');},go=first=>{fn();if(rep)t=setTimeout(()=>go(false),first?260:rep);},start=()=>{end();el.classList.add('dn');go(true);};
    const ts=e=>{touch=Date.now();e.preventDefault();start();},te=e=>{touch=Date.now();e.preventDefault();end();},md=e=>{if(Date.now()-touch<700||e.button)return;start();},O=LIVE;
    el.addEventListener('touchstart',ts,O);el.addEventListener('touchend',te,O);el.addEventListener('touchcancel',end);el.addEventListener('mousedown',md);el.addEventListener('mouseup',end);el.addEventListener('mouseleave',end);return end;
  };
  NS.toolBtn=(act,icon,label,cost)=>'<button type="button" class="tool" data-tool="'+act+'">'+icon+(label?' <span>'+label+'</span>':'')+(cost?' <small>'+cost+' 🪙</small>':'')+'</button>';
  NS.bindTools=function(map){[].forEach.call(document.querySelectorAll('#pfoot [data-tool]'),b=>{b.addEventListener('click',()=>{const f=map[b.getAttribute('data-tool')];if(f&&!b.disabled)f(b);});});};
  const rr=NS.roundRect=(g,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();};
  const image=NS.emojiImage=function(ch){const im=new Image();im.src=NS.emojiSrc(ch);return im;};
  const ready=im=>im&&im.complete&&im.naturalWidth>0;

  /* ==================== 51. TETRIS JUNIOR ====================
     c×h = campo · set = pezzi · ms = tempo di caduta di una riga · garb = righe già piene (con un buco) ·
     rise = il pavimento sale ogni tot pezzi · mul = righe da eliminare insieme · par = pezzi usati da un buon giocatore. */
  const SHAPE={I:[[1,1,1,1]],O:[[1,1],[1,1]],T:[[0,1,0],[1,1,1]],L:[[0,0,1],[1,1,1]],J:[[1,0,0],[1,1,1]],S:[[0,1,1],[1,1,0]],Z:[[1,1,0],[0,1,1]]},INK={I:'c',O:'y',T:'p',L:'o',J:'b',S:'g',Z:'r',x:'x'};
  const turn=m=>R(m[0].length).map(x=>R(m.length).map(y=>m[m.length-1-y][x])),plural=(n,a,b)=>n+' '+(n===1?a:b);
  const ALL='IOTLJSZ';
  NS.defineLevels(51,[
    {t:'Quadrati e bastoncini',c:6,h:12,set:'IO',ms:1000,k:'lines',m:3,par:7},{t:'Arriva il pezzo a T',c:6,h:12,set:'IOT',ms:940,k:'lines',m:4,par:9},{t:'Pezzi a elle: girali!',c:7,h:13,set:'IOTLJ',ms:880,k:'lines',m:5,par:12},
    {t:'Libera le gemme sepolte',c:8,h:14,set:'IOTLJ',ms:820,k:'gems',m:4,garb:[1,1,1],par:12},{t:'Sfida: sei gemme e pezzi a zeta',c:8,h:14,set:ALL,ms:760,k:'gems',m:6,garb:[1,1,1,1],par:19},{t:'Il campo diventa grande',c:10,h:17,set:ALL,ms:690,k:'lines',m:8,par:25},
    {t:'Due righe insieme!',c:10,h:17,set:ALL,ms:660,k:'multi',mul:2,m:2,garb:[2],par:20},{t:'Il pavimento sale',c:10,h:17,set:ALL,ms:620,k:'lines',m:9,rise:12,par:27},{t:'Nove gemme in profondità',c:10,h:17,set:ALL,ms:530,k:'gems',m:9,garb:[1,1,1,1,1,1],par:28},
    {t:'Sfida: gemme e pavimento che sale',c:10,h:17,set:ALL,ms:520,k:'gems',m:9,garb:[1,2,1,2,1],rise:12,par:34},{t:'Più veloce: dodici righe',c:10,h:17,set:ALL,ms:430,k:'lines',m:12,rise:14,par:34},{t:'Due righe insieme, quattro volte',c:10,h:17,set:ALL,ms:410,k:'multi',mul:2,m:4,rise:16,garb:[2],par:39},
    {t:'Senza l’ombra del pezzo',c:10,h:17,set:ALL,ms:370,k:'lines',m:14,rise:13,ghost:0,par:38},{t:'Tre righe insieme, due volte',c:10,h:17,set:ALL,ms:350,k:'multi',mul:3,m:2,garb:[3],rise:18,par:46},{t:'Sfida d’oro: dodici gemme, veloce e senza ombra',c:10,h:18,set:ALL,ms:300,k:'gems',m:12,garb:[2,1,2,1,2],rise:14,ghost:0,par:47}
  ].map(r=>{r.goal=r.k==='lines'?plural(r.m,'riga','righe')+' da completare':r.k==='gems'?r.m+' gemme da liberare':r.mul+' righe insieme, '+r.m+' volte';return r;}),r=>1000/r.ms*2.6-3.2+r.set.length*.34+NS.sum(r.garb||[])*.1+(r.k==='multi'?Math.pow(r.mul-1,1.5)*r.m*.42:r.m*.1)+(r.rise?9/r.rise:0)+(r.ghost===0?.7:0)+r.c*.15);

  // Schemi provati uno per uno da tools/puzzles/tetris.js: ogni partita di un livello chiede più o meno gli stessi pezzi, niente vittorie per fortuna.
  NS.TETRIS={
    4:[9,10,16,20,26,28,30,33,39,45,49,62,69,77,81,85,89,92,94,95,97,101,106,111],
    5:[12,19,23,28,33,45,54,64,73,107,110,111,121,122,150,154,159,165,173,175,179,190,233,260],
    7:[5,7,12,17,19,31,45,46,50,52,55,60,62,66,67,69,76,91,97,99,104,112,114,124],
    9:[11,19,22,35,47,76,78,110,118,192,212,226,229,233,271,291,388,394,431,468,470,504,508,586],
    10:[18,22,24,34,66,83,91,98,105,131,133,141,168,197,207,251,258,261,281,293,331,379,384,410],
    12:[3,6,13,16,18,19,22,24,31,33,38,40,42,45,46,48,56,58,60,61,62,64,71,72],
    14:[33,38,44,59,60,85,110,173,174,195,207,216,293,330,360,416,454,478,489,595,650,664,695,727],
    15:[39,83,122,129,139,142,165,172,188,197,203,211,218,237,245,269,401,404,461,465,477,487,491,521]
  };
  NS.tetris=function(r,seed){
    const C=r.c,H=r.h,multi=r.k==='multi',G={c:C,h:H,grid:[],piece:null,next:null,done:0,used:0,lines:0,goal:r.m,since:0,bag:[]};
    // Con un numero di schema, pietre, gemme e ordine dei pezzi sono sempre gli stessi: si gioca solo su schemi già provati.
    const dice=k=>{if(!seed)return Math.random;let s=seed*7+k;const f=()=>{s=s*16807%2147483647;return s/2147483647;};f();f();f();return f;},base=dice(1),order=dice(2),later=dice(3),to=(f,n)=>Math.floor(f()*n);
    const blank=()=>R(C).map(()=>0),stone=hole=>R(C).map(x=>x===hole?0:'x'),floor=[];let last=-9;
    // righe di pietra: in ogni gruppo il buco è nella stessa colonna, da un gruppo all'altro si sposta di almeno due
    (r.garb||[]).forEach(n=>{let hole;do{hole=to(base,C);}while(Math.abs(hole-last)<2);last=hole;R(n).forEach(()=>floor.push(stone(hole)));});
    if(r.k==='gems'){let left=r.m;for(let i=0;left>0;i=(i+1)%floor.length){const free=R(C).filter(x=>floor[i][x]==='x');floor[i][free[to(base,free.length)]]='*';left--;}}
    for(let y=0;y<H;y++)G.grid.push(y<H-floor.length?blank():floor[y-H+floor.length]);
    // sacchetto: prima di rivedere un pezzo escono tutti gli altri
    const draw=()=>{if(!G.bag.length){const a=r.set.split('');for(let i=a.length-1;i>0;i--){const j=to(order,i+1),t=a[i];a[i]=a[j];a[j]=t;}G.bag=a;}return G.bag.pop();};
    G.fits=(m,x,y)=>{for(let j=0;j<m.length;j++)for(let i=0;i<m[0].length;i++)if(m[j][i]){const a=x+i,b=y+j;if(a<0||a>=C||b>=H||b>=0&&G.grid[b][a])return false;}return true;};
    G.spawn=()=>{const k=G.next||draw(),m=SHAPE[k];G.next=draw();G.piece={k:k,m:m,x:Math.floor((C-m[0].length)/2),y:0,rot:0};return G.fits(m,G.piece.x,0);};
    G.move=dx=>{const p=G.piece;if(p&&G.fits(p.m,p.x+dx,p.y)){p.x+=dx;return true;}return false;};
    G.turn=()=>{const p=G.piece;if(!p)return false;const m=turn(p.m),off=Math.floor((p.m[0].length-m[0].length)/2);for(const k of [0,-1,1,-2,2])for(const up of [0,-1])if(G.fits(m,p.x+off+k,p.y+up)){p.m=m;p.x+=off+k;p.y+=up;p.rot++;return true;}return false;};
    G.down=()=>{const p=G.piece;if(p&&G.fits(p.m,p.x,p.y+1)){p.y++;return true;}return false;};
    G.floor=(m,x,y)=>{while(G.fits(m,x,y+1))y++;return y;};
    // appoggia il pezzo: restituisce le righe piene
    G.lock=()=>{const p=G.piece;p.m.forEach((row,j)=>row.forEach((v,i)=>{if(v&&p.y+j>=0)G.grid[p.y+j][p.x+i]=p.k;}));G.piece=null;G.used++;G.since++;return R(H).filter(y=>G.grid[y].every(v=>v));};
    G.clear=rows=>{
      if(!rows.length)return 0;const gems=NS.sum(rows.map(y=>G.grid[y].filter(v=>v==='*').length));rows.forEach(y=>{G.grid.splice(y,1);G.grid.unshift(blank());});G.lines+=rows.length;
      const got=r.k==='gems'?gems:multi?(rows.length>=r.mul?1:0):rows.length;G.done=Math.min(G.goal,G.done+got);return got;
    };
    G.won=()=>G.done>=G.goal;
    G.rise=()=>{if(!r.rise||G.since<r.rise)return false;G.since=0;G.grid.shift();G.grid.push(stone(to(later,C)));return true;};
    G.wipe=()=>{for(let y=0;y<H;y++)if(G.grid[y].indexOf('*')<0)G.grid[y]=blank();const keep=G.grid.filter(row=>row.some(v=>v));G.grid=R(H-keep.length).map(blank).concat(keep);G.piece=null;G.since=0;};

    /* La mossa migliore (aiuto e prove): guarda il pezzo attuale e quello in arrivo. */
    const spots=(grid,m,y0)=>{
      const out=[],seen={},free=(x,y)=>{for(let j=0;j<m.length;j++)for(let i=0;i<m[0].length;i++)if(m[j][i]&&(y+j>=H||y+j>=0&&grid[y+j][x+i]))return false;return true;};
      for(let t=0;t<4;t++){const k=m.join('|');if(!seen[k]){seen[k]=1;for(let x=0;x<=C-m[0].length;x++)if(free(x,y0)){let y=y0;while(free(x,y+1))y++;out.push({m:m,x:x,y:y});}}m=turn(m);}
      return out;
    };
    const after=(grid,p)=>{const g=grid.map(a=>a.slice());p.m.forEach((row,j)=>row.forEach((v,i)=>{if(v&&p.y+j>=0)g[p.y+j][p.x+i]=1;}));const left=g.filter(a=>a.some(v=>!v)),n=H-left.length;for(let i=0;i<n;i++)left.unshift(blank());return {g:left,n:n};};
    // voto di un campo: pila bassa e compatta, niente buchi coperti, niente pozzi (tranne quello lasciato apposta per più righe insieme)
    const gain=(a,p,well)=>{
      let s=-4.5*(H-p.y-p.m.length/2);if(!multi)return s+3.4*a.n;
      if(R(7).some(y=>a.g[y].some(v=>v)))return s+3.4*a.n;if(a.n>=r.mul)return s+60*a.n;
      return s-6*a.n-(p.m.some(row=>row[well-p.x])?14:0);
    };
    const rate=(g,well)=>{
      let s=0;for(let y=0;y<H;y++){let was=1,any=0,n=0;for(let x=0;x<C;x++){const v=g[y][x]?1:0;any=any||v;if(v!==was){n++;was=v;}}if(any)s-=3.2*(was?n:n+1);}
      for(let x=0;x<C;x++){let was=0,d=0,top=0;for(let y=0;y<H;y++){const v=g[y][x]?1:0;if(v!==was){s-=9.3;was=v;}if(v)top=1;else if(top)s-=7.9;if(!v&&x!==well&&(x===0||g[y][x-1])&&(x===C-1||g[y][x+1])){d++;s-=3.4*d;}else d=0;}if(!was)s-=9.3;}
      return s;
    };
    G.best=deep=>{
      // il pozzo per più righe insieme: sopra il buco delle pietre se è libero, altrimenti a destra
      let well=-1;if(multi){well=C-1;const y=G.grid.findIndex(row=>row.indexOf('x')>=0);if(y>=0){const h=G.grid[y].indexOf(0);if(h>=0&&!G.grid.slice(0,y).some(row=>row[h]))well=h;}}
      const all=spots(G.grid,G.piece.m,G.piece.y);all.forEach(p=>{p.a=after(G.grid,p);p.g=gain(p.a,p,well);p.s=p.g+rate(p.a.g,well);});all.sort((a,b)=>b.s-a.s);
      if(deep===false||!all.length)return all[0]||null;
      const few=all.slice(0,8);few.forEach(p=>{let b=-1e9;spots(p.a.g,SHAPE[G.next],0).forEach(q=>{const a=after(p.a.g,q);b=Math.max(b,gain(a,q,well)+rate(a.g,well));});p.s=p.g+b;});
      few.sort((a,b)=>b.s-a.s);return few[0];
    };
    return G;
  };

  let lastSeed=0;// due partite di fila non hanno mai lo stesso schema
  NS.PLAY.tetris=function(ctx){
    const r=ctx.row,all=(NS.TETRIS[ctx.level]||[0]).filter(v=>!v||v!==lastSeed),seed=lastSeed=pick(all),G=NS.tetris(r,seed),root=ctx.mount,P=[];let cv,cell=20,spr={},acc=0,grace=0,phase='play',ph=0,rows=[],hintAt=null,offs=[],flash=[],px=0,py=0,paused=false,shakeT=0,W=0,HH=0;
    root.innerHTML='<div class="tt"><div class="ttTop"><div class="ttN"><small>Dopo</small><span id="ttNext"></span></div><div class="ttG" id="ttGoal"></div></div><div class="ttF" id="ttF"></div><div class="ttC">'+[['l',NS.icon.left],['r',NS.icon.right],['t',NS.icon.turn],['d',NS.icon.down],['h',NS.icon.drop]].map(b=>'<button type="button" class="pb pb-'+b[0]+'" data-b="'+b[0]+'">'+b[1]+'</button>').join('')+'</div></div>';
    const $=id=>document.getElementById(id),sound=NS.fx.play,gem=image('💎'),box=root.firstChild;
    function sprites(){
      const mk=(col,g)=>{const c=NS.makeCanvas(cell,cell,3),q=c.g,k=NS.COL[col],z=cell,gr=q.createLinearGradient(0,0,0,z);gr.addColorStop(0,k[0]);gr.addColorStop(.45,k[1]);gr.addColorStop(1,k[1]);q.fillStyle=k[2];rr(q,.5,.5,z-1,z-1,z*.2);q.fill();q.fillStyle=gr;rr(q,z*.06,z*.04,z*.88,z*.86,z*.17);q.fill();q.fillStyle='rgba(255,255,255,.42)';rr(q,z*.17,z*.12,z*.66,z*.14,z*.07);q.fill();if(g&&ready(gem))q.drawImage(gem,z*.14,z*.16,z*.72,z*.72);return c.el;};
      spr={};Object.keys(INK).forEach(k=>{spr[k]=mk(INK[k]);});spr['*']=mk('x',true);
    }
    gem.onload=()=>{if(cv){sprites();}};
    function layout(){
      const s=ctx.size(),land=s.land;box.className='tt'+(land?' wide':'');const top=land?0:Math.min(78,s.h*.115),bot=land?0:Math.min(84,s.h*.13);
      cell=Math.floor(Math.min((land?s.w*.44:s.w-12)/r.c,(s.h-top-bot-(land?10:18))/r.h));W=cell*r.c;HH=cell*r.h;const f=$('ttF');f.innerHTML='';cv=NS.makeCanvas(W,HH,3);f.appendChild(cv.el);f.style.width=W+'px';f.style.height=HH+'px';box.style.fontSize=(land?Math.min(s.h/26,s.w/52):s.w/22.5).toFixed(2)+'px';if(!land){box.querySelector('.ttTop').style.height=top+'px';box.querySelector('.ttC').style.height=bot+'px';}else{box.querySelector('.ttTop').style.height='';box.querySelector('.ttC').style.height='';}
      sprites();NS.drag(cv.el,gest);showNext();
    }
    function showNext(){if(!G.next)return;const m=SHAPE[G.next],k=NS.COL[INK[G.next]],w=m[0].length;$('ttNext').innerHTML='<svg viewBox="0 0 80 44" class="sv">'+m.map((row,j)=>row.map((v,i)=>v?'<rect x="'+(40-w*9+i*18+.7)+'" y="'+(22-m.length*9+j*18+.7)+'" width="16.6" height="16.6" rx="4" fill="'+k[1]+'" stroke="'+k[2]+'" stroke-width="1.6"/>':'').join('')).join('')+'</svg>';}
    function goal(){const n=G.goal-G.done,ic=r.k==='gems'?E('💎'):'<span class="rowI">'+R(r.k==='multi'?r.mul:1).map(()=>'<i></i>').join('')+'</span>';$('ttGoal').innerHTML=ic+'<b>'+n+'</b><small>'+(r.k==='multi'?(n===1?'volta':'volte'):n===1?'ancora':'ancora')+'</small>';ctx.progress(G.done/G.goal,G.done+'/'+G.goal);}
    function begin(){
      if(!G.spawn()){sound('bad');shakeT=.4;if(!ctx.mistake('La torre ha toccato il soffitto!')){phase='over';return;}G.wipe();G.spawn();}
      acc=0;grace=0;hintAt=null;px=G.piece.x;py=G.piece.y-.6;showNext();
    }
    function lock(){
      const p=G.piece;flash=[];p.m.forEach((row,j)=>row.forEach((v,i)=>{if(v)flash.push([p.x+i,p.y+j]);}));ph=0;rows=G.lock();sound(rows.length?'line':'drop');
      if(rows.length){phase='clear';rows.forEach(y=>{for(let i=0;i<r.c;i++)P.push({x:(i+.5)*cell,y:(y+.5)*cell,vx:(Math.random()-.5)*cell*9,vy:-Math.random()*cell*7,t:.55+Math.random()*.3,c:NS.COL[INK[G.grid[y][i]]||'y'][1]});});}else{phase='set';}
    }
    function settle(){ // dopo l'animazione della riga o dell'appoggio
      if(rows.length){const n=rows.length,got=G.clear(rows);rows=[];goal();if(got||n>1)NS.fx.rise($('ttF'),r.k==='gems'&&got?'💎 +'+got:n>1?n+' righe insieme!':'+1 riga','big');if(G.won()){phase='won';ctx.win({perf:clamp(1-(G.used/r.par-1)/.75,0,1)});return;}}
      if(G.rise()){sound('slide');shakeT=.18;}
      phase='play';begin();
    }
    const act={l:()=>{if(phase==='play'&&G.move(-1)){sound('step');grace=0;}},r:()=>{if(phase==='play'&&G.move(1)){sound('step');grace=0;}},t:()=>{if(phase==='play'&&G.turn()){sound('flip');grace=0;}},d:()=>{if(phase==='play'){if(G.down()){acc=0;}else if(grace>.12)lock();}},h:()=>{if(phase!=='play'||!G.piece)return;while(G.down());py=G.piece.y;lock();}};
    [].forEach.call(root.querySelectorAll('.pb'),b=>{const k=b.getAttribute('data-b');offs.push(NS.press(b,()=>{if(!paused&&ctx.alive())act[k]();},k==='l'||k==='r'?95:k==='d'?55:0));});
    let g0=null;const gest={down:p=>{if(!ctx.alive())return false;g0={x:p.x,y:p.y,t:Date.now(),mx:p.x,my:p.y,did:0};},move:p=>{if(!g0||phase!=='play')return;let d=p.x-g0.mx;while(Math.abs(d)>=cell*.85){act[d<0?'l':'r']();g0.mx+=(d<0?-1:1)*cell*.85;d=p.x-g0.mx;g0.did=1;}if(p.y-g0.my>=cell*.9&&Math.abs(p.x-g0.x)<cell*1.5&&Date.now()-g0.t>170){act.d();g0.my=p.y;g0.did=2;}},up:p=>{if(!g0)return;const dt=Date.now()-g0.t,dx=Math.abs(p.x-g0.x),dy=p.y-g0.y;if(!g0.did&&dx<12&&Math.abs(dy)<12&&dt<350)act.t();else if(dy>cell*1.6&&dy>dx*1.6&&dt<330)act.h();g0=null;}};
    const key=e=>{const k={37:'l',39:'r',38:'t',40:'d',32:'h'}[e.keyCode];if(k&&ctx.alive()){e.preventDefault();act[k]();}};document.addEventListener('keydown',key);
    function draw(dt){
      const g=cv.g,z=cell;g.save();g.clearRect(0,0,W,HH);if(shakeT>0){shakeT-=dt;g.translate((Math.random()-.5)*z*.18,(Math.random()-.5)*z*.18);}
      g.fillStyle='rgba(255,255,255,.055)';for(let x=0;x<r.c;x+=2)g.fillRect(x*z,0,z,HH);g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=1;g.beginPath();for(let y=1;y<r.h;y++){g.moveTo(0,y*z+.5);g.lineTo(W,y*z+.5);}g.stroke();
      for(let y=0;y<r.h;y++){const cl=phase==='clear'&&rows.indexOf(y)>=0,k=cl?Math.min(1,ph/.3):0;for(let x=0;x<r.c;x++){const v=G.grid[y][x];if(!v)continue;if(cl){const s=z*(1-k);g.globalAlpha=1-k*.6;g.drawImage(spr[v],x*z+(z-s)/2,y*z+(z-s)/2,s,s);g.globalAlpha=1;if(k<.45){g.fillStyle='rgba(255,255,255,'+(.9-k*2)+')';g.fillRect(x*z,y*z,z,z);}}else g.drawImage(spr[v],x*z,y*z,z,z);}}
      const p=G.piece;if(p&&phase==='play'){
        if(hintAt){g.fillStyle='rgba(255,224,102,'+(.42+.22*Math.sin(Date.now()/160))+')';hintAt.m.forEach((row,j)=>row.forEach((v,i)=>{if(v){rr(g,(hintAt.x+i)*z+1,(hintAt.y+j)*z+1,z-2,z-2,z*.2);g.fill();}}));}
        if(r.ghost!==0){const gy=G.floor(p.m,p.x,p.y),c=NS.COL[INK[p.k]];g.lineWidth=Math.max(1.5,z*.08);g.strokeStyle=c[0];g.fillStyle='rgba(255,255,255,.13)';p.m.forEach((row,j)=>row.forEach((v,i)=>{if(v){rr(g,(p.x+i)*z+2,(gy+j)*z+2,z-4,z-4,z*.18);g.fill();g.stroke();}}));}
        const e=Math.min(1,dt*26);px+=(p.x-px)*e;py+=(p.y-py)*e;p.m.forEach((row,j)=>row.forEach((v,i)=>{if(v)g.drawImage(spr[p.k],(px+i)*z,(py+j)*z,z,z);}));
      }
      if(phase==='set'){g.fillStyle='rgba(255,255,255,'+Math.max(0,.55-ph*5)+')';flash.forEach(c=>{rr(g,c[0]*z,c[1]*z,z,z,z*.2);g.fill();});}
      for(let i=P.length-1;i>=0;i--){const q=P[i];q.t-=dt;if(q.t<=0){P.splice(i,1);continue;}q.vy+=z*26*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;g.fillStyle=q.c;g.fillRect(q.x-z*.09,q.y-z*.09,z*.18,z*.18);}
      g.restore();
    }
    const stop=NS.loop(dt=>{
      if(paused)return;ph+=dt;
      if(phase==='play'&&ctx.alive()&&G.piece){acc+=dt*1000;if(G.fits(G.piece.m,G.piece.x,G.piece.y+1)){if(acc>=r.ms){acc=0;G.down();}grace=0;}else{grace+=dt;if(grace>.5)lock();}}
      else if(phase==='set'&&ph>.09)settle();else if(phase==='clear'&&ph>.32)settle();
      draw(dt);
    });
    ctx.tools(NS.toolBtn('hint','💡','Dove lo metto?',NS.COST.hint)+NS.toolBtn('pause',NS.icon.pause,'Pausa'));
    NS.bindTools({hint:()=>api.hint(),pause:b=>{paused=!paused;b.innerHTML=(paused?NS.icon.play+' <span>Riprendi</span>':NS.icon.pause+' <span>Pausa</span>');box.classList.toggle('pz',paused);}});
    layout();goal();begin();
    const api={G:G,act:act,hint:()=>{if(phase!=='play'||hintAt||!G.piece||!ctx.pay(NS.COST.hint))return;sound('coin');hintAt=G.best();},
      resize:()=>{const was=box.className;layout();if(was!==box.className){acc=-1500;grace=-1;}},pause:()=>{},destroy:()=>{stop();offs.forEach(f=>f());document.removeEventListener('keydown',key);},phase:()=>phase};
    return api;
  };
  /* ==================== 52. MACCHIA SPRINT ====================
     Misure in "unità": il campo è alto 100. v = velocità · d = distanza tra gli ostacoli · g = varco ·
     dy = salto massimo tra un varco e il successivo · am/w = varchi che si muovono · mix = p colonne, r sassi, b insetti ·
     dark = quanto si vede di notte · m = ostacoli da superare (o stelle da prendere se k è "star"). */
  const RB=5.2,PW=4.6;
  const bits=r=>{const slack=r.g-RB*2,time=(r.d-(RB+PW)*2)/r.v;return Math.log(r.dy*1.2/slack+1)/Math.LN2/time;};
  NS.defineLevels(52,[
    {t:'Varchi larghi, si va piano',m:7,v:18.5,d:62,g:50,dy:24},{t:'Un po’ più veloci',m:9,v:20,d:60,g:47,dy:28},{t:'Prendi diciotto stelle',k:'star',m:18,v:20.5,d:58,g:45,dy:32},{t:'Sassi volanti: sopra o sotto?',m:12,v:20.5,d:57,g:43,dy:34,mix:'ppr'},
    {t:'Sfida: i varchi si muovono',m:14,v:22,d:58,g:43,dy:34,am:7,w:1.1},{t:'Arrivano gli insetti',m:16,v:24.5,d:55,g:41,dy:34,mix:'ppb'},{t:'Prendi trentaquattro stelle, varchi stretti',k:'star',m:34,v:25,d:53,g:39,dy:36,mix:'pppr'},
    {t:'Varchi che salgono e scendono',m:18,v:26,d:54,g:39,dy:36,am:9,w:1.3},{t:'Zig zag: varchi vicini',m:26,v:30,d:46,g:37,dy:30},{t:'Sfida: insetti, sassi e varchi mobili',m:24,v:26.5,d:51,g:38,dy:35,am:7,w:1.3,mix:'pprpb'},
    {t:'Velocità da campioni',m:28,v:34.5,d:51,g:36,dy:38,mix:'pppr'},{t:'Di notte: vedi solo vicino',m:24,v:33,d:50,g:36,dy:33,dark:48,mix:'pppb'},{t:'Prendi quarantasei stelle in mezzo a tutto',k:'star',m:46,v:30.5,d:49,g:35,dy:37,am:5,w:1.4,mix:'pprpb'},
    {t:'Zig zag velocissimo',m:34,v:38,d:44.5,g:33,dy:29,am:4,w:1.5},{t:'Sfida d’oro: notte, insetti e varchi mobili',m:32,v:31.5,d:47,g:33,dy:32,am:6,w:1.5,dark:46,mix:'pppbr'}
  ].map(r=>{r.goal=r.k==='star'?r.m+' stelle da prendere':r.m+' ostacoli da superare';return r;}),r=>bits(r)+(r.am||0)*(r.w||0)*.03+(r.mix?(/b/.test(r.mix)?.16:0)+(/r/.test(r.mix)?.1:0):0)+(r.dark?(60-r.dark)*.03:0)+r.m*(r.k==='star'?.0095:.012)-.18);

  NS.sprint=function(r,ahead){
    const G={x:0,t:0,y:50,to:50,vy:0,items:[],stars:0,seen:0,passed:0,inv:0,shield:0,ended:false,goal:r.m,ahead:ahead||54},mix=(r.mix||'p').split('');let nx=G.ahead+18,last=50,k=0,bag=[],end=0;
    const speed=r.v*Math.sqrt(G.ahead/54);G.speed=speed;
    const near=(a,g)=>{const lo=g/2+5,hi=95-g/2;let c,n=0;do{const s=rnd(0,1)?1:-1;c=a+s*rnd(Math.round(r.dy*.45),r.dy);}while((c<lo||c>hi)&&++n<30);return clamp(c,lo,hi);};
    function make(){ // un ostacolo e le stelle che portano al prossimo varco
      if(!bag.length)bag=sh(mix);const kind=k<2?'p':bag.pop(),from=last;let c;
      if(kind==='p'){const am=r.am&&k>0?r.am*(.6+Math.random()*.4):0;c=near(last,r.g+am*2);G.items.push({k:'p',x:nx,c:c,g:r.g,am:am,w:r.w||0,ph:Math.random()*6.3});}
      else if(kind==='r'){const y=rnd(30,70),up=y>50;c=up?y-r.g*.5-7:y+r.g*.5+7;c=clamp(c,10,90);G.items.push({k:'r',x:nx,y:y,r:12,a:Math.random()*6,lane:c});}
      else{const y=rnd(26,74),am=rnd(8,14);c=y>50?y-am-r.g*.45:y+am+r.g*.45;c=clamp(c,10,90);G.items.push({k:'b',x:nx,y:y,am:am,w:1.6+Math.random()*.8,ph:Math.random()*6.3,r:5,lane:c});}
      const n=r.d>50?3:2;for(let i=0;i<n;i++){const f=(i+1)/(n+1),sx=nx-r.d+(RB+PW)+(r.d-(RB+PW)*2)*f;G.items.push({k:'s',x:sx,y:clamp(from+(c-from)*(f*f*(3-2*f))+(rnd(0,3)===0?rnd(-9,9):0),7,93)});}
      if(k&&k%8===5&&k>6)G.items.push({k:'h',x:nx-r.d*.5,y:clamp(100-last,12,88)});
      last=c;k++;nx+=r.d;if(r.k!=='star'&&k===r.m){end=nx-r.d*.35;G.end=end;}
    }
    G.gap=it=>it.c+(it.am?it.am*Math.sin(it.w*G.t+it.ph):0);G.at=it=>it.y+(it.am?it.am*Math.sin(it.w*G.t+it.ph):0);
    const fill=()=>{while(nx<G.x+G.ahead+40&&!end)make();};fill();
    const hits=(it,dx)=>{const h=RB*.84;if(it.k==='p'){const ex=Math.max(0,Math.abs(dx)-PW);if(ex>=h)return false;const c=G.gap(it),t=c-it.g/2,b=c+it.g/2,room=Math.sqrt(h*h-ex*ex);return G.y-room<t||G.y+room>b;}const y=it.k==='b'?G.at(it):it.y,d=it.r*.86+h;return dx*dx+(G.y-y)*(G.y-y)<d*d;};
    // un passo: restituisce che cosa è successo
    G.step=dt=>{
      if(G.ended)return [];const ev=[];G.t+=dt;G.x+=speed*dt;const want=clamp(G.to,RB,100-RB),v=clamp((want-G.y)*11,-190,190);G.vy=v;G.y=clamp(G.y+v*dt,RB,100-RB);if(G.inv>0)G.inv-=dt;fill();
      for(let i=G.items.length-1;i>=0;i--){
        const it=G.items[i],dx=it.x-G.x;if(dx<-G.ahead*.6-20){G.items.splice(i,1);continue;}if(dx>25)continue;
        if(it.k==='s'||it.k==='h'){if(it.got)continue;if(!it.old&&dx<-RB*2.2){it.old=1;if(it.k==='s')G.seen++;}const dy=it.y-G.y;if(dx*dx+dy*dy<(RB+4.4)*(RB+4.4)){it.got=1;if(it.k==='s'){G.stars++;if(!it.old)G.seen++;it.old=1;ev.push(['star',it]);}else{G.shield=1;ev.push(['shield',it]);}}continue;}
        if(!it.done&&dx<-(PW+RB)){it.done=1;G.passed++;ev.push(['pass',it]);}
        if(G.inv<=0&&!it.hit&&hits(it,dx)){it.hit=1;G.inv=2.1;if(G.shield){G.shield=0;ev.push(['saved',it]);}else ev.push(['hit',it]);}
      }
      if(r.k==='star'?G.stars>=r.m:end&&G.x>=end){G.ended=true;ev.push(['end']);}
      return ev;
    };
    G.perf=()=>clamp((G.stars/Math.max(1,G.seen)-.2)/.8,0,1);
    G.next=()=>{let b=null;G.items.forEach(it=>{if((it.k==='p'||it.k==='r'||it.k==='b')&&it.x-G.x>-((it.r||PW)+RB)&&(!b||it.x<b.x))b=it;});return b;};
    // dove conviene andare (serve alle prove automatiche)
    G.aim=()=>{const b=G.next();if(!b)return 50;if(b.k==='p'){const t=Math.max(0,(b.x-G.x)/speed);return b.c+(b.am?b.am*Math.sin(b.w*(G.t+t)+b.ph):0);}return b.lane;};
    return G;
  };

  NS.PLAY.dodge=function(ctx){
    const r=ctx.row,root=ctx.mount,TH=ctx.level<=5?0:ctx.level<=10?1:2,sound=NS.fx.play;let G,cv,land=false,u=5,bx=60,W=0,H=0,far,mid,col,start=2.1,paused=false,slow=0,over=false,shake=0,P=[],pop=[];
    root.innerHTML='<div class="spr"><div class="sprF" id="sprF"></div></div>';const box=document.getElementById('sprF');
    const SKIN=[{sky:['#7fd3ff','#e6fbff'],hill:['#a6e58a','#6cc95a'],p:['#ff8a93','#ff3d52','#c2182c','#fff'],bug:'🐝'},{sky:['#1a9fd0','#0b4f8f'],hill:['#1c7fb4','#12608f'],p:['#ffb877','#ff7f17','#c95500','#ffe0b8'],bug:'🐙'},{sky:['#1a1550','#4b2c92'],hill:['#3a2a86','#2a1d66'],p:['#8eeaf2','#14bfd1','#0a8492','#e2fdff'],bug:'🛸'}][TH];
    const im={star:image('⭐'),bug:image(SKIN.bug),shield:image('🛡️'),rock:image(TH===2?'☄️':'🪨'),flag:image('🏁')},put=(m,x,y,z,a)=>{if(!ready(m))return;const g=cv.g;g.save();g.translate(x,y);if(a)g.rotate(a);g.drawImage(m,-z/2,-z/2,z,z);g.restore();};
    function layout(){
      const s=ctx.size();land=s.land;W=Math.floor(land?Math.min(s.w-8,s.h*1.55):s.w-8);H=Math.floor(s.land?s.h-8:Math.min(s.h-8,W*1.5));u=H/100;bx=s.land?W*.2:W*.21;box.innerHTML='';cv=NS.makeCanvas(W,H,2);box.appendChild(cv.el);box.style.width=W+'px';box.style.height=H+'px';
      if(!G)G=NS.sprint(r,(W-bx)/u);scenery();
    }
    const hills=(g,w,base,amp,n,f)=>{g.fillStyle=f;g.beginPath();g.moveTo(0,H);for(let i=0;i<=48;i++){const a=i/48*Math.PI*2*n;g.lineTo(w*i/48,base-amp*Math.sin(a)-amp*.4*Math.sin(a*2+1));}g.lineTo(w,H);g.closePath();g.fill();};
    function scenery(){ // due strati che scorrono e la colonna, disegnati una volta sola
      const w=Math.ceil(W*1.4),a=far=NS.makeCanvas(w,H,1.5),b=mid=NS.makeCanvas(w,H,1.5),g=a.g,q=b.g,sk=g.createLinearGradient(0,0,0,H);sk.addColorStop(0,SKIN.sky[0]);sk.addColorStop(1,SKIN.sky[1]);g.fillStyle=sk;g.fillRect(0,0,w,H);
      const blob=(c,x,y,s,al)=>{c.fillStyle='rgba(255,255,255,'+al+')';c.beginPath();[[0,0,1],[1.1,.2,.8],[-1.1,.25,.72],[.3,-.55,.8]].forEach(o=>{c.moveTo(x+(o[0]+o[2])*s,y+o[1]*s);c.arc(x+o[0]*s,y+o[1]*s,o[2]*s,0,6.3);});c.fill();};
      if(TH===0){[[.15,.16,5],[.5,.3,3.6],[.82,.12,4.6]].forEach(o=>blob(g,o[0]*w,o[1]*H,o[2]*u,.75));hills(g,w,H*.8,H*.06,2,SKIN.hill[0]);hills(q,w,H*.92,H*.035,3,SKIN.hill[1]);}
      else if(TH===1){for(let i=0;i<5;i++){g.fillStyle='rgba(255,255,255,.07)';g.beginPath();const x=w*(i+.2)/5;g.moveTo(x,0);g.lineTo(x+w*.07,0);g.lineTo(x-w*.02,H);g.lineTo(x-w*.12,H);g.fill();}hills(g,w,H*.84,H*.05,2,SKIN.hill[0]);hills(q,w,H*.94,H*.03,3,SKIN.hill[1]);for(let i=0;i<16;i++){q.strokeStyle='rgba(255,255,255,.35)';q.lineWidth=1.5;q.beginPath();q.arc(w*((i*37)%100)/100,H*((i*53)%90)/100,u*(.7+(i%3)*.5),0,6.3);q.stroke();}}
      else{for(let i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(.3+(i%5)*.13)+')';g.beginPath();g.arc(w*((i*61)%100)/100+(i%7)*3,H*((i*43)%100)/100,u*(.18+(i%4)*.12),0,6.3);g.fill();}g.fillStyle='#ffc78a';g.beginPath();g.arc(w*.74,H*.2,u*7,0,6.3);g.fill();g.fillStyle='rgba(200,110,60,.35)';g.beginPath();g.arc(w*.76,H*.21,u*5,0,6.3);g.fill();hills(g,w,H*.9,H*.04,2,SKIN.hill[0]);hills(q,w,H*.965,H*.02,3,SKIN.hill[1]);}
      const pw=PW*2*u;col=NS.makeCanvas(pw,H*1.1,2);const c=col.g,gr=c.createLinearGradient(0,0,pw,0);gr.addColorStop(0,SKIN.p[1]);gr.addColorStop(.28,SKIN.p[0]);gr.addColorStop(.6,SKIN.p[1]);gr.addColorStop(1,SKIN.p[2]);c.fillStyle=gr;c.fillRect(0,0,pw,H*1.1);c.fillStyle=SKIN.p[3];c.globalAlpha=.32;for(let y=-pw;y<H*1.2;y+=pw*1.5){c.beginPath();c.moveTo(0,y+pw);c.lineTo(pw,y);c.lineTo(pw,y+pw*.6);c.lineTo(0,y+pw*1.6);c.fill();}c.globalAlpha=1;
    }
    const X=x=>bx+(x-G.x)*u;
    function pillar(it){
      const g=cv.g,c=G.gap(it),pw=PW*2*u,x=X(it.x)-pw/2,t=(c-it.g/2)*u,b=(c+it.g/2)*u,cap=u*3.6,o=u*1.1,D=col.d;
      if(t>0)g.drawImage(col.el,0,0,col.el.width,Math.max(1,t*D),x,0,pw,t);if(b<H)g.drawImage(col.el,0,0,col.el.width,Math.max(1,(H-b)*D),x,b,pw,H-b);
      g.lineWidth=Math.max(1.5,u*.45);g.strokeStyle=SKIN.p[2];g.fillStyle=SKIN.p[0];rr(g,x-o,t-cap,pw+o*2,cap,u*1.4);g.fill();g.stroke();rr(g,x-o,b,pw+o*2,cap,u*1.4);g.fill();g.stroke();
    }
    function blob(){
      const g=cv.g,y=G.y*u,z=RB*u*1.12,k=clamp(Math.abs(G.vy)/260,0,.3),w=Date.now()/170,hurt=G.inv>1.2;if(G.inv>0&&Math.floor(Date.now()/90)%2&&!hurt)return;
      g.save();g.translate(bx,y);g.rotate(clamp(G.vy/600,-.3,.3));g.scale(1-k*.6+Math.sin(w)*.03,1+k-Math.sin(w)*.03);
      const c=g.createRadialGradient(-z*.3,-z*.4,z*.1,0,0,z*1.1);c.addColorStop(0,'#d9b8ff');c.addColorStop(.5,'#a066ff');c.addColorStop(1,'#7434e0');g.fillStyle=c;g.strokeStyle='#4d1fa8';g.lineWidth=Math.max(1.5,u*.5);g.beginPath();for(let i=0;i<=24;i++){const a=i/24*6.2832,q=z*(1+.05*Math.sin(a*5+w)+(a>2.6&&a<3.7?.12:0));if(i)g.lineTo(Math.cos(a)*q,Math.sin(a)*q);else g.moveTo(q,0);}g.closePath();g.fill();g.stroke();
      const ey=clamp(G.vy/200,-.12,.12)*z;[[.12,-.18],[.62,-.16]].forEach(e=>{g.fillStyle='#fff';g.beginPath();g.arc(e[0]*z,e[1]*z,z*.25,0,6.3);g.fill();g.fillStyle='#1d1240';g.beginPath();g.arc(e[0]*z+z*.08,e[1]*z+ey,z*.12,0,6.3);g.fill();});
      g.strokeStyle='#1d1240';g.lineWidth=z*.09;g.lineCap='round';g.beginPath();if(hurt){g.arc(z*.38,z*.42,z*.13,0,6.3);}else g.arc(z*.38,z*.16,z*.24,.35,2.8);g.stroke();g.restore();
      if(G.shield){g.strokeStyle='rgba(120,220,255,.95)';g.fillStyle='rgba(120,220,255,.22)';g.lineWidth=u*.7;g.beginPath();g.arc(bx,y,z*1.55,0,6.3);g.fill();g.stroke();}
    }
    function draw(dt){
      const g=cv.g;g.save();if(shake>0){shake-=dt;g.translate((Math.random()-.5)*u*2.4,(Math.random()-.5)*u*2.4);}
      const lay=(c,k)=>{const w=c.w,o=-((G.x*u*k)%w);g.drawImage(c.el,o,0,w,H);if(o+w<W)g.drawImage(c.el,o+w-1,0,w,H);};lay(far,.18);lay(mid,.45);
      if(G.end){const x=X(G.end);if(x<W+40){for(let i=0;i<20;i++){g.fillStyle=i%2?'#fff':'#2b2f55';g.fillRect(x,i*H/20,u*2.2,H/20);g.fillStyle=i%2?'#2b2f55':'#fff';g.fillRect(x+u*2.2,i*H/20,u*2.2,H/20);}put(im.flag,x+u*8,H*.12,u*12);}}
      G.items.forEach(it=>{const x=X(it.x);if(x>W+u*16||x<-u*16||it.got)return;if(it.k==='p')pillar(it);else if(it.k==='s')put(im.star,x,(it.y+Math.sin(G.t*4+it.x)*.8)*u,u*8);else if(it.k==='h')put(im.shield,x,it.y*u,u*10);else if(it.k==='r')put(im.rock,x,it.y*u,it.r*2.25*u,TH===2?0:Math.sin(G.t+it.a)*.25);else put(im.bug,x,G.at(it)*u,it.r*2.7*u,Math.sin(G.t*9+it.ph)*.12);});
      if(!paused&&start<=0&&P.length<26&&Math.random()<dt*22)P.push({x:bx-RB*u,y:G.y*u+(Math.random()-.5)*u*5,vx:-G.speed*u*(.7+Math.random()*.5),vy:(Math.random()-.5)*u*10,t:.5,m:.5,c:'#b98bff',z:u*(.6+Math.random()*1.1)});
      for(let i=P.length-1;i>=0;i--){const q=P[i];q.t-=dt;if(q.t<=0){P.splice(i,1);continue;}q.x+=q.vx*dt;q.y+=q.vy*dt;g.globalAlpha=q.t/q.m;g.fillStyle=q.c;g.beginPath();g.arc(q.x,q.y,q.z,0,6.3);g.fill();}g.globalAlpha=1;
      blob();
      if(r.dark){const R0=r.dark*u,d=g.createRadialGradient(bx,G.y*u,R0*.45,bx,G.y*u,R0);d.addColorStop(0,'rgba(8,6,34,0)');d.addColorStop(1,'rgba(8,6,34,.965)');g.fillStyle=d;g.fillRect(-10,-10,W+20,H+20);}
      for(let i=pop.length-1;i>=0;i--){const q=pop[i];q.t-=dt;if(q.t<=0){pop.splice(i,1);continue;}g.globalAlpha=Math.min(1,q.t*2);g.fillStyle='#fff';g.strokeStyle='#2b2f55';g.lineWidth=u*.8;g.font='600 '+(u*q.z).toFixed(0)+'px Fredoka,sans-serif';g.textAlign='center';g.strokeText(q.s,q.x,q.y-(.8-q.t)*u*9);g.fillText(q.s,q.x,q.y-(.8-q.t)*u*9);g.globalAlpha=1;}
      if(start>0||paused){g.fillStyle='rgba(20,16,60,.34)';g.fillRect(-9,-9,W+18,H+18);g.fillStyle='#fff';g.strokeStyle='#2b2f55';g.lineWidth=u*1.6;g.textAlign='center';g.font='600 '+(u*17).toFixed(0)+'px Fredoka,sans-serif';const s=paused?'Pausa':String(Math.ceil(start/.7));g.strokeText(s,W/2,H*.44);g.fillText(s,W/2,H*.44);if(!paused&&ctx.level<=3){g.font='600 '+(u*5.6).toFixed(0)+'px Fredoka,sans-serif';g.lineWidth=u*.9;['Tieni il dito sullo schermo','e muovilo su e giù'].forEach((t,i)=>{g.strokeText(t,W/2,H*(.56+i*.075));g.fillText(t,W/2,H*(.56+i*.075));});}}
      g.restore();
    }
    const label=()=>ctx.progress((r.k==='star'?G.stars:G.passed)/r.m,r.k==='star'?'⭐ '+G.stars+'/'+r.m:Math.min(G.passed,r.m)+'/'+r.m+(G.stars?' · ⭐ '+G.stars:''));
    const spark=(x,y,c,n)=>{for(let i=0;i<n;i++){const a=Math.random()*6.3,v=u*(10+Math.random()*24);P.push({x:x,y:y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.5,m:.5,c:c,z:u*(.5+Math.random()*.9)});}};
    function advance(dt){
      G.step(dt).forEach(e=>{const it=e[1];
        if(e[0]==='star'){sound('coin');spark(X(it.x),it.y*u,'#ffe066',9);label();}
        else if(e[0]==='shield'){sound('unlock');pop.push({s:'Scudo!',x:bx+u*10,y:G.y*u-u*8,t:.8,z:7});}
        else if(e[0]==='pass'){sound('step');label();}
        else if(e[0]==='saved'){sound('pop');spark(bx,G.y*u,'#8eeaf2',16);pop.push({s:'Salvo!',x:bx+u*12,y:G.y*u-u*8,t:.8,z:7});}
        else if(e[0]==='hit'){shake=.35;slow=.5;spark(bx,G.y*u,'#ff6b7c',16);if(!ctx.mistake(it.k==='p'?'Attento ai varchi!':it.k==='r'?'Un sasso ti ha colpito!':'Ti hanno toccato!')){over=true;}}
        else if(e[0]==='end'){sound('win');spark(W*.6,H*.4,'#ffe066',26);pop.push({s:'Traguardo!',x:W/2,y:H*.42,t:.8,z:11});ctx.win({perf:G.perf()});}
      });
    }
    const stop=NS.loop(dt=>{if(!cv)return;if(!paused&&!over){if(start>0){const a=Math.ceil(start/.7);start-=dt;if(Math.ceil(start/.7)!==a)sound(start>0?'tick':'good');if(start<=0)start=0;}else if(!G.ended&&ctx.alive()){if(slow>0)slow-=dt;advance(dt*(slow>0?.45:1));}else if(G.ended)G.x+=G.speed*dt*1.4;}draw(dt);});
    const aim=e=>{const b=cv.el.getBoundingClientRect(),y=(e.y-(b.top-root.getBoundingClientRect().top))/b.height;G.to=clamp(50+(y-.5)*112,0,100);},off=NS.drag(root,{down:p=>{if(!ctx.alive())return false;aim(p);},move:aim});
    const key=e=>{const k=e.keyCode;if((k===38||k===40)&&ctx.alive()){e.preventDefault();G.to=clamp(G.to+(k===38?-9:9),RB,100-RB);}};document.addEventListener('keydown',key);
    ctx.tools(NS.toolBtn('hint','🛡️','Scudo',NS.COST.hint)+NS.toolBtn('pause',NS.icon.pause,'Pausa'));
    NS.bindTools({hint:()=>api.hint(),pause:b=>{paused=!paused;b.innerHTML=paused?NS.icon.play+' <span>Riprendi</span>':NS.icon.pause+' <span>Pausa</span>';}});
    layout();label();
    const api={G:G,hint:()=>{if(G.shield)return ctx.toast('Hai già uno scudo!');if(G.ended||!ctx.pay(NS.COST.hint))return;G.shield=1;sound('coin');},resize:()=>{const was=land;layout();if(was!==land&&start<=0&&!G.ended)start=1.4;},pause:()=>{if(start<=0)start=1.4;},destroy:()=>{stop();off();document.removeEventListener('keydown',key);},go:()=>{start=0;}};
    return api;
  };
})(window.LogicLand);
