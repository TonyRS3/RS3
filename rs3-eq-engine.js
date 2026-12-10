// RS-EQ ENGINE V372 - Volume + BOOST + TONI + COMPRESSORE + LIMITER + SICUREZZA ANTI-MUTO
// CAPO, CAMBIA SOLO QUESTI NUMERI QUI SOTTO, PER TUTTI!
let RS3_BASSI = 11;
let RS3_MEDI_BASSI = 9;
let RS3_MEDI = -1;
let RS3_MEDI_ALTI = 9;
let RS3_ALTI = 12;

// VOLUME IN PIU' PER TUTTI - CAMBIA SOLO QUESTO!
// 0 = normale, 20 = +20% piu' forte, 30 = tanto forte
let RS3_VOLUME_EXTRA = 20;

// COMPRESSORE - CAMBIA SOLO THRESHOLD E RATIO!
let RS3_COMP_THRESHOLD = -3;
let RS3_COMP_RATIO = 4;
let RS3_COMP_KNEE = 20;
let RS3_COMP_ATTACK = 0.003;
let RS3_COMP_RELEASE = 0.25;

// PASSWORD PER IL PANNELLO TONI
let RS3_PASSWORD = "mli691h";

let rsAudio = null;
let rsCtx = null;
let rsGain = null;
let rsSource = null;
let rsBassi = null;
let rsMediBassi = null;
let rsMedi = null;
let rsMediAlti = null;
let rsAlti = null;
let rsComp = null;
let rsLimiter = null;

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
    rsMediBassi = rsCtx.createBiquadFilter();
    rsMediBassi.type = "peaking";
    rsMediBassi.frequency.value = 300;
    rsMediBassi.Q.value = 1;
    rsMediBassi.gain.value = RS3_MEDI_BASSI;
    rsMedi = rsCtx.createBiquadFilter();
    rsMedi.type = "peaking";
    rsMedi.frequency.value = 1000;
    rsMedi.Q.value = 1;
    rsMedi.gain.value = RS3_MEDI;
    rsMediAlti = rsCtx.createBiquadFilter();
    rsMediAlti.type = "peaking";
    rsMediAlti.frequency.value = 2500;
    rsMediAlti.Q.value = 1;
    rsMediAlti.gain.value = RS3_MEDI_ALTI;
    rsAlti = rsCtx.createBiquadFilter();
    rsAlti.type = "highshelf";
    rsAlti.frequency.value = 4000;
    rsAlti.gain.value = RS3_ALTI;
    rsComp = rsCtx.createDynamicsCompressor();
    rsComp.threshold.value = RS3_COMP_THRESHOLD;
    rsComp.knee.value = RS3_COMP_KNEE;
    rsComp.ratio.value = RS3_COMP_RATIO;
    rsComp.attack.value = RS3_COMP_ATTACK;
    rsComp.release.value = RS3_COMP_RELEASE;
    rsGain = rsCtx.createGain();
    rsGain.gain.value = 1;
    rsLimiter = rsCtx.createDynamicsCompressor();
    rsLimiter.threshold.value = -1;
    rsLimiter.knee.value = 0;
    rsLimiter.ratio.value = 20;
    rsLimiter.attack.value = 0.001;
    rsLimiter.release.value = 0.1;
    rsSource.connect(rsBassi);
    rsBassi.connect(rsMediBassi);
    rsMediBassi.connect(rsMedi);
    rsMedi.connect(rsMediAlti);
    rsMediAlti.connect(rsAlti);
    rsAlti.connect(rsComp);
    rsComp.connect(rsGain);
    rsGain.connect(rsLimiter);
    rsLimiter.connect(rsCtx.destination);
    return true;
  } catch (e) {
    console.log("RS-EQ errore WebAudio:", e);
    return false;
  }
}

function rsSbloccaAudio() {
  if (rsCtx && rsCtx.state === "suspended") rsCtx.resume();
  if (rsAudio && rsAudio.paused === false && rsGain) {
    // Se l'audio sta suonando, ricalcola il volume con il BOOST
    rsAggiornaVolume({ volume: Math.round(rsAudio.volume * 100), volume_aumentare: 0 });
  }
}

function rsAggiornaVolume(dati) {
  if (!rsPrendiAudio()) return;
  const d = dati?.data || dati || {};
  const aumentare = Number(d.volume_aumentare ?? d.volumeAumentare ?? d.aumentare ?? d.boost ?? dati.volume_aumentare ?? 0);
  const volume = Number(d.volume ?? dati.volume ?? 80);
  const finale = volume * (1 + (aumentare + RS3_VOLUME_EXTRA) / 100);
  const gainValore = finale / 100;
  console.log("RS-EQ V372 - volume:", volume, "aumentare:", aumentare, "extra:", RS3_VOLUME_EXTRA, "finale:", finale, "gain:", gainValore);
  // SICUREZZA ANTI-MUTO: se l'audio e' in pausa o non e' ancora partito, non forzare WebAudio
  if (rsAudio.paused) {
    rsAudio.volume = Math.min(gainValore, 1);
    if (rsGain) rsGain.gain.value = 1;
    return;
  }
  if (gainValore <= 1) {
    rsAudio.volume = gainValore;
    if (rsGain) rsGain.gain.value = 1;
    return;
  }
  const ok = rsCreaWebAudio();
  if (!ok) { rsAudio.volume = 1; return; }
  if (rsCtx.state === "suspended") {
    // Se il browser non ha ancora sbloccato, suona normale e non restare muto
    rsCtx.resume();
    rsAudio.volume = 1;
    rsGain.gain.value = Math.min(gainValore, 1.2);
    return;
  }
  rsAudio.volume = 1;
  rsGain.gain.value = gainValore;
}

function rs3CreaPannelloToni() {
  var url = window.location.search;
  if (!url.includes("toni=1")) return;
  if (!url.includes("pass=" + RS3_PASSWORD)) {
    var prova = prompt("🔒 Scrivi la password per i TONI:");
    if (prova !== RS3_PASSWORD) { alert("Password sbagliata!"); return; }
  }
  if (document.getElementById("rs3-toni-js")) return;
  var box = document.createElement("div");
  box.id = "rs3-toni-js";
  box.style.cssText = "text-align:center;padding:12px;background:#111;color:#fff;border:2px solid #ffd966;border-radius:12px;max-width:560px;margin:10px auto;";
  box.innerHTML = '<b style="color:#ffd966">🎛️ TONI + COMPRESSORE RS3 - SOLO TU</b><br><br>' +
    '<div style="text-align:left;max-width:420px;margin:0 auto">' +
    '🔊 <b>BASSI</b> <span style="color:#aaa">- 200 Hz - Botto</span><br>' +
    '<input type="range" id="rs3-bassi-js" min="-12" max="12" value="' + RS3_BASSI + '" style="width:85%"> <span id="v-bassi-js">' + RS3_BASSI + '</span><br><br>' +
    '<hr style="border-color:#333">' +
    '<b style="color:#5dade2">🎤 MEDI - La Voce</b><br><br>' +
    'MEDIO-BASSO <span style="color:#aaa">300 Hz - Voce grossa</span><br>' +
    '<input type="range" id="rs3-medibassi-js" min="-12" max="12" value="' + RS3_MEDI_BASSI + '" style="width:85%"> <span id="v-medibassi-js">' + RS3_MEDI_BASSI + '</span><br><br>' +
    'MEDIO <span style="color:#aaa">1000 Hz - Voce normale</span><br>' +
    '<input type="range" id="rs3-medi-js" min="-12" max="12" value="' + RS3_MEDI + '" style="width:85%"> <span id="v-medi-js">' + RS3_MEDI + '</span><br><br>' +
    'MEDIO-ALTO <span style="color:#aaa">2500 Hz - Voce chiara</span><br>' +
    '<input type="range" id="rs3-medialti-js" min="-12" max="12" value="' + RS3_MEDI_ALTI + '" style="width:85%"> <span id="v-medialti-js">' + RS3_MEDI_ALTI + '</span><br><br>' +
    '<hr style="border-color:#333">' +
    '✨ <b>ALTI</b> <span style="color:#aaa">- 4000 Hz - Brillantezza</span><br>' +
    '<input type="range" id="rs3-alti-js" min="-12" max="12" value="' + RS3_ALTI + '" style="width:85%"> <span id="v-alti-js">' + RS3_ALTI + '</span><br><br>' +
    '</div>' +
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
      if (filtro === "medibassi" && rsMediBassi) rsMediBassi.gain.value = v;
      if (filtro === "medi" && rsMedi) rsMedi.gain.value = v;
      if (filtro === "medialti" && rsMediAlti) rsMediAlti.gain.value = v;
      if (filtro === "alti" && rsAlti) rsAlti.gain.value = v;
      if (filtro === "thr" && rsComp) rsComp.threshold.value = v;
      if (filtro === "ratio" && rsComp) rsComp.ratio.value = v;
    });
  }
  collega("rs3-bassi-js", "v-bassi-js", "bassi");
  collega("rs3-medibassi-js", "v-medibassi-js", "medibassi");
  collega("rs3-medi-js", "v-medi-js", "medi");
  collega("rs3-medialti-js", "v-medialti-js", "medialti");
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
      // Appena parte, ricalcola volume con BOOST
      setTimeout(() => rsSbloccaAudio(), 200);
    });
  }
  // Sblocca audio al primo tocco sullo schermo
  document.addEventListener("click", rsSbloccaAudio, { once: false });
  document.addEventListener("touchstart", rsSbloccaAudio, { once: false });
  rs3CreaPannelloToni();
}
if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", rsInit); } else { rsInit(); }
window.rsInit = rsInit;
window.rsAggiornaVolume = rsAggiornaVolume;
