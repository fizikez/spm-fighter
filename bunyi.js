// Sound: looping music that follows the scene, and effects cut from one file. Everything here was synthesised for this game.
const PETA = {"tekan":[0.1514, 0.09],
  "betul":[0.3615, 1.676],
  "salah":[2.158, 1.231],
  "langkah1":[3.5085, 0.14],
  "langkah2":[3.7685, 0.14],
  "langkah3":[4.0285, 0.14],
  "ayun1":[4.2885, 0.327],
  "ayun2":[4.7355, 0.336],
  "ayun3":[5.1918, 0.324],
  "lompat":[5.6358, 0.542],
  "libas":[6.2975, 0.495],
  "tetak1":[6.9122, 0.633],
  "tetak2":[7.6649, 0.654],
  "tetak3":[8.4392, 0.649],
  "hentam":[9.2084, 1.401],
  "genting":[10.7297, 1.325],
  "sakit":[12.1749, 0.905],
  "jumpa":[13.1997, 2.62],
  "kecil1":[15.9393, 1.532],
  "kecil2":[17.591, 1.608],
  "raung1":[19.3187, 2.16],
  "raung2":[21.5989, 2.165],
  "hantu1":[23.8839, 2.971],
  "hantu2":[26.9749, 2.939],
  "tumbang":[30.0339, 2.684],
  "seru":[32.8379, 2.729],
  "letup":[35.6867, 2.38],
  "s_meteor":[38.1864, 2.846],
  "s_petir":[41.1524, 3.207],
  "s_lohong":[44.4791, 3.409],
  "s_bilah":[48.0082, 2.62],
  "s_cahaya":[50.7479, 3.698],
  "s_pusar":[54.5664, 2.764],
  "bola_caj":[57.4501, 1.721],
  "bola":[59.2908, 0.532],
  "degup":[59.9425, 0.42],
  "menang":[60.4825, 5.264],
  "kalah":[65.8664, 5.692]};
const LAGU = { menu: 54.8572, lawan1: 45.7143, lawan2: 46.1538, boss: 46.6667 };   // exact loop length in seconds
const PRA = .4, KUAT = { menu: .5, lawan1: .4, lawan2: .4, boss: .42 };
let ac, induk, busL, busK, tapis, senyap = false, mahu = "", kini = null, tumpuan = false, sprite = null, mulaS = 0, degupT = 0;
const simpan = new Map(), had = {};
const muat = async f => { const r = await fetch(`./bunyi/${f}.mp3`); if (!r.ok) throw Error(f + " " + r.status); return new Promise(async (a, b) => ac.decodeAudioData(await r.arrayBuffer(), a, b)); };

// Browsers only allow sound after a touch, so the engine starts on the first one.
function hidup() {
  if (ac) { if (ac.state !== "running" && !senyap && !document.hidden) ac.resume().catch(() => {}); return; }
  const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  ac = new A(); induk = ac.createGain(); induk.gain.value = senyap ? 0 : 1; const had = ac.createDynamicsCompressor(); had.threshold.value = -9; had.ratio.value = 6; had.attack.value = .004; had.release.value = .2;
  busL = ac.createGain(); tapis = ac.createBiquadFilter(); tapis.type = "lowpass"; tapis.frequency.value = 16000; tapis.Q.value = .3; busK = ac.createGain(); busK.gain.value = .85;
  busL.connect(tapis).connect(induk); busK.connect(induk); induk.connect(had).connect(ac.destination); if (!senyap) ac.resume?.().catch(() => {});
  // MP3 decoders add different amounts of silence, so a marker click tells where the file really starts.
  muat("kesan").then(b => { const d = b.getChannelData(0), n = Math.min(d.length, b.sampleRate * .24); let p = 0; for (let i = 0; i < n; i++) p = Math.max(p, Math.abs(d[i])); let i = 0; while (i < n && Math.abs(d[i]) < p * .5) i++; mulaS = i / b.sampleRate; sprite = b; }).catch(e => console.warn("Sound effects not loaded:", e));
  if (mahu) main(mahu);
}
for (const e of ["pointerdown", "touchend", "keydown", "click"]) addEventListener(e, hidup, { capture: true, passive: true });
document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend() : senyap || ac.resume().catch(() => {}); });

async function main(n) {
  if (kini?.n === n) return; const lama = kini; kini = { n };
  try { if (!simpan.has(n)) { simpan.set(n, muat(n)); for (const k of simpan.keys()) if (simpan.size > 2 && k !== n && k !== lama?.n) simpan.delete(k); } const b = await simpan.get(n); if (mahu !== n) { if (kini?.n === n) kini = null; pudar(lama, 1); if (mahu) main(mahu); return; }
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime; s.buffer = b; s.loop = true; s.loopStart = PRA; s.loopEnd = PRA + LAGU[n]; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(KUAT[n], t + (lama ? .9 : 1.6)); s.connect(g).connect(busL); s.start(t, PRA); kini = { n, s, g }; pudar(lama, 1.1);
  } catch (e) { simpan.delete(n); kini = null; pudar(lama, 1); console.warn("Music not loaded:", n, e); }
}
function pudar(k, d) { if (!k?.g) return; const t = ac.currentTime; k.g.gain.cancelScheduledValues(t); k.g.gain.setValueAtTime(k.g.gain.value, t); k.g.gain.linearRampToValueAtTime(0, t + d); k.s.stop(t + d + .05); }
export function lagu(n) { mahu = n; if (!ac) return; if (n) main(n); else { pudar(kini, .6); kini = null; } }
// Softer, muffled music while a question is being read; full sound returns with the action.
export function tumpu(ya) { if (tumpuan === ya) return; tumpuan = ya; if (!ac) return; const t = ac.currentTime; busL.gain.setTargetAtTime(ya ? .65 : 1, t, .25); tapis.frequency.setTargetAtTime(ya ? 1500 : 16000, t, .2); }
const undur = (k, d) => { const t = ac.currentTime; busL.gain.cancelScheduledValues(t); busL.gain.setTargetAtTime(k, t, .12); busL.gain.setTargetAtTime(tumpuan ? .65 : 1, t + d, .5); };
// kesan("tetak") picks tetak1, tetak2 ... at random and never the same one twice in a row.
export function kesan(n, { kuat = 1, laju = 1, pan = 0, lambat = 0, ragam = .05 } = {}) {
  if (!sprite || senyap || ac.state !== "running") return; let k = n;
  if (!PETA[n]) { let j = 0; while (PETA[n + (j + 1)]) j++; if (!j) return; let i = 1 + Math.floor(Math.random() * j); if (j > 1 && i === had[n]) i = i % j + 1; had[n] = i; k = n + i; }
  const [o, d] = PETA[k], s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + lambat; s.buffer = sprite; s.playbackRate.value = laju * (1 + (Math.random() * 2 - 1) * ragam); g.gain.value = kuat; s.connect(g);
  if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p).connect(busK); } else g.connect(busK); s.start(t, mulaS + o, d);
}
export function sting(n) { kesan(n, { ragam: 0 }); if (ac && !senyap) undur(.18, PETA[n][1] - 1.6); }
export function degup(ya) { clearInterval(degupT); degupT = 0; if (ya) { const f = () => kesan("degup", { kuat: .75, ragam: 0 }); f(); degupT = setInterval(f, 1050); } }
export function setSenyap(ya) { senyap = ya; if (!ac) return; induk.gain.setTargetAtTime(ya ? 0 : 1, ac.currentTime, .04); if (ya) setTimeout(() => senyap && ac.suspend(), 250); else ac.resume().catch(() => {}); }
export const keadaan = () => ({ ac: ac?.state, lagu: kini?.n, main: !!kini?.s, sprite: !!sprite, mulaS, tumpuan, senyap, simpan: [...simpan.keys()], degup: !!degupT, induk });
