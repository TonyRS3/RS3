// RS3 EQ ENGINE v357 - legge equalizzatore italiano + eq inglese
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
  function applicaEQ(e){
    if(!filters.length) return;
    var vals=[e.bassi!=null?e.bassi:e.bass||0, e["medio-bassi"]!=null?e["medio-bassi"]:e.lowmid||0, e.medio!=null?e.medio:e.mid||0, e["medio-alti"]!=null?e["medio-alti"]:e.highmid||0, e.alti!=null?e.alti:e.treble||0];
    for(var i=0;i<5;i++){ filters[i].gain.setTargetAtTime(vals[i], ctx.currentTime, 0.1); }
    if(gainNode) gainNode.gain.setTargetAtTime(e.volume!=null?e.volume:1, ctx.currentTime, 0.1);
  }
  async function leggiEQ(){
    try{
      var r=await fetch(NPOINT_EQ+"?t="+Date.now(),{cache:'no-store'});
      var d=await r.json();
      var eq=d.eq||d.equalizzatore||d.equalizer||null;
      if(!eq) return;
      var key=JSON.stringify(eq);
      if(key!==lastEQ){ lastEQ=key; applicaEQ(eq); }
    }catch(e){}
  }
  document.addEventListener('click', collegaAudio);
  document.addEventListener('pointerdown', collegaAudio);
  setInterval(function(){ collegaAudio(); leggiEQ(); }, 3000);
  setInterval(collegaAudio, 1000);
  leggiEQ();
})();
