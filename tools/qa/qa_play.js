// Gioca dall'inizio alla fine i 7 giochi interattivi (Tetris, Macchia Sprint, Unlock Me, Connect the Dots, Water Sort, Dama, Scacchi)
// con il mouse vero sullo schermo: trascina, disegna, tocca. Poi prova a perdere e controlla la schermata "Ci sei quasi!".
//   node tools/qa/qa_play.js [app|dist/web]    VW/VH · LEVELS=1,5,15 · ONLY=53,54 · WORKERS=4 · LOSE=0 per saltare le sconfitte · ROTATE=1 gira lo schermo a metà · TOUCH=1 usa il tocco vero invece del mouse
const L=require('./lib.js'),path=require('path'),ROOT=path.resolve(process.argv[2]||'app'),SZ=L.size(),SHOT=process.env.SHOT;
const TOUCH=!!process.env.TOUCH;
// il dito vero: eventi touch del sistema, come su telefono e tablet
async function finger(p){
  const c=await p.context().newCDPSession(p);let x=0,y=0,on=false;const send=(t,pts)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:pts});
  return {move:async(a,b)=>{x=a;y=b;if(on)await send('touchMove',[{x:x,y:y,id:1}]);},down:async()=>{on=true;await send('touchStart',[{x:x,y:y,id:1}]);},up:async()=>{if(!on)return;on=false;await send('touchEnd',[]);}};
}
const live=()=>!!LogicLand.session()&&!LogicLand.session().settled;
// ogni giocatore fa UNA mossa e restituisce false quando non c'è più niente da fare
const PLAY={
  51:async p=>{ // Tetris: solo con i pulsanti sotto il campo
    const m=await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return {end:1};const a=s.play,G=a.G;if(a.phase()!=='play'||!G.piece)return {};const c=G.piece,b=window.__b&&window.__b.p===c?window.__b.b:G.best();window.__b={p:c,b:b};if(!b)return {k:'h'};if(JSON.stringify(c.m)!==JSON.stringify(b.m))return {k:'t'};return {k:c.x<b.x?'r':c.x>b.x?'l':'h',n:Math.abs(c.x-b.x)||1};});
    if(m.end)return false;if(!m.k){await p.waitForTimeout(16);return true;}
    const r=await p.evaluate(k=>{const e=document.querySelector('.pb-'+k);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};},m.k);if(!r)return false;await p.fg.move(r.x,r.y);for(let i=0;i<(m.k==='l'||m.k==='r'?m.n:1);i++){await p.fg.down();await p.fg.up();}return true;
  },
  52:async p=>{ // Macchia Sprint: il dito resta giù e segue i varchi
    const m=await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return null;const G=s.play.G,c=document.querySelector('#sprF canvas').getBoundingClientRect();return {x:c.left+c.width*.6,y:c.top+c.height*Math.max(.01,Math.min(.99,(G.aim()-50)/112+.5))};});
    if(!m){await p.fg.up();p.__dn=0;return false;}if(!p.__dn){await p.fg.move(m.x,m.y);await p.fg.down();p.__dn=1;}else await p.fg.move(m.x,m.y);await p.waitForTimeout(28);return true;
  },
  53:async p=>{
    const m=await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return {end:1};const a=s.play;if(a.busy()||window.__moving())return {};const G=a.game(),z=G.solve();if(!z||!z.length)return {};const i=z[0][0],to=z[0][1],cs=document.getElementById('ubIn').getBoundingClientRect().width/6,r=document.querySelectorAll('.ubB')[i].getBoundingClientRect(),d=(to-G.pos[i])*cs,h=G.blocks[i].h;window.__chk=[G,i,to];return {x:r.left+r.width/2,y:r.top+r.height/2,dx:h?d:0,dy:h?0:d};});
    if(m.end)return false;if(m.x===undefined){await p.waitForTimeout(20);return true;}
    await p.fg.move(m.x,m.y);await p.fg.down();await p.fg.move(m.x+m.dx/2,m.y+m.dy/2);await p.fg.move(m.x+m.dx,m.y+m.dy);await p.fg.up();
    if(!await p.evaluate(()=>{const c=window.__chk;return c[0].pos[c[1]]===c[2]||c[0].won();}))throw new Error('il blocco trascinato non è arrivato dove doveva');return true;
  },
  54:async p=>{
    const m=await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return {end:1};const a=s.play;if(a.busy()||window.__moving())return {};const G=a.game();let k=0;while(k<G.K&&G.right(k))k++;if(k===G.K)return {};const r=document.querySelector('.pzF canvas').getBoundingClientRect(),c=r.width/G.N;window.__chk=[G,k];return {p:G.sol[k].map(x=>[r.left+(G.cell[x]%G.N+.5)*c,r.top+(Math.floor(G.cell[x]/G.N)+.5)*c])};});
    if(m.end)return false;if(!m.p){await p.waitForTimeout(20);return true;}
    await p.fg.move(m.p[0][0],m.p[0][1]);await p.fg.down();for(let i=1;i<m.p.length;i++)await p.fg.move(m.p[i][0],m.p[i][1]);await p.fg.up();
    if(!await p.evaluate(()=>window.__chk[0].right(window.__chk[1])))throw new Error('la strada disegnata non è quella tracciata dal dito: '+await p.evaluate(()=>JSON.stringify([window.__chk[1],window.__chk[0].sol[window.__chk[1]],window.__chk[0].path])));return true;
  },
  55:async p=>{
    const m=await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return {end:1};const a=s.play;if(a.busy()||window.__moving())return {};if(a.anim())a.finish();if(a.busy())return {};const G=a.game();if(window.__w!==G){window.__w=G;window.__s=G.solve(20000);}const z=window.__s.shift();if(!z)return {};const r=document.querySelector('.pzF canvas').getBoundingClientRect(),q=z.map(i=>{const o=a.spot(i);return [r.left+o.x,r.top+o.y];});window.__chk=[G,G.t.join('.')];return {q:q,i:z};});
    if(m.end)return false;if(!m.q){await p.waitForTimeout(20);return true;}
    for(const c of m.q){await p.fg.move(c[0],c[1]);await p.fg.down();await p.fg.up();}
    if(!await p.evaluate(()=>window.__chk[0].t.join('.')!==window.__chk[1]))throw new Error('il versamento '+m.i+' toccato non è partito');return true;
  },
  56:async p=>board(p,{d:5,rnd:0,slack:4}),57:async p=>board(p,{d:3,rnd:0,slack:8})
};
async function board(p,ai){
  const m=await p.evaluate(ai=>{const s=LogicLand.session();if(!s||s.settled)return {end:1};const a=s.play;if(a.busy()||window.__moving())return {};const A=a.rules(),r=s.row,ms=a.moves();if(!ms.length)return {};
    // missioni: prima le mosse che servono alla missione, poi il gioco migliore
    let b=null;if(r.k==='castle')b=ms.filter(x=>x.side)[0];if(!b&&/king|both|promo/.test(r.k))b=ms.filter(x=>x.up)[0];if(!b&&r.k==='queen')b=ms.filter(x=>x.hits.length&&Math.abs(A.at(x.hits[0]))===5)[0];if(!b)b=LogicLand.boardPick(A,ai);
    const g=document.querySelector('.bdG').getBoundingClientRect(),c=g.width/8,q=i=>[g.left+((i&7)+.5)*c,g.top+((i>>3)+.5)*c];return {a:q(b.f),b:q(b.t),n:Math.random()};},ai);
  if(m.end)return false;if(!m.a){await p.waitForTimeout(15);return true;}
  await p.fg.move(m.a[0],m.a[1]);await p.fg.down();
  if(m.n<.5){await p.fg.move((m.a[0]+m.b[0])/2,(m.a[1]+m.b[1])/2);await p.fg.move(m.b[0],m.b[1]);await p.fg.up();}
  else{await p.fg.up();await p.fg.move(m.b[0],m.b[1]);await p.fg.down();await p.fg.up();}
  await p.waitForTimeout(8);if(await p.evaluate(()=>{const s=LogicLand.session();return !!s&&!s.settled&&!s.play.busy()&&s.play.moves().length>0&&!s.play.rules().must();}).catch(()=>false)){p.__stuck=(p.__stuck||0)+1;if(p.__stuck>12)throw new Error('le mosse toccate non partono');}else p.__stuck=0;return true;
}
// modi per perdere apposta
const LOSE={
  51:async p=>{await p.evaluate(()=>{const s=LogicLand.session();if(s&&!s.settled)s.play.act.h();});await p.waitForTimeout(20);},
  52:async p=>{await p.evaluate(()=>{const s=LogicLand.session();if(s&&!s.settled){const G=s.play.G,b=G.next();s.play.go();G.to=b&&b.k==='p'?(G.gap(b)>50?6:94):b?G.at(b):50;}});await p.waitForTimeout(20);},
  53:async p=>{await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return;const a=s.play,G=a.game();if(a.busy())return;const ms=[];G.blocks.forEach((b,i)=>{if(!i)return;const z=G.range(i);if(z[0]<G.pos[i])ms.push([i,z[0]]);if(z[1]>G.pos[i])ms.push([i,z[1]]);});let m=ms[Math.floor(Math.random()*ms.length)];if(m)a.move(m[0],m[1]);});await p.waitForTimeout(4);},
  54:async p=>{await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return;const a=s.play,G=a.game();if(a.busy())return;const k=Math.floor(Math.random()*(G.K-1));a.draw(k,G.sol[k].map(x=>G.cell[x]).slice(0,2+Math.floor(Math.random()*2)));});await p.waitForTimeout(4);},
  55:async p=>{await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return;const a=s.play,G=a.game();if(a.busy())return;const m=[];for(let i=0;i<G.t.length;i++)for(let j=0;j<G.t.length;j++)if(G.can(i,j))m.push([i,j]);const z=m[Math.floor(Math.random()*m.length)];if(z){a.pour(z[0],z[1]);if(a.anim())a.finish();}});await p.waitForTimeout(6);},
  56:async p=>{await p.evaluate(()=>{const s=LogicLand.session();if(!s||s.settled)return;const a=s.play;if(a.busy())return;const m=a.moves().slice().sort((x,y)=>x.hits.length-y.hits.length);if(m.length)a.play(m[0]);});await p.waitForTimeout(10);}
};LOSE[57]=LOSE[56];
const CHECK=function(){ // il campo sta nello schermo e i pulsanti si possono toccare
  if(document.getAnimations)document.getAnimations().forEach(a=>{try{a.finish();}catch(_e){a.cancel();}});
  const W=innerWidth,H=innerHeight,out=[],pf=document.getElementById('pf').getBoundingClientRect(),name=e=>e.tagName.toLowerCase()+'.'+(e.className.baseVal===undefined?e.className:'svg');if(document.documentElement.scrollWidth>W+1||document.documentElement.scrollHeight>H+2)out.push('pagina più grande dello schermo');
  [].forEach.call(document.querySelectorAll('.mount canvas,.pzF,.pzT,.pzI *,.ttF,.ttC button,.ttTop,.bdR,.bdB,.sprF,#pfoot button,.ptop *'),e=>{if(e.closest('svg')&&e.tagName!=='svg')return;const r=e.getBoundingClientRect();if(!r.width)return;const box=e.closest('.mount')?pf:{left:0,top:0,right:W,bottom:H};if(r.left<box.left-2||r.right>box.right+2||r.top<box.top-2||r.bottom>box.bottom+2)out.push('esce: '+name(e)+' ['+[r.left,r.top,r.right,r.bottom].map(Math.round)+'] in ['+[box.left,box.top,box.right,box.bottom].map(Math.round)+']');});
  [].forEach.call(document.querySelectorAll('#play button'),b=>{const r=b.getBoundingClientRect();if(!r.width||b.disabled)return;if(Math.min(r.width,r.height)<34)out.push('pulsante piccolo: '+name(b)+' '+Math.round(r.width)+'×'+Math.round(r.height));const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!t||!(t===b||b.contains(t)))out.push('pulsante coperto: '+name(b)+' da '+(t?name(t):'niente'));if(b.scrollWidth>b.clientWidth+2)out.push('testo tagliato: '+b.textContent);});
  const el=[].slice.call(document.querySelectorAll('.pzT,.pzI *,.bdR b,.bdR i,.ttTop *,#pfoot span,#pfoot small'));el.forEach(e=>{if(e.children.length||!e.textContent.trim())return;const f=parseFloat(getComputedStyle(e).fontSize);if(f<10.5)out.push('scritta di '+f.toFixed(1)+'px: '+e.textContent.trim().slice(0,24));if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline')out.push('scritta tagliata: '+e.textContent.trim().slice(0,40));});
  [].forEach.call(document.querySelectorAll('#play img'),i=>{if(i.complete&&!i.naturalWidth)out.push('immagine vuota '+i.getAttribute('src'));});return out.filter((x,i)=>out.indexOf(x)===i);
};
(async()=>{
  const srv=await L.serve(ROOT),b=await L.launch(),issues={},note=(g,l,m)=>{const k='['+g+'] '+m.replace(/\d+/g,'#');(issues[k]=issues[k]||{g:g,m:m,l:{}}).l[l]=1;},res={},t0=Date.now();
  const only=L.list(process.env.ONLY,[51,52,53,54,55,56,57]),jobs=[];only.forEach(g=>L.levels().forEach(l=>jobs.push([g,l,'win'])));if(process.env.LOSE!=='0')only.forEach(g=>(g>55?[8,12]:g===55?[6,9]:[1,9]).forEach(l=>jobs.push([g,l,'lose'])));
  jobs.sort((x,y)=>(y[0]===52||y[0]>55)-(x[0]===52||x[0]>55)||y[1]-x[1]);let k=0;
  await Promise.all(Array.from({length:+(process.env.WORKERS||4)},async()=>{
    while(k<jobs.length){
      const [g,l,mode]=jobs[k++],real=g===51||g===52,p=await L.open(b,srv.url,{speed:real?0:8,touch:TOUCH});p.fg=TOUCH?await finger(p):p.mouse;
      try{
        await p.evaluate(([g,l])=>{window.__moving=()=>{const b=document.querySelector('.pzF');return !!b&&!!b.getAnimations&&b.getAnimations().length>0;};LogicLand.startLevel(g,l);},[g,l]);await p.waitForTimeout(120); // mentre lo schema entra in scena si aspetta
        await p.evaluate(()=>{const m=document.getElementById('modal');if(m)m.querySelector('[data-act="close"]').click();});await p.waitForTimeout(150);
        (await p.evaluate(CHECK)).concat(await p.evaluate(L.rawEmoji)).forEach(m=>note(g,l,m));if(SHOT&&mode==='win')await p.screenshot({path:SHOT+'/p'+g+'_L'+l+'_'+SZ.width+'.png'});
        const lim=Date.now()+(mode==='lose'?70000:240000);let step=0,out='tempo scaduto';
        while(Date.now()<lim){
          if(mode==='win'){if(!await PLAY[g](p)){out='fine';break;}}else{await LOSE[g](p);if(!await p.evaluate(live)){out='fine';break;}}
          if(++step===6&&process.env.ROTATE&&mode==='win'){await p.fg.up();p.__dn=0;await p.setViewportSize({width:SZ.height,height:SZ.width});await p.waitForTimeout(300);(await p.evaluate(CHECK)).forEach(m=>note(g,l,'girato: '+m));await p.setViewportSize(SZ);await p.waitForTimeout(300);(await p.evaluate(CHECK)).forEach(m=>note(g,l,'rigirato: '+m));}
        }
        if(out!=='fine')note(g,l,mode+': '+out);
        const end=await p.waitForFunction(()=>document.querySelector('.rcard')||document.querySelector('.failBox'),null,{timeout:9000}).then(()=>p.evaluate(()=>document.querySelector('.rcard')?{w:1,s:document.querySelectorAll('.rStars>.on').length,p:+[].slice.call(document.querySelectorAll('.rRows b')).reduce((a,x)=>a+ +x.textContent,0)}:{w:0,t:document.querySelector('.failBox').textContent}),()=>null);
        if(!end)note(g,l,mode+': nessuna schermata finale');else if(mode==='win'){if(!end.w)note(g,l,'il giocatore automatico ha perso: '+end.t.slice(0,60));else (res[g]=res[g]||{})[l]=end.s+'★ '+end.p;}
        else if(end.w)note(g,l,'non si riesce a perdere');else{const ok=await p.evaluate(()=>{const b=document.querySelector('.failBox [data-act="again"]');if(!b)return 'manca Riprova';b.click();return LogicLand.session()&&LogicLand.session().lives===3?'':'Riprova non riparte con 3 vite';});if(ok)note(g,l,ok);}
      }catch(e){note(g,l,mode+' BLOCCO: '+e.message.split('\n')[0]);}
      p.errs.forEach(e=>note(g,l,e));await p.context().close();
    }
  }));
  await b.close();srv.close();const out=Object.keys(issues).map(k=>issues[k]).sort((a,b)=>a.g-b.g);
  console.log('\n'+SZ.width+'×'+SZ.height+': '+jobs.length+' partite in '+Math.round((Date.now()-t0)/1000)+'s · problemi: '+out.length);Object.keys(res).forEach(g=>console.log('gioco '+g+': '+Object.keys(res[g]).map(l=>'L'+l+' '+res[g][l]).join(' · ')));
  out.forEach(x=>console.log('gioco '+x.g+' L'+Object.keys(x.l).join(',')+': '+x.m));process.exitCode=out.length?1:0;
})();
