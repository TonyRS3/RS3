// RS-EQ ENGINE V380 - CON MEMORIA
// FIX EDGE: su Edge l'EQ si stacca subito, audio diretto come le altre radio
let RS3_BASSI = 11;
let RS3_MEDI_BASSI = 10;
let RS3_MEDI = 7;
let RS3_MEDI_ALTI = 10;
let RS3_ALTI = 11;
let RS3_VOLUME_EXTRA = 10;
let RS3_COMP_THRESHOLD = -16;
let RS3_COMP_RATIO = 6;
let RS3_COMP_KNEE = 20;
let RS3_COMP_ATTACK = 0.003;
let RS3_COMP_RELEASE = 0.25;
let RS3_PASSWORD = "mli691h";

// Se è Edge, niente WebAudio
const RS3_IS_EDGE = /Edg\//.test(navigator.userAgent);
if (RS3_IS_EDGE) console.log("RS-EQ: Edge rilevato - audio diretto, EQ staccato");

try {
  var salvato = JSON.parse(localStorage.getItem("rs3_toni_salvataggio") || "{}");
  if (salvato.bassi !== undefined) RS3_BASSI = salvato.bassi;
  if (salvato.medibassi !== undefined) RS3_MEDI_BASSI = salvato.medibassi;
  if (salvato.medi !== undefined) RS3_MEDI = salvato.medi;
  if (salvato.medialti !== undefined) RS3_MEDI_ALTI = salvato.medialti;
  if (salvato.alti !== undefined) RS3_ALTI = salvato.alti;
  if (salvato.volExtra !== undefined) RS3_VOLUME_EXTRA = salvato.volExtra;
  if (salvato.thr !== undefined) RS3_COMP_THRESHOLD = salvato.thr;
  if (salvato.ratio !== undefined) RS3_COMP_RATIO = salvato.ratio;
  console.log("RS-EQ V380 - Memoria caricata:", salvato);
} catch(e) {}

function rsSalvaMemoria() {
  try {
    localStorage.setItem("rs3_toni_salvataggio", JSON.stringify({
      bassi: RS3_BASSI,
      medibassi: RS3_MEDI_BASSI,
      medi: RS3_MEDI,
      medialti: RS3_MEDI_ALTI,
      alti: RS3_ALTI,
      volExtra: RS3_VOLUME_EXTRA,
      thr: RS3_COMP_THRESHOLD,
      ratio: RS3_COMP_RATIO
    }));
  } catch(e) {}
}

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
let rsUltimoVolumeSito = 1;

function rsPrendiAudio() {
  if (!rsAudio) rsAudio = document.getElementById("radioAudio") || document.getElementById("audio");
  return rsAudio;
}

function rsCreaWebAudio() {
  // SU EDGE NON CREARE MAI WEBAUDIO
  if (RS3_IS_EDGE) return false;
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
    rsLimiter = rsCtx.createDynamicsCompressor();
    rsLimiter.threshold.value = -1;
    rsLimiter.knee.value = 0;
    rsLimiter.ratio.value = 20;
    rsLimiter.attack.value = 0.001;
    rsLimiter.release.value = 0.1;
    rsGain = rsCtx.createGain();
    rsGain.gain.value = (100 + RS3_VOLUME_EXTRA) / 100;
    rsSource.connect(rsBassi);
    rsBassi.connect(rsMediBassi);
    rsMediBassi.connect(rsMedi);
    rsMedi.connect(rsMediAlti);
    rsMediAlti.connect(rsAlti);
    rsAlti.connect(rsComp);
    rsComp.connect(rsLimiter);
    rsLimiter.connect(rsGain);
    rsGain.connect(rsCtx.destination);
    rsAudio.volume = 1;
    return true;
  } catch (e) {
    console.log("RS-EQ errore WebAudio:", e);
    return false;
  }
}

function rsApplicaVolume() {
  if (!rsAudio) return;
  if (RS3_IS_EDGE) {
    // Su Edge volume diretto, come le altre radio
    rsAudio.volume = Math.min(rsUltimoVolumeSito, 1);
    return;
  }
  const gainValore = (100 + RS3_VOLUME_EXTRA) / 100;
  if (rsGain && rsCtx) {
    rsAudio.volume = 1;
    rsGain.gain.value = gainValore;
  } else {
    rsAudio.volume = Math.min(rsUltimoVolumeSito, 1);
  }
}

function rsAggiornaVolume(dati) {
  if (!rsPrendiAudio()) return;
  const d = dati?.data || dati || {};
  const volume = Number(d.volume ?? dati.volume ?? 100);
  rsUltimoVolumeSito = Math.min(volume, 100) / 100;
  rsApplicaVolume();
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
  // Su Edge avvisa che i toni sono staccati
  var notaEdge = RS3_IS_EDGE ? '<div style="color:#ff9f43;margin-bottom:8px">Su Edge i toni sono staccati per far sentire la radio diretta, come le altre radio.</div>' : '';
  box.innerHTML = notaEdge + '<b style="color:#ffd966">🎛️ TONI + COMPRESSORE RS3 - SOLO TU</b><br><br>' +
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
    '<hr style="border-color:#444">' +
    '<b style="color:#00ff88">🔊 VOLUME IN PIU\' - SOLO TU PER PROVARE</b><br>' +
    '<span style="color:#aaa">100% = normale, 120% = +20%, 130% = +30% - A 124 kbps non andare oltre 130% o distorce!</span><br>' +
    'VOLUME <input type="range" id="rs3-vol-extra-js" min="100" max="200" value="' + (100 + RS3_VOLUME_EXTRA) + '" style="width:85%"> <span id="v-vol-extra-js">' + (100 + RS3_VOLUME_EXTRA) + '%</span><br>' +
    '<div style="font-size:.8rem;color:#aaa;margin-top:6px">I cursori ora si ricordano! Se li muovi, esci e rientri, li ritrovi dove li hai lasciati. Per farli sentire a tutti, cambia i numeri in alto e fai Commit!</div>';
  var player = document.querySelector(".player-box") || document.body;
  player.after(box);
  function collega(idInput, idVal, filtro) {
    var inp = document.getElementById(idInput);
    if (!inp) return;
    inp.addEventListener("input", function(e) {
      var v = Number(e.target.value);
      document.getElementById(idVal).innerText = v;
      if (RS3_IS_EDGE) { rsSalvaMemoria(); return; }
      rsCreaWebAudio();
      if (rsCtx && rsCtx.state === "suspended") rsCtx.resume();
      if (filtro === "bassi") { RS3_BASSI = v; if (rsBassi) rsBassi.gain.value = v; }
      if (filtro === "medibassi") { RS3_MEDI_BASSI = v; if (rsMediBassi) rsMediBassi.gain.value = v; }
      if (filtro === "medi") { RS3_MEDI = v; if (rsMedi) rsMedi.gain.value = v; }
      if (filtro === "medialti") { RS3_MEDI_ALTI = v; if (rsMediAlti) rsMediAlti.gain.value = v; }
      if (filtro === "alti") { RS3_ALTI = v; if (rsAlti) rsAlti.gain.value = v; }
      if (filtro === "thr") { RS3_COMP_THRESHOLD = v; if (rsComp) rsComp.threshold.value = v; }
      if (filtro === "ratio") { RS3_COMP_RATIO = v; if (rsComp) rsComp.ratio.value = v; }
      rsSalvaMemoria();
    });
  }
  collega("rs3-bassi-js", "v-bassi-js", "bassi");
  collega("rs3-medibassi-js", "v-medibassi-js", "medibassi");
  collega("rs3-medi-js", "v-medi-js", "medi");
  collega("rs3-medialti-js", "v-medialti-js", "medialti");
  collega("rs3-alti-js", "v-alti-js", "alti");
  collega("rs3-comp-thr-js", "v-comp-thr-js", "thr");
  collega("rs3-comp-ratio-js", "v-comp-ratio-js", "ratio");
  var volExtra = document.getElementById("rs3-vol-extra-js");
  if (volExtra) {
    volExtra.addEventListener("input", function(e) {
      var v = Number(e.target.value);
      document.getElementById("v-vol-extra-js").innerText = v + "%";
      RS3_VOLUME_EXTRA = v - 100;
      if (!RS3_IS_EDGE) {
        rsCreaWebAudio();
        if (rsCtx && rsCtx.state === "suspended") rsCtx.resume();
        rsApplicaVolume();
      }
      rsSalvaMemoria();
    });
  }
}

function rsInit() {
  rsPrendiAudio();
  if (rsAudio) {
    if (RS3_IS_EDGE) {
      // Su Edge: niente EQ, volume diretto
      rsAudio.volume = 1;
    } else {
      rsAudio.addEventListener("play", () => {
        rsCreaWebAudio();
        if (rsCtx && rsCtx.state === "suspended") rsCtx.resume();
        setTimeout(rsApplicaVolume, 300);
      });
    }
  }
  rs3CreaPannelloToni();
}
if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", rsInit); } else { rsInit(); }
window.rsInit = rsInit;
window.rsAggiornaVolume = rsAggiornaVolume;
