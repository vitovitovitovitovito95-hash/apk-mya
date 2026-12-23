// Gioca TUTTE le domande di tutti i giochi a domande, a tutti i livelli, toccando come un dito le risposte giuste.
// A ogni domanda controlla: errori, risposte (una sola giusta, niente doppioni), impaginazione, tocchi accettati, vittoria con 3 stelle.
//   node tools/qa/qa_all.js [app|dist/web]     VW/VH schermo · LEVELS=1,5,15 · ONLY=31,32 · WORKERS=4 · SPEED=10 · REP=1 · SHOT=cartella
const L=require('./lib.js'),path=require('path'),ROOT=path.resolve(process.argv[2]||'app'),SP=+(process.env.SPEED||10),REP=+(process.env.REP||1),SHOT=process.env.SHOT;
const PLAYER=function(){ // gira nella pagina: legge la domanda e la risolve con tocchi veri sugli elementi
  const S=()=>LogicLand.session(),$=s=>document.querySelector(s),$$=s=>[].slice.call(document.querySelectorAll(s)),tap=v=>$('[data-tap="'+v+'"]');
  const press=el=>{if(!el)throw new Error('bersaglio inesistente');const r=el.getBoundingClientRect(),o={bubbles:true,cancelable:true,view:window,clientX:r.left+r.width/2,clientY:r.top+r.height/2};el.dispatchEvent(new MouseEvent('click',o));};
  const wait=ms=>new Promise(k=>window.__realTimeout(k,ms));
  const until=async(f,ms)=>{const t=performance.now();while(!f()){if(performance.now()-t>ms)return false;await wait(8);}return true;};
  window.__player={
    until:until,
    seen:null,
    // da chiamare appena compare la domanda: ciò che poi sparisce va guardato subito
    look:()=>{const q=S().q;if(q.targets&&q.kind==='gone')q.__pic=tap(q.targets[0]).querySelector('.fr').innerHTML;},
    check:()=>{
      const s=S(),q=s.q,out=[],plain=h=>String(h).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
      if(!q.ask)out.push('manca la domanda');if(/undefined|NaN|\[object|null/.test(plain(q.ask)+' '+plain(q.vis)+' '+plain(q.sub||'')+' '+plain(q.why||'')+' '+plain(q.tip||'')))out.push('testo rotto: '+plain(q.ask)+' | '+plain(q.vis).slice(0,80)+' | '+plain(q.why||'').slice(0,80));
      if(!q.why&&!q.quick)out.push('manca la spiegazione dell’errore: '+plain(q.ask));
      if(q.opts){const v=$$('.opt').map(o=>o.getAttribute('data-v')),h=$$('.opt').map(o=>o.innerHTML);
        if(v.length<2)out.push('una sola risposta');if(v.filter(x=>x===String(q.ans)).length!==1)out.push('la risposta giusta '+q.ans+' compare '+v.filter(x=>x===String(q.ans)).length+' volte tra '+v.join(' / '));
        if(new Set(v).size!==v.length)out.push('risposte doppie: '+v.join(' / '));if(new Set(h).size!==h.length)out.push('risposte che si vedono uguali: '+plain(q.ask));
        if(h.some(x=>!plain(x)&&!/<img|<svg|<i|<span/.test(x)))out.push('risposta vuota');}
      return out;
    },
    solve:async()=>{
      const s=S(),q=s.q,seg=s.i,open=()=>S()===s&&!s.locked;
      const T=async v=>{if(!await until(()=>open(),4000))throw new Error('la domanda resta bloccata');press(tap(v));await wait(2);};
      if(q.opts)press($('.opt[data-v="'+String(q.ans).replace(/["\\]/g,'\\$&')+'"]'));
      else if(q.pad){for(const c of String(q.ans)){press($('[data-key="'+c+'"]'));await wait(1);}press($('[data-key="OK"]'));}
      else if(q.need)for(const v of q.need)await T(v);
      else if(q.full){const z=q.size,g=q.start.map(r=>r.slice());for(let y=0;y<z;y++)for(let x=0;x<z;x++)if(!g[y][x]){await T(y+','+x);await T('k'+q.full[y][x]);}}
      else if(q.ids)for(const id of q.ids){await T('p'+id);await T('w'+id);}
      else if(q.seq)for(const v of q.seq)await T(v);
      else if(q.parts){const used={};for(const p of q.parts){const i=q.tiles.findIndex((t,k)=>t===p&&!used[k]);used[i]=1;await T('t'+i);}}
      else if(q.pairs)for(const p of q.pairs){await T(p[0]);await T(p[1]);}
      else if(q.targets){if(q.kind==='gone')press($$('.goneO [data-tap]').filter(b=>b.innerHTML===q.__pic)[0]);else for(const t of q.targets)await T(t);}
      else if(q.neu)await T(q.neu);
      else if(q.used)await T(q.ans.split(',')[0]);
      else if(q.ans!==undefined)await T(q.ans);
      else throw new Error('non so rispondere a '+q.ask);
      if(!s.settled)throw new Error('risposta giusta non accettata');
      const c=$$('.segs i')[seg];if(c&&c.className!=='ok')throw new Error('risposta giusta contata come errore');
    }
  };
};
(async()=>{
  const srv=await L.serve(ROOT),b=await L.launch(),issues={},note=(g,l,m)=>{const k='['+g+'] '+m.replace(/\d+/g,'#');(issues[k]=issues[k]||{g:g,m:m,l:{}}).l[l]=1;},SZ=L.size(),stat={q:0,low:[]};
  const p0=await L.open(b,srv.url,{}),games=(await p0.evaluate(()=>LogicLand.GAMES.filter(g=>!g.play).map(g=>g.id))).filter(g=>!process.env.ONLY||L.list(process.env.ONLY).indexOf(g)>=0);await p0.context().close();
  const jobs=[];L.levels().slice().sort((a,b)=>b-a).forEach(l=>games.forEach(g=>{for(let r=0;r<REP;r++)jobs.push([g,l,r]);}));let k=0;const t0=Date.now();
  await Promise.all(Array.from({length:+(process.env.WORKERS||4)},async()=>{
    const p=await L.open(b,srv.url,{speed:SP});await p.evaluate(PLAYER);
    while(k<jobs.length){
      const [g,l,rep]=jobs[k++],e0=p.errs.length;
      try{
        await p.evaluate(([g,l])=>LogicLand.startLevel(g,l),[g,l]);
        for(let i=0;i<40;i++){
          const st=await p.evaluate(async i=>{const S=()=>LogicLand.session(),P=window.__player;if(!await P.until(()=>!S()||S().i===i&&S().q&&!S().settled,6000))return {err:'la domanda '+(i+1)+' non arriva'};if(!S())return {end:true};P.look();const out=P.check();if(!await P.until(()=>S()&&!S().locked,12000))return {err:'la domanda non si sblocca mai',out:out};return {out:out};},i);
          if(st.end)break;(st.out||[]).forEach(m=>note(g,l,m));if(st.err){note(g,l,st.err);break;}
          stat.q++;(await p.evaluate(L.layout,g===5||g===33||g===70?26:34)).forEach(m=>note(g,l,m));(await p.evaluate(L.rawEmoji)).forEach(m=>note(g,l,m));
          if(SHOT&&i===0&&!rep)await p.screenshot({path:SHOT+'/q'+g+'_L'+l+'_'+SZ.width+'.png'});
          await p.evaluate(()=>window.__player.solve());
        }
        const end=await p.evaluate(async()=>{const P=window.__player;await P.until(()=>document.querySelector('.rcard'),5000);const c=document.querySelector('.rcard');if(!c)return null;const n=document.querySelectorAll('.rStars>.on').length;return {stars:n,sw:document.documentElement.scrollWidth>innerWidth+1,h:c.getBoundingClientRect().height};});
        if(!end)note(g,l,'il livello non arriva al risultato');else{if(end.stars<3)stat.low.push(g+'/L'+l+':'+end.stars);if(end.sw)note(g,l,'risultato più largo dello schermo');}
      }catch(e){note(g,l,'BLOCCO: '+e.message.split('\n')[0].replace('page.evaluate: ',''));}
      p.errs.slice(e0).forEach(e=>note(g,l,e));await p.evaluate(()=>LogicLand.renderHome()).catch(()=>{});
    }
    await p.context().close();
  }));
  await b.close();srv.close();
  const out=Object.keys(issues).map(k=>issues[k]).sort((a,b)=>a.g-b.g);console.log('\n'+SZ.width+'×'+SZ.height+': '+jobs.length+' livelli, '+stat.q+' domande in '+Math.round((Date.now()-t0)/1000)+'s · problemi: '+out.length+(stat.low.length?' · senza 3 stelle: '+stat.low.join(' '):''));
  out.forEach(x=>console.log('gioco '+x.g+' L'+Object.keys(x.l).join(',')+': '+x.m));process.exitCode=out.length?1:0;
})();
