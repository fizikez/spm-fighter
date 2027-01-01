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

/* ---------- save ---------- */
const KUNCI = "spm-fighter-physics";
const kosong = () => ({ f4: "", f5: "", campur: "" });
let data = { kemajuan: kosong(), nama: "", token: "", belumHantar: false, senyap: false, guna: {}, watak: "", namaHero: "" };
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
let adegan = { setDunia() {}, hero() {}, ruang() {}, menu() {}, lari: () => tidur(600), serang: async (t, g, f) => { f(0, 1); await tidur(700); }, kena: async f => { f(); await tidur(500); }, tewas: () => tidur(600), kalah: () => tidur(300), skrinMusuh: tengah, skrinHero: tengah };
try { const a = await import("./adegan.js?v=7"); await a.sedia(k => { $("muatBar").style.width = k * 100 + "%"; }); adegan = a.buatAdegan($("kanvas")); } catch (e) { console.warn("Running without 3D:", e); }

const ukurPanel = () => { const k = $("panel").getBoundingClientRect(), z = document.querySelector("#fz:not(.sorok)"); k.width ? adegan.ruang(k.top, k.left, z ? z.offsetWidth + 16 : 0) : adegan.ruang(0, 0, 0); };
new ResizeObserver(ukurPanel).observe($("panel")); addEventListener("resize", ukurPanel);

/* ---------- kalkulator FZCalc (game tetap jalan tanpanya) ---------- */
let fz = { tutup() {}, sedia() {} };
try { fz = (await import("./fzcalc.js?v=7")).buatFZ({ tukar: () => ukurPanel(), panel: $("panel"), soalan: $("soalan"), butang: $("fzBtn") }); } catch (e) { console.warn("Running without FZCalc:", e); $("fzBtn").hidden = true; }

/* ---------- skrin ---------- */
let sesi = 0, modKini = "f4";
function tunjuk(id) { fz.tutup(); ["menu", "pilih", "peta", "hud"].forEach(s => $(s).hidden = s !== id); $("sepanduk").className = ""; }
const jumlah = m => [...data.kemajuan[m]].reduce((a, b) => a + +b, 0);
const teksBintang = n => "★".repeat(n) + "☆".repeat(3 - n);
function lukisAkaun() {
  const log = !!data.token; $("rankBtn").hidden = !API_URL; $("akaunBtn").hidden = !API_URL; $("heroBtn").hidden = !!API_URL && !log && !guru && !data.watak;
  $("heroTeks").textContent = log || data.namaHero ? namaHero() : "Welcome";
  $("akaunTeks").textContent = guru && !log ? "Teacher mode: all levels open" : !API_URL ? "Saved on this device" : !log ? "Not logged in" : data.belumHantar ? "Not synced yet" : "Progress saved";
  $("akaunBtn").textContent = log ? "Log out" : "Log in";
}
function keMenu() {
  if (perluLog()) return keLog();
  $("menuPanel").hidden = false; if ($("pilihBorang").parentNode === $("menu")) $("pilih").append($("pilihBorang"));
  sesi++; tenang(); tunjuk("menu"); adegan.setDunia("F4-1"); adegan.menu(); lukisAkaun();
  $("modSenarai").replaceChildren(...Object.entries(MOD).map(([k, m]) => {
    const b = el("button", null, "mod"); b.append(el("b", m.nama), el("small", m.ket), el("span", data.kemajuan[k].length ? `${data.kemajuan[k].length}/${m.dunia.length * LEVEL}` : "Start"));
    b.onclick = () => { BUNYI.tekan(); modKini = k; data.watak ? kePeta() : kePilih(kePeta); }; return b;
  }));
  rankKecil();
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
function keLog() {
  sesi++; lepasPilih = keMenu; tenang(); tunjuk("menu"); adegan.setDunia("F4-1"); adegan.menu(); lukisAkaun(); susunBorang($("menu"), $("kredit"), true); rankKecil();
  const balik = guru || luarTalian; $("tanpaLog").textContent = balik ? "Back to menu" : "Play without saving online"; $("tanpaLog").hidden = !balik;
}
function pilihWatak(w) { $("pilihBorang").dataset.w = w; $("pilihBorang").querySelectorAll("[data-w]").forEach(b => b.setAttribute("aria-pressed", b.dataset.w === w)); adegan.hero(w); }
$("pilihBorang").querySelectorAll("button[data-w]").forEach(b => b.onclick = () => { BUNYI.tekan(); pilihWatak(b.dataset.w); });
$("heroBtn").onclick = () => { BUNYI.tekan(); kePilih(keMenu); };
$("pilihBalik").onclick = () => { BUNYI.tekan(); adegan.hero(data.watak || "l"); keMenu(); };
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
    if (s === sesi) siapPilih(); else simpanTempatan();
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
async function mula(i) {
  const s = ++sesi, d = MOD[modKini].dunia[Math.floor(i / LEVEL)], lv = i % LEVEL + 1, maks = TAHAP[lv].reduce((a, t) => a + KUASA[t], 0);
  const L = { i, lv, dmg: DMG[lv], bab: d.bab, hp: 100, musuh: maks, maks, turut: 0, betul: 0, guna: new Set() };
  lapor(); B.degup(false); B.tumpu(false); B.lagu(laguLawan(d.tema, lv)); tunjuk("hud"); $("panel").hidden = true; $("heroNama").textContent = namaHero(); $("musuhKotak").classList.remove("ada"); $("giliran").classList.remove("ada"); lukisBunyi();
  adegan.setDunia(d.tema); sepanduk(namaDunia[d.tema], lv === LEVEL ? "Final battle" : `Level ${lv} of ${LEVEL}`);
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
  [...$("kuasa").querySelectorAll("b")].forEach((b, i) => b.classList.toggle("isi", i < L.turut));
}
function dwi(tag, bm, en, kelas) { const e = el(tag, bm, kelas); if (en && en !== bm) { const s = el("small", en); s.lang = "en"; e.append(s); } return e; }
function tanya(L, s) {
  fz.sedia(true);
  const t = TAHAP[L.lv][Math.min(L.betul, TAHAP[L.lv].length - 1)], q = pilihSoalan(L.bab, t, L.guna);
  B.tumpu(true); B.degup(L.hp <= 30); $("panel").hidden = false; $("panel").className = "tetingkap"; $("maklum").replaceChildren(); $("maklum").className = "";
  $("nombor").replaceChildren(el("span", L.bab.length > 1 ? `Form ${q.bab[1]}, ${BAB[q.bab]}` : BAB[q.bab]), el("b", `${NAMA_TAHAP[t]}, ${KUASA[t]} damage`, "t" + t));
  $("soalan").replaceChildren(...dwi("p", q.soalan, q.en.soalan).childNodes);
  $("jawab").replaceChildren(...kocok([0, 1, 2, 3]).map(i => { const b = dwi("button", q.pilihan[i], q.en.pilihan[i]); b.dataset.i = i; b.onclick = () => jawab(L, s, q, b, t); return b; }));
}
async function jawab(L, s, q, btn, t) {
  if (s !== sesi) return;
  const benar = btn.dataset.i === "0", panel = $("panel"); fz.sedia(false);
  [...$("jawab").children].forEach(b => { b.disabled = true; b.classList.add(b.dataset.i === "0" ? "betul" : b === btn ? "salah" : "pudar"); });
  BUNYI[benar ? "betul" : "salah"](); B.degup(false);
  const mk = $("maklum"); mk.className = benar ? "" : "x";
  const p = dwi("p", q.terang, q.en.terang); p.prepend(el("b", benar ? "Correct! " : "Not quite. ")); mk.replaceChildren(p);
  await tidur(benar ? 420 : 650); if (s !== sesi) return;
  B.tumpu(false); panel.classList.add("aksi"); // the panel shrinks so the attack is fully visible
  if (benar) {
    L.betul++; L.turut++; const genting = L.turut >= 3, jumlahK = Math.round(KUASA[t] * (genting ? 1.5 : 1)); let sudah = 0; const mulaBaca = Date.now();
    await adegan.serang(t, genting, (n, N) => {
      if (s !== sesi) return; const akhir = n >= N - 1, k = akhir ? jumlahK - sudah : Math.round(jumlahK / (N + (t === 3 ? 3 : 0))); sudah += k; L.musuh = Math.max(0, L.musuh - k); lukisHp(L);
      const a = adegan.skrinMusuh(); a.x += akhir ? 0 : (n % 2 ? 1 : -1) * (30 + Math.random() * 35); a.y += akhir ? -30 : n * 26 - 20; angka(a, k, akhir && (genting || t > 1) ? "genting" : ""); akhir && t === 3 ? BUNYI.letup() : t === 2 && n === 0 ? BUNYI.hentam() : BUNYI.serang(); if (akhir && genting) BUNYI.genting();
    });
    if (s !== sesi) return; if (genting) L.turut = 0; lukisHp(L);
    await tidur(Math.max(0, 2600 - (Date.now() - mulaBaca))); if (s !== sesi) return; // time to read the explanation
    if (L.musuh <= 0) return menang(L, s);
    giliran(L, true); await pusingan("Your turn"); if (s !== sesi) return;
    tanya(L, s);
  } else {
    L.turut = 0; giliran(L, false); await pusingan(`${MUSUH[L.lv]}'s turn`, true); if (s !== sesi) return;
    await adegan.kena(() => { if (s !== sesi) return; BUNYI.sakit(); L.hp = Math.max(0, L.hp - L.dmg); lukisHp(L); angka(adegan.skrinHero(), L.dmg, "sakit"); });
    if (s !== sesi) return; panel.classList.remove("aksi");
    const b = el("button", "Continue", "butang utama");
    b.onclick = () => { if (s !== sesi) return; b.disabled = true; BUNYI.tekan(); if (L.hp <= 0) return kalah(L, s); giliran(L, true); tanya(L, s); }; mk.append(b); b.focus({ preventScroll: true });
  }
}
async function menang(L, s) {
  const bintang = L.hp === 100 ? 3 : L.hp >= 50 ? 2 : 1, m = MOD[modKini];
  const p = [...data.kemajuan[modKini]]; if (L.i <= p.length) { p[L.i] = String(Math.max(+p[L.i] || 0, bintang)); data.kemajuan[modKini] = p.join(""); simpanTempatan(); rankMasa = 0; hantar(); } // a level played ahead of its turn is not saved
  $("panel").hidden = true; $("musuhKotak").classList.remove("ada"); $("giliran").classList.remove("ada"); BUNYI.menang(); sepanduk(teksBintang(bintang), `${MUSUH[L.lv]} defeated`);
  await adegan.tewas(); if (s !== sesi) return;
  const tamat = L.i + 1 >= m.dunia.length * LEVEL;
  if (L.lv < LEVEL) return mula(L.i + 1);
  $("sepanduk").className = "";
  dialogHasil(tamat ? "All chapters cleared" : "Chapter cleared", teksBintang(bintang), tamat ? `You finished ${m.nama}. Go back for every star, or try another mode.` : `Next: ${namaDunia[m.dunia[(L.i + 1) / LEVEL].tema]}.`,
    tamat ? [["View map", kePeta]] : [["Run to the next chapter", () => mula(L.i + 1)], ["Stop here", kePeta]]);
}
async function kalah(L, s) {
  $("panel").hidden = true; BUNYI.kalah(); await adegan.kalah(); if (s !== sesi) return;
  dialogHasil("You were defeated", "", `${MUSUH[L.lv]} had ${L.musuh} HP left. Your progress is safe.`, [["Fight again", () => mula(L.i)], ["Back to map", kePeta]]);
}
function dialogHasil(t, b, x, btn) {
  $("hasilTajuk").textContent = t; $("hasilBintang").textContent = b; $("hasilTeks").textContent = x;
  $("hasilBtn").replaceChildren(...btn.map(([n, f], i) => { const k = el("button", n, "butang" + (i ? "" : " utama")); k.onclick = () => { BUNYI.tekan(); $("hasil").close(); f(); }; return k; }));
  $("hasil").showModal();
}
$("hasil").addEventListener("cancel", e => e.preventDefault());
$("keluar").onclick = () => { BUNYI.tekan(); kePeta(); };
$("petaBalik").onclick = () => { BUNYI.tekan(); keMenu(); };
addEventListener("keydown", e => { if ("1234".includes(e.key) && !$("hud").hidden && !$("panel").hidden) $("jawab").children[e.key - 1]?.click(); });

/* ---------- akaun ---------- */
$("akaunBtn").onclick = async () => {
  if (!data.token) { BUNYI.tekan(); return keLog(); }
  $("akaunBtn").disabled = true; await hantar(); $("akaunBtn").disabled = false;
  if (data.belumHantar) { $("akaunTeks").textContent = "No connection. You are still logged in so nothing is lost."; return; }
  data = { ...data, kemajuan: kosong(), nama: "", namaHero: "", token: "" }; rank = null; rankMasa = 0; $("nama").value = ""; simpanTempatan(); keMenu();
};

/* ---------- ranking ---------- */
const TAB = [["semua", "All"], ["f4", "Form 4"], ["f5", "Form 5"], ["campur", "Mixed"]]; let rank = null, rankMasa = 0, rankSibuk = null, tabKini = "semua";
function lukisRank() {
  $("rankTab").replaceChildren(...TAB.map(([k, n]) => { const b = el("button", n, "butang"); b.type = "button"; b.setAttribute("aria-pressed", k === tabKini); b.onclick = () => { BUNYI.tekan(); tabKini = k; lukisRank(); }; return b; }));
  $("rankMasuk").hidden = !!data.token; const isi = $("rankIsi"); isi.replaceChildren(); $("rankLagi").hidden = true; if (!rank) return;
  const s = rank.senarai[tabKini], me = rank.saya[tabKini], baris = (n, nama, b, aku) => { const l = el("li", null, aku ? "aku" : ""); l.append(el("b", n), el("span", nama + (aku ? " (you)" : "")), el("em", b + " ★")); return l; };
  // The server sends at most 20 names, so a full list is called the top 20.
  $("rankBil").textContent = s.length >= 20 ? "Top 20 players" : `${s.length} ${s.length === 1 ? "player" : "players"} in the ranking`;
  if (!s.length) return isi.append(el("li", "No one here yet. Win a level to be first.", "tiada"));
  s.forEach(([nama, b], i) => isi.append(baris(i + 1, nama, b, me?.[0] === i + 1)));
  if (me && me[0] > s.length) isi.append(baris(me[0], data.nama, me[1], true));
  isi.scrollTop = 0; tandaSkrol();
}
// "Scroll for more" shows only while there are names below the visible part of the list.
function tandaSkrol() { const i = $("rankIsi"), b = $("rankLagi"); b.hidden = true; b.hidden = i.scrollHeight <= i.clientHeight + 4; b.toggleAttribute("data-tamat", i.scrollTop + i.clientHeight >= i.scrollHeight - 4); }
$("rankIsi").addEventListener("scroll", tandaSkrol, { passive: true }); addEventListener("resize", () => $("rank").open && tandaSkrol());
$("rankLagi").onclick = () => $("rankIsi").scrollBy({ top: $("rankIsi").clientHeight * .8, behavior: "smooth" });
const ambilRank = () => rankSibuk ||= (async () => { try { if (data.belumHantar) await hantar(); const t = data.token, j = await api({ aksi: "ranking", token: t }); if (t === data.token) { rank = j; rankMasa = Date.now(); } } finally { rankSibuk = null; } })();
// Small ranking on the first page: the top three, plus the player's own place. Fetched again only when it is over two minutes old.
function lukisKecil(gagal) {
  const k = $("rankBtn"), s = rank?.senarai.semua || [], me = rank?.saya.semua, baris = (n, nama, b, aku) => { const l = el("span", null, aku ? "aku" : ""); l.append(el("b", n), el("i", nama), el("em", b + " ★")); return l; };
  k.replaceChildren(el("b", "Ranking")); if (!s.length) return k.append(el("span", rank ? "No one here yet. Win a level to be first." : gagal ? "Can't load. Tap to try again." : "Loading...", "tiada"));
  s.slice(0, 3).forEach(([nama, b], i) => k.append(baris(i + 1, nama, b, me?.[0] === i + 1))); if (me && me[0] > 3) k.append(baris(me[0], data.nama, me[1], true));
}
let sediaRank = false;
async function rankKecil() {
  if (!API_URL) return; lukisKecil(); if (!sediaRank || Date.now() - rankMasa < 12e4) return;
  let gagal = false; try { await ambilRank(); } catch { gagal = true; } lukisKecil(gagal);
}
$("rankBtn").onclick = async () => {
  BUNYI.tekan(); $("rankBil").textContent = "Loading..."; lukisRank(); $("rank").showModal();
  try { await ambilRank(); } catch { $("rankBil").textContent = "Can't load the ranking. Check your internet and try again."; return; }
  lukisRank(); lukisKecil();
};
$("rankTutup").onclick = () => $("rank").close();
$("rankMasuk").onclick = () => { $("rank").close(); keLog(); };

adegan.hero(data.watak || "l"); keMenu(); $("muat").className = "siap"; setTimeout(() => $("muat").remove(), 600); ambilSoalan().then(() => { sediaRank = true; if (!$("menu").hidden) rankKecil(); }); if (data.belumHantar) hantar();
