'use strict';
/* Esegue tutti i test, più d'uno alla volta.   node tests/run.js [nomi…]     es. node tests/run.js levels audio */
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os');
const want=process.argv.slice(2),all=fs.readdirSync(__dirname).filter(f=>/_test\.js$/.test(f)&&(!want.length||want.some(w=>f.indexOf(w)===0))),args={'questions_test.js':['','30']},T0=Date.now();
// i più lunghi per primi, così i processori lavorano sempre
const slow=['boards_test.js','questions_test.js','audio_test.js','action_test.js'];all.sort((a,b)=>(slow.indexOf(b)>=0)-(slow.indexOf(a)>=0));let bad=0,on=0,i=0;
(function next(){
  while(on<Math.max(2,os.cpus().length-1)&&i<all.length){
    const f=all[i++];on++;let out='';const p=spawn(process.execPath,[path.join(__dirname,f)].concat(args[f]||[])),t0=Date.now();p.stdout.on('data',d=>{out+=d;});p.stderr.on('data',d=>{out+=d;});
    p.on('close',c=>{on--;if(c)bad++;process.stdout.write((c?'✗ ':'✓ ')+f+'  '+((Date.now()-t0)/1000).toFixed(1)+' s\n'+out.trim().split('\n').map(l=>'    '+l).join('\n')+'\n');next();});
  }
  if(!on&&i>=all.length){console.log(bad?'\n'+bad+' test non riusciti su '+all.length:'\nTutti i '+all.length+' test riusciti in '+((Date.now()-T0)/1000).toFixed(0)+' s');process.exitCode=bad?1:0;}
})();
