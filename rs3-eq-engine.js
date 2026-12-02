// RS-EQ ENGINE V364 - Volume + BOOST
let rsAudio = null;
let rsCtx = null;
let rsGain = null;
let rsSource = null;

function rsCreaWebAudio() {
  try {
    if (!rsAudio) rsAudio = document.getElementById("audio");
    if (!rsAudio) return false;
    if (rsCtx && rsGain) return true;

    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;

    rsCtx = new AC();
    rsSource = rsCtx.createMediaElementSource(rsAudio);
    rsGain = rsCtx.createGain();
    rsGain.gain.value = 1;

    rsSource.connect(rsGain);
    rsGain.connect(rsCtx.destination);
    return true;
  } catch (e) {
    console.log("RS-EQ errore WebAudio:", e);
    return false;
  }
}

// Questa è la funzione che devi chiamare quando arriva il npoint
function rsAggiornaVolume(dati) {
  if (!rsAudio) rsAudio = document.getElementById("audio");
  if (!rsAudio) return;

  // Cerca volume_aumentare ovunque sia
  const d = dati?.data || dati || {};
  const aumentare = Number(d.volume_aumentare ?? d.volumeAumentare ?? d.aumentare ?? d.boost ?? dati.volume_aumentare ?? 0);
  const volume = Number(d.volume ?? dati.volume ?? 80);

  // Formula: 80 + 50% = 120
  const finale = volume * (1 + aumentare / 100);
  const gainValore = finale / 100;

  console.log("RS-EQ V364 - volume:", volume, "aumentare:", aumentare, "finale:", finale, "gain:", gainValore);

  // CASO 1: fino a 100 -> volume normale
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

function rsInit() {
  rsAudio = document.getElementById("audio");
  if (rsAudio) {
    rsAudio.addEventListener("play", () => {
      if (rsGain && rsCtx && rsCtx.state === "suspended") rsCtx.resume();
    });
  }
}

window.rsInit = rsInit;
window.rsAggiornaVolume = rsAggiornaVolume;
