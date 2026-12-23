'use strict';
/* v10 — Rompicapi: Unlock Me (53), Connect the Dots (54), Water Sort Puzzle (55).
   Regole e risolutori stanno nei "modelli" (NS.unblock, NS.dots, NS.water): li usano il gioco, gli aiuti e le prove automatiche. */
(function(NS){
  const R=NS.range,pick=NS.pick,clamp=NS.clamp,$=id=>document.getElementById(id);
  const plural=(n,a,b)=>n+' '+(n===1?a:b),place=(el,x,y)=>{el.style.webkitTransform=el.style.transform='translate3d('+x+'px,'+y+'px,0)';};

  /* ===== In comune ===== */
  // Pesca uno schema senza ripetere: finché ce ne sono di nuovi, rigiocando un livello si trova sempre un enigma diverso.
  const SEEN={};
  const draw=(list,key)=>{
    const q=SEEN[key]||(SEEN[key]=[]);let free=R(list.length).filter(i=>q.indexOf(i)<0);
    if(!free.length){const l=q.pop();q.length=0;free=R(list.length).filter(i=>i!==l||list.length===1);}
    const i=pick(free);q.push(i);return list[i];
  };
  const frame=(root,cls)=>{root.innerHTML='<div class="pz '+cls+'"><div class="pzI" id="pzI"><div class="pzH"><span id="pzA"><b>&nbsp;</b></span><span id="pzB"></span><span id="pzC"></span></div><p class="pzT" id="pzT"></p></div><div class="pzF" id="pzF"></div></div>';return $('pzF');};
  // Spazio per il tavolo: sotto le etichette in verticale, accanto in orizzontale.
  const room=ctx=>{const s=ctx.size(),I=$('pzI'),p=I.parentNode;p.className=p.className.replace(' side','')+(s.land?' side':'');return s.land?{w:s.w-I.offsetWidth-24,h:s.h-8,land:true}:{w:s.w,h:Math.max(120,s.h-I.offsetHeight-8),land:false};};
  const pills=(a,b,c,low)=>{$('pzA').innerHTML=NS.emojify(a);$('pzB').innerHTML=NS.emojify(b);$('pzB').className=low?'low':'';$('pzC').innerHTML=NS.emojify(c);$('pzC').style.display=c?'':'none';};
  // Bravura: 1 con la soluzione più corta, 0,5 (la soglia delle tre stelle) con metà lavoro in più (in Water Sort un quarto).
  const skill=(used,best,pad)=>clamp(1-(used-best)/(best+pad),0,1);
  NS.desk={frame:frame,room:room,pills:pills,plural:plural,place:place};
  const undoBtn=()=>NS.toolBtn('undo',NS.icon.undo,'Indietro'),againBtn=()=>NS.toolBtn('again',NS.icon.retry,''),hintBtn=()=>NS.toolBtn('hint','💡','Aiuto',NS.COST.hint);

  /* ==================== 53. UNLOCK ME ====================
     b = schemi da liberare uno dopo l'altro: il numero è la soluzione più corta, s = con pietre, g = con il cancello. */
  NS.defineLevels(53,[
    {t:'I primi blocchi',b:['2','3']},{t:'Fai spazio al rosso',b:['3','5']},{t:'Una mossa ne chiama un’altra',b:['5','6']},{t:'Sposta, passa e rimetti',b:['6','8']},{t:'Sfida: tre schemi di fila',b:['5','7','9']},
    {t:'Le pietre non si muovono',b:['9s','10s']},{t:'Un labirinto di pietre',b:['9s','12s']},{t:'Il pulsante d’oro apre il cancello',b:['9g','12g']},{t:'Prima l’oro o prima il rosso?',b:['11g','14g']},{t:'Sfida: pietre e cancello insieme',b:['9sg','11g','14sg']},
    {t:'Tutto incastrato',b:['14g','17s']},{t:'Un cancello ben protetto',b:['16sg','18g']},{t:'Ragiona all’indietro',b:['16sg','19sg']},{t:'Ventuno mosse con la testa',b:['17g','21g']},{t:'Sfida d’oro: il gran labirinto',b:['9sg','17sg','22sg']}
  ].map(r=>{r.goal=plural(r.b.length,'schema','schemi')+', fino a '+parseInt(r.b[r.b.length-1],10)+' mosse';return r;}),r=>{const v=r.b.map(k=>parseInt(k,10)),k=r.b.join('');return v[v.length-1]+.22*NS.sum(v.slice(0,-1))+(k.indexOf('s')>=0?.7:0)+(k.indexOf('g')>=0?1.6:0);});

  NS.unblock=function(str){
    const part=str.split('|'),b=part[0],B=[],pos=[],stones=R(36).filter(i=>b.charAt(i)==='#');
    for(let c=65;b.indexOf(String.fromCharCode(c))>=0;c++){const q=R(36).filter(i=>b.charCodeAt(i)===c),h=q[1]-q[0]===1;B.push({h:h,l:q.length,f:h?Math.floor(q[0]/6):q[0]%6});pos.push(h?q[0]%6:Math.floor(q[0]/6));}
    const gold=part[1]?part[1].charCodeAt(0)-65:-1,plate=part[1]?+part[1].slice(1):-1,cell=(i,p,k)=>B[i].h?B[i].f*6+p+k:(p+k)*6+B[i].f;
    const G={blocks:B,pos:pos,stones:stones,gold:gold,plate:plate,cell:cell};
    const fill=s=>{const g=[];stones.forEach(q=>{g[q]=99;});for(let i=0;i<B.length;i++)for(let k=0;k<B[i].l;k++)g[cell(i,s[i],k)]=i+1;return g;};
    G.at=q=>fill(G.pos)[q]||0;
    G.range=i=>{const g=fill(G.pos);let a=G.pos[i],z=a;while(a>0&&!g[cell(i,a-1,0)])a--;while(z+B[i].l<6&&!g[cell(i,z+1,B[i].l-1)])z++;return [a,z];};
    G.open=s=>{if(gold<0)return true;const p=(s||G.pos)[gold];for(let k=0;k<B[gold].l;k++)if(cell(gold,p,k)===plate)return true;return false;};
    G.won=s=>(s||G.pos)[0]===4&&G.open(s);
    // visita in ampiezza dalla posizione attuale: elenco [blocco, nuova posizione] più corto possibile
    G.solve=()=>{
      const W=B.map((_,i)=>Math.pow(8,i)),q=[G.pos.slice()],from=[-1],via=[null],keys=[NS.sum(G.pos.map((v,i)=>v*W[i]))],seen={};seen[keys[0]]=1;
      for(let a=0;a<q.length;a++){
        const s=q[a];if(G.won(s)){const out=[];for(let x=a;from[x]>=0;x=from[x])out.unshift(via[x]);return out;}
        const g=fill(s);
        for(let i=0;i<B.length;i++)for(let d=-1;d<2;d+=2){let p=s[i]+d;while(p>=0&&p+B[i].l<=6&&!g[cell(i,p,d<0?0:B[i].l-1)]){const k=keys[a]+(p-s[i])*W[i];if(!seen[k]){seen[k]=1;const t=s.slice();t[i]=p;q.push(t);keys.push(k);from.push(a);via.push([i,p]);}p+=d;}}
      }
      return null;
    };
    return G;
  };

  // Disegni: legno, blocco rosso con la faccina, blocco d'oro, pietre, pulsante. Misure: una casella = 100.
  const WOOD=[['#ffd796','#f0ab55','#a8651f'],['#e9b27c','#c98449','#7a4518'],['#fff0cd','#ecca92','#a97f45'],['#f6b98a','#e08a52','#96501f']];
  const ubDefs=()=>'<defs>'+WOOD.map((w,i)=>'<linearGradient id="ubw'+i+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+w[0]+'"/><stop offset="1" stop-color="'+w[1]+'"/></linearGradient>').join('')+'<linearGradient id="ubf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b87333"/><stop offset="1" stop-color="#7c4517"/></linearGradient></defs>';
  function board(gate){
    let s='<svg viewBox="0 0 688 688">'+ubDefs()+'<rect x="2" y="8" width="684" height="678" rx="58" fill="#4c2810"/><rect x="2" y="2" width="684" height="672" rx="58" fill="url(#ubf)"/><path d="M30 26Q340 12 656 30M24 660Q330 672 650 656" fill="none" stroke="#e7a764" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/><rect x="32" y="32" width="624" height="624" rx="30" fill="#5a3012"/><rect x="630" y="238" width="58" height="112" fill="#5a3012"/>';
    for(let i=0;i<36;i++)s+='<rect x="'+(48+i%6*100)+'" y="'+(48+Math.floor(i/6)*100)+'" width="92" height="92" rx="16" fill="'+((i+Math.floor(i/6))%2?'#ecd2a2':'#f5dfb6')+'"/>';
    s+='<rect x="650" y="248" width="40" height="92" fill="#f5dfb6"/>'+[[24,24],[664,24],[24,652],[664,652]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="9" fill="#ffd796" stroke="#5a3012" stroke-width="4"/>').join('');
    return s+(gate?'':'<path class="ubGo" d="M650 274L665 294L650 314M668 274L683 294L668 314" fill="none" stroke="#ff3d52" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>')+'</svg>';
  }
  function wood(i,b,kind){ // kind: 0 rosso, 1 oro, 2 legno
    const L=b.l*100,w=WOOD[i%4],c=kind===0?['url(#gr-r)','#9c1020']:kind===1?['url(#gr-gold)','#b97700']:['url(#ubw'+(i%4)+')',w[2]];
    let s='<rect x="5" y="8" width="'+(L-10)+'" height="89" rx="22" fill="'+c[1]+'"/><rect x="6" y="5" width="'+(L-12)+'" height="84" rx="21" fill="'+c[0]+'" stroke="'+c[1]+'" stroke-width="5"/><rect x="20" y="12" width="'+(L-40)+'" height="13" rx="6.5" fill="#fff" fill-opacity=".45"/>';
    if(kind===2)s+='<path d="M22 '+(38+i%3*3)+'Q'+L*.3+' '+(30+i%2*8)+' '+L*.55+' 40T'+(L-24)+' 38M26 58Q'+L*.4+' '+(66-i%3*5)+' '+(L-30)+' 57M40 74Q'+L*.5+' 68 '+(L-46)+' 75" fill="none" stroke="'+c[1]+'" stroke-opacity=".38" stroke-width="4" stroke-linecap="round"/>';
    if(kind!==0)s+='<path d="M30 37L20 47L30 57M'+(L-30)+' 37L'+(L-20)+' 47L'+(L-30)+' 57" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
    if(kind===1)s+='<g transform="translate('+L/2+' 47)"><circle cx="-19" r="14" fill="none" stroke="#7d4b00" stroke-width="9"/><path d="M-5 0H32M20 0V14M31 0V12" fill="none" stroke="#7d4b00" stroke-width="9" stroke-linecap="round"/></g>';
    if(kind===0)s+='<ellipse cx="96" cy="62" rx="10" ry="6" fill="#ff9aa5" fill-opacity=".8"/><ellipse cx="172" cy="62" rx="10" ry="6" fill="#ff9aa5" fill-opacity=".8"/>'+[116,154].map(x=>'<circle cx="'+x+'" cy="42" r="14.5" fill="#fff"/><circle cx="'+(x+4)+'" cy="43" r="7.5" fill="#2b1230"/><circle cx="'+(x+1.5)+'" cy="40" r="2.6" fill="#fff"/>').join('')+'<path d="M120 65Q135 79 150 65" fill="none" stroke="#5a0714" stroke-width="6" stroke-linecap="round"/><path d="M28 47H64M50 33L65 47L50 61" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>';
    return b.h?'<svg viewBox="0 0 '+L+' 100">'+s+'</svg>':'<svg viewBox="0 0 100 '+L+'"><g transform="matrix(0 1 1 0 0 0)">'+s+'</g></svg>';
  }
  const stone=i=>'<svg viewBox="0 0 100 100"><path d="M14 66L10 38L30 13L64 9L90 32L92 64L74 90H30Z" fill="#6d7390" stroke="#474c66" stroke-width="5" stroke-linejoin="round"/><path d="M14 60L12 38L31 16L62 12L56 34L30 42Z" fill="#a9b0c9"/><path d="M56 34L62 12L88 34L74 50Z" fill="#8d94b0"/><path d="M34 88L44 66L60 72M74 50L88 60" fill="none" stroke="#474c66" stroke-width="3.5" stroke-linecap="round"/>'+(i%2?'<path d="M10 70Q22 60 32 70T54 74L48 90H28Z" fill="#6cc95a"/><circle cx="24" cy="78" r="4" fill="#ffe066"/>':'<path d="M44 90Q52 76 66 82T90 72L76 92Z" fill="#6cc95a"/><circle cx="70" cy="84" r="4" fill="#ff8fd1"/>')+'</svg>';
  const plate=()=>'<svg viewBox="0 0 100 100"><circle cx="50" cy="53" r="37" fill="#7d4b00"/><circle class="p0" cx="50" cy="47" r="35" fill="url(#gr-gold)" stroke="#b97700" stroke-width="5"/><g transform="translate(50 47) scale(.82)"><circle cx="-14" r="12" fill="none" stroke="#7d4b00" stroke-width="8"/><path d="M-2 0H27M17 0V12M26 0V10" fill="none" stroke="#7d4b00" stroke-width="8" stroke-linecap="round"/></g></svg>';
  const bars=()=>'<svg viewBox="0 0 60 120"><rect x="2" y="0" width="56" height="12" rx="6" fill="#b97700"/>'+[12,30,48].map(x=>'<rect x="'+(x-6)+'" y="4" width="12" height="112" rx="6" fill="url(#gr-gold)" stroke="#b97700" stroke-width="3"/>').join('')+'<rect x="2" y="54" width="56" height="12" rx="6" fill="#ffd23f" stroke="#b97700" stroke-width="3"/></svg>';

  NS.PLAY.unblock=function(ctx){
    const r=ctx.row,sound=NS.fx.play,box=frame(ctx.mount,'pzU'),list=r.b.map(k=>({par:parseInt(k,10),rock:k.indexOf('s')>=0,gate:k.indexOf('g')>=0,s:draw(NS.UNBLOCK[k],k)}));
    let n=0,G,cs=50,pad=22,moves=0,lim=0,used=0,hist=[],last=null,busy=false,els=[],inner,hint=null,wasOpen=true;
    const total=NS.sum(list.map(b=>b.par));
    function label(){
      const b=list[n],left=lim-moves;pills('Schema <b>'+(n+1)+'</b>/'+list.length,'Mosse <b>'+moves+'</b>/'+lim,'🏆 '+b.par,left<=3);
      ctx.progress((n+(busy===2?1:0))/list.length,plural(n+(busy===2?1:0),'libero','liberi')+' su '+list.length);
    }
    const tip=()=>{const b=list[n],l=ctx.level;$('pzT').innerHTML='<span>'+NS.emojify(b.gate?'Porta il blocco d’oro 🗝️ sul pulsante: solo così il cancello si apre':b.rock?'Le pietre non si spostano: girale intorno':n===0&&l<3?'Trascina i blocchi: ognuno scorre nel suo verso':'Si può fare in '+b.par+' mosse. Trovi la strada?')+'</span>';};
    function paint(){
      tip();const s=room(ctx);cs=Math.floor(Math.min(s.w-6,s.h)/6.88);pad=Math.round(cs*.44);const S=cs*6+pad*2,b=list[n];
      box.style.width=box.style.height=S+'px';
      box.innerHTML='<div class="ubBg">'+board(b.gate)+'</div><div class="ubIn" id="ubIn" style="left:'+pad+'px;top:'+pad+'px;width:'+cs*6+'px;height:'+cs*6+'px">'
        +G.stones.map((q,i)=>'<div class="ubS" style="left:'+q%6*cs+'px;top:'+Math.floor(q/6)*cs+'px;width:'+cs+'px;height:'+cs+'px">'+stone(i)+'</div>').join('')
        +(G.gold<0?'':'<div class="ubP" id="ubP" style="left:'+G.plate%6*cs+'px;top:'+Math.floor(G.plate/6)*cs+'px;width:'+cs+'px;height:'+cs+'px">'+plate()+'</div>')
        +G.blocks.map((q,i)=>'<div class="ubB'+(i===0?' red':'')+'" style="width:'+(q.h?q.l:1)*cs+'px;height:'+(q.h?1:q.l)*cs+'px">'+wood(i,q,i===0?0:i===G.gold?1:2)+'</div>').join('')
        +(G.gold<0?'':'<div class="ubQ" style="left:'+G.plate%6*cs+'px;top:'+Math.floor(G.plate/6)*cs+'px;width:'+cs+'px;height:'+cs+'px"><i></i></div>')
        +'</div>'+(b.gate?'<div class="ubG" id="ubG" style="left:'+(pad+cs*6+cs*.02)+'px;top:'+(pad+cs*1.94)+'px;width:'+cs*.5+'px;height:'+cs*1.12+'px">'+bars()+'</div>':'');
      inner=$('ubIn');els=[].slice.call(inner.querySelectorAll('.ubB'));els.forEach((_,i)=>put(i,G.pos[i]));hint=null;gate(true);label();
    }
    const put=(i,p)=>{const b=G.blocks[i];place(els[i],b.h?p*cs:b.f*cs,b.h?b.f*cs:p*cs);};
    function gate(quiet){if(G.gold<0)return;const o=G.open();$('ubG').className='ubG'+(o?' open':'');$('ubP').className='ubP'+(o?' on':'');if(!quiet&&o!==wasOpen)sound(o?'unlock':'drop');wasOpen=o;}
    function load(){G=NS.unblock(list[n].s);moves=0;hist=[];last=null;busy=false;wasOpen=false;lim=list[n].par*2+6;paint();NS.fx.replay(box,'pzIn');}
    const clearHint=()=>{if(hint){if(hint.parentNode)hint.parentNode.removeChild(hint);hint=null;}};
    // registra lo spostamento già avvenuto del blocco i dalla casella a
    function settle(i,a){
      const p=G.pos[i];els[i].className=els[i].className.replace(' drag','');put(i,p);if(p===a){sound('tap');return false;}
      clearHint();sound('slide');if(last&&last.i===i){if(p===last.a){moves--;last=null;hist.pop();}}else{moves++;last={i:i,a:a};hist.push({i:i,p:a});}
      gate();label();if(G.won()){win();return true;}
      if(moves>=lim){lim+=list[n].par+3;const ok=ctx.mistake('Mosse finite! Eccone altre '+(list[n].par+3)+'.');if(!ok)busy=true;label();}
      return true;
    }
    function win(){
      busy=2;used+=moves;const b=list[n],d=els[0];d.className+=' out';place(d,cs*7.6,cs*2);sound('line');NS.fx.vibrate(30);label();
      const say=moves<=b.par?'Perfetto: '+moves+' mosse, il minimo possibile!':'Libero in '+moves+' mosse! Il minimo è '+b.par+'.';$('pzT').innerHTML=say;NS.fx.replay($('pzT'),'pop1');if(moves<=b.par)NS.fx.confetti(24);
      ctx.later(()=>{n++;if(n<list.length)return load();n=list.length-1;ctx.win({perf:skill(used,total,3*list.length),wait:500});},1250);
    }
    // blocco sotto il dito (o il più vicino, entro un terzo di casella)
    function find(x,y){
      let best=-1,bd=.34;G.blocks.forEach((b,i)=>{const p=G.pos[i],x0=b.h?p:b.f,y0=b.h?b.f:p,x1=x0+(b.h?b.l:1),y1=y0+(b.h?1:b.l),d=Math.max(x0-x,x-x1,y0-y,y-y1,0);if(d<bd){bd=d;best=i;}});return best;
    }
    let cur=null;
    const off=NS.drag(box,{
      down:p=>{if(busy||!ctx.alive())return false;const i=find((p.x-pad)/cs,(p.y-pad)/cs);if(i<0)return false;const b=G.blocks[i],z=G.range(i);cur={i:i,a:G.pos[i],z:z,s:b.h?p.x:p.y,now:G.pos[i]};if(i===0&&z[1]===4&&G.open())z[1]=5;els[i].className+=' drag';sound('tap');},
      move:p=>{if(!cur)return;const b=G.blocks[cur.i],v=clamp(cur.a+((b.h?p.x:p.y)-cur.s)/cs,cur.z[0],cur.z[1]);put(cur.i,v);const q=Math.round(v);if(q!==cur.now){cur.now=q;sound('tick');}cur.v=v;},
      up:()=>{if(!cur)return;const c=cur;cur=null;if(!ctx.alive()||busy){put(c.i,c.a);return;}G.pos[c.i]=Math.min(Math.round(c.v===undefined?c.a:c.v),6-G.blocks[c.i].l);settle(c.i,c.a);}
    });
    ctx.tools(undoBtn()+againBtn()+hintBtn());
    const api={
      // sposta un blocco come farebbe il dito (prove automatiche e tastiera)
      move:(i,p)=>{const z=G.range(i),a=G.pos[i];if(busy||p<z[0]||p>z[1])return false;G.pos[i]=p;return settle(i,a);},
      undo:()=>{if(busy||!hist.length)return;const h=hist.pop();G.pos[h.i]=h.p;moves--;last=null;put(h.i,h.p);clearHint();gate();label();sound('flip');},
      again:()=>{if(busy||!hist.length)return;G.pos=NS.unblock(list[n].s).pos;hist=[];moves=0;last=null;clearHint();els.forEach((_,i)=>put(i,G.pos[i]));gate();label();sound('flip');},
      hint:()=>{
        if(busy||hint||!ctx.pay(NS.COST.hint))return;const s=G.solve();if(!s||!s.length)return;const i=s[0][0],p=s[0][1],b=G.blocks[i];
        hint=document.createElement('div');hint.className='ubH';hint.style.width=(b.h?b.l:1)*cs+'px';hint.style.height=(b.h?1:b.l)*cs+'px';hint.innerHTML='<i>'+NS.icon[b.h?(p>G.pos[i]?'right':'left'):(p>G.pos[i]?'down':'up')]+'</i>';place(hint,b.h?p*cs:b.f*cs,b.h?b.f*cs:p*cs);inner.appendChild(hint);NS.fx.replay(els[i],'nudge');sound('pick');
      },
      resize:()=>{if(busy!==2)paint();},pause:()=>{},destroy:off,game:()=>G,busy:()=>busy
    };
    NS.bindTools(api);load();return api;
  };

  /* ==================== 54. CONNECT THE DOTS ====================
     b = gruppi di schemi (NS.DOTS) da completare · n = lato della griglia · lo "sforzo" è il numero di tentativi che servono
     al computer per ragionare fino all'unica soluzione. */
  const EFF=k=>NS.DOTS[k][Math.floor(NS.DOTS[k].length/2)][0],SIDE=k=>Math.round(Math.sqrt(NS.DOTS[k][0][1].split(' ')[0].length)),HOLES=k=>NS.DOTS[k][0][1].split('#').length-1,BRID=k=>(NS.DOTS[k][0][1].split(' ')[1]||'').split(',').filter(Boolean).length;
  NS.defineLevels(54,[
    {t:'Tre colori, sedici caselle',b:['1','1']},{t:'Quattro strade da unire',b:['2','2']},{t:'Sei colori vicini vicini',b:['3','3']},{t:'Curve larghe e curve strette',b:['4','4']},{t:'Sfida: il cuore e la grande griglia',b:['5a','5b']},
    {t:'Strade lunghe',b:['6','6']},{t:'Il primo ponte',b:['7','7']},{t:'Otto colori',b:['8','8']},{t:'Pensa prima di partire',b:['9','9']},{t:'Sfida: due ponti',b:['10a','10b']},
    {t:'La ciambella',b:['11','11']},{t:'Ottantuno caselle',b:['12','12']},{t:'Due ponti nella grande griglia',b:['13','13']},{t:'Poche strade, lunghissime',b:['14','14']},{t:'Sfida d’oro: il fiore e i tre ponti',b:['15a','15b']}
  ].map(r=>{const k=r.b[r.b.length-1];r.n=SIDE(k);r.goal=r.b.length+' schemi, griglia '+r.n+' × '+r.n;return r;}),r=>{const w=k=>(SIDE(k)*SIDE(k)-HOLES(k))/9+1.55*Math.log(EFF(k))/Math.LN2+BRID(k)*.8+(HOLES(k)?.8:0),v=r.b.map(w);return v[v.length-1]+.12*v[0];});

  NS.dots=function(str){
    const a=str.split(' '),t=a[0],N=Math.round(Math.sqrt(t.length)),at=[],cell=[],want=[],adj=[],br={};
    (a[1]?a[1].split(','):[]).forEach(x=>{br[parseInt(x,10)]=x.charCodeAt(x.length-1)-97;});
    // una casella è un nodo; un ponte ne ha due: il primo si attraversa in orizzontale, il secondo in verticale
    for(let c=0;c<t.length;c++){
      if(t.charAt(c)==='#'){at.push(null);continue;}const h=cell.length;cell.push(c);want.push(t.charCodeAt(c)-97);adj.push([]);
      if(br[c]!==undefined){cell.push(c);want.push(br[c]);adj.push([]);at.push([h,h+1]);}else at.push([h,h]);
    }
    const link=(x,y)=>{adj[x].push(y);adj[y].push(x);};
    for(let c=0;c<t.length;c++){if(!at[c])continue;if(c%N<N-1&&at[c+1])link(at[c][0],at[c+1][0]);if(c+N<t.length&&at[c+N])link(at[c][1],at[c+N][1]);}
    const K=Math.max.apply(null,want)+1,end=cell.map(()=>-1);
    const sol=R(K).map(k=>{
      const own=R(cell.length).filter(x=>want[x]===k),tips=own.filter(x=>adj[x].filter(y=>want[y]===k).length===1),p=[tips[0]];end[tips[0]]=end[tips[1]]=k;
      for(;;){const nx=adj[p[p.length-1]].filter(y=>want[y]===k&&p.indexOf(y)<0)[0];if(nx===undefined)break;p.push(nx);}return p;
    });
    const G={N:N,K:K,at:at,cell:cell,adj:adj,end:end,sol:sol,bridges:Object.keys(br).map(Number),path:R(K).map(()=>[]),who:cell.map(()=>-1)};
    G.cut=(k,len)=>{G.path[k].splice(len).forEach(x=>{G.who[x]=-1;});};
    const add=(k,x)=>{G.path[k].push(x);G.who[x]=k;};
    G.joined=k=>{const p=G.path[k];return p.length>1&&end[p[p.length-1]]===k;};
    // il dito si appoggia su una casella: da un pallino si ricomincia, da una strada si riparte da lì
    G.grab=c=>{
      const o=at[c];if(!o)return -1;if(end[o[0]]>=0){const k=end[o[0]];if(!(G.path[k].length===1&&G.path[k][0]===o[0])){G.cut(k,0);add(k,o[0]);}return k;}
      const c2=[o[1],o[0]].filter(x=>G.who[x]>=0).sort((x,y)=>{const h=z=>{const p=G.path[G.who[z]];return p[p.length-1]===z?1:0;};return h(y)-h(x);});if(!c2.length)return -1;
      const k=G.who[c2[0]];G.cut(k,G.path[k].indexOf(c2[0])+1);return k;
    };
    // allunga la strada k fino alla casella vicina c: 'go' avanti, 'back' indietro, 'join' arrivata; con una lettera in più se ne taglia un'altra
    G.step=(k,c)=>{
      const p=G.path[k],h=p[p.length-1],x=adj[h].filter(y=>cell[y]===c)[0];if(x===undefined)return '';
      const i=p.indexOf(x);if(i>=0){G.cut(k,i+1);return 'back';}
      if(G.joined(k)||(end[x]>=0&&end[x]!==k))return '';
      const o=G.who[x];if(o>=0)G.cut(o,G.path[o].indexOf(x));
      add(k,x);return end[x]===k?'join':o>=0?'over':'go';
    };
    G.left=()=>R(cell.length).filter(x=>G.who[x]<0&&end[x]<0);
    G.all=()=>R(K).every(G.joined);
    G.won=()=>G.all()&&!G.left().length;
    // mette la strada giusta del colore k, togliendo quelle che la intralciano
    G.give=k=>{G.cut(k,0);sol[k].forEach(x=>{const o=G.who[x];if(o>=0)G.cut(o,G.path[o].indexOf(x));});sol[k].forEach(x=>add(k,x));};
    G.right=k=>G.path[k].length===sol[k].length&&sol[k].every(x=>G.who[x]===k)&&G.joined(k);
    return G;
  };

  const DOT=[['#ff8a94','#f0263e','#8f0f20'],['#8fd0ff','#1f8bff','#0a4fa8'],['#fff0a0','#ffc91f','#a87400'],['#96f0b4','#1fb765','#0b6b38'],['#d6b0ff','#8d3df5','#4b1593'],['#ffc48a','#ff7f17','#a64a00'],['#a8f7f3','#12c4cf','#067079'],['#ffb8e2','#ff4fb0','#a0146a'],['#ffffff','#cfd6ea','#6c7591']];

  NS.PLAY.dots=function(ctx){
    const r=ctx.row,sound=NS.fx.play,box=frame(ctx.mount,'pzD'),list=r.b.map(k=>draw(NS.DOTS[k],'d'+k)[1]);
    let n=0,G,cv,base,cs=40,W=0,lines=0,lim=0,used=0,best=0,lastK=-1,cur=-1,fing=null,dirty=true,busy=false,t0=0,pulse=[],blink=0,snap='';
    const cx=c=>c%G.N*cs+cs/2,cy=c=>Math.floor(c/G.N)*cs+cs/2;
    function label(){
      const j=R(G.K).filter(G.joined).length,left=lim-lines;pills('Schema <b>'+(n+1)+'</b>/'+list.length,'Linee <b>'+lines+'</b>/'+lim,'Unite <b>'+j+'</b>/'+G.K,left<=2);
      const all=G.cell.length;ctx.progress((n+(all-G.left().length-R(G.K).filter(k=>!G.path[k].length).length*2)/all)/list.length,Math.round(100*(all-G.left().length-NS.sum(R(G.K).map(k=>G.joined(k)?0:G.path[k].length?1:2)))/all)+'% pieno');
    }
    const say=(t,pop)=>{$('pzT').innerHTML='<span>'+NS.emojify(t)+'</span>';if(pop)NS.fx.replay($('pzT'),'pop1');};
    function tip(){say(G.bridges.length?'Sul ponte passano due strade: una sopra e una sotto':n===0&&ctx.level===1?'Parti da un pallino e trascina il dito fino al suo gemello':G.cell.length<G.N*G.N?'Che forma strana! Riempi tutte le caselle':'Unisci i gemelli e riempi tutte le '+G.N*G.N+' caselle');}
    function paint(){
      const s=room(ctx);W=Math.floor(Math.min(s.w-18,s.h-14));cs=Math.floor(W/G.N);W=cs*G.N;box.innerHTML='';box.style.width=W+'px';box.style.height=W+'px';cv=NS.makeCanvas(W,W,2);box.appendChild(cv.el);
      base=NS.makeCanvas(W,W,2);const g=base.g,m=cs*.045;
      for(let c=0;c<G.at.length;c++){if(!G.at[c])continue;const x=c%G.N*cs,y=Math.floor(c/G.N)*cs;g.fillStyle='#10143a';NS.roundRect(g,x+m,y+m,cs-m*2,cs-m*2,cs*.2);g.fill();g.fillStyle=(c+Math.floor(c/G.N)*(G.N%2?0:1))%2?'#2f3676':'#363e86';NS.roundRect(g,x+m,y+m,cs-m*2,cs-m*2-cs*.05,cs*.2);g.fill();}
      dirty=true;label();
    }
    function line(g,p,w,col,al){if(p.length<2)return;g.globalAlpha=al||1;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach((x,i)=>{const c=G.cell[x];if(i)g.lineTo(cx(c),cy(c));else g.moveTo(cx(c),cy(c));});g.stroke();g.globalAlpha=1;}
    function face(g,x,k,now){
      const c=G.cell[x],X=cx(c),Y=cy(c),on=G.joined(k),act=cur===k,q=pulse[k]||0,z=cs*(.33+(act?.03:0)+q*.12+(on?0:.008*Math.sin(now/260+k))),d=DOT[k],f=g.createRadialGradient(X-z*.35,Y-z*.45,z*.1,X,Y,z*1.05);f.addColorStop(0,d[0]);f.addColorStop(.62,d[1]);f.addColorStop(1,d[1]);
      g.fillStyle=d[2];g.beginPath();g.arc(X,Y+z*.12,z,0,6.3);g.fill();g.fillStyle=f;g.beginPath();g.arc(X,Y,z,0,6.3);g.fill();g.lineWidth=Math.max(1,z*.09);g.strokeStyle=d[2];g.stroke();
      // gli occhi guardano verso il dito (o verso il gemello)
      const o=fing&&act?fing:{x:cx(G.cell[G.sol[k][0]===x?G.sol[k][G.sol[k].length-1]:G.sol[k][0]]),y:cy(G.cell[G.sol[k][0]===x?G.sol[k][G.sol[k].length-1]:G.sol[k][0]])},a=Math.atan2(o.y-Y,o.x-X),dx=Math.cos(a)*z*.09,dy=Math.sin(a)*z*.09;
      if(on){g.strokeStyle='#1d1440';g.lineWidth=z*.13;g.lineCap='round';[-.32,.32].forEach(e=>{g.beginPath();g.arc(X+e*z,Y-z*.02,z*.16,3.5,5.93);g.stroke();});g.beginPath();g.arc(X,Y+z*.16,z*.3,.35,2.8);g.stroke();}
      else{[-.32,.32].forEach(e=>{g.fillStyle='#fff';g.beginPath();g.arc(X+e*z,Y-z*.1,z*.25,0,6.3);g.fill();g.fillStyle='#1d1440';g.beginPath();g.arc(X+e*z+dx,Y-z*.1+dy,z*.13,0,6.3);g.fill();});g.strokeStyle='#1d1440';g.lineWidth=z*.11;g.lineCap='round';g.beginPath();g.arc(X,Y+z*.24,z*.2,.4,2.74);g.stroke();}
    }
    function render(now){
      const g=cv.g;g.clearRect(0,0,W,W);g.drawImage(base.el,0,0,W,W);const m=cs*.045;
      for(let x=0;x<G.cell.length;x++){const k=G.who[x];if(k<0)continue;const c=G.cell[x];g.globalAlpha=G.joined(k)?.42:.24;g.fillStyle=DOT[k][1];NS.roundRect(g,c%G.N*cs+m,Math.floor(c/G.N)*cs+m,cs-m*2,cs-m*2-cs*.05,cs*.2);g.fill();}g.globalAlpha=1;
      if(blink>0){const a=.35+.35*Math.sin(now/90);g.globalAlpha=a;g.fillStyle='#fff';G.left().forEach(x=>{const c=G.cell[x];NS.roundRect(g,c%G.N*cs+m,Math.floor(c/G.N)*cs+m,cs-m*2,cs-m*2,cs*.2);g.fill();});g.globalAlpha=1;}
      for(let k=0;k<G.K;k++){const q=pulse[k]||0;line(g,G.path[k],cs*(.44+q*.16),DOT[k][2]);line(g,G.path[k],cs*(.35+q*.16),DOT[k][1]);line(g,G.path[k],cs*.09,DOT[k][0],.75);}
      G.bridges.forEach(c=>{ // la passerella: sotto passa la strada orizzontale, sopra quella verticale
        const X=cx(c),Y=cy(c),k=G.who[G.at[c][1]],w=cs*.62;g.fillStyle='rgba(8,10,40,.4)';g.fillRect(X-w/2-cs*.05,Y-cs*.5,w+cs*.1,cs);g.fillStyle='#c08a4e';g.fillRect(X-w/2,Y-cs*.5,w,cs);g.strokeStyle='#8a5a2b';g.lineWidth=Math.max(1,cs*.03);g.beginPath();for(let i=-2;i<=2;i++){g.moveTo(X-w/2,Y+i*cs*.2);g.lineTo(X+w/2,Y+i*cs*.2);}g.stroke();g.fillStyle='#f3cd8f';g.fillRect(X-w/2-cs*.04,Y-cs*.5,cs*.09,cs);g.fillRect(X+w/2-cs*.05,Y-cs*.5,cs*.09,cs);
        if(k>=0){const p=G.path[k],i=p.indexOf(G.at[c][1]),q=[p[i-1],p[i],p[i+1]].filter(x=>x!==undefined),cut=(w2,col,al)=>{g.save();g.beginPath();g.rect(X-cs/2,Y-cs*.5-1,cs,cs+2);g.clip();line(g,q,w2,col,al);g.restore();};cut(cs*.44,DOT[k][2]);cut(cs*.35,DOT[k][1]);cut(cs*.09,DOT[k][0],.75);}
      });
      for(let x=0;x<G.end.length;x++)if(G.end[x]>=0)face(g,x,G.end[x],now);
      if(fing&&cur>=0){g.globalAlpha=.3;g.fillStyle=DOT[cur][0];g.beginPath();g.arc(fing.x,fing.y,cs*.72,0,6.3);g.fill();g.globalAlpha=1;}
    }
    const stop=NS.loop(dt=>{if(!cv||!G)return;let any=blink>0||fing;for(let k=0;k<G.K;k++)if(pulse[k]>0){pulse[k]=Math.max(0,pulse[k]-dt*2.6);any=true;}if(blink>0)blink-=dt;t0+=dt;if(any||dirty||t0>.09){t0=0;dirty=false;render(Date.now());}});
    function load(){G=NS.dots(list[n]);best+=G.K;lines=0;lim=G.K*4+4;lastK=-1;cur=-1;fing=null;busy=false;blink=0;pulse=[];tip();paint();NS.fx.replay(box,'pzIn');}
    const code=()=>G.path.map(p=>p.join(',')).join('|');
    function count(k){ // una linea nuova: se si riprende subito lo stesso colore non conta
      if(k===lastK||busy)return;lastK=k;lines++;if(lines>lim){lim+=G.K*2;if(!ctx.mistake('Troppe linee! Guarda bene prima di partire.'))busy=true;}
    }
    function check(){
      label();dirty=true;if(!G.won()){if(G.all()){const l=G.left().length;blink=1.8;say((l===1?'Resta una casella vuota':'Restano '+l+' caselle vuote')+': fai fare un giro più lungo!',1);sound('bad');}return;}
      busy=2;used+=lines;for(let k=0;k<G.K;k++)ctx.later(()=>{pulse[k]=1;NS.fx.note(k+2);},k*70);say(lines<=G.K+1?'Che mente! '+plural(lines,'linea','linee')+' per '+G.K+' colori.':'Tutto pieno! Hai tracciato '+lines+' linee.',1);if(lines<=G.K+2)NS.fx.confetti(24);
      ctx.later(()=>{n++;if(n<list.length)return load();n=list.length-1;ctx.win({perf:skill(used,best,best*2),wait:500});},1400);
    }
    const cellAt=p=>{const x=Math.floor(p.x/cs),y=Math.floor(p.y/cs);return x<0||y<0||x>=G.N||y>=G.N?-1:y*G.N+x;};
    function lead(c){ // porta la strada attiva verso la casella c, un passo alla volta
      for(let t=0;t<30;t++){
        const p=G.path[cur],h=G.cell[p[p.length-1]];if(h===c)return;const dx=c%G.N-h%G.N,dy=Math.floor(c/G.N)-Math.floor(h/G.N),a=dx?h+(dx>0?1:-1):-1,b=dy?h+(dy>0?G.N:-G.N):-1,go=(Math.abs(dx)>=Math.abs(dy)?[a,b]:[b,a]).filter(x=>x>=0);let ok='';
        for(let i=0;i<go.length&&!ok;i++)ok=G.step(cur,go[i]);
        if(!ok)return;dirty=true;if(ok==='join'){sound('line');pulse[cur]=1;NS.fx.vibrate(15);label();return;}if(ok==='over')sound('drop');else if(ok==='go')NS.fx.play('tick');
      }
    }
    const off=NS.drag(box,{
      down:p=>{if(busy||!ctx.alive())return false;const c=cellAt(p);if(c<0)return false;snap=code();const k=G.grab(c);if(k<0)return false;cur=k;fing=p;blink=0;sound('tap');dirty=true;},
      move:p=>{if(cur<0)return;fing=p;dirty=true;const c=cellAt(p);if(c>=0&&G.at[c])lead(c);},
      up:()=>{const k=cur;cur=-1;fing=null;dirty=true;if(k<0||busy||!ctx.alive())return;if(code()!==snap){count(k);if(!busy)check();}}
    });
    ctx.tools(againBtn()+hintBtn());
    const api={
      // disegna una strada intera come farebbe il dito
      draw:(k,cells)=>{if(busy)return false;const s=code();if(G.grab(cells[0])!==k)return false;for(let i=1;i<cells.length;i++)if(!G.step(k,cells[i]))break;if(code()!==s){count(k);if(!busy)check();}return G.joined(k);},
      again:()=>{if(busy)return;R(G.K).forEach(k=>G.cut(k,0));lastK=-1;sound('flip');tip();label();dirty=true;},
      hint:()=>{if(busy)return;const k=R(G.K).filter(i=>!G.right(i)).sort((a,b)=>G.sol[a].length-G.sol[b].length)[0];if(k===undefined||!ctx.pay(NS.COST.hint))return;G.give(k);pulse[k]=1;sound('unlock');count(k);if(!busy)check();},
      resize:()=>{if(G)paint();},pause:()=>{},destroy:()=>{stop();off();},game:()=>G,busy:()=>busy
    };
    NS.bindTools(api);load();return api;
  };

  /* ==================== 55. WATER SORT ====================
     n = colori · c = strati per provetta · e = provette vuote · small = boccetta da 2 strati · lock = provetta chiusa finché non si
     completa un colore · h = strati misteriosi in fondo, in q provette · b = schemi da finire · w = quante partite su 100 finisce un bambino
     simulato di media bravura (tools/puzzles). NS.WATER[livello] = schemi già risolti, scelti perché versando a caso non si vince. */
  NS.defineLevels(55,[
    {t:'Due colori da separare',n:2,c:3,e:1,b:2,w:95},{t:'Tre colori, una sola provetta libera',n:3,c:3,e:1,b:2,w:88},{t:'Provette più alte',n:3,c:4,e:1,b:2,w:81},{t:'Quattro colori: attento a non bloccarti',n:4,c:4,e:1,b:1,w:75},{t:'Sfida: cinque colori, un solo posto libero',n:5,c:4,e:1,b:1,w:70},
    {t:'Che cosa c’è in fondo?',n:6,c:4,e:2,h:1,q:3,b:1,w:66},{t:'Sette colori e quattro misteri',n:7,c:4,e:2,h:1,q:4,b:1,w:63},{t:'La provetta chiusa',n:7,c:4,e:1,lock:1,b:1,w:60},{t:'Due strati misteriosi',n:8,c:4,e:2,h:2,q:3,b:1,w:56},{t:'Sfida: otto colori e un lucchetto',n:8,c:4,e:1,lock:1,b:1,w:52},
    {t:'La boccetta piccola',n:9,c:4,e:1,small:2,h:1,q:3,b:1,w:46},{t:'Nove colori, strati nascosti',n:9,c:4,e:2,h:2,q:4,b:1,w:41},{t:'Lucchetto e misteri',n:10,c:4,e:1,lock:1,h:1,q:4,b:1,w:36},{t:'Dieci colori e una boccetta',n:10,c:4,e:1,small:2,h:1,q:5,b:1,w:31},{t:'Sfida d’oro: undici colori',n:11,c:4,e:1,lock:1,h:1,q:6,b:1,w:26}
  ].map((r,i)=>{r.goal=(r.b>1?r.b+' schemi da ':'')+r.n+' colori da separare';r.k=i+1;return r;}),(r,l)=>{const p=NS.WATER[l],m=p[Math.floor(p.length/2)][0];return m*.5*(1+.28*(r.b-1))+10*Math.log(100/r.w)/Math.LN2+(r.lock?1.2:0)+(r.small?.6:0);});

  NS.water=function(r,str){
    const T=str.split('.'),C=T.map(()=>r.c),G={t:T,cap:C,lock:-1,hid:[],n:r.n};
    for(let i=0;i<r.e;i++){T.push('');C.push(r.c);}if(r.small){T.push('');C.push(r.small);}if(r.lock){G.lock=T.length;T.push('');C.push(r.c);}
    const top=s=>s.charAt(s.length-1),run=s=>{let k=s.length;const c=top(s);while(k&&s.charAt(k-1)===c)k--;return k;};
    const full=s=>s.length===r.c&&!run(s),count=t=>{let d=0;for(let i=0;i<t.length;i++)if(full(t[i]))d++;return d;},shut=t=>G.lock>=0&&!count(t)&&!t[G.lock];
    G.full=i=>full(G.t[i]);G.done=()=>count(G.t);G.shut=()=>shut(G.t);G.won=()=>count(G.t)===r.n;G.run=run;
    const reveal=()=>{G.t.forEach((s,i)=>{G.hid[i]=Math.min(G.hid[i],s?run(s):0);});};G.hid=T.map((s,i)=>s&&i*(r.q||r.n)%r.n<(r.q||r.n)?(r.h||0):0);reveal(); // q = quante provette hanno il fondo misterioso, ben distribuite
    const can=(t,i,j)=>{if(i===j||!t[i]||full(t[i])||t[j].length>=C[j]||j===G.lock&&shut(t))return false;return !t[j]||top(t[j])===top(t[i]);};
    G.can=(i,j)=>can(G.t,i,j);
    const flow=(t,i,j)=>{const k=Math.min(t[i].length-run(t[i]),C[j]-t[j].length),o=t.slice();o[j]+=t[i].slice(t[i].length-k);o[i]=t[i].slice(0,t[i].length-k);return o;};
    G.pour=(i,j)=>{if(!can(G.t,i,j))return 0;const a=G.t[i].length;G.t=flow(G.t,i,j);reveal();return a-G.t[i].length;};
    // mosse sensate: mai travasare una provetta già pulita in un'altra vuota, e fra le vuote uguali ne basta una
    const moves=t=>{const m=[],lk=shut(t);for(let i=0;i<t.length;i++){const s=t[i];if(!s||full(s))continue;const pure=!run(s);let em=false;for(let j=0;j<t.length;j++){if(j===G.lock&&lk||!can(t,i,j))continue;if(!t[j]){if(pure&&C[j]<=C[i])continue;if(C[j]===r.c&&j!==G.lock){if(em)continue;em=true;}}m.push([i,j]);}}return m;};
    G.moves=()=>moves(G.t);
    const strata=t=>{let n=0;for(let i=0;i<t.length;i++)for(let k=0;k<t[i].length;k++)if(!k||t[i].charAt(k)!==t[i].charAt(k-1))n++;return n;},key=t=>{const a=[],b=[];for(let i=0;i<t.length;i++)(C[i]===r.c&&i!==G.lock?a:b).push(t[i]);return a.sort().join('.')+'/'+b.join('.');};
    // ricerca guidata: prima gli stati con meno strati e meno versamenti. null = nessuna soluzione, undefined = troppo lungo da dire
    G.solve=function(limit){
      const st=[G.t],from=[-1],via=[null],dep=[0],seen={},Q=[];let lo=0,cnt=0;const push=(i,f)=>{(Q[f]||(Q[f]=[])).push(i);if(f<lo)lo=f;};
      seen[key(G.t)]=1;push(0,lo=strata(G.t)*3);
      for(;;){
        while(lo<Q.length&&!(Q[lo]&&Q[lo].length))lo++;if(lo>=Q.length)return null;const a=Q[lo].pop(),t=st[a];
        if(count(t)===r.n){const out=[];for(let x=a;from[x]>=0;x=from[x])out.unshift(via[x]);return out;}
        if(++cnt>(limit||6000))return undefined;
        moves(t).forEach(m=>{const o=flow(t,m[0],m[1]),k=key(o);if(seen[k])return;seen[k]=1;st.push(o);from.push(a);via.push(m);dep.push(dep[a]+1);push(st.length-1,(dep[a]+1)*2+strata(o)*3);});
      }
    };
    return G;
  };

  const LIQ=[['#ff7e8a','#f0263e'],['#6fbcff','#1f78f0'],['#ffe680','#ffc21a'],['#7be3a0','#17a857'],['#c39bff','#7d35e6'],['#ffb878','#ff7a10'],['#8ff2ee','#0fbccb'],['#ffa6d9','#ff48ab'],['#c99a70','#8a5230'],['#eaf0ff','#b9c4e2'],['#cdf26b','#86b81a']];
  // un segno bianco diverso per ogni colore: aiuta chi confonde i colori
  const MARK=[g=>{g.arc(0,0,.42,0,6.3);},g=>{g.rect(-.38,-.38,.76,.76);},g=>{g.moveTo(0,-.5);g.lineTo(.48,.38);g.lineTo(-.48,.38);},g=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?.24:.56;g[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q);}},g=>{g.moveTo(0,.5);g.bezierCurveTo(-.9,-.1,-.4,-.7,0,-.22);g.bezierCurveTo(.4,-.7,.9,-.1,0,.5);},g=>{g.moveTo(0,-.55);g.lineTo(.42,0);g.lineTo(0,.55);g.lineTo(-.42,0);},g=>{g.moveTo(0,-.58);g.bezierCurveTo(.7,.2,.3,.5,0,.5);g.bezierCurveTo(-.3,.5,-.7,.2,0,-.58);},g=>{g.rect(-.14,-.48,.28,.96);g.rect(-.48,-.14,.96,.28);},g=>{g.arc(0,0,.46,.5,5.78);g.arc(.2,0,.34,5.4,.88,true);},g=>{g.rect(-.5,-.34,1,.24);g.rect(-.5,.1,1,.24);},g=>{for(let i=0;i<6;i++){const a=i*Math.PI/3;g[i?'lineTo':'moveTo'](Math.cos(a)*.48,Math.sin(a)*.48);}}];

  NS.PLAY.water=function(ctx){
    const r=ctx.row,sound=NS.fx.play,box=frame(ctx.mount,'pzW'),list=R(r.b).map(()=>draw(NS.WATER[r.k],'w'+r.k)),lockIm=NS.emojiImage('🔒');lockIm.onload=()=>{dirty=true;};
    let n=0,G,cv,W=0,H=0,w=30,u=24,pos=[],lift=[],pours=0,lim=0,used=0,best=0,hist=[],sel=-1,an=null,busy=false,dirty=true,help=null,P=[],pop=[];
    const total=NS.sum(list.map(b=>b[0])),tall=i=>G.cap[i]*u+u*.62;
    function label(){
      const left=lim-pours;pills(list.length>1?'Schema <b>'+(n+1)+'</b>/'+list.length:'Colori <b>'+r.n+'</b>','Versamenti <b>'+pours+'</b>/'+lim,'Pronti <b>'+G.done()+'</b>/'+r.n,left<=3);
      ctx.progress((n+G.done()/r.n)/list.length,plural(G.done()+n*r.n,'colore','colori')+' su '+r.n*list.length);
    }
    const say=(t,p)=>{$('pzT').innerHTML='<span>'+NS.emojify(t)+'</span>';if(p)NS.fx.replay($('pzT'),'pop1');};
    const tip=()=>say(r.lock&&G.shut()?'Completa un colore: il lucchetto si apre':r.small?'La boccetta piccola tiene solo due strati':r.h?(ctx.level%2?'Ogni colore ha '+r.c+' strati: conta quelli che vedi e scopri che cosa manca':'I punti di domanda si scoprono quando arrivano in cima'):n===0&&ctx.level===1?'Tocca una provetta, poi quella dove versare':'Si può finire in '+list[n][0]+' versamenti');
    function paint(){
      const s=room(ctx),M=G.t.length;W=Math.floor(s.w-4);H=Math.floor(s.h-14);let per=M,rows=1;w=0;for(let q=1;q<=3;q++){const c=Math.ceil(M/q),z=Math.min(W/c*.64,H/q/(r.c*.8+1.96),s.land?74:80);if(z>w*1.04){w=z;per=c;rows=q;}}u=w*.8;
      pos=[];const rowH=Math.min(H/rows,r.c*u+w*2.3),y0=(H-rowH*rows)/2,slot=Math.min(W/per,w*2.1);
      for(let i=0;i<M;i++){const q=Math.floor(i/per),inRow=q===rows-1?M-per*(rows-1):per;pos.push({x:W/2+(i%per-(inRow-1)/2)*slot,y:y0+rowH*(q+1)-w*.34-tall(i)});}
      lift=pos.map(()=>0);box.innerHTML='';box.style.width=W+'px';box.style.height=H+'px';cv=NS.makeCanvas(W,H,2);box.appendChild(cv.el);dirty=true;label();
    }
    const path=(g,h,k)=>{const a=w/2-(k||0),b=h-(k||0),q=a*.94;g.beginPath();g.moveTo(-a,0);g.lineTo(-a,b-q);g.arcTo(-a,b,-a+q,b,q);g.lineTo(a-q,b);g.arcTo(a,b,a,b-q,q);g.lineTo(a,0);};
    // disegna una provetta: s = strati, part = quanto dell'ultimo strato c'è davvero (durante il versamento), a = inclinazione
    function tube(i,x,y,a,s,part,ghost){
      const g=cv.g,h=tall(i),t=Math.tan(a),X=w/2+1,hid=G.hid[i];g.save();g.translate(x,y);if(a)g.rotate(a);
      g.fillStyle='rgba(255,255,255,.16)';path(g,h);g.fill();
      g.save();path(g,h,w*.07);g.clip();
      let yb=h;for(let k=0;k<s.length;k++){
        let e=k;while(e+1<s.length&&s.charAt(e+1)===s.charAt(k)&&(e+1<hid)===(k<hid))e++;const am=(e-k+1)-(e===s.length-1?1-part:0),yt=h-w*.07-(k+am)*u,mystery=k<hid,c=mystery?['#7c83a8','#565c82']:LIQ[s.charCodeAt(k)-97],gr=g.createLinearGradient(-X,0,X,0);gr.addColorStop(0,c[1]);gr.addColorStop(.32,c[0]);gr.addColorStop(.62,c[1]);gr.addColorStop(1,c[1]);
        g.fillStyle=gr;g.beginPath();g.moveTo(-X,yt+X*t);g.lineTo(X,yt-X*t);g.lineTo(X,yb-X*t+(k?0:h));g.lineTo(-X,yb+X*t+(k?0:h));g.closePath();g.fill();
        g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=Math.max(1,w*.045);g.beginPath();g.moveTo(-X,yt+X*t);g.lineTo(X,yt-X*t);g.stroke();
        if(!a)for(let q=k;q<=e;q++){const cy=h-w*.07-(q+.5)*u;if(cy<yt+u*.2)continue;if(mystery){g.fillStyle='#fff';g.font='600 '+(u*.72).toFixed(0)+'px Fredoka,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('?',0,cy+u*.03);g.textBaseline='alphabetic';}else{g.save();g.translate(0,cy);g.scale(u*.52,u*.52);g.beginPath();MARK[s.charCodeAt(q)-97](g);g.closePath();g.restore();g.fillStyle='rgba(255,255,255,.5)';g.fill();}}
        yb=yt;k=e;
      }
      g.restore();
      g.strokeStyle=ghost||'rgba(255,255,255,.92)';g.lineWidth=Math.max(2,w*.075);g.lineJoin='round';path(g,h);g.stroke();g.lineCap='round';g.lineWidth=Math.max(3,w*.13);g.beginPath();g.moveTo(-w*.56,0);g.lineTo(w*.56,0);g.stroke();
      g.strokeStyle='rgba(255,255,255,.55)';g.lineWidth=w*.08;g.beginPath();g.moveTo(-w*.28,u*.55);g.lineTo(-w*.28,h-w*.6);g.stroke();
      if(!an&&G.full(i)){ // colore completato: tappo con la stella
        g.fillStyle='#b06f3c';NS.roundRect(g,-w*.36,-w*.42,w*.72,w*.62,w*.14);g.fill();g.fillStyle='#d99a5f';NS.roundRect(g,-w*.36,-w*.42,w*.72,w*.3,w*.12);g.fill();g.save();g.translate(0,-w*.12);g.scale(w*.42,w*.42);g.beginPath();MARK[3](g);g.closePath();g.restore();g.fillStyle='#ffe066';g.fill();
      }
      if(i===G.lock&&G.shut()){g.fillStyle='rgba(30,22,80,.5)';path(g,h);g.fill();const z=w*.86;if(lockIm.complete&&lockIm.naturalWidth)g.drawImage(lockIm,-z/2,h*.42-z/2,z,z);}
      g.restore();
    }
    const home=i=>({x:pos[i].x,y:pos[i].y-lift[i]});
    function render(now){
      const g=cv.g;g.clearRect(0,0,W,H);for(let i=0;i<pos.length;i++){g.fillStyle='rgba(20,10,60,.25)';g.beginPath();if(g.ellipse)g.ellipse(pos[i].x,pos[i].y+tall(i)+w*.06,w*.52,w*.1,0,0,6.3);else g.arc(pos[i].x,pos[i].y+tall(i),w*.1,0,6.3);g.fill();}
      for(let i=0;i<pos.length;i++){
        if(an&&i===an.i)continue;const p=home(i);let glow='';if(sel>=0&&ctx.level<=4&&G.can(sel,i))glow='#ffe066';if(help&&(i===help[0]||i===help[1]))glow='#ffe066';
        if(an&&i===an.j){const f=an.f;tube(i,p.x,p.y,0,an.sj+rep(an.c,an.k),1-(1-f)*1,'',0);}else tube(i,p.x,p.y,0,G.t[i],1,glow);
        if(help){const o=help[0]===i?-1:help[1]===i?1:0;if(o){g.fillStyle='#ffe066';g.strokeStyle='#5a3a00';g.lineWidth=w*.06;const y=p.y-w*.62+Math.sin(now/140)*w*.09,d=o<0?-1:1;g.beginPath();g.moveTo(p.x-w*.26,y-d*w*.17);g.lineTo(p.x+w*.26,y-d*w*.17);g.lineTo(p.x,y+d*w*.2);g.closePath();g.fill();g.stroke();}}
      }
      if(an){
        const a=an,q=a.phase===0?ease(a.t/.2):a.phase===2?1-ease(a.t/.18):1,ang=a.ang*q,lx=pos[a.j].x,ly=pos[a.j].y-lift[a.j]-u*.5,ox=lx-a.d*w/2*Math.cos(ang),oy=ly-a.d*w/2*Math.sin(ang),h0=home(a.i),x=h0.x+(ox-h0.x)*q,y=h0.y+(oy-h0.y)*q;
        if(a.phase===1){g.strokeStyle=LIQ[a.c.charCodeAt(0)-97][1];g.lineWidth=w*.17;g.lineCap='round';g.beginPath();g.moveTo(lx,ly+w*.03);g.lineTo(lx,pos[a.j].y+tall(a.j)-w*.1-(a.sj.length+a.k*a.f)*u);g.stroke();}
        tube(a.i,x,y,ang,a.si+(a.f<1?rep(a.c,a.k):''),a.f<1?1-a.f*1:1,'',0);
      }
      for(let i=P.length-1;i>=0;i--){const q=P[i];g.globalAlpha=q.t/q.m;g.fillStyle=q.c;g.beginPath();g.arc(q.x,q.y,q.z,0,6.3);g.fill();}g.globalAlpha=1;
    }
    const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},rep=(c,k)=>{let s='';for(let i=0;i<k;i++)s+=c;return s;};
    const boom=i=>{for(let k=0;k<16;k++){const a=k*.4,v=w*(1.2+Math.random()*2);P.push({x:pos[i].x,y:pos[i].y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-w,t:.7,m:.7,c:k%2?'#ffe066':'#fff',z:w*(.05+Math.random()*.06)});}};
    function finish(){const a=an;an=null;dirty=true;if(a)after(a);}
    const stop=NS.loop(dt=>{
      if(!cv||!G)return;let any=dirty||!!help;
      for(let i=0;i<lift.length;i++){const to=i===sel?w*.36:0;if(Math.abs(lift[i]-to)>.4){lift[i]+=(to-lift[i])*Math.min(1,dt*18);any=true;}else lift[i]=to;}
      if(an){
        any=true;const a=an;a.t+=dt;if(a.phase===0&&a.t>=.2){a.phase=1;a.t=0;sound('pour');}else if(a.phase===1){a.f=Math.min(1,a.t/(.12+.11*a.k));const y=u*.62+w*.07+(G.cap[a.i]-a.si.length-a.k*(1-a.f))*u-w*.07;a.ang=a.d*Math.min(1.46,Math.atan(2*y/w));if(a.f>=1){a.phase=2;a.t=0;}}else if(a.phase===2&&a.t>=.18)finish();
      }
      for(let i=P.length-1;i>=0;i--){const q=P[i];q.t-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=w*7*dt;any=true;if(q.t<=0)P.splice(i,1);}
      if(any){dirty=false;render(Date.now());}
    });
    function load(){G=NS.water(r,list[n][1]);best=list[n][0];pours=0;lim=Math.ceil(best*14/10)+2;hist=[];sel=-1;help=null;busy=false;an=null;tip();paint();NS.fx.replay(box,'pzIn');}
    function go(i,j){
      const was=G.t.slice(),hid=G.hid.slice(),shut=G.shut(),c=was[i].charAt(was[i].length-1),k=G.pour(i,j);if(!k)return false;hist.push({t:was,hid:hid});pours++;help=null;sel=-1;
      const right=pos[i].x<pos[j].x||(pos[i].x===pos[j].x&&pos[j].x>W/2),L=tall(i),out=right?L-pos[j].x:pos[j].x+L-W,other=right?pos[j].x+L-W:L-pos[j].x;const d=(right?1:-1)*(out>L*.3&&other<out?-1:1),y=u*.62+(G.cap[i]-was[i].length)*u;
      an={i:i,j:j,k:k,c:c,si:G.t[i],sj:was[j],t:0,phase:0,f:0,d:d,ang:d*Math.min(1.46,Math.atan(2*Math.max(y,w*.2)/w)),shut:shut};lift[i]=w*.36;label();if(NS.fx.still())finish();return true;
    }
    function after(a){
      if(!ctx.alive())return;if(G.full(a.j)){sound('star');boom(a.j);NS.fx.vibrate(20);}if(a.shut&&!G.shut()){sound('unlock');boom(G.lock);say('Lucchetto aperto: una provetta in più!',1);}
      label();
      if(G.won()){busy=2;used+=pours;say(pours<=best?'Perfetto: '+pours+' versamenti!':'Fatto in '+pours+' versamenti! Si può fare in '+best+'.',1);if(pours<=best+2)NS.fx.confetti(24);ctx.later(()=>{n++;if(n<list.length)return load();n=list.length-1;ctx.win({perf:skill(used,total,-total*.5),wait:500});},1300);return;}
      if(!G.moves().length)return stuck();
      if(pours>=lim){lim+=Math.ceil(best*.6);if(!ctx.mistake('Troppi versamenti! Ne hai ancora '+Math.ceil(best*.6)+'.'))busy=true;label();}
    }
    // bloccati: si perde una vita e si torna all'ultimo punto da cui si può ancora vincere
    function stuck(){
      sound('bad');if(!ctx.mistake('Bloccato! Ti riporto dove si può ancora vincere.')){busy=true;return;}busy=true;
      ctx.later(()=>{let k=0;while(hist.length){const h=hist.pop();G.t=h.t;G.hid=h.hid;k++;const s=G.solve(2500);if(s)break;}pours=Math.max(0,pours-k);busy=false;sel=-1;dirty=true;label();say('Torniamo indietro di '+plural(k,'versamento','versamenti')+': prova un’altra strada',1);sound('flip');},900);
    }
    function tap(i){
      if(busy)return;if(an)finish();if(busy)return;
      if(sel<0){if(!G.t[i]||G.full(i)||i===G.lock&&G.shut()){if(i===G.lock&&G.shut())say('Il lucchetto si apre quando completi un colore',1);sound('tap');return;}sel=i;sound('pick');dirty=true;return;}
      if(sel===i){sel=-1;sound('tap');dirty=true;return;}
      if(!go(sel,i)){if(G.t[i]&&!G.full(i)&&!(i===G.lock&&G.shut())){sel=i;sound('pick');}else{sound('bad');sel=-1;}dirty=true;}
    }
    const find=p=>{let b=-1,bd=1e9;for(let i=0;i<pos.length;i++){const dx=Math.abs(p.x-pos[i].x),dy=p.y<pos[i].y-w*.8?pos[i].y-w*.8-p.y:p.y>pos[i].y+tall(i)+w*.5?p.y-pos[i].y-tall(i)-w*.5:0,d=dx+dy*2;if(d<bd){bd=d;b=i;}}return bd<w*1.05?b:-1;};
    const off=NS.drag(box,{down:p=>{if(!ctx.alive())return false;const i=find(p);if(i<0){if(sel>=0){sel=-1;dirty=true;}return false;}tap(i);}});
    ctx.tools(undoBtn()+againBtn()+hintBtn());
    const api={
      tap:tap,pour:(i,j)=>{if(busy)return false;if(an)finish();return !busy&&go(i,j);},
      undo:()=>{if(busy)return;if(an)finish();if(busy||!hist.length)return;const h=hist.pop();G.t=h.t;G.hid=h.hid;pours--;sel=-1;help=null;dirty=true;label();sound('flip');},
      again:()=>{if(busy)return;if(an)finish();if(busy||!hist.length)return;const h=hist[0];pours=Math.max(0,pours-hist.length);hist=[];G.t=h.t;G.hid=h.hid;sel=-1;help=null;dirty=true;tip();label();sound('flip');},
      hint:()=>{
        if(busy||help)return;if(an)finish();if(busy)return;const s=G.solve(7000);
        if(!s){say('Da qui non si può finire: torna indietro!',1);NS.fx.replay(document.querySelector('#pfoot [data-tool="undo"]'),'pop1');sound('bad');return;}
        if(!ctx.pay(NS.COST.hint))return;help=s[0];sel=-1;dirty=true;sound('pick');
      },
      resize:()=>{if(!G)return;if(an)finish();paint();},pause:()=>{},destroy:()=>{stop();off();},game:()=>G,busy:()=>busy,anim:()=>!!an,finish:finish,spot:i=>({x:pos[i].x,y:pos[i].y+tall(i)*.6})
    };
    NS.bindTools(api);load();return api;
  };
})(window.LogicLand);
