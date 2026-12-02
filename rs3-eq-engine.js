// RS3 TEST v361 - FORZA volume a 0.1
(function(){
  console.log("RS3 TEST v361 CARICATO");
  setInterval(function(){
    var a = document.getElementById('radioAudio');
    if(!a) return;
    a.volume = 0.1;
    console.log("RS3 TEST volume forzato a 0.1, volume attuale:", a.volume);
  }, 500);
})();
