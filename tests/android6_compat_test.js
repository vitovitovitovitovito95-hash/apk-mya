'use strict';
/* Il tablet Asus ha Android 6.0.1: il suo motore (Chromium 44) non conosce JavaScript e CSS moderni.
   Qui si controlla che nei file dell'app non ci sia nulla che lì non funzionerebbe, e che i polyfill facciano il loro dovere. */
const fs=require('fs'),path=require('path'),T=require('./load.js'),t=T.report('compatibilità Android 6');
const js=fs.readdirSync(path.join(T.APP,'js')).filter(f=>f.endsWith('.js')),src=f=>T.read('app/js/'+f);
// 1. manifest: Android 6 (API 23)
t.ok(/'asus': dict\([^\n]*min=23, target=23,/.test(T.read('android/build_apk.py')),'build_apk.py: il tablet deve avere minSdk e targetSdk 23');
// 2. ordine: prima i polyfill
const S=T.scripts();t.ok(S[0]==='polyfills.js','polyfills.js deve essere il primo script');
S.forEach(f=>t.ok(js.includes(f),'manca app/js/'+f));js.forEach(f=>t.ok(S.includes(f),'app/js/'+f+' non è usato da index.html'));
// 3. sintassi ES5: si tolgono stringhe, commenti ed espressioni regolari e si cerca la sintassi nuova
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g,'""').replace(/([=(,:!&|?{};\[]\s*)\/(?![*\/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n])+\/[gimsuy]*/g,'$1/x/').replace(/\/\/[^\n]*/g,' ');
js.forEach(f=>{
  const c=strip(src(f));
  [['=>','funzione freccia'],['`','stringa con apice inverso'],['?.','?.'],['??','??'],['...','tre puntini'],['**','potenza **']].forEach(k=>{const i=c.indexOf(k[0]);t.ok(i<0||(k[0]==='?.'&&/\?\.\d/.test(c.substr(i,3))&&!/\?\.[^\d]/.test(c)),f+': sintassi moderna '+k[1]);});
  t.ok(!/(^|[^\w$.])(let|const|class|async|await|import|export)\s+[\w{*]/.test(c),f+': parola chiave moderna '+(c.match(/(^|[^\w$.])(let|const|class|async|await|import|export)\s+[\w{*]/)||[''])[0].trim());
  // il motore di Node in modalità ES5 non esiste: almeno deve essere sintassi valida
  try{new (require('vm').Script)(src(f),{filename:f});}catch(e){t.ok(false,f+': '+e.message);}
  // 4. funzioni nate dopo Chromium 44 e non coperte dai nostri polyfill
  if(f!=='polyfills.js')[/\.append\(/,/\.prepend\(/,/\.replaceWith\(/,/\.replaceChildren\(/,/\.toggleAttribute\(/,/\.isConnected\b/,/\bIntersectionObserver\b/,/\bResizeObserver\b/,/\bPointerEvent\b/,/['"]pointer(down|move|up|cancel)['"]/,/\bstructuredClone\b/,/\bqueueMicrotask\b/,/\bglobalThis\b/,/\bReflect\./,/\bnew Proxy\b/,/\bBigInt\b/,/\.matchAll\(/,/\.trimStart\(/,/\.trimEnd\(/,/\.padEnd\(/,/\.findLast\(/,/\.toSorted\(/,/\.copyWithin\(/,/\.finally\(/,/\.allSettled\(/,/\.getAnimations\(/,/\.roundRect\((?!g)/,/\bfetch\(/,/\.scrollTo\(\{/,/scrollIntoView\(\{/,/addEventListener\((?!'liveTest')[^;]*passive\s*:/,/once\s*:\s*true/,/Object\.getOwnPropertyDescriptors/,/URLSearchParams/].forEach(re=>{
    const x=src(f).match(re);if(!x)return;if(String(re).indexOf('roundRect')>=0&&/NS\.roundRect\(|rr\s*=\s*NS\.roundRect/.test(src(f))&&!/[^S]\.roundRect\(/.test(src(f)))return;t.ok(false,f+': funzione che Android 6 non ha: '+x[0]);
  });
});
// 5. CSS: niente che Chromium 44 non capisca, e i prefissi -webkit- dove servono
const css=T.read('app/css/styles.css').replace(/\/\*[\s\S]*?\*\//g,'');
[[/var\(--/,'variabili CSS'],[/display:\s*(inline-)?grid/,'display:grid'],[/[;{]\s*(row-|column-)?gap\s*:/,'gap'],[/\bclamp\(|[:\s,(]min\(|[:\s,(]max\(/,'clamp/min/max'],[/[;{]\s*inset\s*:/,'inset'],[/aspect-ratio/,'aspect-ratio'],[/:is\(|:where\(|:has\(|:focus-visible/,'selettori nuovi'],[/position:\s*sticky/,'sticky'],[/#[0-9a-f]{8}\b|#[0-9a-f]{4}\b(?=[;\s})])/i,'colori con trasparenza #rrggbbaa'],[/object-fit:\s*(?!contain|cover)/,'object-fit'],[/place-(items|content)/,'place-items'],[/@supports[^{]*not/,'@supports not'],[/backdrop-filter/,'backdrop-filter'],[/conic-gradient/,'conic-gradient'],[/overflow:\s*clip/,'overflow:clip'],[/\d(dvh|svh|lvh)\b/,'dvh']].forEach(k=>{const m=css.match(k[0]);t.ok(!m,'styles.css: '+k[1]+(m?' («'+css.substr(Math.max(0,m.index-30),70).replace(/\s+/g,' ')+'»)':''));});
const need=(prop,re)=>{(css.match(/\{[^{}]*\}/g)||[]).forEach(b=>{if(re.test(b)&&b.indexOf('-webkit-'+prop)<0)t.ok(false,'styles.css: manca -webkit-'+prop+' in '+b.slice(0,90));});};
need('animation',/[;{]\s*animation\s*:/);need('flex',/[;{]\s*flex\s*:/);need('align-items',/[;{]\s*align-items\s*:/);need('justify-content',/[;{]\s*justify-content\s*:/);
// (le animazioni senza prefisso ci sono da Chromium 43: per @keyframes basta la forma standard)
// 6. i polyfill danno gli stessi risultati di un motore moderno
const old=T.load({skip:S.filter(f=>!/polyfills|core/.test(f))}),neu=T.load({modern:true,skip:S.filter(f=>!/polyfills|core/.test(f))});
const run=(x,c)=>{try{return JSON.stringify(require('vm').runInContext(c,x.ctx));}catch(e){return 'errore: '+e.message;}};
['Array.from({length:3},function(_,i){return i*2;})','Array.from("ab🐱c").length>=4','Array.from([1,2,3])','[1,2,3].find(function(v){return v>1;})','[1,2,3].findIndex(function(v){return v>2;})','[0,0,0].fill(7)','[0,0,0,0].fill(1,1,3)','[1,2].includes(2)','"mela".includes("el")','"7".padStart(3,"0")','[[1],[2,3]].flat()','[1,2].flatMap(function(x){return [x,x];})','Object.assign({a:1},{b:2},null,{a:3})','Object.entries({a:1,b:2})','Object.values({a:1,b:2})','Object.fromEntries([["a",1]])','"a-b-a".replaceAll("a","c")','LogicLand.range(4,2)','LogicLand.uniq([1,1,2])','LogicLand.sum([1,2,3])']
  .forEach(c=>{const a=run(old,c),b=run(neu,c);t.ok(a===b&&!/errore/.test(a),'risultato diverso sul motore vecchio: '+c+' → '+a+' invece di '+b);});
t.end('Manifest API 23, JavaScript ES5, CSS e polyfill a posto.');
