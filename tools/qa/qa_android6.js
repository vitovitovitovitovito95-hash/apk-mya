// Gli stessi giochi a domande di qa_all.js, ma sul motore di Android 6 (Chromium 44), quello del tablet Asus.
// Playwright non sa parlare con un Chromium così vecchio: qui si usa direttamente il suo protocollo.
//   CHROME44=/cartella node tools/qa/qa_android6.js [app]     VW/VH schermo (600×960) · LEVELS=1,5,15 · ONLY=31,32 · WORKERS=3 · SHOT=cartella
// Preparazione (una volta sola), in tools/qa/README.md. Serve typescript, come per tools/transpile_legacy.js.
const {spawn}=require('child_process'),http=require('http'),fs=require('fs'),path=require('path'),L=require('./lib.js'),ts=require(process.env.TS_PATH||'typescript');
const ROOT=path.resolve(process.argv[2]||'app'),W=+(process.env.VW||600),H=+(process.env.VH||960),C44=process.env.CHROME44;if(!C44||!fs.existsSync(C44+'/chrome-linux/chrome')){console.error('Manca Chromium 44: vedi tools/qa/README.md');process.exit(2);}
const es5=f=>ts.transpileModule('('+f+')',{compilerOptions:{target:ts.ScriptTarget.ES5}}).outputText.replace(/;\s*$/,'').replace(/^"use strict";\s*/,''),SP=6;
// una scheda del browser vecchio: ev = valuta codice, shot = foto
const tab=async(port,url,w,h,init)=>{
  const get=(p,m)=>new Promise((ok,no)=>{const r=http.request({host:'127.0.0.1',port:port,path:p,method:m||'GET'},x=>{let s='';x.on('data',d=>s+=d);x.on('end',()=>ok(s));});r.on('error',no);r.end();});
  const t=JSON.parse(await get('/json/new?about:blank')),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,no)=>{ws.onopen=ok;ws.onerror=no;});let id=0;const wait={},errs=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){const f=wait[d.id];delete wait[d.id];if(f)f(d);}else if(d.method==='Console.messageAdded'){const c=d.params.message;if(c.level==='error')errs.push(c.text+' '+(c.url||'').split('/').pop()+':'+(c.line||'')+(c.stackTrace?' '+c.stackTrace.slice(0,3).map(s=>s.functionName+'@'+s.url.split('/').pop()+':'+s.lineNumber+':'+s.columnNumber).join(' < '):''));}};
  const send=(method,params)=>new Promise(ok=>{const i=++id;wait[i]=ok;ws.send(JSON.stringify({id:i,method,params:params||{}}));});
  const T={send,errs,sleep:ms=>new Promise(k=>setTimeout(k,ms)),
    ev:async code=>{let tm;const r=await Promise.race([send('Runtime.evaluate',{expression:code,returnByValue:true}),new Promise((_,no)=>{tm=setTimeout(()=>no(new Error('il browser non risponde da 25 secondi: '+code.slice(0,60))),25000);})]);clearTimeout(tm);if(r.error)throw new Error(JSON.stringify(r.error));if(r.result.wasThrown)throw new Error('nella pagina: '+(r.result.result.description||JSON.stringify(r.result.result)));return r.result.result.value;},
    shot:async f=>{const r=await send('Page.captureScreenshot',{format:'png'});if(r.error)throw new Error(JSON.stringify(r.error));fs.writeFileSync(f,Buffer.from(r.result.data,'base64'));},
    close:async()=>{ws.close();await get('/json/close/'+t.id);}};
  await send('Page.enable');await send('Runtime.enable');await send('Console.enable');const r=await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false,fitWindow:false});if(r.error)await send('Page.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:false,fitWindow:false});
  if(init)await send('Page.addScriptToEvaluateOnLoad',{scriptSource:init});
  await send('Page.navigate',{url});return T;
};
const FAST=function(k){var st=window.setTimeout,si=window.setInterval,D=Date,now=D.now.bind(D),t0=now();window.setTimeout=function(f,ms){var a=[].slice.call(arguments,2);return st.apply(window,[f,(ms||0)/k].concat(a));};window.setInterval=function(f,ms){return si(f,Math.max(4,(ms||0)/k));};D.now=function(){return t0+(now()-t0)*k;};window.__err=[];window.onerror=function(m,u,l,c,e){window.__err.push(m+' @ '+(u||'').split('/').pop()+':'+l+':'+c);};};
const BOT=function(){
  const S=()=>LogicLand.session(),$=s=>document.querySelector(s),tap=v=>$('[data-tap="'+v+'"]');
  const press=el=>{if(!el)throw new Error('bersaglio inesistente');const r=el.getBoundingClientRect(),e=document.createEvent('MouseEvents');e.initMouseEvent('click',true,true,window,1,0,0,r.left+r.width/2,r.top+r.height/2,false,false,false,false,0,null);el.dispatchEvent(e);};
  const plan=q=>{
    const T=v=>()=>press(tap(v)),L=[];
    if(q.opts)L.push(()=>press($('.opt[data-v="'+String(q.ans).replace(/["\\]/g,'\\$&')+'"]')));
    else if(q.pad){String(q.ans).split('').forEach(c=>L.push(()=>press($('[data-key="'+c+'"]'))));L.push(()=>press($('[data-key="OK"]')));}
    else if(q.need)q.need.forEach(v=>L.push(T(v)));
    else if(q.full)q.start.forEach((r,y)=>r.forEach((v,x)=>{if(!v){L.push(T(y+','+x));L.push(T('k'+q.full[y][x]));}}));
    else if(q.ids)q.ids.forEach(id=>{L.push(T('p'+id));L.push(T('w'+id));});
    else if(q.seq)q.seq.forEach(v=>L.push(T(v)));
    else if(q.parts){const used={};q.parts.forEach(p=>{for(let i=0;i<q.tiles.length;i++)if(q.tiles[i]===p&&!used[i]){used[i]=1;L.push(T('t'+i));break;}});}
    else if(q.pairs)q.pairs.forEach(p=>{L.push(T(p[0]));L.push(T(p[1]));});
    else if(q.targets){if(q.kind==='gone')L.push(()=>press([].slice.call(document.querySelectorAll('.goneO [data-tap]')).filter(b=>b.innerHTML===q.__pic)[0]));else q.targets.forEach(t=>L.push(T(t)));}
    else if(q.neu)L.push(T(q.neu));else if(q.used)L.push(T(q.ans.split(',')[0]));else L.push(T(q.ans));
    return L;
  };
  let q=null,todo=null;window.__step=()=>{
    const s=S();if(!s)return $('.rcard')?'fine '+document.querySelectorAll('.rStars>.on').length:'niente';if(!s.q||s.settled)return 'attesa';
    if(q!==s.q){q=s.q;todo=null;if(q.targets&&q.kind==='gone')q.__pic=tap(q.targets[0]).querySelector('.fr').innerHTML;return 'nuova';}
    if(s.locked)return 'attesa';if(!todo){todo=plan(q);return 'pronta '+s.i;}
    const f=todo.shift();if(!f)return 'mosse finite senza risposta';const i=s.i;f();if(s.settled){const c=document.querySelectorAll('.segs i')[i];return c&&c.className==='ok'?'giusta':'contata come errore';}return 'avanti';
  };
};
(async()=>{
  const srv=await L.serve(ROOT),issues={},note=(g,l,m)=>{const k='['+g+'] '+m.replace(/\d+/g,'#');(issues[k]=issues[k]||{g:g,m:m,l:{}}).l[l]=1;};
  const games=L.list(process.env.ONLY,[31,1,7,8,16,70,14,40,33,60,75,34,71,42,32,72,5,11,78,41,74,76,61,9,73,77]),jobs=[];L.levels().reverse().forEach(l=>games.forEach(g=>jobs.push([g,l])));let k=0,nq=0;const t0=Date.now(),procs=[];
  await Promise.all(Array.from({length:+(process.env.WORKERS||3)},async(_,n)=>{
    const port=9300+n+Math.floor(Math.random()*500),prof=fs.mkdtempSync(path.join(require('os').tmpdir(),'c44-'));const pr=spawn('xvfb-run',['-a','-s','-screen 0 1400x1400x24',C44+'/chrome-linux/chrome','--no-sandbox','--user-data-dir='+prof,'--remote-debugging-port='+port,'--no-first-run','--disable-gpu','--disable-setuid-sandbox','--window-size=1380,1380','about:blank'],{env:Object.assign({},process.env,{LD_LIBRARY_PATH:C44+'/lib/usr/lib/x86_64-linux-gnu',http_proxy:'',https_proxy:'',HTTPS_PROXY:'',HTTP_PROXY:''}),stdio:'ignore',detached:true});procs.push(pr);
    for(let z=0;z<60;z++){await new Promise(r=>setTimeout(r,500));if(await new Promise(ok=>{require('http').get({host:'127.0.0.1',port:port,path:'/json/version'},r=>{r.resume();ok(true);}).on('error',()=>ok(false));}))break;}await new Promise(r=>setTimeout(r,800));
    const t=await tab(port,srv.url+'index.html',W,H,'('+es5(FAST)+')('+SP+')');await t.sleep(2500);await t.ev('('+es5(BOT)+')()');await t.ev('window.__layout='+es5(L.layout)+';(function(){var s=LogicLand.getState();s.settings.unlockAll=true;s.settings.sound=false;s.economy.coins=9999;LogicLand.fx.cfg.sound=false;var c=document.createElement("style");c.textContent="*{-webkit-animation:none!important;animation:none!important;-webkit-transition:none!important;transition:none!important}";document.head.appendChild(c);})()');
    while(k<jobs.length){
      const [g,l]=jobs[k++];try{
        await t.ev('LogicLand.startLevel('+g+','+l+')');const lim=Date.now()+45000;let st='';
        while(Date.now()<lim){st=await t.ev('__step()');if(/^fine/.test(st))break;if(st==='attesa'||st==='nuova'){await t.sleep(18);continue;}
          if(/^pronta/.test(st)){nq++;(await t.ev('__layout('+(g===5||g===33||g===70?26:34)+')')).forEach(m=>note(g,l,m));if(process.env.SHOT&&st==='pronta 0')await t.shot(process.env.SHOT+'/o'+g+'_L'+l+'_'+W+'.png');continue;}
          if(st==='avanti'||st==='giusta')continue;note(g,l,st);break;}
        if(!/^fine 3/.test(st))note(g,l,'finita con: '+st);
      }catch(e){note(g,l,'BLOCCO '+e.message.slice(0,160));}
      (await t.ev('__err.splice(0)').catch(()=>[])).forEach(e=>note(g,l,'ERRORE JS '+e));t.errs.splice(0).forEach(e=>{if(!/favicon/.test(e))note(g,l,'console '+e);});
    }
    await t.close().catch(()=>{});
  }));
  procs.forEach(p=>{try{process.kill(-p.pid);}catch(_e){}});srv.close();const out=Object.keys(issues).map(x=>issues[x]).sort((a,b)=>a.g-b.g);console.log('\nChromium 44 '+W+'×'+H+': '+jobs.length+' livelli, '+nq+' domande in '+Math.round((Date.now()-t0)/1000)+'s · problemi: '+out.length);out.forEach(x=>console.log('gioco '+x.g+' L'+Object.keys(x.l).join(',')+': '+x.m));process.exit(out.length?1:0);
})();
