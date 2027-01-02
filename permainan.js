// Game flow: menu, map, run, battle and save.
import * as B from "./bunyi.js";
const $ = id => document.getElementById(id);
const el = (t, teks, kelas) => { const e = document.createElement(t); if (teks != null) e.textContent = teks; if (kelas) e.className = kelas; return e; };
const kocok = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const tidur = ms => new Promise(r => setTimeout(r, ms));

const BAB = {
  "F4-1": "Measurement", "F4-2": "Force and Motion I", "F4-3": "Gravitation", "F4-4": "Heat", "F4-5": "Waves", "F4-6": "Light and Optics",
  "F5-1": "Force and Motion II", "F5-2": "Pressure", "F5-3": "Electricity", "F5-4": "Electromagnetism", "F5-5": "Electronics", "F5-6": "Nuclear Physics", "F5-7": "Quantum Physics"
};
const LEVEL = 10; // levels in each chapter
const semua = Object.keys(BAB), F4 = semua.filter(b => b[1] === "4"), F5 = semua.filter(b => b[1] === "5");
const MOD = {
  f4: { nama: "Form 4", ket: "6 chapters, 60 levels", dunia: F4.map(b => ({ tema: b, bab: [b] })) },
  f5: { nama: "Form 5", ket: "7 chapters, 70 levels", dunia: F5.map(b => ({ tema: b, bab: [b] })) },
  campur: { nama: "Mixed", ket: "Form 4 and 5 together, 80 levels", dunia: ["F4-2", "F5-3", "F4-5", "F5-6", "F4-3", "F5-4", "F4-4", "F5-7"].map(t => ({ tema: t, bab: semua })) }
};
const MUSUH = ["", "Goblin", "Imp", "Orc Raider", "Dark Mage", "Ogre", "Reaper", "Frost Demon", "Dread Knight", "Orc Warlord", "Overlord"];
const DMG = [0, 10, 10, 12, 14, 16, 18, 20, 22, 24, 26];
// Question tiers asked at each level, from 1 to 5 questions.
const TAHAP = [[], [1], [1], [1, 1], [1, 2], [1, 2, 3], [2, 2, 3], [1, 2, 3, 3], [2, 2, 3, 3], [2, 2, 3, 3, 3], [2, 3, 3, 3, 3]];
const KUASA = [0, 100, 180, 320], NAMA_TAHAP = ["", "Attack", "Leaping Slash", "Magic"];

// Combo: correct answers in a row raise the damage. It carries on into the next level and breaks on a wrong answer.
const GANDA = [1, 1, 1.1, 1.25, 1.4, 1.5], ganda = n => GANDA[Math.min(n, 5)], darjah = n => n >= 5 ? 2 : n >= 3 ? 1 : 0;

/* ---------- save ---------- */
const KUNCI = "spm-fighter-physics";
const kosong = () => ({ f4: "", f5: "", campur: "" });
let data = { kemajuan: kosong(), nama: "", token: "", belumHantar: false, senyap: false, guna: {}, salah: {}, lapor: {}, harian: null, watak: "", namaHero: "" };
try { const d = JSON.parse(localStorage.getItem(KUNCI)); if (d) data = { ...data, ...d, kemajuan: { ...kosong(), ...d.kemajuan } }; } catch {}
// Teacher link: opening the game once with #guru=<code> unlocks every level on that device only; #guru=off locks it again.
// Only a fingerprint of the code is kept here, so reading this file does not reveal it.
const cap = t => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let n = 0; n < 2000; n++) for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i) + n; a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); a ^= b >>> 15; b ^= a >>> 13; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const pautanGuru = () => { const k = /^#guru=(.+)$/.exec(location.hash)?.[1]; if (!k) return false; history.replaceState(null, "", location.pathname + location.search); data.guru = k === "off" ? "" : k; try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch {} return true; };
pautanGuru(); const guru = !!data.guru && cap(data.guru) === "mu3ty11ganzxa"; addEventListener("hashchange", () => pautanGuru() && location.reload());
const simpanTempatan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch {} };
const gabung = (a, b) => { const k = kosong(); for (const m in k) { const x = a[m] || "", y = b[m] || ""; for (let i = 0; i < Math.max(x.length, y.length); i++) k[m] += Math.max(+x[i] || 0, +y[i] || 0); } return k; };
async function api(badan) {
  const r = await fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(badan), signal: AbortSignal.timeout(20000) });
  const j = await r.json(); if (!j.ok) { const e = new Error(j.ralat || "Server error."); e.pelayan = true; throw e; } return j;
}
async function hantar() {
  if (!API_URL || !data.token) return;
  data.belumHantar = true; simpanTempatan();
  const token = data.token;
  try {
    const j = await api({ aksi: "simpan", token, kemajuan: data.kemajuan });
    if (data.token !== token) return;
    data.kemajuan = gabung(data.kemajuan, j.kemajuan); data.belumHantar = false; simpanTempatan();
  } catch {}
  lukisAkaun();
}

const hariKL = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10);
// Counts this device once a day under a random number; nothing about the player is sent. The teacher's device is not counted.
async function lapor() {
  if (!API_URL || guru || data.lawat === hariKL()) return;
  if (!data.peranti) { data.peranti = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join(""); simpanTempatan(); }
  try { await api({ aksi: "lawat", id: data.peranti }); data.lawat = hariKL(); simpanTempatan(); } catch {}
}

/* ---------- soalan ---------- */
let bank = BANK;
async function ambilSoalan() {
  if (!API_URL) return;
  try {
    const j = await (await fetch(API_URL, { signal: AbortSignal.timeout(20000) })).json();
    const sah = (j.soalan || []).filter(q => BAB[q.bab] && [1, 2, 3].includes(q.tahap) && [q, q.en].every(x => x?.soalan && x.pilihan?.length === 4 && x.pilihan.every(Boolean) && new Set(x.pilihan).size === 4));
    const ada = new Set(sah.map(q => q.bab + q.tahap));
    bank = [...sah, ...BANK.filter(q => !ada.has(q.bab + q.tahap))];
  } catch {}
}
// Every question asked is remembered on this device, so none comes back until the whole chapter has been seen.
const kunciQ = q => { let h = 5381; for (const c of q.bab + q.soalan) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
function pilihSoalan(bab, tahap, guna) {
  const kali = q => data.guna[kunciQ(q)] || 0, semuaQ = bank.filter(q => bab.includes(q.bab)), min = Math.min(...semuaQ.map(kali)), baru = semuaQ.filter(q => kali(q) === min && !guna.has(q.soalan));
  // Same difficulty first; when those run out, take an unseen one from the nearest difficulty.
  let c = []; for (const t of [tahap, tahap === 1 ? 2 : tahap === 3 ? 2 : 3, tahap === 1 ? 3 : 1]) if (!c.length) c = baru.filter(q => q.tahap === t);
  if (!c.length) c = semuaQ.filter(q => q.tahap === tahap && !guna.has(q.soalan)); if (!c.length) c = semuaQ;
  const q = kocok(c)[0]; data.guna[kunciQ(q)] = min + 1; guna.add(q.soalan); simpanTempatan(); return q;
}

// Questions answered wrongly are kept on this device, per player, until they are answered correctly.
const senaraiSalah = () => data.salah[data.nama || "-"] ||= [];
function catat(q, benar) { const s = senaraiSalah(), k = kunciQ(q), i = s.indexOf(k); if (benar && i >= 0) s.splice(i, 1); if (!benar && i < 0) s.push(k); simpanTempatan(); }
const soalanSalah = () => { const m = new Map(bank.map(q => [kunciQ(q), q])); return senaraiSalah().map(k => m.get(k)).filter(Boolean); };

// Teacher's report: how often each question is answered and missed, sent in batches with no player name. Retries in My Mistakes and practice runs are left out.
function kiraLaporan(q, benar) { if (!API_URL || guru) return; const r = data.lapor[kunciQ(q)] ||= [0, 0]; r[0]++; if (!benar) r[1]++; simpanTempatan(); }
let laporSibuk = false;
async function hantarLaporan(had = 1) {
  const s = Object.entries(data.lapor).slice(0, 60); if (laporSibuk || !API_URL || guru || !data.token || s.reduce((a, [, r]) => a + r[0], 0) < had) return;
  laporSibuk = true;
  try { await api({ aksi: "laporan", token: data.token, hasil: s.map(([k, [n, x]]) => [k, Math.min(n, 50), Math.min(x, 50)]) }); for (const [k, [n, x]] of s) { const r = data.lapor[k]; r[0] -= n; r[1] -= x; if (r[0] <= 0) delete data.lapor[k]; } simpanTempatan(); } catch {}
  laporSibuk = false;
}

/* ---------- Daily Boss ---------- */
// One boss for Form 4 and one for Form 5, each with its own ranking. Everyone in a form gets the same boss and questions: the choice depends only on the form and the date in Malaysia.
const TAHAP_HARIAN = [1, 2, 2, 3, 3], HP_HARIAN = TAHAP_HARIAN.reduce((a, t, i) => a + Math.round(KUASA[t] * ganda(i + 1)), 0), TING = { f4: ["Form 4", F4], f5: ["Form 5", F5] };
const cincang = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return h >>> 0; };
const bosHarian = (hari, f) => ({ lv: 6 + cincang(hari + f + "bos") % 5, tema: TING[f][1][cincang(hari + f + "dunia") % TING[f][1].length] });
function soalanHarian(hari, f) {
  const susun = bank.filter(q => TING[f][1].includes(q.bab)).map(q => [cincang(hari + kunciQ(q)), q]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pilih = [];
  for (const t of TAHAP_HARIAN) pilih.push(susun.find(q => q.tahap === t && !pilih.includes(q) && !pilih.some(p => p.bab === q.bab)) || susun.find(q => q.tahap === t && !pilih.includes(q)));
  return pilih;
}
const harianKini = f => { const h = data.harian?.[f]; return h?.hari === hariKL() && h.nama === data.nama ? h : null; };
// Only the first finished try of the day counts, once for each form. A score that could not be sent is tried again the next time the menu opens.
let harianSibuk = null;
const hantarHarian = () => harianSibuk ||= (async () => {
  for (const f in TING) {
    const h = data.harian?.[f]; if (!API_URL || !data.token || !h?.siap || h.hantar || h.nama !== data.nama) continue;
    try { const j = await api({ aksi: "harian", token: data.token, ting: f, hari: h.hari, mata: h.mata, betul: h.betul }); h.hantar = true; h.mata = j.mata; rankMasa = 0; simpanTempatan(); }
    catch (e) { if (e.pelayan && h.hari !== hariKL()) { h.hantar = true; simpanTempatan(); } }
  }
})().finally(() => harianSibuk = null);

/* ---------- bunyi ---------- */
const BUNYI = {
  tekan: () => B.kesan("tekan", { kuat: .7 }), jumpa: () => B.kesan("jumpa", { kuat: .8, ragam: 0 }), betul: () => B.kesan("betul", { kuat: .6, ragam: 0 }), salah: () => B.kesan("salah", { kuat: .8, ragam: 0 }),
  serang: () => B.kesan("tetak", { kuat: .8 }), hentam: () => B.kesan("hentam", { kuat: .9 }), genting: () => B.kesan("genting", { kuat: .9 }), letup: () => B.kesan("letup"), sakit: () => B.kesan("sakit"),
  menang: () => B.sting("menang"), kalah: () => B.sting("kalah")
};
const IKON = { on: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM17 9a4 4 0 010 6"/></svg>', off: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4"/></svg>' };
const butangBunyi = [$("bunyiBtn"), $("bunyiMenu")];
function lukisBunyi() { butangBunyi.forEach(b => { b.innerHTML = data.senyap ? IKON.off : IKON.on; b.setAttribute("aria-label", data.senyap ? "Turn sound on" : "Mute sound"); }); }
butangBunyi.forEach(b => b.onclick = () => { data.senyap = !data.senyap; simpanTempatan(); B.setSenyap(data.senyap); lukisBunyi(); BUNYI.tekan(); });
B.setSenyap(!!data.senyap); lukisBunyi();
const laguLawan = (tema, lv) => lv === LEVEL ? "boss" : +tema.at(-1) % 2 ? "lawan1" : "lawan2", tenang = () => { B.degup(false); B.tumpu(false); B.lagu("menu"); };

/* ---------- adegan 3D (ada sandaran jika telefon tak menyokong) ---------- */
const tengah = () => ({ x: innerWidth / 2, y: innerHeight * .3 });
let adegan = { setDunia() {}, hero() {}, naik: async () => {}, ruang() {}, menu() {}, lari: () => tidur(600), serang: async (t, g, f) => { f(0, 1); await tidur(700); }, kena: async f => { f(); await tidur(500); }, tewas: () => tidur(600), kalah: () => tidur(300), skrinMusuh: tengah, skrinHero: tengah };
try { const a = await import("./adegan.js?v=9"); await a.sedia(k => { $("muatBar").style.width = k * 100 + "%"; }); adegan = a.buatAdegan($("kanvas")); } catch (e) { console.warn("Running without 3D:", e); }

const ukurPanel = () => { const k = $("panel").getBoundingClientRect(), z = document.querySelector("#fz:not(.sorok)"); k.width ? adegan.ruang(k.top, k.left, z ? z.offsetWidth + 16 : 0) : adegan.ruang(0, 0, 0); };
new ResizeObserver(ukurPanel).observe($("panel")); addEventListener("resize", ukurPanel);

/* ---------- kalkulator FZCalc (game tetap jalan tanpanya) ---------- */
let fz = { tutup() {}, sedia() {} };
try { fz = (await import("./fzcalc.js?v=7")).buatFZ({ tukar: () => { ukurPanel(); rumus.letak(); }, panel: $("panel"), soalan: $("soalan"), butang: $("fzBtn") }); } catch (e) { console.warn("Running without FZCalc:", e); $("fzBtn").hidden = true; }

/* ---------- kad formula (game tetap jalan tanpanya) ---------- */
let rumus = { soalan() {}, tutup() {}, letak() {} };
try { rumus = (await import("./rumus.js?v=1")).buatRumus({ panel: $("panel"), butang: $("rumusBtn") }); } catch (e) { console.warn("Running without formulas:", e); $("rumusBtn").hidden = true; }

/* ---------- skrin ---------- */
let sesi = 0, modKini = "f4", jenisKini = "biasa"; const sediaBank = ambilSoalan();
function tunjuk(id) { fz.tutup(); rumus.tutup(); ["menu", "pilih", "peta", "hud"].forEach(s => $(s).hidden = s !== id); $("sepanduk").className = ""; }
const jumlah = m => [...data.kemajuan[m]].reduce((a, b) => a + +b, 0);
const rankKini = () => pangkatKe(jumlah("f4") + jumlah("f5") + jumlah("campur")), segarHero = (w = data.watak || "l") => adegan.hero(w, rankKini()); // the hero wears the suit of the player's rank
const teksBintang = n => "★".repeat(n) + "☆".repeat(3 - n);
// A player's title comes from all their stars together: a new name every 100, and I to IV for every 25 inside it. 600 and above is Legend.
const PANGKAT = ["Rookie", "Fighter", "Knight", "Elite", "Champion", "Master", "Legend"];
const pangkatKe = n => Math.min(6, Math.floor(n / 100)), lambang = i => { const g = el("img"); g.src = `./pangkat-${i}.webp`; g.alt = ""; g.decoding = "async"; return g; };
const sutFail = i => i < 2 ? 0 : Math.min(6, i); // Rookie and Fighter share the first outfit
const tangga = (ol, aku = -1, sut = false) => ol.replaceChildren(...PANGKAT.map((n, i) => { const l = el("li", null, i === aku ? "aku" : ""), b = el("b", n, "pangkat"); b.dataset.p = i; const jl = el("span", `${i * 100}–${i < 6 ? i * 100 + 99 : 630} ★`); if (sut) { const d = el("div"), k = el("button", null, "sutKecil"), g = el("img"); ol.classList.add("sut"); k.type = "button"; k.setAttribute("aria-label", `See the ${n} armour`); g.src = `./sut-${sutFail(i)}-k.webp`; g.alt = ""; g.loading = "lazy"; k.append(g); k.onclick = () => bukaSut(i); d.append(b, jl); l.append(lambang(i), d, k); } else l.append(lambang(i), b, jl); return l; }));
const pangkat = n => { const i = Math.min(6, Math.floor(n / 100)), e = el("small", PANGKAT[i] + (i < 6 ? " " + ["I", "II", "III", "IV"][Math.floor(n % 100 / 25)] : ""), "pangkat"); e.dataset.p = i; return e; };
function lukisAkaun() {
  const log = !!data.token; lukisHadiah(); $("hadiahBtn").hidden = !API_URL; $("rankBtn").hidden = !API_URL; $("akaunBtn").hidden = !API_URL; $("heroBtn").hidden = !!API_URL && !log && !guru && !data.watak;
  $("heroTeks").textContent = log || data.namaHero ? namaHero() : "Welcome";
  $("akaunTeks").textContent = guru && !log ? "Teacher mode: all levels open" : !API_URL ? "Saved on this device" : !log ? "Not logged in" : data.belumHantar ? "Not synced yet" : "";
  if (log && API_URL && !data.belumHantar) $("akaunTeks").append(pangkat(jumlah("f4") + jumlah("f5") + jumlah("campur")), ", saved");
  $("akaunBtn").textContent = log ? "Log out" : "Log in";
}
function keMenu() {
  if (perluLog()) return keLog();
  $("menuPanel").hidden = false; if ($("pilihBorang").parentNode === $("menu")) $("pilih").append($("pilihBorang"));
  sesi++; tenang(); tunjuk("menu"); adegan.setDunia("F4-1"); adegan.menu(); segarHero(); lukisAkaun();
  $("modSenarai").replaceChildren(...Object.entries(MOD).map(([k, m]) => {
    const b = el("button", null, "mod"); b.append(el("b", m.nama), el("small", m.ket), el("span", data.kemajuan[k].length ? `${data.kemajuan[k].length}/${m.dunia.length * LEVEL}` : "Start"));
    b.onclick = () => { BUNYI.tekan(); modKini = k; data.watak ? kePeta() : kePilih(kePeta); }; return b;
  }));
  lukisKhas(); hantarHarian(); hantarLaporan(); rankKecil();
}
function lukisKhas() {
  const jalan = f => () => { BUNYI.tekan(); data.watak ? f() : kePilih(f); }, n = soalanSalah().length, hh = Object.keys(TING).map(f => [f.toUpperCase(), harianKini(f)]), siap = hh.filter(([, h]) => h?.siap), separuh = hh.find(([, h]) => h && !h.siap);
  $("harianTeks").textContent = separuh ? `Continue ${separuh[0]}, ${5 - separuh[1].n} left` : siap.length ? siap.map(([f, h]) => `${f}: ${h.mata}`).join(", ") : "New boss every day"; $("harianBtn").onclick = jalan(pilihHarian);
  $("ulangTeks").textContent = n ? `${n} ${n === 1 ? "question" : "questions"} to fix` : "Nothing to fix yet"; $("ulangBtn").disabled = !n; $("ulangBtn").onclick = jalan(mulaUlang);
}
const namaHero = () => data.nama || data.namaHero || "Hero";
// Students log in once, before the first level. If the server can't be reached they may still play, and are asked again next time.
let luarTalian = false;
const perluLog = () => !!API_URL && !data.token && !guru && !luarTalian;
// Hero picker: the 3D hero behind the panel changes as the player taps.
let lepasPilih = null;
const susunBorang = (rumah, sebelum, log) => { rumah.insertBefore($("pilihBorang"), sebelum); $("menuPanel").hidden = log; $("masukKotak").hidden = !log; $("pilihSiap").hidden = log; $("ralat").textContent = ""; pilihWatak(data.watak || "l"); };
function kePilih(lepas) { sesi++; lepasPilih = lepas; tunjuk("pilih"); adegan.setDunia("F4-1"); adegan.menu(); susunBorang($("pilih"), null, false); }
// Login is the first page: the same page as the menu, with the login form in place of the stage menu.
const NOTA = $("pilihNota").textContent;
function keLog() {
  sesi++; lepasPilih = keMenu; tenang(); tunjuk("menu"); adegan.setDunia("F4-1"); adegan.menu(); lukisAkaun(); susunBorang($("menu"), $("kredit"), true); rankKecil();
  const balik = guru || luarTalian; $("tanpaLog").textContent = balik ? "Back to menu" : "Play without saving online"; $("tanpaLog").hidden = !balik;
}
function pilihWatak(w) { $("pilihBorang").dataset.w = w; $("pilihBorang").querySelectorAll("[data-w]").forEach(b => b.setAttribute("aria-pressed", b.dataset.w === w)); segarHero(w); }
$("pilihBorang").querySelectorAll("button[data-w]").forEach(b => b.onclick = () => { BUNYI.tekan(); pilihWatak(b.dataset.w); });
$("heroBtn").onclick = () => { BUNYI.tekan(); kePilih(keMenu); };
$("pilihBalik").onclick = () => { BUNYI.tekan(); segarHero(); keMenu(); };
const siapPilih = () => { data.watak = $("pilihBorang").dataset.w; simpanTempatan(); lepasPilih(); };
$("tanpaLog").onclick = () => { BUNYI.tekan(); luarTalian = true; siapPilih(); };
$("pilihBorang").onsubmit = async e => {
  e.preventDefault(); BUNYI.tekan(); if ($("masukKotak").hidden) return siapPilih();
  const aksi = e.submitter?.value || "daftar", nama = $("nama").value.trim(), pin = $("pin").value, r = $("ralat"), s = sesi;
  if (!/^[A-Za-z0-9_]{3,15}$/.test(nama)) { r.textContent = "Nickname: 3 to 15 letters or numbers, no spaces."; return $("nama").focus(); }
  if (!/^\d{4}$/.test(pin)) { r.textContent = "The PIN must be exactly 4 digits."; return $("pin").focus(); }
  const btn = $("pilihBorang").querySelectorAll("button"); btn.forEach(b => b.disabled = true); r.textContent = "One moment...";
  try {
    const j = await api({ aksi, nama, pin });
    data.nama = j.nama; data.token = j.token; data.kemajuan = gabung(data.kemajuan, j.kemajuan); $("pin").value = ""; $("nama").blur(); $("pin").blur(); rankMasa = 0;
    if (s === sesi) siapPilih(); else simpanTempatan(); $("pilihNota").textContent = NOTA; lukisHadiah(); if (mahuHadiah && !$("menu").hidden) ambilHadiah();
    hantar();
  } catch (x) { r.textContent = x.pelayan ? x.message : "Can't connect. Check your internet and try again."; if (!x.pelayan) $("tanpaLog").hidden = false; }
  btn.forEach(b => b.disabled = false);
};
function kePeta() {
  sesi++; tunjuk("peta"); adegan.menu();
  const m = MOD[modKini], p = data.kemajuan[modKini];
  $("petaTajuk").textContent = m.nama; $("petaBintang").textContent = `★ ${jumlah(modKini)}/${m.dunia.length * LEVEL * 3}`;
  $("senarai").replaceChildren(...m.dunia.map((d, w) => {
    const k = el("div", null, "tetingkap dunia" + (w * LEVEL > p.length ? " kunci" : ""));
    k.style.setProperty("--w", warna[d.tema]);
    const nod = el("div", null, "nod");
    for (let j = 0; j < LEVEL; j++) {
      const i = w * LEVEL + j, b = el("button", j + 1), s = +p[i] || 0;
      b.append(el("small", s ? "★".repeat(s) : "")); b.disabled = !guru && i > p.length;
      if (s) b.classList.add("siap"); if (i === p.length) b.classList.add("kini");
      b.setAttribute("aria-label", `Level ${j + 1}, ${MUSUH[j + 1]}` + (s ? `, ${s} stars` : b.disabled ? ", locked" : ""));
      b.onclick = () => { BUNYI.tekan(); mula(i); }; nod.append(b);
    }
    k.append(el("h3", namaDunia[d.tema]), el("p", d.bab.length > 1 ? "All chapters mixed" : `Chapter ${d.tema[3]}: ${BAB[d.tema]}`), nod); return k;
  }));
  $("senarai").querySelector(".kini")?.scrollIntoView({ block: "center" });
}
const namaDunia = { "F4-1": "Village of Measures", "F4-2": "Forest of Force", "F4-3": "Gravity Heights", "F4-4": "Ember Caverns", "F4-5": "Sea of Waves", "F4-6": "Temple of Light", "F5-1": "Frostpeak", "F5-2": "Pressure Deep", "F5-3": "Volt City", "F5-4": "Magnet Isle", "F5-5": "Circuit Ruins", "F5-6": "Atomic Desert", "F5-7": "Quantum Realm" };
const warna = { "F4-1": "#ffb443", "F4-2": "#8be04e", "F4-3": "#b58cff", "F4-4": "#ff8a55", "F4-5": "#35d6d0", "F4-6": "#ffe066", "F5-1": "#6cc5ff", "F5-2": "#3be0b5", "F5-3": "#ffe14a", "F5-4": "#ff8298", "F5-5": "#4dffb8", "F5-6": "#b6f03c", "F5-7": "#ff8cec" };

/* ---------- lawan ---------- */
function sepanduk(teks, kecil) { const s = $("sepanduk"); s.replaceChildren(teks, el("small", kecil)); s.className = "nampak"; }
function angka(p, teks, kelas = "") { const a = el("div", teks, "angka " + kelas); a.style.left = p.x + "px"; a.style.top = p.y + "px"; $("lapis").append(a); setTimeout(() => a.remove(), 1500); }
// Turn order strip and the banner that announces whose turn it is.
function giliran(L, hero) { const a = [hero, true, L.lv > 4 ? !hero : true].map((h, i) => i === 1 ? !hero : h), t = $("giliran"); t.replaceChildren(...a.map(h => el("span", h ? namaHero() : MUSUH[L.lv], h ? "" : "lawan"))); t.classList.add("ada"); }
function pusingan(teks, lawan) { const p = $("pusingan"); p.textContent = teks; p.className = lawan ? "lawan" : ""; void p.offsetWidth; p.classList.add("go"); return tidur(620); }
function mula(i, combo = 0) {
  const d = MOD[modKini].dunia[Math.floor(i / LEVEL)], lv = i % LEVEL + 1, maks = TAHAP[lv].reduce((a, t) => a + KUASA[t], 0);
  lawan({ jenis: "biasa", i, lv, dmg: DMG[lv], bab: d.bab, hp: 100, musuh: maks, maks, combo, betul: 0, guna: new Set() }, d.tema, namaDunia[d.tema], lv === LEVEL ? "Final battle" : `Level ${lv} of ${LEVEL}`);
}
// My Mistakes: up to five wrong questions, oldest first. A question missed again goes to the back of the queue.
function mulaUlang() {
  const q = soalanSalah().slice(0, 5); if (!q.length) return keMenu();
  const maks = q.reduce((a, x, i) => a + Math.round(KUASA[x.tahap] * ganda(i + 1)), 0);
  lawan({ jenis: "ulang", baris: q, lv: q.length * 2 - 1, dmg: 10, bab: semua, hp: 100, musuh: maks, maks, combo: 0, betul: 0 }, q[0].bab, "My Mistakes", `${q.length} ${q.length === 1 ? "question" : "questions"} to fix`);
}
function pilihHarian() {
  if ($("menu").hidden) keMenu(); // a first-time player arrives here from the hero picker
  const ket = f => { const h = harianKini(f); return TING[f][0] + (h?.siap ? `: ${h.mata} points, practise again` : h ? `: continue, ${5 - h.n} left` : ""); };
  dialogHasil("Daily Boss", "", "Choose your form. Each form has its own questions and its own ranking.", [[ket("f4"), () => mulaHarian("f4")], [ket("f5"), () => mulaHarian("f5")], ["Back to menu", () => {}]]);
  [...$("hasilBtn").children].forEach((b, i) => b.classList.toggle("utama", i < 2));
}
async function mulaHarian(f) {
  const s = ++sesi, hari = hariKL(); let h = harianKini(f);
  if (!h) { $("harianTeks").textContent = "Loading..."; await sediaBank; if (s !== sesi) return; h = { hari, nama: data.nama, q: soalanHarian(hari, f).map(kunciQ), n: 0, mata: 0, betul: 0, combo: 0, hp: 100, musuh: HP_HARIAN, siap: false, hantar: false }; }
  const ada = new Map(bank.map(q => [kunciQ(q), q])), asal = soalanHarian(hari, f), q = h.q.map((k, i) => ada.get(k) || asal[i]), b = bosHarian(hari, f);
  // After the first finished try, later ones are practice and are not scored.
  const latih = h.siap, L = { jenis: "harian", ting: f, latih, rekod: latih ? null : h, baris: latih ? q : q.slice(h.n), lv: b.lv, dmg: 20, bab: semua, maks: HP_HARIAN, ...(latih ? { hp: 100, musuh: HP_HARIAN, combo: 0, betul: 0, mata: 0 } : { hp: h.hp, musuh: h.musuh, combo: h.combo, betul: h.betul, mata: h.mata }) };
  if (!latih) { data.harian = { ...data.harian, [f]: h }; simpanTempatan(); if (!L.baris.length) return tamatHarian(L, s); }
  lawan(L, b.tema, "Daily Boss", TING[f][0] + (latih ? ", practice" : ""));
}
async function lawan(L, tema, tajuk, kecil) {
  const s = ++sesi, { lv } = L, d = { tema }; jenisKini = L.jenis;
  lapor(); B.degup(false); B.tumpu(false); B.lagu(L.jenis === "harian" ? "boss" : laguLawan(d.tema, lv)); tunjuk("hud"); $("panel").hidden = true; $("heroNama").textContent = namaHero(); $("musuhKotak").classList.remove("ada"); $("giliran").classList.remove("ada"); lukisBunyi();
  adegan.setDunia(d.tema); sepanduk(tajuk, kecil);
  await adegan.lari(lv); if (s !== sesi) return;
  $("sepanduk").className = ""; $("silau").classList.remove("go"); void $("silau").offsetWidth; $("silau").classList.add("go"); BUNYI.jumpa();
  $("musuhNama").textContent = MUSUH[lv]; $("musuhKotak").classList.add("ada"); lukisHp(L);
  await tidur(650); if (s !== sesi) return;
  giliran(L, true); await pusingan("Your turn"); if (s !== sesi) return;
  tanya(L, s);
}
function lukisHp(L) {
  $("musuhHp").textContent = `${L.musuh}/${L.maks}`; $("musuhBar").style.width = L.musuh / L.maks * 100 + "%";
  $("heroHp").textContent = `${L.hp}/100`; $("heroBar").firstElementChild.style.width = L.hp + "%"; $("heroBar").classList.toggle("nazak", L.hp <= 30);
  [...$("kuasa").querySelectorAll("b")].forEach((b, i) => b.classList.toggle("isi", i < L.combo)); $("kuasa").classList.toggle("penuh", L.combo >= 5);
  $("kuasa").firstElementChild.textContent = L.combo > 1 ? `Combo ${L.combo}, ×${ganda(L.combo)}` : "Combo";
}
function dwi(tag, bm, en, kelas) { const e = el(tag, bm, kelas); if (en && en !== bm) { const s = el("small", en); s.lang = "en"; e.append(s); } return e; }
function tanya(L, s) {
  fz.sedia(true);
  const q = L.baris ? L.baris[0] : pilihSoalan(L.bab, TAHAP[L.lv][Math.min(L.betul, TAHAP[L.lv].length - 1)], L.guna), t = L.baris ? q.tahap : TAHAP[L.lv][Math.min(L.betul, TAHAP[L.lv].length - 1)];
  rumus.soalan(kunciQ(q));
  B.tumpu(true); B.degup(L.hp <= 30); $("panel").hidden = false; $("panel").className = "tetingkap"; $("maklum").replaceChildren(); $("maklum").className = "";
  $("nombor").replaceChildren(el("span", L.bab.length > 1 ? `Form ${q.bab[1]}, ${BAB[q.bab]}` : BAB[q.bab]), el("b", `${NAMA_TAHAP[t]}, ${Math.round(KUASA[t] * ganda(L.combo + 1))} damage`, "t" + t));
  $("soalan").replaceChildren(...dwi("p", q.soalan, q.en.soalan).childNodes);
  $("jawab").replaceChildren(...kocok([0, 1, 2, 3]).map(i => { const b = dwi("button", q.pilihan[i], q.en.pilihan[i]); b.dataset.i = i; b.onclick = () => jawab(L, s, q, b, t); return b; }));
}
async function jawab(L, s, q, btn, t) {
  if (s !== sesi) return;
  const benar = btn.dataset.i === "0", panel = $("panel"); fz.sedia(false); rumus.tutup();
  [...$("jawab").children].forEach(b => { b.disabled = true; b.classList.add(b.dataset.i === "0" ? "betul" : b === btn ? "salah" : "pudar"); });
  BUNYI[benar ? "betul" : "salah"](); B.degup(false); catat(q, benar); if (L.jenis !== "ulang" && !L.latih) kiraLaporan(q, benar);
  // The result is fixed the moment an answer is chosen, so leaving halfway cannot undo it.
  const k0 = Math.round(KUASA[t] * ganda(L.combo + 1)); L.combo = benar ? L.combo + 1 : 0; if (benar) L.betul++;
  if (L.baris) { L.baris.shift(); if (!benar && L.jenis === "ulang") L.baris.push(q); }
  const habisQ = L.baris && !L.baris.length, tumbang = habisQ && (L.jenis === "ulang" || L.betul >= 3);
  const jumlahK = !L.baris ? k0 : benar && tumbang ? L.musuh : Math.min(k0, L.musuh - 1);
  if (L.jenis === "harian") { if (benar) L.mata += k0; if (L.rekod) { Object.assign(L.rekod, { n: 5 - L.baris.length, mata: L.mata, betul: L.betul, combo: L.combo, hp: benar ? L.hp : Math.max(0, L.hp - L.dmg), musuh: benar ? L.musuh - jumlahK : L.musuh, siap: habisQ }); simpanTempatan(); if (habisQ) hantarHarian(); } }
  const mk = $("maklum"); mk.className = benar ? "" : "x";
  const p = dwi("p", q.terang, q.en.terang); p.prepend(el("b", benar ? "Correct! " : "Not quite. ")); mk.replaceChildren(p);
  await tidur(benar ? 420 : 650); if (s !== sesi) return;
  B.tumpu(false); panel.classList.add("aksi"); // the panel shrinks so the attack is fully visible
  if (benar) {
    const genting = darjah(L.combo); let sudah = 0; const mulaBaca = Date.now(); lukisHp(L); const pc = adegan.skrinHero(); pc.x = Math.min(innerWidth - 110, Math.max(110, pc.x)); pc.y = Math.max(170, pc.y); if (L.combo > 1) angka(pc, `Combo ${L.combo}`, "combo" + (genting > 1 ? " penuh" : ""));
    await adegan.serang(t, genting, (n, N) => {
      if (s !== sesi) return; const akhir = n >= N - 1, k = akhir ? jumlahK - sudah : Math.round(jumlahK / (N + (t === 3 ? 3 : 0))); sudah += k; L.musuh = Math.max(0, L.musuh - k); lukisHp(L);
      const a = adegan.skrinMusuh(); a.x += akhir ? 0 : (n % 2 ? 1 : -1) * (30 + Math.random() * 35); a.y += akhir ? -30 : n * 26 - 20; angka(a, k, akhir && (genting || t > 1) ? "genting" : ""); akhir && t === 3 ? BUNYI.letup() : t === 2 && n === 0 ? BUNYI.hentam() : BUNYI.serang(); if (akhir && genting) BUNYI.genting();
    });
    if (s !== sesi) return; lukisHp(L);
    await tidur(Math.max(0, 2600 - (Date.now() - mulaBaca))); if (s !== sesi) return; // time to read the explanation
    if (L.musuh <= 0) return menang(L, s); if (habisQ) return tamatHarian(L, s);
    giliran(L, true); await pusingan("Your turn"); if (s !== sesi) return;
    tanya(L, s);
  } else {
    giliran(L, false); await pusingan(`${MUSUH[L.lv]}'s turn`, true); if (s !== sesi) return;
    await adegan.kena(() => { if (s !== sesi) return; BUNYI.sakit(); L.hp = Math.max(0, L.hp - L.dmg); lukisHp(L); angka(adegan.skrinHero(), L.dmg, "sakit"); });
    if (s !== sesi) return; panel.classList.remove("aksi");
    const b = el("button", "Continue", "butang utama");
    b.onclick = () => { if (s !== sesi) return; b.disabled = true; BUNYI.tekan(); if (habisQ) return tumbang ? pukulanAkhir(L, s) : tamatHarian(L, s); if (L.hp <= 0) return kalah(L, s); giliran(L, true); tanya(L, s); }; mk.append(b); b.focus({ preventScroll: true });
  }
}
// Daily Boss only: the last answer was wrong, but three or more correct ones are enough to bring the boss down.
async function pukulanAkhir(L, s) {
  $("panel").classList.add("aksi"); $("maklum").replaceChildren(); giliran(L, true); await pusingan("Final blow"); if (s !== sesi) return;
  const k = L.musuh; await adegan.serang(3, 1, (n, N) => { if (s !== sesi) return; const akhir = n >= N - 1; if (akhir) { L.musuh = 0; lukisHp(L); angka(adegan.skrinMusuh(), k, "genting"); BUNYI.letup(); } else BUNYI.serang(); });
  if (s === sesi) menang(L, s);
}
function tamatHarian(L, s) {
  if (s !== sesi) return; const jatuh = L.musuh <= 0, n = L.betul;
  $("panel").hidden = true; $("musuhKotak").classList.remove("ada"); $("giliran").classList.remove("ada"); $("sepanduk").className = ""; if (!jatuh) BUNYI.kalah();
  dialogHasil(jatuh ? "Daily Boss defeated" : "The boss got away", `${L.mata} points`, `${n} of 5 correct. ` + (L.latih ? "This was practice, so today's score stays the same." : !data.token ? "Log in to join the daily ranking." : (jatuh ? "" : "Get 3 correct to defeat it. ") + (L.rekod.hantar ? "Your points are in today's ranking. A new boss comes tomorrow." : "Your points are saved and will join the ranking when you are online.")),
    [...(data.token && API_URL ? [[`See the ${TING[L.ting][0]} ranking`, async () => { keMenu(); tabKini = "h" + L.ting; await hantarHarian(); bukaRank(); }]] : []), ["Back to menu", keMenu]]);
}
async function menang(L, s) {
  if (L.jenis !== "biasa") {
    $("panel").hidden = true; $("musuhKotak").classList.remove("ada"); $("giliran").classList.remove("ada"); BUNYI.menang(); sepanduk(L.jenis === "harian" ? `${L.mata} points` : "All fixed", `${MUSUH[L.lv]} defeated`);
    await adegan.tewas(); if (s !== sesi) return; if (L.jenis === "harian") return tamatHarian(L, s);
    $("sepanduk").className = ""; const n = soalanSalah().length;
    return dialogHasil("Mistakes fixed", "", n ? `You got them all right. ${n} more to fix.` : "You got them all right. Nothing left to fix.", n ? [["Fix more", mulaUlang], ["Back to menu", keMenu]] : [["Back to menu", keMenu]]);
  }
  const r0 = rankKini();
  const bintang = L.hp === 100 ? 3 : L.hp >= 50 ? 2 : 1, m = MOD[modKini];
  const p = [...data.kemajuan[modKini]]; if (L.i <= p.length) { p[L.i] = String(Math.max(+p[L.i] || 0, bintang)); data.kemajuan[modKini] = p.join(""); simpanTempatan(); rankMasa = 0; hantar(); } // a level played ahead of its turn is not saved
  $("panel").hidden = true; $("musuhKotak").classList.remove("ada"); $("giliran").classList.remove("ada"); BUNYI.menang(); sepanduk(teksBintang(bintang), `${MUSUH[L.lv]} defeated`);
  await adegan.tewas(); if (s !== sesi) return;
  const r1 = rankKini(); if (r1 > r0) { BUNYI.menang(); sepanduk(PANGKAT[r1], r1 > 1 && r1 < 7 ? "New rank, new armour" : "New rank"); await adegan.naik(data.watak || "l", r1); if (s !== sesi) return; }
  const tamat = L.i + 1 >= m.dunia.length * LEVEL;
  hantarLaporan(12); if (L.lv < LEVEL) return mula(L.i + 1, L.combo);
  $("sepanduk").className = "";
  dialogHasil(tamat ? "All chapters cleared" : "Chapter cleared", teksBintang(bintang), tamat ? `You finished ${m.nama}. Go back for every star, or try another mode.` : `Next: ${namaDunia[m.dunia[(L.i + 1) / LEVEL].tema]}.`,
    tamat ? [["View map", kePeta]] : [["Run to the next chapter", () => mula(L.i + 1, L.combo)], ["Stop here", kePeta]]);
}
async function kalah(L, s) {
  $("panel").hidden = true; BUNYI.kalah(); await adegan.kalah(); if (s !== sesi) return;
  if (L.jenis === "ulang") return dialogHasil("You were defeated", "", "The questions you missed are still saved. Read the explanations and try again.", [["Try again", mulaUlang], ["Back to menu", keMenu]]);
  dialogHasil("You were defeated", "", `${MUSUH[L.lv]} had ${L.musuh} HP left. Your progress is safe.`, [["Fight again", () => mula(L.i)], ["Back to map", kePeta]]);
}
function dialogHasil(t, b, x, btn) {
  $("hasilTajuk").textContent = t; $("hasilBintang").textContent = b; $("hasilTeks").textContent = x;
  $("hasilBtn").replaceChildren(...btn.map(([n, f], i) => { const k = el("button", n, "butang" + (i ? "" : " utama")); k.onclick = () => { BUNYI.tekan(); $("hasil").close(); f(); }; return k; }));
  $("hasil").showModal();
}
$("hasil").addEventListener("cancel", e => e.preventDefault());
$("keluar").onclick = () => { BUNYI.tekan(); jenisKini === "biasa" ? kePeta() : keMenu(); };
$("petaBalik").onclick = () => { BUNYI.tekan(); keMenu(); };
addEventListener("keydown", e => { if ("1234".includes(e.key) && !$("hud").hidden && !$("panel").hidden) $("jawab").children[e.key - 1]?.click(); });

/* ---------- akaun ---------- */
$("akaunBtn").onclick = async () => {
  if (!data.token) { BUNYI.tekan(); return keLog(); }
  $("akaunBtn").disabled = true; await hantar(); await hantarHarian(); await hantarLaporan(); $("akaunBtn").disabled = false;
  if (data.belumHantar) { $("akaunTeks").textContent = "No connection. You are still logged in so nothing is lost."; return; }
  data = { ...data, kemajuan: kosong(), nama: "", namaHero: "", token: "" }; rank = null; rankMasa = 0; $("nama").value = ""; simpanTempatan(); keMenu();
};

/* ---------- what's new ---------- */
// Shown once on each device. Change the list in index.html and this date to show it again after the next update.
const BERITA = "2027-01-02a";
const bukaBerita = () => { tangga($("beritaPangkat"), -1, true); $("berita").showModal(); $("beritaIsi").scrollTop = 0; };
const bukaSut = i => { BUNYI.tekan(); $("sutImej").removeAttribute("src"); $("sutImej").src = `./sut-${sutFail(i)}.webp`; $("sutImej").alt = `Male and female hero in the ${PANGKAT[i]} armour`; $("sutNama").textContent = PANGKAT[i]; $("sutNama").dataset.p = i; $("sutBesar").showModal(); };
$("sutBesar").onclick = () => { BUNYI.tekan(); $("sutBesar").close(); }; // a tap anywhere closes the large picture
$("beritaBtn").onclick = () => { BUNYI.tekan(); bukaBerita(); }; $("beritaTutup").onclick = () => { BUNYI.tekan(); $("berita").close(); };
$("berita").onclick = e => { if (e.target === $("berita")) { const r = $("berita").getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) $("berita").close(); } }; // a tap outside also closes it
$("berita").addEventListener("close", () => { data.berita = BERITA; simpanTempatan(); });

/* ---------- reward ---------- */
// The formula PDF. The player logs in before claiming. The window opens by itself until this account has claimed it; the gift on the menu stays.
let mahuHadiah = false; const adaHadiah = () => !!data.token && data.hadiah === data.nama;
const lukisHadiah = () => { const a = adaHadiah(); $("hadiahBtn").toggleAttribute("data-siap", a); $("hadiahBtn").setAttribute("aria-label", a ? "My reward" : "Claim your reward"); };
function bukaHadiah() {
  const a = adaHadiah(), log = !!data.token; $("hadiah").classList.toggle("siap", a);
  $("hadiahTajuk").textContent = a ? "Reward claimed" : "Thank you for playing!";
  $("hadiahTeks").textContent = a ? "All your Form 4 and Form 5 Physics formulas on one page." : "A gift from Sir Berg: all your Form 4 and Form 5 Physics formulas on one page.";
  $("hadiahAmbil").hidden = $("hadiahIkut").hidden = a; $("hadiahMuat").hidden = $("hadiahBalik").hidden = !a; $("hadiahAmbil").textContent = log ? "Claim your reward" : "Log in to claim";
  $("hadiahNota").textContent = a ? NOTAPDF : log ? "" : "New here? Make a free account with a nickname and a PIN."; $("hadiahNota").hidden = a ? false : log;
  if (a && IOS) sediaPdf(); if (!$("hadiah").open) $("hadiah").showModal(); $("hadiah").scrollTop = 0;
}
function ambilHadiah() { mahuHadiah = false; data.hadiah = data.nama; simpanTempatan(); BUNYI.menang(); lukisHadiah(); bukaHadiah(); }
$("hadiahBtn").onclick = () => { BUNYI.tekan(); bukaHadiah(); };
$("hadiahAmbil").onclick = () => { if (data.token) return ambilHadiah(); BUNYI.tekan(); mahuHadiah = true; $("hadiah").close(); keLog(); $("pilihNota").textContent = "Log in or make a new player to claim your reward."; };
// iPhone and iPad: opened from the home screen, a link to the PDF fills the app with no way back, so the file goes to the share sheet (Save to Files) instead.
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), APP = navigator.standalone === true || matchMedia("(display-mode:standalone)").matches;
let failPdf = null, ambilPdf = null;
const sediaPdf = () => ambilPdf ||= fetch($("hadiahMuat").href).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => failPdf = new File([b], "SPM-Physics-Formulas-FIZIKEZ.pdf", { type: "application/pdf" })).catch(() => { ambilPdf = null; });
const notaPdf = t => { $("hadiahNota").textContent = t; };
const bolehKongsi = () => { try { return !!navigator.canShare?.({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] }); } catch { return false; } };
$("hadiahMuat").onclick = async e => {
  if (!IOS) return;
  if (!bolehKongsi()) { if (APP) { e.preventDefault(); notaPdf("Open this game in Safari to download the PDF."); } return; }
  e.preventDefault(); if (!failPdf) { notaPdf("Getting your PDF..."); await sediaPdf(); }
  if (!failPdf) return notaPdf("No connection. Please try again.");
  try { await navigator.share({ files: [failPdf] }); notaPdf(NOTAPDF); } catch (x) { notaPdf(x?.name === "AbortError" ? NOTAPDF : "Your PDF is ready. Tap Save PDF again."); }
};
const NOTAPDF = IOS && bolehKongsi() ? "Tap Save PDF, then choose Save to Files." : IOS && APP ? "Open this game in Safari to download the PDF." : "Can't download? Open this page in Safari or Chrome.";
if (IOS) $("hadiahMuat").textContent = "Save PDF";
$("hadiahTutup").onclick = $("hadiahBalik").onclick = () => { BUNYI.tekan(); $("hadiah").close(); };
$("hadiah").addEventListener("close", () => { if (!mahuHadiah && data.berita !== BERITA) bukaBerita(); }); // What's New waits for the reward window

/* ---------- ranking ---------- */
const TAB = [["semua", "All"], ["hf4", "Daily F4"], ["hf5", "Daily F5"], ["f4", "Form 4"], ["f5", "Form 5"], ["campur", "Mixed"]]; let rank = null, rankMasa = 0, rankSibuk = null, tabKini = "semua";
// Places gained today, shown beside the name. The server sends nothing for anyone who has not gone up.
const naikTanda = n => { const e = el("small", "▲" + n, "naik"); e.title = `Up ${n} today`; e.setAttribute("aria-label", `up ${n} today`); return e; };
function lukisRank() {
  if (rank && !rank.senarai[tabKini]) tabKini = "semua"; $("rankTab").replaceChildren(...TAB.filter(([k]) => !rank || rank.senarai[k]).map(([k, n]) => { const b = el("button", n, "butang"); b.type = "button"; b.setAttribute("aria-pressed", k === tabKini); b.onclick = () => { BUNYI.tekan(); tabKini = k; lukisRank(); }; return b; }));
  $("rankMasuk").hidden = !!data.token; const isi = $("rankIsi"); isi.replaceChildren(); $("rankLagi").hidden = true; if (!rank) return;
  const bintangSemua = new Map(rank.senarai.semua);
  const s = rank.senarai[tabKini], me = rank.saya[tabKini], baris = (n, nama, b, aku, naik) => { const l = el("li", null, aku ? "aku" : ""), sp = el("span", nama + (aku ? " (you)" : "")); if (naik) sp.append(" ", naikTanda(naik)); const bs = bintangSemua.get(nama); if (bs) sp.append(pangkat(bs)); l.append(el("b", n), bs ? lambang(pangkatKe(bs)) : el("i"), sp, el("em", tabKini[0] === "h" ? b : b + " ★")); return l; };
  $("rankBil").textContent = tabKini[0] === "h" ? (`${s.length} ${s.length === 1 ? "player" : "players"} today, in points`) : `${s.length} ${s.length === 1 ? "player" : "players"}${s.some(r => r[2]) ? ", ▲ up today" : " in the ranking"}`;
  if (!s.length) return isi.append(el("li", tabKini[0] === "h" ? "No one yet today. Fight the Daily Boss to be first." : "No one here yet. Win a level to be first.", "tiada"));
  s.forEach(([nama, b, naik], i) => isi.append(baris(i + 1, nama, b, me?.[0] === i + 1, naik)));
  if (me && me[0] > s.length) isi.append(baris(me[0], data.nama, me[1], true, me[2]));
  isi.scrollTop = 0; tandaSkrol();
}
// "Scroll for more" shows only while there are names below the visible part of the list.
function tandaSkrol() { const i = $("rankIsi"), b = $("rankLagi"); b.hidden = true; b.hidden = i.scrollHeight <= i.clientHeight + 4; b.toggleAttribute("data-tamat", i.scrollTop + i.clientHeight >= i.scrollHeight - 4); }
$("tanggaBtn").onclick = () => {
  BUNYI.tekan(); const n = jumlah("f4") + jumlah("f5") + jumlah("campur"), i = pangkatKe(n); tangga($("tanggaSenarai"), data.token ? i : -1);
  $("tanggaTeks").textContent = !data.token ? "Collect stars to earn a higher rank." : i === 6 ? `You have ${n} ★. You reached the highest rank.` : `You have ${n} ★. ${(i + 1) * 100 - n} more to reach ${PANGKAT[i + 1]}.`;
  $("tangga").showModal(); $("tanggaIsi").scrollTop = 0;
};
$("tanggaTutup").onclick = () => { BUNYI.tekan(); $("tangga").close(); };
$("rankIsi").addEventListener("scroll", tandaSkrol, { passive: true }); addEventListener("resize", () => $("rank").open && tandaSkrol());
$("rankLagi").onclick = () => $("rankIsi").scrollBy({ top: $("rankIsi").clientHeight * .8, behavior: "smooth" });
const ambilRank = () => rankSibuk ||= (async () => { try { if (data.belumHantar) await hantar(); const t = data.token, j = await api({ aksi: "ranking", token: t }); if (t === data.token) { rank = j; rankMasa = Date.now(); } } finally { rankSibuk = null; } })();
// Small ranking on the first page: the top three, plus the player's own place. Fetched again only when it is over two minutes old.
function lukisKecil(gagal) {
  const k = $("rankBtn"), s = rank?.senarai.semua || [], me = rank?.saya.semua, baris = (n, nama, b, aku, naik) => { const l = el("span", null, aku ? "aku" : ""), i = el("i", nama); if (naik) i.append(" ", naikTanda(naik)); l.append(el("b", n), i, el("em", b + " ★")); return l; };
  k.replaceChildren(el("b", "Ranking")); if (!s.length) return k.append(el("span", rank ? "No one here yet. Win a level to be first." : gagal ? "Can't load. Tap to try again." : "Loading...", "tiada"));
  s.slice(0, 3).forEach(([nama, b, naik], i) => k.append(baris(i + 1, nama, b, me?.[0] === i + 1, naik))); if (me && me[0] > 3) k.append(baris(me[0], data.nama, me[1], true, me[2]));
}
let sediaRank = false;
async function rankKecil() {
  if (!API_URL) return; lukisKecil(); if (!sediaRank || Date.now() - rankMasa < 12e4) return;
  let gagal = false; try { await ambilRank(); } catch { gagal = true; } lukisKecil(gagal);
}
async function bukaRank() {
  $("rankBil").textContent = "Loading..."; lukisRank(); $("rank").showModal();
  try { await ambilRank(); } catch { $("rankBil").textContent = "Can't load the ranking. Check your internet and try again."; return; }
  lukisRank(); lukisKecil();
}
$("rankBtn").onclick = () => { BUNYI.tekan(); tabKini = "semua"; bukaRank(); };
$("rankTutup").onclick = () => $("rank").close();
$("rankMasuk").onclick = () => { $("rank").close(); keLog(); };

segarHero(); keMenu(); if (API_URL && !guru && !adaHadiah()) bukaHadiah(); else if (data.berita !== BERITA) bukaBerita(); $("muat").className = "siap"; setTimeout(() => $("muat").remove(), 600); sediaBank.then(() => { sediaRank = true; if (!$("menu").hidden) { lukisKhas(); rankKecil(); } }); if (data.belumHantar) hantar();
