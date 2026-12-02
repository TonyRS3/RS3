// RS3 EQ ENGINE v358 - CORRETTO - legge formato diretto + formato eq
(function(){
  var NPOINT_EQ = "https://api.npoint.io/91901ede87030225db50";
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
    // Supporta: bassi/bass, medi/medio/mid, alti/treble + medio-bassi / medio-alti
    var bassi = prendiValore(e, ["bassi","bass","low","basso"], 0);
    var medi = prendiValore(e, ["medi","medio","mid","med"], 0);
    var alti = prendiValore(e, ["alti","treble","high","alto"], 0);
    var medioBassi = prendiValore(e, ["medio-bassi","medio_bassi","lowmid","low-mid"], bassi);
    var medioAlti = prendiValore(e, ["medio-alti","medio_alti","highmid","high-mid"], alti);

    // Mappa 3 bande tue -> 5 filtri: 60=bassi, 230=medio-bassi, 910=medi, 3600=medio-alti, 14000=alti
    var vals=[bassi, medioBassi, medi, medioAlti, alti];
    for(var i=0;i<5;i++){ filters[i].gain.setTargetAtTime(vals[i], ctx.currentTime, 0.1); }

    // Volume: supporta volume_normale 0-100, volume 0-100, volume 0-1
    var vol = prendiValore(e, ["volume_normale","volume","vol","volume_aumentare"], 100);
    // Se hai volume_normale=100 e volume_aumentare=3, NON sommarli, usa volume_normale
    if(e.volume_normale!=null) vol = Number(e.volume_normale);
    if(vol>1) vol = vol/100;
    vol = Math.max(0, Math.min(1.5, vol));
    if(gainNode) gainNode.gain.setTargetAtTime(vol, ctx.currentTime, 0.1);
  }
  async function leggiEQ(){
    try{
      var r=await fetch(NPOINT_EQ+"?t="+Date.now(),{cache:'no-store'});
      var d=await r.json();
      // CORREZIONE CHIAVE: se c'e' eq/equalizzatore usalo, altrimenti usa d diretto
      var eq = d.eq || d.equalizzatore || d.equalizer || d;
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
