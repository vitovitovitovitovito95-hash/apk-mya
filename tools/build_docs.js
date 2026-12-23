// node tools/build_docs.js — scrive docs/LIVELLI.md: che cosa cambia in ognuno dei 495 livelli, letto dagli stessi dati dell'app.
const fs=require('fs'),path=require('path'),{NS}=require('../tests/load.js').load();
const W={math:'Numeri',logic:'Logica',brain:'Mente',visual:'Figure',english:'English',spanish:'Español',arcade:'Abilità'},o=[];
o.push('# I 495 livelli di LogicLand Kids '+NS.APP_VERSION.replace(/\.0$/,''),'','File generato da `node tools/build_docs.js`: non modificarlo a mano.','',
  '**Difficoltà** va da 1 a 100: 100 è il livello 15 dello stesso gioco. I test controllano che ogni livello sia più difficile di quello prima, con passi regolari.','',
  '## Quando si aprono i giochi','','Le stelle di tutti i giochi si sommano. In ogni gioco il livello 6 si apre con '+NS.GATES[6]+' stelle di quel gioco e l’11 con '+NS.GATES[11]+'. I livelli 5, 10 e 15 sono sfide e danno una medaglia.','','| Stelle | Gioco |','|---:|---|');
const G=id=>NS.GAMES.filter(g=>g.id===id)[0],at=NS.GAME_ORDER.map(id=>[NS.UNLOCK_AT[id]||0,G(id)]).sort((a,b)=>a[0]-b[0]);
o.push('| 0 | '+at.filter(x=>!x[0]).map(x=>x[1].name).join(', ')+' |');at.filter(x=>x[0]).forEach(x=>o.push('| '+x[0]+' | '+x[1].name+' |'));
NS.GAME_ORDER.forEach(id=>{
  const g=G(id),play=!!g.play;o.push('','## '+g.name,'',g.desc+' *('+W[g.world]+')*','','| Livello | Che cosa cambia | '+(play?'Obiettivo':'Domande | Secondi')+' | Difficoltà |','|---:|---|'+(play?'---|':'---:|---:|')+'---:|');
  NS.LEVELS[id].forEach((r,i)=>o.push('| '+(i+1)+(NS.BOSS[i+1]?' 🏅':'')+' | '+r.t+' | '+(play?r.goal||'':NS.countFor(id,i+1)+(r.units?' '+r.units:'')+' | '+(r.s?Math.round(r.s):'—'))+' | '+r.diff+' |'));
});
fs.writeFileSync(path.join(__dirname,'../docs/LIVELLI.md'),o.join('\n')+'\n');console.log('docs/LIVELLI.md:',NS.GAME_ORDER.length,'giochi');
