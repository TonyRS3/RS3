// RS3 EQ ENGINE v362 - volume sempre controllato da npoint
(function(){
  var NPOINT = "https://api.npoint.io/536f993562c864a893e3";
  async function leggi(){
    try{
      var r = await fetch(NPOINT+"?t="+Date.now(), {cache:'no-store'});
      var d = await r.json();
      var eq = d.eq || d.data || d;
      if(Array.isArray(eq)) eq = eq[0] || {};
      var vol = eq.volume_normale;
      if(vol == null) vol = eq.volume;
      if(vol == null) vol = d.volume_normale;
      if(vol == null) vol = 100;
      vol = Number(vol);
      if(vol > 1) vol = vol / 100;
      vol = Math.max(0, Math.min(1, vol));
      var a = document.getElementById('radioAudio');
      if(!a) a = document.querySelector('audio');
      if(a) a.volume = vol;
      console.log("RS3 v362 volume npoint:", vol);
    }catch(e){ console.log("RS3 v362 errore npoint", e); }
  }
  setInterval(leggi, 2000);
  leggi();
})();
