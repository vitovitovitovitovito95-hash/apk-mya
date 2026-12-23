// Attrezzi comuni alle prove automatiche dell'app vera (Playwright + Chromium).
const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');
const TYPES={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
exports.serve=root=>new Promise(ok=>{
  const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.slice(-1)==='/')u+='index.html';const p=path.join(root,u);fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':TYPES[path.extname(p)]||'application/octet-stream'});r.end(d);});});
  s.listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}));
});
exports.list=(v,d)=>v?v.split(',').map(Number):d;
exports.levels=()=>exports.list(process.env.LEVELS,Array.from({length:15},(_,i)=>i+1));
exports.size=()=>({width:+(process.env.VW||384),height:+(process.env.VH||832)});
/* Orologio accelerato: setTimeout, setInterval e Date corrono SPEED volte più in fretta (le animazioni CSS lo stesso, dal protocollo di Chromium). */
const FAST=k=>{
  const st=window.setTimeout,si=window.setInterval,D=Date,now=D.now.bind(D),t0=now();
  window.setTimeout=function(f,ms){const a=[].slice.call(arguments,2);return st.apply(window,[f,(ms||0)/k].concat(a));};
  window.setInterval=function(f,ms){return si(f,Math.max(4,(ms||0)/k));};
  D.now=()=>t0+(now()-t0)*k;window.__realTimeout=st;
};
exports.open=async(browser,url,o)=>{
  o=o||{};const ctx=await browser.newContext({viewport:o.size||exports.size(),deviceScaleFactor:o.dpr||1,hasTouch:!!o.touch,locale:'it-IT'});if(o.speed)await ctx.addInitScript(FAST,o.speed);
  const p=await ctx.newPage();p.errs=[];
  p.on('pageerror',e=>p.errs.push('ERRORE JS: '+e.message+' @ '+String(e.stack||'').split('\n').slice(1,3).join(' / ').replace(/http:\/\/localhost:\d+\//g,'')));
  p.on('console',m=>{if(m.type()==='error')p.errs.push('console: '+m.text());});
  p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))p.errs.push('file mancante: '+r.url().replace(/http:\/\/localhost:\d+\//,''));});
  if(o.speed){const c=await ctx.newCDPSession(p);await c.send('Animation.enable');await c.send('Animation.setPlaybackRate',{playbackRate:o.speed});}
  await p.goto(url+'index.html');await p.waitForFunction(()=>window.LogicLand&&LogicLand.session);
  await p.evaluate(s=>{const NS=LogicLand,st=NS.getState();Object.assign(st.settings,{unlockAll:true,sound:false},s||{});st.economy.coins=9999;NS.fx.cfg.sound=!!st.settings.sound;},o.settings);
  return p;
};
exports.launch=()=>chromium.launch();
/* Controlli di impaginazione sulla schermata di gioco: tutto dentro lo schermo, pulsanti toccabili, testi non tagliati. */
exports.layout=function(minTap){
  if(document.getAnimations)document.getAnimations().forEach(a=>{try{a.finish();}catch(_e){a.cancel();}}); // si misura la posizione finale, non a metà di un'animazione
  const W=innerWidth,H=innerHeight,out=[],seen={},$=id=>document.getElementById(id),name=e=>{const c=e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className;return (e.tagName.toLowerCase()+(c?'.'+String(c).trim().split(/\s+/).join('.'):'')).slice(0,46);};
  const add=(k,m)=>{if(!seen[k]){seen[k]=1;out.push(m||k);}};
  // rimisurando a figure ferme il carattere non deve crescere: vorrebbe dire che la domanda è uscita rimpicciolita
  const f0=parseFloat(($('pf')||{style:{}}).style.fontSize);if(f0){LogicLand.fit(true);const f1=parseFloat($('pf').style.fontSize);if(f1>f0*1.06)add('rimpicciolita','domanda rimpicciolita per errore: '+f0+'px invece di '+f1+'px');}
  if(document.documentElement.scrollWidth>W+1)add('pagina più larga dello schermo: '+document.documentElement.scrollWidth);
  if(document.documentElement.scrollHeight>H+2)add('pagina più alta dello schermo: '+document.documentElement.scrollHeight);
  const pf=$('pf');if(!pf)return out.concat('manca il campo di gioco');const box=pf.getBoundingClientRect();
  const DECO=/lotus|frog|bug|brs|spark|burst|shadow|fxp|halo/;
  [].forEach.call(pf.querySelectorAll('*'),e=>{
    if(e.closest&&e.closest('svg')&&e.tagName.toLowerCase()!=='svg')return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const s=getComputedStyle(e);if(s.visibility==='hidden'||s.opacity==='0')return;
    let p=e,deco=false;while(p&&p!==pf){if(p!==e&&getComputedStyle(p).overflow==='hidden'&&p.tagName!=='BUTTON')deco=true;if(DECO.test(p.className&&p.className.baseVal===undefined?p.className:''))deco=true;p=p.parentNode;}if(deco)return;
    if(r.left<-1.5||r.right>W+1.5||r.top<box.top-3||r.bottom>box.bottom+3)add('fuori '+name(e),'esce dal campo: '+name(e)+' ['+[r.left,r.top,r.right,r.bottom].map(Math.round)+'] campo ['+[0,box.top,W,box.bottom].map(Math.round)+']');
  });
  [].forEach.call(pf.querySelectorAll('[data-v],[data-tap],[data-key]'),b=>{
    const r=b.getBoundingClientRect(),s=getComputedStyle(b);if(!r.width||s.visibility==='hidden'||b.classList.contains('gone')||b.disabled)return;
    if(Math.min(r.width,r.height)<(minTap||30))add('piccolo '+name(b),'bersaglio piccolo: '+name(b)+' '+Math.round(r.width)+'×'+Math.round(r.height));
    const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(s.pointerEvents!=='none'&&(!t||!(t===b||b.contains(t))))add('coperto '+name(b),'il centro di '+name(b)+' è coperto da '+(t?name(t):'niente'));
    if(b.hasAttribute('data-v')&&(b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+3))add('tagliato '+b.textContent,'testo tagliato in '+name(b)+': '+b.textContent.slice(0,40)+' ('+b.scrollWidth+'>'+b.clientWidth+', '+b.scrollHeight+'>'+b.clientHeight+')');
  });
  const qb=$('qb'),kb=qb?parseFloat(qb.style.fontSize)||1:1;if(kb<.8)add('risposte strette','risposte rimpicciolite a '+kb+': '+[].map.call(qb.querySelectorAll('.opt'),o=>o.textContent).join(' / ').slice(0,90));
  // scritte troppo piccole per un bambino
  const w=document.createTreeWalker(pf,NodeFilter.SHOW_TEXT,null,false);let n;while((n=w.nextNode())){if(!n.nodeValue.trim())continue;const e=n.parentNode,s=getComputedStyle(e);if(e.closest&&e.closest('svg'))continue;if(parseFloat(s.fontSize)<10.5&&s.visibility!=='hidden')add('minuscolo '+name(e),'scritta di '+parseFloat(s.fontSize).toFixed(1)+'px in '+name(e)+': '+n.nodeValue.trim().slice(0,24));}
  [].forEach.call(document.querySelectorAll('#play img'),i=>{if(i.complete&&!i.naturalWidth)add('img '+i.src,'immagine vuota: '+i.getAttribute('src'));});
  return out;
};
// Emoji rimaste come testo: su ogni telefono sarebbero diverse (o quadratini vuoti) invece delle figure 3D dell'app.
exports.rawEmoji=function(){
  const out=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null,false);let n;while((n=w.nextNode())){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName))continue;const m=n.nodeValue.match(/[\ud83c-\ud83e][\udc00-\udfff]|[\u2600-\u2712\u2716-\u27bf\u2b50\u2b55]/);if(m&&out.indexOf(m[0])<0)out.push(m[0]);}
  return out.map(e=>'emoji scritta come testo: '+e);
};
