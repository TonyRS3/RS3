// RS3 EQ ENGINE v360 - volume diretto
(function(){
  var NPOINT = "https://api.npoint.io/536f993562c864a893e3";
  var lastKey = "";
  async function leggi(){
    try{
      var r = await fetch(NPOINT+"?t="+Date.now(), {cache:'no-store'});
      var d = await r.json();
      var eq = d.eq || d;
      var key = JSON.stringify(eq);
      if(key === lastKey) return;
      lastKey = key;
      var a = document.getElementById('radioAudio');
      if(!a) a = document.querySelector('audio');
      if(!a) return;
      var vol = eq.volume_normale;
      if(vol == null) vol = eq.volume;
      if(vol == null) vol = 100;
      vol = Number(vol);
      if(vol > 1) vol = vol / 100;
      vol = Math.max(0, Math.min(1, vol));
      a.volume = vol;
      console.log("RS3 EQ volume:", vol);
    }catch(e){}
  }
  setInterval(leggi, 2000);
  leggi();
})();
