'use strict';
/* v10 — Villaggio inglese e isola spagnola: parole (16 e 60) e scrittura, frasi, ascolto (34 e 61).
   Le parole tornano quando servono: prima quelle sbagliate o da ripassare, poi quelle nuove della fascia.
   Carico = tipo di esercizio + fascia di parole (1-8) + risposte possibili. */
(function(NS){
  const rnd=NS.rnd,pick=NS.pick,sh=NS.shuffle,E=NS.E,R=NS.range,bagPick=NS.bagPick,esc=NS.escapeHtml;
  const L={en:{code:'en-GB',words:()=>NS.WORDS,txt:w=>w.en,bare:w=>w.en,sent:()=>NS.SENTENCES,name:'inglese'},es:{code:'es-ES',words:()=>NS.WORDS_ES,txt:w=>w.es,bare:w=>NS.esBare(w),sent:()=>NS.SENTENCES_ES,name:'spagnolo'}};
  const byEn={};NS.WORDS.forEach(w=>{byEn[w.en]=w;});
  // parole il cui disegno da solo non basta: sotto la figura compare anche l'italiano
  const VAGUE=' table lunch dinner breakfast city village family parents cousin library lesson classroom homework question answer weather today yesterday tomorrow morning afternoon evening weekend coat jacket park garden living_room kitchen bathroom carry choose finish gold silver forest teacher eat walk run vegetables shoulder arm finger notebook scared worried excited tired hungry angry window ticket river museum bottle sandwich pen eagle '.split(' ');
  const vague=w=>VAGUE.indexOf(w.en.replace(/ /g,'_'))>=0;
  const TWIN=[['coat','jacket'],['school','classroom'],['library','lesson'],['park','tree'],['eat','dinner'],['tree','forest'],['yesterday','today'],['yesterday','tomorrow'],['today','tomorrow'],['tomorrow','morning'],['mother','teacher'],['cloud','weather'],['rain','weather'],['morning','evening'],['afternoon','evening'],['morning','afternoon'],['parents','family'],['breakfast','lunch'],['lunch','dinner'],['breakfast','dinner'],['book','notebook'],['orange','yellow'],['gold','yellow'],['silver','grey'],['pen','pencil'],['white','silver'],['mother','grandmother'],['baby','brother'],['cousin','brother'],['garden','flower'],['hand','shoulder'],['hand','finger'],['run','walk'],['city','village']];
  const clash=(a,b)=>a.emoji===b.emoji||TWIN.some(t=>t.indexOf(a.en)>=0&&t.indexOf(b.en)>=0);

  /* Scelta della parola: ripasso prima di tutto, poi parole nuove della fascia, mai due volte nello stesso livello. */
  function word(cx,lang,band,test){
    const M=cx.mem;M.used=M.used||[];const now=Date.now(),all=L[lang].words().filter(w=>w.lvl<=band&&(!test||test(w)));let pool=all.filter(w=>M.used.indexOf(w.en)<0);if(!pool.length){M.used=[];pool=all;}
    const score=w=>{const s=NS.wordStats(cx.state,lang==='es'?'es:'+w.en:w.en),seen=s.correct+s.wrong;return (seen&&s.box<=2&&s.due<=now?3:0)+(seen&&s.due<=now?1.2:0)+(!seen?1.4:0)+(w.lvl>=band-1?1.3:0)+Math.random()*2.2;};
    const best=pool.map(w=>[score(w),w]).sort((a,b)=>b[0]-a[0])[0][1];M.used.push(best.en);return best;
  }
  function others(lang,w,n,near,band,test){
    const ok=x=>x.en!==w.en&&!clash(x,w)&&(!test||test(x)),all=L[lang].words().filter(x=>ok(x)&&x.lvl<=Math.max(band,3)),same=sh(all.filter(x=>x.cat===w.cat)),far=sh(all.filter(x=>x.cat!==w.cat)),o=[];
    (near?same.concat(far):far.concat(same)).forEach(x=>{if(o.length<n&&!o.some(y=>clash(x,y)))o.push(x);});return o;
  }
  // distanza tra parole scritte (per scegliere quelle che si confondono all'ascolto)
  function dist(a,b){const d=R(a.length+1).map(i=>[i]);for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[a.length][b.length];}
  const pic=w=>/^\d+$/.test(w.emoji)?'<b class="txn">'+w.emoji+'</b>':E(w.emoji);
  const picOf=(w,cap)=>'<span class="pw">'+pic(w)+(cap?'<small>'+esc(w.it)+'</small>':'')+'</span>',big=(w,cap)=>'<div class="wpic">'+pic(w)+(cap?'<small>'+esc(w.it)+'</small>':'')+'</div>';
  const FL={en:'<rect width="36" height="24" fill="#22408f"/><path d="M0 0l36 24M36 0L0 24" stroke="#fff" stroke-width="5"/><path d="M0 0l36 24M36 0L0 24" stroke="#e0364a" stroke-width="2"/><path d="M18 0v24M0 12h36" stroke="#fff" stroke-width="8"/><path d="M18 0v24M0 12h36" stroke="#e0364a" stroke-width="4.6"/>',es:'<rect width="36" height="24" fill="#d92b3a"/><rect y="6" width="36" height="12" fill="#ffcf2e"/><rect x="8" y="9" width="5" height="6" rx="1.4" fill="#b8562a"/>',it:'<rect width="36" height="24" fill="#fff"/><rect width="12" height="24" fill="#1c9a55"/><rect x="24" width="12" height="24" fill="#d92b3a"/>'};
  const flag=l=>'<svg class="flag" viewBox="0 0 36 24">'+FL[l]+'</svg>';
  const label=(t,lang)=>'<div class="wtag l-'+lang+'">'+flag(lang)+esc(t)+'</div>',muted=cx=>cx.state.settings.sound===false;
  /* Gli amici del villaggio: uno diverso a ogni domanda dice la frase in un fumetto e fa festa quando la risposta è giusta. */
  const PALS=['🐻','🦁','🐼','🐯','🐸','🐰','🐨','🐷','🐵','🐧','🦄','🐶','🐱','🐮'];
  const pal=cx=>{const M=cx.mem;if(!M.pals||!M.pals.length)M.pals=sh(PALS);return '<span class="pal">'+E(M.pals.pop())+'</span>';};
  const talk=(cx,inner,cls,side)=>'<div class="tlk"><div class="sbox '+(cls||'')+'">'+inner+'</div><div class="palR">'+pal(cx)+(side||'')+'</div></div>',hear=(cx,t,code,more)=>'<div class="tlk snd"><div class="palR">'+pal(cx)+'<div class="sbox">'+NS.listenBtns(t,code,true)+(more||'')+'</div></div></div>';
  const cheer=root=>{const p=root.querySelector('.pal');if(p)NS.fx.replay(p,'joy');};
  const CAT={animals:'un animale',food:'una cosa da mangiare o bere',colors:'un colore',nature:'una cosa della natura',home:'una cosa di casa',school:'una cosa di scuola',family:'una persona di famiglia',numbers:'un numero',body:'una parte del corpo',clothes:'un vestito',actions:'un’azione',feelings:'un’emozione',places:'un luogo',time:'una parola del tempo',transport:'un mezzo di trasporto'};

  const Q={
    // parola (scritta e letta) → figura
    w2p(cx,lang,r,w){const o=[w].concat(others(lang,w,r.o-1,r.near,r.b)),cap=o.some(vague),t=L[lang].txt(w);return {ask:'Tocca la figura giusta',vis:label(t,lang)+NS.listenBtns(t,L[lang].code),opts:sh(o).map(x=>({v:x.en,h:picOf(x,cap)})),okind:'pic wp',ans:w.en,word:w,lang:lang,speak:[t,L[lang].code],why:'<b>'+esc(t)+'</b> vuol dire '+esc(w.it)+' '+w.emoji+'.',grow:false};},
    // figura → parola
    p2w(cx,lang,r,w){const o=[w].concat(others(lang,w,r.o-1,r.near,r.b)),t=L[lang].txt(w);return {ask:'Come si dice in '+L[lang].name+'?',vis:big(w,vague(w)),opts:sh(o).map(x=>({v:x.en,h:esc(L[lang].txt(x))})),okind:'txt',cols:r.o===3?1:2,ans:w.en,word:w,lang:lang,sayAfter:[t,L[lang].code],why:w.emoji+' '+esc(w.it)+' si dice <b>'+esc(t)+'</b>.',whyOk:'<b>'+esc(t)+'</b> = '+esc(w.it)};},
    // solo ascolto → figura
    lis(cx,lang,r,w){const o=[w].concat(others(lang,w,r.o-1,r.near,r.b)),cap=o.some(vague),t=L[lang].txt(w);return {ask:'Ascolta e tocca la figura',vis:hear(cx,t,L[lang].code,muted(cx)?label(t,lang):''),opts:sh(o).map(x=>({v:x.en,h:picOf(x,cap)})),okind:'pic wp',ans:w.en,word:w,lang:lang,speak:[t,L[lang].code],why:'Hai sentito <b>'+esc(t)+'</b>: '+esc(w.it)+' '+w.emoji+'.',whyOk:'<b>'+esc(t)+'</b> = '+esc(w.it),grow:false};},
    // solo ascolto → parola scritta tra parole che si somigliano
    lisw(cx,lang,r,w){const t=L[lang].bare(w),o=[w].concat(L[lang].words().filter(x=>x.en!==w.en&&L[lang].bare(x)!==t).map(x=>[dist(t,L[lang].bare(x))+Math.random()*1.4+(x.lvl>r.b?2:0),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).filter((x,i,v)=>v.findIndex(y=>L[lang].bare(y)===L[lang].bare(x))===i).slice(0,r.o-1));return {ask:'Quale parola hai sentito?',vis:hear(cx,t,L[lang].code,muted(cx)?big(w,true):''),opts:sh(o).map(x=>({v:x.en,h:esc(L[lang].bare(x))})),okind:'txt',cols:2,ans:w.en,word:w,lang:lang,speak:[t,L[lang].code],why:'Hai sentito <b>'+esc(t)+'</b>: '+esc(w.it)+' '+w.emoji+'.',whyOk:w.emoji+' '+esc(w.it),grow:false};},
    tf(cx,lang,r,w){const yes=rnd(0,1),x=yes?w:others(lang,w,1,r.near,r.b)[0],t=L[lang].txt(x);return {ask:'La parola è giusta?',vis:big(w,vague(w))+label(t,lang),opts:[{v:'si',h:NS.icon.ok+' Giusta'},{v:'no',h:NS.icon.close+' Sbagliata'}],okind:'yn',cols:2,cut:false,ans:yes?'si':'no',word:w,lang:lang,speak:[t,L[lang].code],why:w.emoji+' '+esc(w.it)+' si dice <b>'+esc(L[lang].txt(w))+'</b>'+(yes?'.':', <b>'+esc(t)+'</b> vuol dire '+esc(x.it)+'.')};},
    // quale parola non c'entra: tre dello stesso gruppo e una no
    odd(cx,lang,r){
      const g={};L[lang].words().filter(w=>w.lvl<=r.b&&w.cat!=='time').forEach(w=>{(g[w.cat]=g[w.cat]||[]).push(w);});const ks=Object.keys(g).filter(k=>g[k].length>=r.o),k=bagPick(cx.mem,'cat',ks),far={food:['animals'],animals:['food'],home:['school','places','clothes','nature'],school:['home','places','actions'],places:['home','school','nature','transport'],nature:['places','colors','home','food','animals'],body:['family','feelings'],family:['body'],actions:['home','school','feelings'],feelings:['body','actions']}[k]||[],cand=L[lang].words().filter(w=>w.lvl<=r.b&&w.cat!==k&&w.cat!=='time'&&far.indexOf(w.cat)<0),x=pick(cand),o=sh(g[k]).slice(0,r.o-1).concat(x);
      return {ask:'Quale NON è '+CAT[k]+'?',vis:'<div class="qmk">'+E('🔎')+'</div>',opts:sh(o).map(w=>({v:w.en,h:esc(L[lang].txt(w))})),okind:'txt',cols:2,ans:x.en,word:x,lang:lang,sayAfter:[L[lang].txt(x),L[lang].code],why:'<b>'+esc(L[lang].txt(x))+'</b> vuol dire '+esc(x.it)+' '+x.emoji+'.',whyOk:'<b>'+esc(L[lang].txt(x))+'</b> = '+esc(x.it)+' '+x.emoji,grow:false};
    },
    // spagnolo: maschile o femminile
    art(cx,lang,r){const w=word(cx,'es',r.b,x=>/^(el|la|los|las) /.test(x.es)&&!/^el a/.test(x.es)&&!/^el águila/.test(x.es)),a=w.es.split(' ')[0],bare=NS.esBare(w),set=/s$/.test(a)&&a!=='las'||a==='las'||r.b>3?['el','la','los','las']:['el','la'];return {ask:'Quale articolo ci vuole?',vis:big(w,true)+'<div class="wtag l-es">'+flag('es')+'<i class="gapw">?</i> '+esc(bare)+'</div>',opts:set.map(x=>({v:x,h:x})),okind:'txt',cols:2,cut:false,ans:a,word:w,lang:'es',sayAfter:[w.es,'es-ES'],why:'Si dice <b>'+esc(w.es)+'</b>.',whyOk:'<b>'+esc(w.es)+'</b>',grow:false};},
    // indovinelli
    rid(cx,lang,r){
      const x=bagPick(cx.mem,'rid',NS.RIDDLES.filter(q=>byEn[q.a].lvl<=r.b+1)),w=byEn[x.a],t=x[lang],o=[w].concat(others(lang,w,r.o-1+x.x.length,true,r.b,y=>x.x.indexOf(y.en)<0).slice(0,r.o-1));
      return {ask:'Indovinello: che cos’è?',vis:'<div class="ridd">'+E('🦉')+'<p>'+esc(t)+'</p></div>'+NS.listenBtns(t,L[lang].code),opts:sh(o).map(y=>({v:y.en,h:picOf(y,o.some(vague))})),okind:'pic wp',ans:w.en,word:w,lang:lang,speak:[t,L[lang].code],why:'La risposta è <b>'+esc(L[lang].txt(w))+'</b>: '+esc(w.it)+' '+w.emoji+'.',whyOk:'<b>'+esc(L[lang].txt(w))+'</b> = '+esc(w.it),grow:false};
    },
    // ascolta più parole e tocca le figure nello stesso ordine
    two(cx,lang,r){
      const m=r.m||2,a=[];while(a.length<m){const w=word(cx,lang,r.b,x=>!vague(x));if(!a.some(y=>clash(y,w)))a.push(w);}const o=a.concat(others(lang,a[0],r.o,false,r.b,x=>!vague(x)&&!a.some(y=>y.en===x.en||clash(x,y))).slice(0,r.o-m)),list=sh(o),t=a.map(w=>L[lang].txt(w)).join(', '),want=a.map(w=>String(list.indexOf(w)));
      return {ask:'Ascolta '+(m===2?'due':'tre')+' parole e toccale in ordine',vis:hear(cx,t,L[lang].code,muted(cx)?label(t,lang):''),below:NS.cards(list.map(pic),3,'big wl'),speak:[t,L[lang].code],seq:want,ans:want.join(','),why:'Le parole erano <b>'+esc(t)+'</b>: '+a.map(w=>w.emoji).join(' ')+'.',whyOk:a.map(w=>w.emoji+' '+esc(L[lang].txt(w))).join(' · '),words:a,lang:lang,grow:false,
        onTap:function(v,el,api){const st=this;st.k=st.k||0;if(el.classList.contains('right'))return;if(v!==st.seq[st.k]){el.classList.add('wrong');st.seq.forEach(i=>{const n=document.querySelector('[data-tap="'+i+'"]');if(n)n.classList.add('right');});return api.lose({el:el});}
          el.classList.add('right');el.insertAdjacentHTML('beforeend','<i class="ordn">'+(st.k+1)+'</i>');st.k++;if(st.k>=st.seq.length)api.win({el:el});else api.sound('pick');}};
    },
    // abbina figure e parole
    match(cx,lang,r){
      const n=r.p||4,ws=[];let g=0;while(ws.length<n&&g++<200){const w=word(cx,lang,r.b,x=>!vague(x)||r.b>4);if(!ws.some(y=>clash(y,w)))ws.push(w);}const A=sh(ws),B=sh(ws),btn=(w,side,h)=>'<button type="button" class="mt '+side+'" data-tap="'+side+w.id+'">'+h+'</button>';
      return {ask:'Abbina ogni figura alla sua parola',vis:'<div class="mtch"><div>'+A.map(w=>btn(w,'p',pic(w)+(vague(w)?'<small>'+esc(w.it)+'</small>':''))).join('')+'</div><div>'+B.map(w=>btn(w,'w',esc(L[lang].txt(w)))).join('')+'</div></div>',ans:'pairs',ids:ws.map(w=>w.id),why:ws.map(w=>w.emoji+' '+esc(L[lang].txt(w))).join(' · '),words:ws,lang:lang,grow:false,
        onTap:function(v,el,api){
          const st=this,side=v.charAt(0),id=v.slice(1);st.left=st.left===undefined?n:st.left;if(el.classList.contains('right'))return;if(side==='w')NS.speakLine(L[lang].txt(ws.filter(w=>String(w.id)===id)[0]),L[lang].code,false,true);
          if(!st.sel||st.sel.side===side){if(st.sel)st.sel.el.classList.remove('sel');st.sel={side:side,id:id,el:el};el.classList.add('sel');api.sound('pick');return;}
          const s=st.sel;s.el.classList.remove('sel');st.sel=null;
          if(s.id===id){const c='pc'+(n-st.left);[s.el,el].forEach(x=>{x.classList.add('right');x.classList.add(c);});st.left--;if(!st.left)api.win({el:el});else api.sound('good');}
          else{s.el.classList.add('wrong');el.classList.add('wrong');st.words=ws.filter(w=>String(w.id)===id||String(w.id)===s.id);api.lose({el:el});}
        }};
    },
    /* ----- scrivere ----- */
    let(cx,lang,r){
      const w=word(cx,lang,r.b,x=>{const b=L[lang].bare(x);return b.length>=3&&b.length<=8&&!/[ -]/.test(b)&&!/^\d/.test(b);}),b=L[lang].bare(w),m=r.m||1,at=m===1?(r.first?0:rnd(0,b.length-1)):rnd(0,b.length-2),part=b.substr(at,m),AL='abcdefghilmnoprstuvwy',V='aeiou',o=[part];let g=0;
      while(o.length<r.o&&g++<300){let x=m===1?(V.indexOf(part)>=0&&rnd(0,2)?pick(V.split('')):pick(AL.split(''))):(rnd(0,1)?part.charAt(1)+part.charAt(0):pick(AL.split(''))+pick(AL.split('')));if(o.indexOf(x)<0&&!L[lang].words().some(y=>L[lang].bare(y)===b.substr(0,at)+x+b.substr(at+m)))o.push(x);}
      return {ask:m===1?'Quale lettera manca?':'Quali due lettere mancano?',vis:big(w,vague(w))+'<div class="spell">'+b.split('').map((c,i)=>i>=at&&i<at+m?'<b class="gp">_</b>':'<b>'+c+'</b>').join('')+'</div>',opts:sh(o).map(x=>({v:x,h:x})),okind:'txt',cols:o.length===3?3:2,ans:part,word:w,lang:lang,sayAfter:[L[lang].txt(w),L[lang].code],why:'Si scrive <b>'+esc(b)+'</b>: '+esc(w.it)+'.',whyOk:'<b>'+esc(b)+'</b> = '+esc(w.it),grow:false,after:root=>{[].forEach.call(root.querySelectorAll('.gp'),(n,i)=>{n.textContent=part.charAt(i);n.classList.add('fill');});}};
    },
    build(cx,lang,r){
      const w=word(cx,lang,r.b,x=>{const b=L[lang].bare(x);return b.length>=r.len[0]&&b.length<=r.len[1]&&!/[ -]/.test(b)&&!/^\d/.test(b);}),b=L[lang].bare(w),dict=r.dict&&!muted(cx),ex=[];while(ex.length<(r.ex||0)){const c=pick('abcdeghilmnoprstu'.split(''));if(b.indexOf(c)<0&&ex.indexOf(c)<0)ex.push(c);}
      return compose({ask:dict?'Scrivi la parola che senti':'Componi la parola',top:dict?hear(cx,b,L[lang].code):big(w,vague(w)),parts:b.split(''),extra:ex,cls:'lt',word:w,lang:lang,speak:dict?[b,L[lang].code]:null,sayAfter:[L[lang].txt(w),L[lang].code],why:'Si scrive <b>'+esc(b)+'</b>: '+esc(w.it)+' '+w.emoji+'.',whyOk:'<b>'+esc(b)+'</b> = '+esc(w.it)});
    },
    /* ----- frasi ----- */
    gap(cx,lang,r){
      const s=sent(cx,lang,r),w=byEn[s.a],b=L[lang].bare(w),o=[w].concat(others(lang,w,r.o-1,true,Math.max(4,r.b)));
      return {ask:'Completa la frase',vis:talk(cx,'<p class="fo">'+flag(lang)+esc(s.s).replace('___','<i class="gapw">?</i>')+'</p><p class="itx">'+flag('it')+esc(s.it)+'</p>'),opts:sh(o).map(x=>({v:x.en,h:esc(L[lang].bare(x))})),okind:'txt',cols:r.o===3?3:2,ans:w.en,word:w,lang:lang,sayAfter:[s.s.replace('___',b),L[lang].code],why:'<b>'+esc(s.s.replace('___',b).replace(' ?','?'))+'</b>',whyOk:'<b>'+esc(s.s.replace('___',b).replace(' ?','?'))+'</b>',grow:false,after:root=>{const g=root.querySelector('.gapw');if(g){g.textContent=b;g.classList.add('fill');}}};
    },
    ord(cx,lang,r){
      const s=sent(cx,lang,r),w=byEn[s.a],b=L[lang].bare(w),full=s.s.replace('___',b).replace(' ?','?'),end=(full.match(/[.?!]$/)||[''])[0],start=(full.match(/^[¿¡]/)||[''])[0],parts=full.replace(/^[¿¡]/,'').replace(/[.?!]$/,'').split(' '),ex=r.ex?others(lang,w,r.ex,true,r.b).map(x=>L[lang].bare(x)).filter(x=>parts.indexOf(x)<0&&x.indexOf(' ')<0):[],dict=r.dict&&!muted(cx);
      return compose({ask:dict?'Ascolta e ricomponi la frase':'Metti in ordine la frase',top:dict?hear(cx,full,L[lang].code):talk(cx,'<p class="itx big">'+flag('it')+esc(s.it)+'</p>','it'),parts:parts,extra:ex,cls:'wd',end:end,start:start,word:w,lang:lang,speak:dict?[full,L[lang].code]:null,sayAfter:[full,L[lang].code],why:'<b>'+esc(full)+'</b><br>'+esc(s.it),whyOk:'<b>'+esc(full)+'</b>'});
    },
    // frase italiana → quella straniera giusta
    tr(cx,lang,r){
      const s=sent(cx,lang,r),w=byEn[s.a],T=(x,k)=>x.s.replace('___',k).replace(' ?','?'),right=T(s,L[lang].bare(w)),o=[right];others(lang,w,2,true,Math.max(4,r.b)).forEach(x=>{const t=T(s,L[lang].bare(x));if(o.indexOf(t)<0)o.push(t);});sh(L[lang].sent()).forEach(x=>{if(o.length<r.o&&Math.abs(x.s.length-s.s.length)<12){const t=T(x,L[lang].bare(byEn[x.a]));if(o.indexOf(t)<0&&x.it!==s.it)o.push(t);}});
      return {ask:'Come si dice?',vis:talk(cx,'<p class="itx big">'+flag('it')+esc(s.it)+'</p>','it'),opts:sh(o.slice(0,r.o)).map(x=>({v:x,h:esc(x)})),okind:'txt long',cols:1,ans:right,word:w,lang:lang,sayAfter:[right,L[lang].code],why:'<b>'+esc(right)+'</b>',whyOk:'<b>'+esc(right)+'</b>',grow:false};
    },
    // ascolta la frase → significato
    lisS(cx,lang,r){
      const s=sent(cx,lang,r),w=byEn[s.a],full=s.s.replace('___',L[lang].bare(w)).replace(' ?','?'),o=[s.it];sh(L[lang].sent().filter(x=>Math.abs(x.lvl-s.lvl)<=2)).concat(sh(L[lang].sent())).forEach(x=>{if(o.length<r.o&&o.indexOf(x.it)<0)o.push(x.it);});
      return {ask:'Ascolta: che cosa vuol dire?',vis:hear(cx,full,L[lang].code,muted(cx)?'<p class="fo">'+flag(lang)+esc(full)+'</p>':''),opts:sh(o).map(x=>({v:x,h:esc(x)})),okind:'txt long',cols:1,ans:s.it,word:w,lang:lang,speak:[full,L[lang].code],why:'<b>'+esc(full)+'</b><br>'+esc(s.it),whyOk:'<b>'+esc(full)+'</b>',grow:false};
    },
    // botta e risposta
    qa(cx,lang,r){const x=bagPick(cx.mem,'qa',NS.TALKS),t=x[lang];return {ask:'Scegli la risposta giusta',vis:talk(cx,'<p class="fo">'+flag(lang)+esc(t[0])+'</p>'+(r.b<7?'<p class="itx">'+flag('it')+esc(x.it)+'</p>':''),'',NS.listenBtns(t[0],L[lang].code)),opts:sh([t[1]].concat(sh(t[2]).slice(0,r.o-1))).map(v=>({v:v,h:esc(v)})),okind:'txt',cols:r.o>4?2:r.o===4?2:1,ans:t[1],speak:[t[0],L[lang].code],sayAfter:[t[1],L[lang].code],why:'«'+esc(x.it)+'» Si risponde <b>'+esc(t[1])+'</b>',whyOk:'<b>'+esc(t[1])+'</b>',grow:false};}
  };
  function sent(cx,lang,r){const M=cx.mem;M.su=M.su||[];const all=L[lang].sent().filter(s=>s.lvl<=r.sl&&s.lvl>=Math.max(1,r.sl-(r.sp||2)));let p=all.filter(s=>M.su.indexOf(s.it)<0);if(!p.length){M.su=[];p=all;}const s=pick(p);M.su.push(s.it);return s;}
  /* Tessere da mettere in ordine: si toccano per comporre, si ritoccano per toglierle. Si controlla solo quando è completa. */
  function compose(c){
    const n=c.parts.length,tiles=sh(c.parts.concat(c.extra||[])),fix=c.parts.join('\u0001');if(tiles.slice(0,n).join('\u0001')===fix&&n>1){const t=tiles[0];tiles[0]=tiles[n-1];tiles[n-1]=t;}
    const slots='<div class="slots '+c.cls+'">'+(c.start?'<b class="pn">'+c.start+'</b>':'')+R(n).map(i=>'<button type="button" class="slot" data-tap="s'+i+'"></button>').join('')+(c.end?'<b class="pn">'+c.end+'</b>':'')+'</div>';
    return Object.assign({
      ask:c.ask,vis:c.top+slots,below:'<div class="tils '+c.cls+'">'+tiles.map((t,i)=>'<button type="button" class="tile2" data-tap="t'+i+'">'+esc(t)+'</button>').join('')+'</div>',ans:c.parts.join(c.cls==='wd'?' ':''),parts:c.parts,tiles:tiles,cut:false,grow:false,tip:'Comincia con '+(c.cls==='wd'?'«'+esc(c.parts[0])+'»':'la lettera «'+esc(c.parts[0])+'»')+'.',
      onTap:function(v,el,api){
        const st=this,root=document.getElementById('pfi'),S=root.querySelectorAll('.slot'),T=root.querySelectorAll('.tile2');st.put=st.put||R(n).map(()=>-1);const i=Number(v.slice(1));
        if(v.charAt(0)==='s'){if(st.put[i]>=0){T[st.put[i]].classList.remove('used');st.put[i]=-1;S[i].textContent='';S[i].classList.remove('full');api.sound('tap');}return;}
        if(st.put.indexOf(i)>=0)return;const k=st.put.indexOf(-1);if(k<0)return;st.put[k]=i;S[k].textContent=tiles[i];S[k].classList.add('full');T[i].classList.add('used');api.sound('pick');
        if(st.put.indexOf(-1)<0){const got=st.put.map(j=>tiles[j]),ok=got.join('\u0001')===fix;[].forEach.call(S,(s,j)=>s.classList.add(got[j]===c.parts[j]?'good':'bad'));if(!ok)setTimeout(()=>{if(api.alive())[].forEach.call(S,(s,j)=>{s.textContent=c.parts[j];});},700);return ok?api.win({el:S[k]}):api.lose({el:S[k]});}
      }
    },{word:c.word,lang:c.lang,why:c.why,whyOk:c.whyOk},c.speak?{speak:c.speak}:{},{sayAfter:c.sayAfter});
  }

  const KW={w2p:1,p2w:1.45,tf:1.75,match:2.3,lis:2.7,odd:3.3,art:3.1,lisw:4.5,two:4.1,rid:4.6,let:1,build:2,gap:2.6,ord:3.6,lisS:3.2,tr:4.4,qa:5};
  const load=r=>Math.max.apply(null,r.of.map(k=>KW[k]))+r.b*.42+(r.o?(r.o-3)*.12:0)+(r.near?.25:0)+(r.of.length-1)*.16+(r.w||0)-1.0;
  const table=(id,lang,rows)=>{NS.defineLevels(id,rows,load);NS.GEN[id]=function(l,cx){const r=cx.row,k=bagPick(cx.mem,'k',r.of.length>1?r.of.concat(r.of):r.of);const needs=/^(w2p|p2w|lis|lisw|tf)$/.test(k),q=Q[k](cx,lang,r,needs?word(cx,lang,r.b,k==='lisw'?(x=>L[lang].bare(x).indexOf(' ')<0):null):null);q.kind=k;q.voice=cx.i===0;const old=q.after;if(/class="pal"/.test(q.vis))q.after=(root,ok)=>{if(old)old(root,ok);if(ok)cheer(root);};if(!q.tip)q.tip=q.speak?'Riascolta la parola lenta con la tartaruga.':'Leggi la parola a voce alta: ti ricorda qualcosa?';return q;};};
  table(16,'en',[
    {t:'Leggi, ascolta e tocca la figura',of:['w2p'],b:1,o:3,s:14},{t:'Guarda la figura e scegli la parola',of:['p2w'],b:1,o:3,s:14,w:.25},{t:'Più parole e quattro risposte',of:['w2p','p2w'],b:2,o:4,s:15,w:.2},{t:'La parola è giusta o sbagliata?',of:['tf'],b:3,o:2,n:9,s:11,w:.3},
    {t:'Sfida: abbina quattro figure e quattro parole',of:['match'],b:3,p:4,n:5,s:34,w:.15},{t:'Solo ascolto: quale figura?',of:['lis'],b:3,o:4,s:15},{t:'Parole dello stesso gruppo, solo ascolto',of:['lis','p2w'],b:4,o:4,near:1,s:15},{t:'Quale parola non c’entra?',of:['odd'],b:4,o:4,s:20,w:.2},
    {t:'Ascolta e trova tra sei figure',of:['lis'],b:5,o:6,near:1,s:16,w:.35},{t:'Sfida: cinque coppie, ascolto e intrusi',of:['match','lis','odd'],b:5,o:5,p:5,near:1,s:34},{t:'Ascolta due parole e toccale in ordine',of:['two'],b:5,o:6,m:2,s:22},{t:'Indovinelli in inglese',of:['rid'],b:5,o:4,near:1,s:30,w:.3},
    {t:'Quale parola hai sentito? Si somigliano!',of:['lisw'],b:7,o:4,s:20,w:.28},{t:'Tre parole in ordine e indovinelli',of:['two','rid'],b:7,o:6,m:3,s:32,w:.25},{t:'Sfida d’oro: di tutto, con le parole più difficili',of:['rid','lisw','two','odd'],b:8,o:6,m:3,near:1,s:30,w:.15}
  ]);
  table(60,'es',[
    {t:'Leggi, ascolta e tocca la figura',of:['w2p'],b:1,o:3,s:14},{t:'Guarda la figura e scegli la parola',of:['p2w'],b:1,o:3,s:14,w:.25},{t:'La parola è giusta o sbagliata?',of:['tf'],b:2,o:2,n:9,s:11,w:.1},{t:'Solo ascolto: quale figura?',of:['lis'],b:2,o:4,s:15,w:-.3},
    {t:'Sfida: abbina quattro figure e quattro parole',of:['match','lis'],b:3,o:4,p:4,n:6,s:34,w:-.1},{t:'El o la? Maschile o femminile',of:['art'],b:3,o:2,n:9,s:13,w:.25},{t:'Quale parola non c’entra?',of:['odd'],b:4,o:4,s:20},{t:'Ascolta parole dello stesso gruppo',of:['lis','p2w'],b:5,o:6,near:1,s:16,w:.2},
    {t:'El, la, los, las',of:['art'],b:6,o:4,n:10,s:14,w:.42},{t:'Sfida: cinque coppie, ascolto e articoli',of:['match','lis','art'],b:6,o:5,p:5,near:1,s:34,w:.1},{t:'Ascolta due parole e toccale in ordine',of:['two'],b:6,o:6,m:2,s:22},{t:'Indovinelli in spagnolo',of:['rid'],b:6,o:4,near:1,s:30,w:.2},
    {t:'Quale parola hai sentito? Si somigliano!',of:['lisw'],b:7,o:5,s:20,w:.42},{t:'Tre parole in ordine e indovinelli',of:['two','rid'],b:8,o:6,m:3,s:32,w:.1},{t:'Sfida d’oro: di tutto, con le parole più difficili',of:['rid','lisw','two','odd','art'],b:8,o:6,m:3,near:1,s:30,w:.5}
  ]);
  table(34,'en',[
    {t:'Con quale lettera comincia?',of:['let'],b:1,o:3,first:1,s:15},{t:'Quale lettera manca?',of:['let'],b:2,o:4,s:16,w:.1},{t:'Componi parole di tre lettere',of:['build'],b:2,len:[3,3],s:22,w:-.35},{t:'Componi parole di quattro lettere',of:['build'],b:2,len:[4,4],s:26,w:.2},
    {t:'Sfida: mancano due lettere, parole più lunghe',of:['build','let'],b:3,o:4,m:2,len:[4,5],s:30,w:.15},{t:'Completa la frase',of:['gap'],b:3,sl:2,o:3,s:24,w:.2},{t:'Componi parole con lettere di troppo',of:['build'],b:4,len:[4,6],ex:2,s:34,w:.85},{t:'Frasi più lunghe da completare',of:['gap'],b:5,sl:4,o:4,near:1,s:26,w:.15},
    {t:'Metti in ordine la frase',of:['ord'],b:4,sl:2,s:34,w:.28},{t:'Sfida: frasi e parole insieme',of:['gap','ord','build'],b:5,sl:4,o:4,len:[5,6],ex:1,s:36,w:-.05},{t:'Dettato: scrivi la parola che senti',of:['build'],b:5,len:[4,6],ex:2,dict:1,s:38,w:2.45},{t:'Come si dice? Scegli la frase',of:['tr'],b:5,sl:5,o:4,s:34,w:.35},
    {t:'Frasi in ordine con una parola di troppo',of:['ord'],b:7,sl:6,ex:1,s:46,w:.85},{t:'Botta e risposta',of:['qa'],b:7,o:4,s:32,w:.25},{t:'Sfida d’oro: dettato, frasi e risposte',of:['qa','ord','tr','build'],b:8,sl:8,sp:3,o:4,ex:2,len:[5,8],dict:1,s:48,w:.3}
  ]);
  table(61,'es',[
    {t:'Con quale lettera comincia?',of:['let'],b:1,o:3,first:1,s:15},{t:'Quale lettera manca?',of:['let'],b:2,o:4,s:16,w:.1},{t:'Componi parole corte',of:['build'],b:2,len:[3,4],s:24,w:-.3},{t:'Completa la frase',of:['gap'],b:2,sl:1,o:3,s:22,w:-.3},
    {t:'Sfida: parole e frasi',of:['build','gap'],b:3,sl:2,o:3,len:[4,5],s:28,w:0},{t:'Ascolta la frase: che cosa vuol dire?',of:['lisS'],b:3,sl:2,o:3,s:22,w:.1},{t:'Componi parole con lettere di troppo',of:['build'],b:4,len:[4,6],ex:2,s:34,w:1.2},{t:'Metti in ordine la frase',of:['ord'],b:4,sl:2,s:34,w:.05},
    {t:'Frasi più lunghe da completare',of:['gap','lisS'],b:5,sl:4,o:4,near:1,s:28,w:.25},{t:'Sfida: ascolta, completa, riordina',of:['lisS','gap','ord'],b:5,sl:4,o:4,s:36,w:.3},{t:'Dettato: scrivi la parola che senti',of:['build'],b:6,len:[4,6],ex:2,dict:1,s:38,w:2.3},{t:'Come si dice? Scegli la frase',of:['tr'],b:6,sl:5,o:4,s:34,w:.3},
    {t:'Botta e risposta',of:['qa'],b:6,o:4,s:32,w:.2},{t:'Ascolta e ricomponi la frase',of:['ord'],b:7,sl:6,dict:1,s:46,w:1.75},{t:'Sfida d’oro: dettato, frasi e risposte',of:['qa','ord','tr','lisS'],b:8,sl:8,sp:3,o:4,ex:1,dict:1,s:48,w:.35}
  ]);
  NS.LANG={byEn:byEn,vague:vague,clash:clash};
})(window.LogicLand);
