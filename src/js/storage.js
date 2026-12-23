'use strict';
/* v10 — Salvataggio locale (schema 9). Per ogni gioco e per ogni livello si conserva il risultato
   migliore: stelle (0-3) e punti (0-1000). I salvataggi e i codici di backup delle versioni
   precedenti vengono convertiti senza togliere nulla di ciò che era già stato conquistato. */
(function(NS){
  const KEY='logicland_kids_v9';
  const OLD_KEYS=['logicland_kids_v8','logicland_kids_v7','logicland_kids_v6','logicland_kids_v5','logicland_kids_v4','logicland_kids_v3','logicland_kids_v2'];
  const KEY_V1='logicland_kids_v1';
  const zeros=()=>NS.range(NS.MAX_LEVEL).map(()=>0);
  const num=(v,d)=>{const n=Number(v);return isFinite(n)?n:(d||0);};

  function freshGame(){return {level:1,wins:0,best:0,correct:0,wrong:0,lastPlayed:null,stars:zeros(),pts:zeros()};}
  NS.freshGame=freshGame;

  NS.defaultState=function(){
    const now=new Date().toISOString();
    return {
      schema:NS.SCHEMA_VERSION,
      profile:{name:'Esploratrice',age:6,avatar:'🦊'},
      settings:{sound:true,hints:true,animations:true,voice:true,unlockAll:false},
      economy:{coins:20,stars:0,bonusStars:0,streak:0,xp:0},
      totals:{correct:0,wrong:0,sessions:0,points:0},
      games:Object.fromEntries(NS.GAMES.map(g=>[g.id,freshGame()])),
      unlocked:{},
      avatars:{},
      english:{words:{}},
      daily:{date:NS.localDateKey(),gamesCompleted:0,englishCorrect:0,claimed:false},
      created:now,updated:now
    };
  };

  /* Versioni fino alla 9.3: si conosceva solo il livello raggiunto. Ogni livello già superato vale 2 stelle
     (l'ultimo tiene il voto migliore salvato), così nessun cancello delle stelle si richiude. */
  function upgradeGame(old){
    const g=freshGame(),lv=NS.clamp(num(old.level,1),1,NS.MAX_LEVEL),wins=num(old.wins);
    ['wins','correct','wrong'].forEach(k=>{g[k]=Math.max(0,num(old[k]));});
    g.best=NS.clamp(num(old.best),0,3);g.lastPlayed=old.lastPlayed||null;g.level=lv;
    const passed=lv===NS.MAX_LEVEL&&wins>=NS.MAX_LEVEL?NS.MAX_LEVEL:lv-1;
    for(let i=0;i<passed;i++){g.stars[i]=2;g.pts[i]=750;}
    if(passed&&g.best===3){g.stars[passed-1]=3;g.pts[passed-1]=900;}
    return g;
  }
  function cleanGame(raw){
    const old=raw||{};
    if(!Array.isArray(old.stars))return upgradeGame(old);
    const g=freshGame();
    ['wins','correct','wrong'].forEach(k=>{g[k]=Math.max(0,num(old[k]));});
    g.lastPlayed=old.lastPlayed||null;
    for(let i=0;i<NS.MAX_LEVEL;i++){g.stars[i]=NS.clamp(Math.round(num(old.stars[i])),0,3);g.pts[i]=NS.clamp(Math.round(num((old.pts||[])[i])),0,1000);}
    g.best=Math.max.apply(null,g.stars);
    g.level=NS.clamp(Math.round(num(old.level,1)),1,NS.MAX_LEVEL);
    return g;
  }

  NS.starsOfGame=(state,id)=>NS.sum((state.games[id]||freshGame()).stars);
  NS.totalStars=state=>num(state.economy.bonusStars)+NS.sum(NS.GAMES.map(g=>NS.starsOfGame(state,g.id)));

  function normalize(raw){
    const base=NS.defaultState();
    if(!raw||typeof raw!=='object')return base;
    const s={...base,...raw,
      profile:{...base.profile,...(raw.profile||{})},
      settings:{...base.settings,...(raw.settings||{})},
      economy:{...base.economy,...(raw.economy||{})},
      totals:{...base.totals,...(raw.totals||{})},
      unlocked:{...(raw.unlocked||{})},
      avatars:{...(raw.avatars||{})},
      english:{...base.english,...(raw.english||{}),words:{...((raw.english||{}).words||{})}},
      daily:{...base.daily,...(raw.daily||{})}
    };
    const oldSchema=num(raw.schema)<9,games=raw.games||{};
    s.games=Object.fromEntries(NS.GAMES.map(g=>[g.id,cleanGame(games[g.id]||games[String(g.id)])]));
    s.profile.age=NS.clamp(num(s.profile.age,6),NS.MIN_AGE,NS.MAX_AGE);
    ['coins','stars','bonusStars','streak','xp'].forEach(k=>{s.economy[k]=Math.max(0,Math.round(num(s.economy[k])));});
    if(oldSchema){
      // le stelle accumulate prima non si perdono: la differenza diventa "stelle bonus"
      s.economy.bonusStars=0;const counted=NS.totalStars(s),had=num((raw.economy||{}).stars);
      s.economy.bonusStars=Math.max(0,had-counted);
      // i giochi già provati restano aperti
      NS.GAMES.forEach(g=>{const x=s.games[g.id];if(x.level>1||x.wins||x.correct||x.wrong)s.unlocked[g.id]=1;});
      if(had>0||s.totals.sessions>0)s.fromOld=1;
    }
    s.economy.stars=NS.totalStars(s);
    s.schema=NS.SCHEMA_VERSION;
    return s;
  }

  function migrateV1(v1){
    const out={schema:1,profile:{},economy:{coins:num(v1.coins),stars:num(v1.stars),streak:num(v1.streak)},
      totals:{correct:num(v1.totalCorrect),wrong:num(v1.totalWrong)},games:v1.games||{},english:{words:{}},created:v1.created};
    for(const [word,old] of Object.entries(v1.words||{}))out.english.words[word]={correct:num(old.right),wrong:num(old.wrong),box:1,due:Date.now(),lastSeen:num(old.last)};
    return normalize(out);
  }

  NS.ensureDaily=function(state){
    const today=NS.localDateKey();
    if(!state.daily||state.daily.date!==today)state.daily={date:today,gamesCompleted:0,englishCorrect:0,claimed:false};
    return state;
  };
  NS.normalizeState=raw=>NS.ensureDaily(normalize(raw));

  NS.loadState=function(){
    try{
      const read=k=>JSON.parse(localStorage.getItem(k)||'null');
      const current=read(KEY);if(current)return NS.normalizeState(current);
      for(const key of OLD_KEYS){const old=read(key);if(old){const m=NS.normalizeState(old);localStorage.setItem(KEY,JSON.stringify(m));return m;}}
      const v1=read(KEY_V1);if(v1){const m=NS.ensureDaily(migrateV1(v1));localStorage.setItem(KEY,JSON.stringify(m));return m;}
    }catch(err){try{console.warn('Lettura dati non riuscita',err);}catch(_e){}}
    return NS.defaultState();
  };

  // Il salvataggio non deve mai bloccare l'app (navigazione privata, pagina protetta, memoria piena…).
  NS.saveState=function(state){
    state.updated=new Date().toISOString();state.schema=NS.SCHEMA_VERSION;NS.ensureDaily(state);state.economy.stars=NS.totalStars(state);
    try{localStorage.setItem(KEY,JSON.stringify(state));}catch(err){try{console.warn('Salvataggio non riuscito',err);}catch(_e){}}
    if(typeof NS.afterSave==='function'){try{NS.afterSave(state);}catch(_e){}}
  };

  // Controllo del codice di backup, uguale su ogni motore. Le versioni vecchie contavano le emoji in due modi diversi
  // (S24 e tablet Android 6): al ripristino valgono tutti e due, così un codice passa da un dispositivo all'altro.
  function checksums(json){let a=0,b=0;for(let i=0;i<json.length;i++){const c=json.charCodeAt(i);a=(a+c)%65535;if(c<0xdc00||c>0xdfff)b=(b+c)%65535;}return [a.toString(16),b.toString(16)];}
  NS.exportBackup=function(state){
    const json=JSON.stringify({app:'LogicLandKids',schema:NS.SCHEMA_VERSION,exportedAt:new Date().toISOString(),state:normalize(state)});
    return 'LLK9.'+checksums(json)[0]+'.'+NS.safeB64Encode(json);
  };
  NS.importBackup=function(code){
    const parts=String(code||'').trim().split('.');
    if(parts.length!==3||!/^LLK[2-9]$/.test(parts[0]))throw new Error('Formato backup non riconosciuto');
    let json='';try{json=NS.safeB64Decode(parts[2]);}catch(_e){throw new Error('Backup danneggiato o incompleto');}
    if(checksums(json).indexOf(parts[1])<0)throw new Error('Backup danneggiato o incompleto');
    const payload=JSON.parse(json);if(payload.app!=='LogicLandKids'||!payload.state)throw new Error('Backup non valido');
    return NS.normalizeState(payload.state);
  };

  /* ===== Parole straniere: ripasso dilazionato (scatole di Leitner) ===== */
  NS.wordStats=function(state,key){return {correct:0,wrong:0,box:1,due:0,lastSeen:0,...(state.english.words[key]||{})};};
  NS.recordWord=function(state,lang,word,ok){
    const key=lang==='es'?'es:'+word.en:word.en,s=NS.wordStats(state,key);
    if(ok){s.correct++;s.box=NS.clamp(s.box+1,1,6);s.due=Date.now()+[0,1,3,7,14,30,45][s.box]*NS.DAY_MS;state.daily.englishCorrect++;}
    else{s.wrong++;s.box=1;s.due=Date.now()+10*60*1000;}
    s.lastSeen=Date.now();state.english.words[key]=s;
  };
})(window.LogicLand);
