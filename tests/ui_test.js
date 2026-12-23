'use strict';
/* Controlli sui file dell'app, senza aprire un browser (le schermate vere le provano gli attrezzi in tools/qa):
   file presenti, nessuna dipendenza da internet, figure al posto delle emoji del telefono, stili che non si pestano i piedi, versione uguale ovunque. */
const fs=require('fs'),path=require('path'),crypto=require('crypto'),T=require('./load.js'),NS=T.load().NS,t=T.report('interfaccia'),read=T.read,has=f=>fs.existsSync(path.join(T.ROOT,f));
const html=read('app/index.html'),css=read('app/css/styles.css').replace(/\/\*[\s\S]*?\*\//g,''),S=T.scripts(),code={};S.forEach(f=>{code[f]=read('app/js/'+f);});

// 1. tutto quello che la pagina chiama esiste
(html.match(/(?:src|href)="([^"]+)"/g)||[]).map(x=>x.replace(/^\w+="|"$/g,'')).forEach(f=>t.ok(has('app/'+f),'index.html chiama un file che non c’è: '+f));
(css.match(/url\(([^)]+)\)/g)||[]).map(x=>x.slice(4,-1).replace(/["']/g,'')).filter(u=>u.indexOf('data:')!==0).forEach(u=>t.ok(has(path.join('app/css',u)),'styles.css chiama un file che non c’è: '+u));
const man=JSON.parse(read('app/manifest.webmanifest'));man.icons.forEach(i=>t.ok(has('app/'+i.src),'icona mancante '+i.src));

// 2. niente internet, pubblicità o finestre di sistema (sul tablet bloccherebbero il gioco)
S.forEach(f=>{
  const c=code[f];(c.match(/https?:\/\/[^\s'"<>)]+/g)||[]).forEach(u=>t.ok(/^http:\/\/www\.w3\.org\//.test(u),f+': indirizzo internet '+u));
  t.ok(!/(^|[^\w.$])(alert|confirm|prompt)\s*\(/.test(c),f+': usa una finestra di sistema');t.ok(!/\beval\(|new Function\(/.test(c),f+': codice creato al volo');
  if(f!=='polyfills.js')t.ok(!/console\.(log|debug)\(/.test(c),f+': scritte di prova dimenticate');t.ok(!/TODO|FIXME|XXX/.test(c),f+': lavoro lasciato a metà');
});

// 3. ogni emoji usata ha la sua figura 3D (altrimenti ogni dispositivo ne mostrerebbe una diversa) e nessuna figura è inutile
const files=fs.readdirSync(path.join(T.APP,'emoji')).map(f=>f.replace('.webp','')),index=Object.keys(NS.EMOJI);t.ok(files.sort().join()===index.sort().join(),'l’elenco delle figure non corrisponde alla cartella app/emoji');
const used={},RANGE='☀➿⬀⯿⌀⏿▪◾〰〽'; // estremi degli intervalli scritti in art.js per riconoscere le emoji
S.filter(f=>['polyfills.js','audio-index.js','emoji-index.js'].indexOf(f)<0).forEach(f=>{
  const c=code[f].replace(/\\u\{?([0-9a-f]{4,5})\}?/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/[<>]/g,' '),out=NS.emojify(c).replace(/<img [^>]*src="emoji\/([^"]+)\.webp"[^>]*>/g,(_,x)=>{used[x]=1;return '';});
  (out.match(/\p{Extended_Pictographic}/gu)||[]).filter(x=>'©®™↔↕↩↪▶◀'.indexOf(x)<0&&(f!=='art.js'||RANGE.indexOf(x)<0)).forEach(x=>t.ok(false,f+': manca la figura per '+x+' (tools/build_emoji.py)'));
});
index.forEach(k=>t.ok(used[k],'figura mai usata: '+k));

// 4. la cornice dell'app e i giochi non usano lo stesso nome di stile
const own=Object.keys(code).filter(f=>/^games-/.test(f)).map(f=>code[f]).join('\n');
const names={};(own.match(/class=\\?"[^"<>]*"/g)||[]).forEach(x=>x.replace(/^class=\\?"|\\?"$/g,'').split(/[\s'+]+/).forEach(c=>{names[c]=1;}));
['port','land','tab','shut','boss','map','mon','mc','bar','lock','won','now'].forEach(c=>t.ok(!names[c],'un gioco usa la classe «'+c+'» della cornice'));
let deep=0;css.split('').forEach(ch=>{if(ch==='{')deep++;if(ch==='}')deep--;if(deep<0)t.ok(false,'styles.css: graffa chiusa di troppo');});t.ok(deep===0,'styles.css: graffa non chiusa');

// 5. che cosa non deve mancare nell'app
const app=code['app.js'];[['Livello successivo','il pulsante «Livello successivo»'],['Backup','il salvataggio con codice'],['Zona genitori','la zona genitori']].forEach(x=>t.ok(app.toLowerCase().indexOf(x[0].toLowerCase())>=0,'manca '+x[1]));
t.ok(NS.LIVES===undefined||NS.LIVES===3,'3 vite');

// 6. versione uguale in app, APK e documenti
const v=NS.APP_VERSION,p=v.split('.').map(Number),short=p[0]+'.'+p[1]; // build_apk.py legge la versione da core.js
t.ok(read('android/native_app/src/main/res/values/strings.xml').indexOf('>LogicLand v'+p[0]+(p[1]?'.'+p[1]:'')+'<')>0,'strings.xml: il nome sotto l’icona non dice la versione '+short);
[['README.md',short],['CHANGELOG.md',short],['CURRENT_STATUS.md',short],['CLAUDE_HANDOFF.md',short]].forEach(x=>t.ok(read(x[0]).slice(0,1500).indexOf(x[1])>=0,x[0]+': non parla della versione '+short));

// 7. la memoria offline dell'iPhone è stata rigenerata dopo l'ultima modifica (python3 tools/build_pwa.py)
const list=[];(function walk(d){fs.readdirSync(path.join(T.APP,d)).forEach(f=>{const r=d?d+'/'+f:f;if(fs.statSync(path.join(T.APP,r)).isDirectory())walk(r);else if(f!=='sw.js')list.push(r);});})('');
const by=(a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b)),core=list.filter(f=>f.indexOf('audio/')!==0).sort(by),h=crypto.createHash('sha256');core.forEach(f=>{h.update(f);h.update(fs.readFileSync(path.join(T.APP,f)));});
const sw=read('app/sw.js');t.ok(sw.indexOf("CORE='logicland-"+h.digest('hex').slice(0,12)+"'")>0,'app/sw.js non è aggiornato: eseguire python3 tools/build_pwa.py');list.forEach(f=>t.ok(sw.indexOf('"./'+f+'"')>0,'app/sw.js non salva '+f));
try{new (require('vm').Script)(sw,{filename:'sw.js'});}catch(e){t.ok(false,'sw.js: '+e.message);}

t.end(list.length+' file, '+index.length+' figure, versione '+v+'.');
