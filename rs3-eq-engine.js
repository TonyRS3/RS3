// ===== rs-eq-engine.js - V363 =====
// Volume + Volume Aumentare (BOOST oltre 100)

let rsAudio = null;
let rsCtx = null;
let rsSource = null;
let rsGain = null;
let rsEqBass = null;
let rsEqMid = null;
let rsEqTreble = null;
let rsWebAudioAttivo = false;

function rsInit(audioElement) {
  rsAudio = audioElement;
  if (!rsAudio) return;
  // Serve per il BOOST, se manca lo aggiungi nel HTML
  rsAudio.crossOrigin = "anonymous";
}

function rsCreaWebAudio() {
  if (rsCtx) return true;
  try {
    rsCtx = new (window.AudioContext || window.webkitAudioContext)();
    rsGain = rsCtx.createGain();
    rsSource = rsCtx.createMediaElementSource(rsAudio);
    rsSource.connect(rsGain);
    rsGain.connect(rsCtx.destination);
    rsWebAudioAttivo = true;
    return true;
  } catch (e) {
    console.log("RS-EQ V363 WebAudio non riuscito:", e);
    rsWebAudioAttivo = false;
    return false;
  }
}

// Questa è la funzione che devi chiamare quando arriva il npoint
function rsAggiornaVolume(dati) {
  if (!rsAudio) rsAudio = document.getElementById("audio");
  if (!rsAudio) return;

  const volume = Number(dati.volume ?? 80);
  const aumentare = Number(dati.volume_aumentare ?? 0);

  // Formula: 80 + 50% = 120
  const finale = volume * (1 + aumentare / 100);
  const gainValore = finale / 100;

  console.log("RS-EQ V363 - volume:", volume, "aumentare:", aumentare, "finale:", finale, "gain:", gainValore);

  // CASO 1: fino a 100 -> volume normale, sicuro come v362
  if (gainValore <= 1) {
    rsAudio.volume = gainValore;
    if (rsGain) rsGain.gain.value = 1;
    return;
  }

  // CASO 2: oltre 100 -> BOOST
  const ok = rsCreaWebAudio();
  if (!ok) {
    rsAudio.volume = 1;
    return;
  }

  if (rsCtx.state === "suspended") rsCtx.resume();
  rsAudio.volume = 1;
  rsGain.gain.value = gainValore;
}

// Per far partire il motore dal tuo file principale, chiama:
// rsInit(document.getElementById("audio"));
// e dopo il fetch npoint chiama:
// rsAggiornaVolume(datiNpoint);

// Rendi le funzioni visibili agli altri file
window.rsInit = rsInit;
window.rsAggiornaVolume = rsAggiornaVolume;
