// RS3 EQ ENGINE v359 - legge npoint PRINCIPALE 536... che usi sempre
(function(){
  var NPOINT_EQ = "https://api.npoint.io/536f993562c864a893e3";
  var NPOINT_EQ2 = "https://api.npoint.io/91901ede87030225db50";
  var ctx=null, src=null, filters=[], gainNode=null, lastAudio=null, lastEQ="";
  function creaFiltri(){
    if(!ctx) ctx = new (window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==="suspended") ctx.resume();
    var freqs=[60,230,910,3600,14000];
    filters = freqs.map(function(f){
      var b=ctx.createBiquadFilter();
      b.type="peaking"; b.frequency.value=f; b.Q.value=1; b.gain.value=0;
      return b;
    });
    gainNode=ctx.createGain(); gainNode.gain.value=1;
    var prev=filters[0];
    for(var i=1;i<filters.length;i++){ prev.connect(filters[i]); prev=filters[i]; }
    prev.connect(gainNode); gainNode.connect(ctx.destination);
  }
  function collegaAudio(){
    var a=document.getElementById('radioAudio');
    if(!a || a===lastAudio) return;
    try{
      if(!ctx) creaFiltri();
      if(src) { try{src.disconnect();}catch(e){} }
      src=ctx.createMediaElementSource(a);
      src.connect(filters[0]);
      lastAudio=a;
    }catch(e){}
  }
  function prendiValore(o, nomi, def){
    for(var i=0;i<nomi.length;i++){
      if(o && o[nomi[i]]!=null && o[nomi[i]]!=="") return Number(o[nomi[i]]);
    }
    return def;
  }
  function applicaEQ(e){
    if(!filters.length) return;
    var bassi = prendiValore(e, ["bassi","bass","low","basso"], 0);
    var medi = prendiValore(e, ["medi","medio","mid","med"], 0);
    var alti = prendiValore(e, ["alti","treble","high","alto"], 0);
    var medioBassi = prendiValore(e, ["medio-bassi","medio_bassi","lowmid","low-mid"], bassi);
    var medioAlti = prendiValore(e, ["medio-alti","medio_alti","highmid","high-mid"], alti);
    var vals=[bassi, medioBassi, medi, medioAlti, alti];
    for(var i=0;i<5;i++){ filters[i].gain.setTargetAtTime(vals[i], ctx.currentTime, 0.1); }
    var vol = 100;
    if(e.volume_normale!=null) vol = Number(e.volume_normale);
    else if(e.volume!=null) vol = Number(e.volume);
    if(vol>1) vol = vol/100;
    vol = Math.max(0, Math.min(1.5, vol));
    if(gainNode) gainNode.gain.setTargetAtTime(vol, ctx.currentTime, 0.1);
  }
  async function leggiEQ(){
    try{
      var d1=null, d2=null;
      try{ var r1=await fetch(NPOINT_EQ+"?t="+Date.now(),{cache:'no-store'}); d1=await r1.json(); }catch(e){}
      try{ var r2=await fetch(NPOINT_EQ2+"?t="+Date.now(),{cache:'no-store'}); d2=await r2.json(); }catch(e){}
      // Unisce tutto: prima npoint 919, poi npoint 536 sopra, cosi vince quello che usi tu
      var unito = Object.assign({}, d2||{}, d1||{});
      var eq = unito.eq || unito.equalizzatore || unito.equalizer || unito;
      // Se eq e' ancora con mode/brani, ma bassi/alti sono nel livello sopra, usa unito
      if(eq.bassi==null && eq.alti==null && unito.bassi!=null) eq = unito;
      if(!eq) return;
      var key=JSON.stringify(eq);
      if(key!==lastEQ){ lastEQ=key; applicaEQ(eq); }
    }catch(e){}
  }
  document.addEventListener('click', collegaAudio);
  document.addEventListener('pointerdown', collegaAudio);
  setInterval(function(){ collegaAudio(); leggiEQ(); }, 2000);
  setInterval(collegaAudio, 1000);
  leggiEQ();
})();
