'use strict';
/* Carica in Node gli stessi file JavaScript che finiscono negli APK e sull'iPhone (app/js), nell'ordine di app/index.html.
   Di serie toglie dal motore tutte le funzioni nate dopo Android 6.0.1 (Chromium 44): così i test girano come sul tablet Asus,
   con i nostri polyfill al posto delle funzioni che mancano. load({modern:true}) lascia invece il motore moderno (S24, iPhone). */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.resolve(__dirname,'..'),APP=path.join(ROOT,'app');
const read=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
const scripts=()=>(read('app/index.html').match(/<script src="js\/[^"]+"/g)||[]).map(s=>s.replace(/^.*js\//,'').replace(/"$/,''));
// funzioni che il motore di Android 6 non ha
const MISSING=[
  ['Array','from of fromAsync'],['Array.prototype','fill find findIndex findLast findLastIndex includes copyWithin flat flatMap at values toSorted toReversed toSpliced with group groupToMap'],
  ['String.prototype','padStart padEnd trimStart trimEnd matchAll replaceAll at isWellFormed toWellFormed'],['Object','assign entries values fromEntries getOwnPropertyDescriptors hasOwn groupBy'],
  ['Promise','allSettled any try withResolvers'],['Promise.prototype','finally'],['globalThis','Reflect Proxy BigInt queueMicrotask structuredClone SharedArrayBuffer Atomics WeakRef FinalizationRegistry AggregateError Iterator globalThis']
];
function load(opt){
  opt=opt||{};const mem={},timers=[];
  const box={
    console:console,setTimeout:(f,ms)=>{timers.push([f,ms]);return timers.length;},clearTimeout(){},setInterval(){return 0;},clearInterval(){},
    btoa:s=>Buffer.from(s,'binary').toString('base64'),atob:s=>Buffer.from(s,'base64').toString('binary'),
    localStorage:{getItem:k=>Object.prototype.hasOwnProperty.call(mem,k)?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v);},removeItem:k=>{delete mem[k];}},
    navigator:{userAgent:'test'},innerWidth:384,innerHeight:832
  };
  box.document={hidden:false,addEventListener(){},getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({style:{},setAttribute(){},appendChild(){}})};
  box.addEventListener=()=>{};box.window=box;Object.assign(box,opt.globals||{});
  const ctx=vm.createContext(box);
  if(!opt.modern)vm.runInContext(MISSING.map(m=>m[1].split(' ').map(k=>'delete '+m[0]+'['+JSON.stringify(k)+'];').join('')).join('\n'),ctx);
  const files=scripts().filter(f=>f!=='app.js'&&!(opt.skip||[]).some(s=>s===f));
  files.forEach(f=>vm.runInContext(fs.readFileSync(path.join(APP,'js',f),'utf8'),ctx,{filename:'app/js/'+f}));
  return {NS:box.LogicLand,ctx:ctx,box:box,mem:mem,timers:timers,files:files};
}
// raccoglie gli errori: un test elenca tutto quello che non va, non solo il primo problema
function report(name){
  const bad={};let n=0;
  return {
    ok(c,msg){n++;if(!c)bad[msg]=(bad[msg]||0)+1;return !!c;},
    end(done){const k=Object.keys(bad);if(k.length){console.error('NO  '+name+': '+k.length+' problemi');k.slice(0,40).forEach(m=>console.error('   - '+m+(bad[m]>1?' ('+bad[m]+' volte)':'')));process.exit(1);}console.log('OK  '+name+': '+n+' controlli. '+(done||''));}
  };
}
module.exports={load:load,report:report,read:read,scripts:scripts,ROOT:ROOT,APP:APP};
