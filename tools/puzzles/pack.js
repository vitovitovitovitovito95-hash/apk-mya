// node tools/puzzles/pack.js CARTELLA — riunisce gli schemi generati (ub/, dt/, wt/) in src/js/puzzle-data.js
const fs=require('fs'),path=require('path'),dir=process.argv[2],read=(d,f)=>fs.readFileSync(path.join(dir,d,f),'utf8').trim().split('\n').filter(Boolean);
const files=d=>fs.readdirSync(path.join(dir,d)).filter(f=>/\.txt$/.test(f)).sort((a,b)=>parseInt(a,10)-parseInt(b,10)||(a<b?-1:1));
const ub={},dt={},wt={};
// Unlock Me: chiave = mosse minime + s (pietre) + g (cancello)
files('ub').forEach(f=>{const m=f.match(/^(\d+)-(\d)-(\d)/);ub[m[1]+(+m[2]?'s':'')+(+m[3]?'g':'')]=read('ub',f).map(l=>l.split(' ')[2]);});
// Connect the Dots e Water Sort: un gruppo per livello; il primo numero è lo sforzo (dots) o i versamenti della soluzione (water)
files('dt').forEach(f=>{dt[f.replace('.txt','')]=read('dt',f).map(l=>{const i=l.indexOf(' ');return [+l.slice(0,i),l.slice(i+1)];}).sort((a,b)=>a[0]-b[0]);});
files('wt').forEach(f=>{wt[parseInt(f,10)]=read('wt',f).map(l=>{const i=l.indexOf(' ');return [+l.slice(0,i),l.slice(i+1)];}).sort((a,b)=>a[0]-b[0]);});
const show=(o,row)=>'{\n'+Object.keys(o).map(k=>'    '+(/^\d+$/.test(k)?k:"'"+k+"'")+':['+o[k].map(row).join(',')+']').join(',\n')+'\n  }';
const q=s=>"'"+s+"'";
fs.writeFileSync(path.join(__dirname,'../../src/js/puzzle-data.js'),`'use strict';
/* v10 — Schemi di Unlock Me, Connect the Dots e Water Sort. File generato da tools/puzzles (non modificare a mano).
   Ogni schema è stato risolto dal computer: tests/puzzles_test.js ricontrolla soluzione e mosse minime. */
(function(NS){
  // 6x6, A = blocco rosso, # = pietra; "|F17" = blocco d'oro F e pulsante nella casella 17. La chiave è il numero minimo di mosse.
  NS.UNBLOCK=${show(ub,q)};
  // [sforzo, soluzione]: una lettera per casella, # = buco; "31e" = sul ponte della casella 31 passa anche la strada e (in verticale).
  NS.DOTS=${show(dt,x=>'['+x[0]+','+q(x[1])+']')};
  // [versamenti della soluzione, provette dal fondo alla cima]
  NS.WATER=${show(wt,x=>'['+x[0]+','+q(x[1])+']')};
})(window.LogicLand);
`);
console.log('schemi:',Object.keys(ub).map(k=>k+':'+ub[k].length).join(' '),'|',Object.keys(dt).map(k=>k+':'+dt[k].length+'('+dt[k][0][0]+'-'+dt[k][dt[k].length-1][0]+')').join(' '),'|',Object.keys(wt).map(k=>k+':'+wt[k].length).join(' '),fs.statSync(path.join(__dirname,'../../src/js/puzzle-data.js')).size+' byte');
