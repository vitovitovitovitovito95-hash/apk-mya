// node tools/puzzles/tetris.js [livelli] — sceglie gli schemi di Tetris: pietre, gemme e ordine dei pezzi di un livello nascono da un numero.
// Ogni schema è giocato dall'aiuto dell'app (due pezzi alla volta), da un giocatore che guarda un pezzo solo e da uno distratto.
// Si tengono solo gli schemi che chiedono al primo un numero di pezzi nella fascia del livello, che nessuno vince per fortuna
// con pochi pezzi e in cui anche gli altri due arrivano in fondo. Le righe stampate vanno copiate in NS.TETRIS, in src/js/games-action.js.
const {NS}=require('../../tests/load.js').load(),MANY=24;
// pezzi che servono a un giocatore bravo: dal minimo al massimo
const FASCIA={4:[8,11],5:[13,18],7:[13,18],9:[20,26],10:[25,31],12:[28,36],14:[32,43],15:[33,43]};
let s=20261223;const casuale=()=>{s=s*16807%2147483647;return s/2147483647;};
function gioca(r,seme,due,distratto){
  const G=NS.tetris(r,seme);let torri=0,n=0;G.spawn();
  while(!G.won()&&n++<200){
    const b=G.best(due);
    if(b){
      if(casuale()<distratto){let k=Math.floor(casuale()*4);while(k--)G.turn();let d=Math.floor(casuale()*r.c)-G.piece.x;while(d&&G.move(d>0?1:-1))d+=d>0?-1:1;while(G.down());}
      else{G.piece.m=b.m;G.piece.x=b.x;G.piece.y=b.y;}
      G.clear(G.lock());G.rise();
    }
    if(!b||!G.spawn()){torri++;G.wipe();G.spawn();}
  }
  return {n:G.won()?G.used:999,torri:torri};
}
module.exports={gioca,FASCIA};
if(require.main===module)(process.argv[2]||Object.keys(FASCIA).join(',')).split(',').map(Number).forEach(l=>{
  const r=NS.LEVELS[51][l-1],f=FASCIA[l],ok=[],tetto=f[1]*2.6;let seme=0,visti=0;
  while(ok.length<MANY&&seme<20000){
    seme++;const a=gioca(r,seme,true,0);if(a.n<f[0]||a.n>f[1]||a.torri)continue;visti++;
    const b=gioca(r,seme,false,0);if(b.n<f[0]*.7||b.n>tetto||b.torri)continue;
    const c=[0,1,2,3].map(()=>gioca(r,seme,true,.12));if(c.some(x=>x.n<f[0]*.7||x.torri>1)||c.filter(x=>x.n<=tetto).length<3)continue;
    ok.push(seme);
  }
  console.log('    '+l+':['+ok.join(',')+'],');console.error('L'+l+': '+ok.length+' schemi buoni su '+seme+' provati ('+visti+' nella fascia)');
});
