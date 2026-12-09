// RS-EQ ENGINE V368 - Volume + BOOST + TONI + COMPRESSORE + PASSWORD CON RICHIESTA
// CAPO, CAMBIA SOLO QUESTI NUMERI QUI SOTTO, PER TUTTI!
let RS3_BASSI = 9;
let RS3_MEDI =  3;
let RS3_ALTI = 12;

// COMPRESSORE - CAMBIA SOLO QUI SOTTO!
let RS3_COMP_THRESHOLD = -15; // Più basso = comprime di più. -30 molto, -12 poco
let RS3_COMP_RATIO = 4;      // 2 leggero, 4 medio, 8 forte
let RS3_COMP_KNEE = 20;      // Morbidezza 0-40
let RS3_COMP_ATTACK = 0.003; // Quanto veloce attacca
let RS3_COMP_RELEASE = 0.25; // Quanto veloce molla

// PASSWORD PER IL PANNELLO TONI - CAMBIALA QUANDO VUOI!
let RS3_PASSWORD = "mli691h";

let rsAudio = null;
let rsCtx = null;
let rsGain = null;
let rsSource = null;
let rsBassi = null;
let rsMedi = null;
let rsAlti = null;
let rsComp = null; // <-- COMPRESSORE QUI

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

    // *** COMPRESSORE - CREATO QUI DENTRO ***
    rsComp = rsCtx.createDynamicsCompressor();
    rsComp.threshold.value = RS3_COMP_THRESHOLD;
    rsComp.knee.value = RS3_COMP_KNEE;
    rsComp.ratio.value = RS3_COMP_RATIO;
    rsComp.attack.value = RS3_COMP_ATTACK;
    rsComp.release.value = RS3_COMP_RELEASE;

    rsGain = rsCtx.createGain();
    rsGain.gain.value = 1;

    // *** COLLEGAMENTO CON COMPRESSORE IN MEZZO ***
    rsSource.connect(rsBassi);
    rsBassi.connect(rsMedi);
    rsMedi.connect(rsAlti);
    rsAlti.connect(rsComp); // TONI -> COMPRESSORE
    rsComp.connect(rsGain); // COMPRESSORE -> VOLUME
    rsGain.connect(rsCtx.destination);
    return true;
  } catch (e) {
    console.log("RS-EQ errore WebAudio:", e);
    return false;
  }
}

function rsAggiornaVolume(dati) {
  if (!rsPrendiAudio()) return;
  const d = dati?.data || dati || {};
  const aumentare = Number(d.volume_aumentare ?? d.volumeAumentare ?? d.aumentare ?? d.boost ?? dati.volume_aumentare ?? 0);
  const volume = Number(d.volume ?? dati.volume ?? 80);
  const finale = volume * (1 + aumentare / 100);
  const gainValore = finale / 100;
  console.log("RS-EQ V368 - volume:", volume, "aumentare:", aumentare, "finale:", finale, "gain:", gainValore);
  if (gainValore <= 1) {
    rsAudio.volume = gainValore;
    if (rsGain) rsGain.gain.value = 1;
    return;
  }
  const ok = rsCreaWebAudio();
  if (!ok) { rsAudio.volume = 1; return; }
  if (rsCtx.state === "suspended") rsCtx.resume();
  rsAudio.volume = 1;
  rsGain.gain.value = gainValore;
}

function rs3CreaPannelloToni() {
  var url = window.location.search;
  if (!url.includes("toni=1")) return;

  if (!url.includes("pass=" + RS3_PASSWORD)) {
    var prova = prompt("🔒 Scrivi la password per i TONI:");
    if (prova !== RS3_PASSWORD) {
      alert("Password sbagliata!");
      return;
    }
  }

  if (document.getElementById("rs3-toni-js")) return;
  var box = document.createElement("div");
  box.id = "rs3-toni-js";
  box.style.cssText = "text-align:center;padding:12px;background:#111;color:#fff;border:2px solid #ffd966;border-radius:12px;max-width:560px;margin:10px auto;";
  box.innerHTML = '<b style="color:#ffd966">🎛️ TONI + COMPRESSORE RS3 - SOLO TU - PROVA IN DIRETTA</b><br><br>' +
    'BASSI <input type="range" id="rs3-bassi-js" min="-12" max="12" value="' + RS3_BASSI + '"> <span id="v-bassi-js">' + RS3_BASSI + '</span><br><br>' +
    'MEDI <input type="range" id="rs3-medi-js" min="-12" max="12" value="' + RS3_MEDI + '"> <span id="v-medi-js">' + RS3_MEDI + '</span><br><br>' +
    'ALTI <input type="range" id="rs3-alti-js" min="-12" max="12" value="' + RS3_ALTI + '"> <span id="v-alti-js">' + RS3_ALTI + '</span><br><br>' +
    '<hr style="border-color:#444">' +
    '<b style="color:#ff9f43">⚙️ COMPRESSORE</b><br><br>' +
    'SOGLIA <input type="range" id="rs3-comp-thr-js" min="-40" max="0" value="' + RS3_COMP_THRESHOLD + '"> <span id="v-comp-thr-js">' + RS3_COMP_THRESHOLD + '</span><br><br>' +
    'RAPPORTO <input type="range" id="rs3-comp-ratio-js" min="1" max="12" step="0.5" value="' + RS3_COMP_RATIO + '"> <span id="v-comp-ratio-js">' + RS3_COMP_RATIO + '</span><br><br>' +
    '<div style="font-size:.8rem;color:#aaa">Solo per provare! Per salvare per tutti, cambia i numeri in alto in questo file!</div>';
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
      if (filtro === "thr" && rsComp) rsComp.threshold.value = v;
      if (filtro === "ratio" && rsComp) rsComp.ratio.value = v;
    });
  }
  collega("rs3-bassi-js", "v-bassi-js", "bassi");
  collega("rs3-medi-js", "v-medi-js", "medi");
  collega("rs3-alti-js", "v-alti-js", "alti");
  collega("rs3-comp-thr-js", "v-comp-thr-js", "thr");
  collega("rs3-comp-ratio-js", "v-comp-ratio-js", "ratio");
}

function rsInit() {
  rsPrendiAudio();
  if (rsAudio) {
    rsAudio.addEventListener("play", () => {
      rsCreaWebAudio();
      if (rsGain && rsCtx && rsCtx.state === "suspended") rsCtx.resume();
    });
  }
  rs3CreaPannelloToni();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", rsInit);
} else { rsInit(); }

window.rsInit = rsInit;
window.rsAggiornaVolume = rsAggiornaVolume;
