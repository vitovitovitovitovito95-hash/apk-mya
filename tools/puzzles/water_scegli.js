// node tools/puzzles/water_scegli.js LIVELLO CANDIDATI [quanti] — sceglie gli schemi di Water Sort facendoli giocare a quattro bambini simulati.
// Chi versa a caso deve perdere quasi sempre, chi ragiona deve farcela quasi sempre, chi è di media bravura deve vincere sempre meno
// salendo di livello. I bambini vedono solo gli strati scoperti e giocano con le regole dell'app: 3 vite, limite di versamenti, ritorno indietro.
const fs=require('fs'),{NS}=require('../../tests/load.js').load();
// per ogni livello: vittorie volute su 100 per il bambino medio, minimo per quello attento, massimo per chi versa a caso
const WANT=[[96,95,99],[94,95,50],[91,94,42],[79,94,22],[75,94,16],[65,88,18],[63,88,15],[63,92,16],[58,80,14],[53,90,10],[47,84,8],[42,74,9],[37,78,6],[31,72,5],[26,68,4]];
const l=+process.argv[2],file=process.argv[3],many=+process.argv[4]||10,r=NS.LEVELS[55][l-1],N=60,K=1.4,X=.6;
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t;}return a;};
const plain=Object.assign({},r,{h:0});
const greedy=G=>{const m=G.moves();let best=[],bv=-1e9;m.forEach(z=>{const s=G.t[z[0]],d=G.t[z[1]],c=s[s.length-1],hid=G.hid[z[0]];let k=0;while(k<s.length-hid&&s[s.length-1-k]===c)k++;const room=G.cap[z[1]]-d.length,mv=Math.min(k,room);let v=0;if(d){v+=4+mv;if(d.length+mv===G.cap[z[1]]&&!G.run(d+c.repeat(mv)))v+=6;if(k<=room)v+=2;if(k===s.length)v+=3;}else{v+=k<=room?0:-3;if(k===s.length-1)v+=.5;}
  if(v>bv+1e-9){bv=v;best=[z];}else if(Math.abs(v-bv)<1e-9)best.push(z);});return pick(best);};
// il bambino attento conta i colori: immagina una sistemazione possibile degli strati nascosti e fa un piano
function planner(str,nodes){
  const H=NS.water(plain,str);let plan=null,last='';
  return G=>{
    const vis=G.t.map((s,i)=>s.slice(G.hid[i])).join('.')+'|'+G.hid.join('');
    if(plan&&plan.length&&last===G.hid.join('')){const z=plan.shift();if(G.can(z[0],z[1]))return z;}
    const cnt={};for(let i=0;i<r.n;i++)cnt['abcdefghijk'[i]]=r.c;G.t.forEach((s,i)=>{for(let q=G.hid[i];q<s.length;q++)cnt[s[q]]--;});
    for(let tr=0;tr<3;tr++){const bag=[];Object.keys(cnt).forEach(c=>{for(let i=0;i<cnt[c];i++)bag.push(c);});shuf(bag);
      H.t=G.t.map((s,i)=>{let o='';for(let q=0;q<s.length;q++)o+=q<G.hid[i]?bag.pop():s[q];return o;});const s=H.solve(nodes);if(s&&s.length){plan=s.slice(1);last=G.hid.join('');return s[0];}}
    plan=null;return greedy(G);
  };
}
function game(it,make,slip){
  let lives=3;const G=NS.water(r,it.s),b=it.m,mv=make(it.s);let lim=Math.ceil(b*K-1e-9)+2,p=0;const hist=[];let stuck=0,over=0;
  while(!G.won()){
    if(!G.moves().length){stuck++;if(--lives<=0)return [0,stuck,over,p];while(hist.length){const h=hist.pop();G.t=h.t;G.hid=h.hid;p--;if(G.solve(2500))break;}mv.reset&&mv.reset();continue;}
    const z=Math.random()<slip?pick(G.moves()):mv(G);hist.push({t:G.t.slice(),hid:G.hid.slice()});G.pour(z[0],z[1]);p++;
    if(G.won())break;if(!G.moves().length)continue;if(p>=lim){over++;lim+=Math.ceil(b*X);if(--lives<=0)return [0,stuck,over,p];}
  }
  return [1,stuck,over,p];
}
const W=[['caso',()=>G=>pick(G.moves()),0],['goloso',()=>greedy,.1],['medio',s=>{const a=planner(s,60);return G=>Math.random()<.7?a(G):greedy(G);},.08],['attento',s=>planner(s,220),.03]];
const play=(it,w,n)=>{let k=0;for(let i=0;i<n;i++)k+=game(it,w[1],w[2])[0];return k/n*100;};
const all=fs.readFileSync(file,'utf8').trim().split('\n').filter(Boolean).map(x=>{const q=x.split(' ');return {m:+q[0],s:q[2]};});
const [MED,ATT,CAS]=WANT[l-1],test=(o,n)=>{o.cas=play(o,W[0],n);o.gol=play(o,W[1],n);o.med=play(o,W[2],n);o.att=play(o,W[3],n);o.off=Math.abs(o.med-MED)+Math.max(0,ATT-o.att)*2+Math.max(0,o.cas-CAS)*2;};
// prima una passata veloce, poi quella precisa sui migliori
all.forEach(o=>test(o,14));all.sort((a,b)=>a.off-b.off);const top=all.slice(0,many*2+2);top.forEach(o=>test(o,N));top.sort((a,b)=>a.off-b.off);const best=top.slice(0,many);
console.log(best.map(o=>o.m+' '+o.s).join('\n'));const avg=k=>Math.round(NS.sum(best.map(o=>o[k]))/best.length);
console.error('livello '+l+': '+best.length+' schemi su '+all.length+' · vittorie: a caso '+avg('cas')+'%, frettoloso '+avg('gol')+'%, medio '+avg('med')+'%, attento '+avg('att')+'%');
