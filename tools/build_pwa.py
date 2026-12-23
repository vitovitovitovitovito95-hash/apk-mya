#!/usr/bin/env python3
"""Genera app/sw.js, che fa funzionare la versione iPhone/iPad anche senza internet. Eseguire dopo ogni modifica a app/.
- I file dell'app (pagine, codice, figure, caratteri) si salvano tutti insieme all'installazione.
- Le voci sono tante: si salvano un po' alla volta mentre si gioca, e subito quelle che servono. Se la rete cade non si perde nulla.
- Safari chiede l'audio "a pezzi" (Range): dalla memoria offline bisogna rispondere con 206, altrimenti la voce non parte."""
import hashlib, json
from pathlib import Path
APP = Path(__file__).resolve().parents[1] / 'app'
files = sorted(p.relative_to(APP).as_posix() for p in APP.rglob('*') if p.is_file() and p.name != 'sw.js')
voices = [f for f in files if f.startswith('audio/')]
core = [f for f in files if not f.startswith('audio/')]
def digest(names):
    h = hashlib.sha256()
    for f in names: h.update(f.encode()); h.update((APP / f).read_bytes())
    return h.hexdigest()[:12]
sw = """/* Generato da tools/build_pwa.py — non modificare a mano. */
var CORE='logicland-%s',VOICE='logicland-voci',FILES=%s,VOICES=%s;
self.addEventListener('install',function(e){
  // {cache:'reload'}: si prendono i file nuovi dal sito, non quelli rimasti nella memoria del browser
  e.waitUntil(caches.open(CORE).then(function(c){return c.addAll(FILES.map(function(f){return new Request(f,{cache:'reload'});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){return Promise.all(keys.filter(function(k){return k!==CORE&&k!==VOICE&&k.indexOf('logicland')===0;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}).then(function(){fill();}));
});
self.addEventListener('message',function(e){if(e.data==='voci'&&e.waitUntil)e.waitUntil(fill());});
// salva le voci mancanti a piccoli gruppi e toglie quelle vecchie (il nome del file cambia se cambia la frase)
var busy=null;
function fill(){
  if(busy)return busy;
  busy=caches.open(VOICE).then(function(c){return c.keys().then(function(ks){
    var want={},have={};VOICES.forEach(function(v){want[new URL(v,self.registration.scope).href]=1;});
    ks.forEach(function(r){if(want[r.url])have[r.url]=1;else c.delete(r);});
    var list=Object.keys(want).filter(function(u){return !have[u];}),bad=0;
    function next(){var part=list.splice(0,8);if(!part.length||bad>3)return;return Promise.all(part.map(function(u){return fetch(u).then(function(r){if(r.status===200)return c.put(u,r);},function(){bad++;});})).then(next);}
    return next();
  });}).then(function(){busy=null;},function(){busy=null;});
  return busy;
}
function piece(r,range){
  return r.arrayBuffer().then(function(b){
    var m=/bytes=(\\d*)-(\\d*)/.exec(range),n=b.byteLength,from=0,to=n-1;
    if(m&&m[1]!==''){from=Number(m[1]);if(m[2]!=='')to=Math.min(Number(m[2]),n-1);}else if(m&&m[2]!=='')from=Math.max(0,n-Number(m[2]));
    if(from>to)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+n}});
    return new Response(b.slice(from,to+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':r.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+from+'-'+to+'/'+n,'Content-Length':String(to-from+1),'Accept-Ranges':'bytes'}});
  });
}
self.addEventListener('fetch',function(e){
  var q=e.request;if(q.method!=='GET'||q.url.indexOf(self.registration.scope)!==0)return;
  var range=q.headers.get('range'),voice=q.url.indexOf('/audio/')>0;
  e.respondWith(caches.match(q.mode==='navigate'?new URL('index.html',self.registration.scope).href:voice?q.url:q,{ignoreSearch:true}).then(function(r){
    if(r)return range?piece(r,range):r;
    if(!voice)return fetch(q);
    return fetch(q.url).then(function(f){if(f.status===200){var copy=f.clone();caches.open(VOICE).then(function(c){return c.put(q.url,copy);}).catch(function(){});}return range&&f.status===200?piece(f,range):f;});
  }));
});
""" % (digest(core), json.dumps(['./' + f for f in core]), json.dumps(['./' + f for f in voices]))
(APP / 'sw.js').write_text(sw, encoding='utf-8')
print(f'sw.js: {len(core)} file dell\'app + {len(voices)} voci, versione {digest(core)}')
