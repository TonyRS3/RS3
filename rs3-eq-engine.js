// RS-EQ ENGINE V365 - Volume + BOOST + TONI - SISTEMATO DA ME
// CAPO, CAMBIA SOLO QUESTI 3 NUMERI QUI SOTTO, PER TUTTI!
let RS3_BASSI = 6;
let RS3_MEDI = 2;
let RS3_ALTI = 4;

let rsAudio = null;
let rsCtx = null;
let rsGain = null;
let rsSource = null;
let rsBassi = null;
let rsMedi = null;
let rsAlti = null;

function rsPrendiAudio() {
  if (!rsAudio) rsAudio = document.getElementById("radioAudio") || document.getElementById("audio");
  return rsAudio;
}

function rsCreaWebAudio() {
  try {
    if (!rsPrendiAudio()) return false;
    if (rsCtx && rsGain) return true;

    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;

    rsCtx = new AC();
    // UNA SOLA VOLTA, se no si rompe tutto!
    rsSource = rsCtx.createMediaElementSource(rsAudio);

    rsBassi = rsCtx.createBiquadFilter();
    rsBassi.type = "lowshelf";
    rsBassi.frequency.value = 200;
    rsBassi.gain.value = RS3_BASSI;

    rsMedi = rsCtx.createBiquadFilter();
    rsMedi.type = "peaking";
    rsMedi.frequency.value = 1000;
    rsMedi.Q.value = 1;
    rsMedi.gain.value = RS3_MEDI;

    rsAlti = rsCtx.createBiquadFilter();
    rsAlti.type = "highshelf";
    rsAlti.frequency.value = 4000;
    rsAlti.gain.value = RS3_ALTI;

    rsGain = rsCtx.createGain();
    rsGain.gain.value = 1;

    // CATENA GIUSTA: audio -> bassi -> medi -> alti -> volume -> fuori
    rsSource.connect(rsBassi);
    rsBassi.connect(rsMedi);
    rsMedi.connect(rsAlti);
    rsAlti.connect(rsGain);
    rsGain.connect(rsCtx.destination);
    return true;
  } catch (e) {
    console.log("RS-EQ errore WebAudio:", e);
    return false;
  }
}

// Questa è la funzione che devi chiamare quando arriva il npoint
function rsAggiornaVolume(dati) {
  if (!rsPrendiAudio()) return;

  const d = dati?.data || dati || {};
  const aumentare = Number(d.volume_aumentare ?? d.volumeAumentare ?? d.aumentare ?? d.boost ?? dati.volume_aumentare ?? 0);
  const volume = Number(d.volume ?? dati.volume ?? 80);

  const finale = volume * (1 + aumentare / 100);
  const gainValore = finale / 100;

  console.log("RS-EQ V365 - volume:", volume, "aumentare:", aumentare, "finale:", finale, "gain:", gainValore);

  if (gainValore <= 1) {
    rsAudio.volume = gainValore;
    if (rsGain) rsGain.gain.value = 1;
    return;
  }

  const ok = rsCreaWebAudio();
  if (!ok) {
    rsAudio.volume = 1;
    return;
  }

  if (rsCtx.state === "suspended") rsCtx.resume();
  rsAudio.volume = 1;
  rsGain.gain.value = gainValore;
}

// ===== PANNELLO TONI - SI VEDE SOLO CON ?toni=1 - NON TOCCA HTML =====
function rs3CreaPannelloToni() {
  if (!window.location.search.includes("toni=1")) return;
  if (document.getElementById("rs3-toni-js")) return;
  var box = document.createElement("div");
  box.id = "rs3-toni-js";
  box.style.cssText = "text-align:center;padding:12px;background:#111;color:#fff;border:2px solid #ffd966;border-radius:12px;max-width:560px;margin:10px auto;";
  box.innerHTML = '<b style="color:#ffd966">🎛️ TONI RS3 - SOLO TU - PROVA IN DIRETTA</b><br><br>' +
    'BASSI <input type="range" id="rs3-bassi-js" min="-12" max="12" value="' + RS3_BASSI + '"> <span id="v-bassi-js">' + RS3_BASSI + '</span><br><br>' +
    'MEDI <input type="range" id="rs3-medi-js" min="-12" max="12" value="' + RS3_MEDI + '"> <span id="v-medi-js">' + RS3_MEDI + '</span><br><br>' +
    'ALTI <input type="range" id="rs3-alti-js" min="-12" max="12" value="' + RS3_ALTI + '"> <span id="v-alti-js">' + RS3_ALTI + '</span><br><br>' +
    '<div style="font-size:.8rem;color:#aaa">Questi sono solo per provare! Per salvare per tutti, cambia i 3 numeri in alto in questo file!</div>';
  var player = document.querySelector(".player-box") || document.body;
  player.after(box);

  function collega(idInput, idVal, filtro) {
    var inp = document.getElementById(idInput);
    if (!inp) return;
    inp.addEventListener("input", function(e) {
      var v = Number(e.target.value);
      document.getElementById(idVal).innerText = v;
      rsCreaWebAudio();
      if (rsCtx && rsCtx.state === "suspended") rsCtx.resume();
      if (filtro === "bassi" && rsBassi) rsBassi.gain.value = v;
      if (filtro === "medi" && rsMedi) rsMedi.gain.value = v;
      if (filtro === "alti" && rsAlti) rsAlti.gain.value = v;
    });
  }
  collega("rs3-bassi-js", "v-bassi-js", "bassi");
  collega("rs3-medi-js", "v-medi-js", "medi");
  collega("rs3-alti-js", "v-alti-js", "alti");
}

function rsInit() {
  rsPrendiAudio();
  if (rsAudio) {
    rsAudio.addEventListener("play", () => {
      // Appena premi PLAY, attacca i toni
      rsCreaWebAudio();
      if (rsGain && rsCtx && rsCtx.state === "suspended") rsCtx.resume();
    });
  }
  rs3CreaPannelloToni();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", rsInit);
} else {
  rsInit();
}

window.rsInit = rsInit;
window.rsAggiornaVolume = rsAggiornaVolume;
