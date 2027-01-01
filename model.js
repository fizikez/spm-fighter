// Ready-made 3D models: loading, animation playback and the hero adapter.
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { T, buang } from "./asas.js";
import { SUT, pakaiSut, pedangRank, leburkan, kesanRank } from "./sut.js";

export const M3 = {};                       // loaded files by name
const FAIL = { "hero-l": 1.2, "hero-p": 1.2, imp: .7, puglin: .3, orc: 1.3, gelap: 1.1, alam: 2.5, gerak: .85 };   // rough sizes in MB for the loading bar
const klip = {};
export async function muatModel(maju = () => {}) {
  const L = new GLTFLoader(), siap = {}, jumlah = Object.values(FAIL).reduce((a, b) => a + b);
  const lapor = () => maju(Object.entries(FAIL).reduce((a, [k, s]) => a + s * (siap[k] || 0), 0) / jumlah);
  await Promise.all(Object.keys(FAIL).map(async k => {
    try {
      const f = await L.loadAsync(`./model/${k}.glb`, e => { siap[k] = Math.min(1, e.loaded / (e.total || FAIL[k] * 1e6)); lapor(); });
      f.scene.traverse(x => { if (x.isMesh) { x.userData.kekal = 1; x.castShadow = x.receiveShadow = true; if (x.isSkinnedMesh) x.frustumCulled = false; for (const t of ["map", "normalMap", "roughnessMap"]) if (x.material[t]) x.material[t].anisotropy = 4; } });
      M3[k] = f; if (k === "gerak") f.animations.forEach(a => klip[a.name] = a);
    } catch (e) { console.warn("Model not loaded:", k, e); }
    siap[k] = 1; lapor();
  }));
}
export const adaModel = k => !!M3[k] && !!M3.gerak;

// One animated body. Every clip is driven by hand, so a move can be stretched to land exactly on the beat of the fight.
export function pelaku(kunci) {
  const akar = clone(M3[kunci].scene), mix = new T.AnimationMixer(akar), tulang = {}, simpan = {}, suara = [];
  akar.traverse(x => { if (x.isBone || !x.isMesh) tulang[x.name] ??= x; });
  const nisbah = tulang.pelvis.position.length() / M3.gerak.scene.getObjectByName("pelvis").position.length(); let baris = [], gelung = "", akhir = "";
  function tindakan(n) {
    const s = simpan[n] ??= [0, 1].map(() => { const c = klip[n].clone(); c.tracks = c.tracks.filter(t => tulang[t.name.split(".")[0]]).map(t => { if (!t.name.endsWith(".position")) return t; const u = t.clone(); u.values = u.values.map(v => v * nisbah); return u; }); const a = mix.clipAction(c); a.timeScale = 0; return a; });
    return s.find(a => !suara.some(v => v.a === a)) || s[0];
  }
  function mula(n, { dari = 0, ke, masa, pudar = .12, ulang = false } = {}) {
    const p = klip[n].duration; ke ??= p; masa ??= Math.abs(ke - dari); const a = tindakan(n); for (let i = suara.length - 1; i >= 0; i--) if (suara[i].a === a) suara.splice(i, 1);
    suara.forEach(v => v.keluar = pudar); a.reset().play(); a.timeScale = 0; suara.push({ n, a, dari, ke, masa, u: 0, w: suara.length ? 0 : 1, pudar, ulang, laju: 1 });
  }
  return {
    akar, tulang, get kini() { return suara.at(-1); },
    ulang(n, laju = 1, pudar = .2) { baris = []; akhir = ""; if (gelung !== n || suara.at(-1)?.n !== n) { mula(n, { ulang: true, pudar }); gelung = n; } suara.at(-1).laju = laju; },
    main(b, lepas = "") { baris = b.slice(); gelung = ""; akhir = lepas; const [n, o] = baris.shift(); mula(n, o); },
    aktif: () => !gelung && (baris.length > 0 || suara.at(-1)?.u < suara.at(-1)?.masa),
    maju(dt) {
      const v = suara.at(-1); if (v && !v.ulang && baris.length && v.u + dt >= v.masa) { const [n, o] = baris.shift(); mula(n, o); }
      else if (v && !v.ulang && akhir && v.u + dt >= v.masa) this.ulang(akhir, 1, .25);
      for (let i = suara.length - 1; i >= 0; i--) { const s = suara[i]; s.u += dt * s.laju; if (s.keluar) { s.w -= dt / s.keluar; if (s.w <= 0) { s.a.stop(); suara.splice(i, 1); continue; } } else s.w = Math.min(1, s.w + dt / Math.max(.001, s.pudar)); s.a.time = s.ulang ? s.u % s.ke : s.dari + (s.ke - s.dari) * Math.min(1, s.u / s.masa); }
      const j = suara.reduce((a, s) => a + s.w, 0) || 1; suara.forEach(s => s.a.setEffectiveWeight(s.w / j)); suara.forEach(s => s.a.timeScale = 0); mix.update(0);
    }
  };
}
// Puts a weapon (blade along +y, edge along +x) into the right fist.
export function genggam(b, senjata, skala) {
  const V = n => b.tulang[n].position.clone(), y = V("index_01_r").sub(V("pinky_01_r")).normalize(), x = V("middle_01_r").normalize(), z = x.clone().cross(y).normalize(); x.crossVectors(y, z);
  const o = new T.Group(); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); o.position.copy(V("middle_01_r").add(V("ring_01_r")).multiplyScalar(.5)); o.scale.setScalar(skala); o.add(senjata); b.tulang.hand_r.add(o); return { o, z };
}

/* ---------- hero: same controls as the code-built hero, driven by motion clips ---------- */
const S1 = (n, dari, ke, masa, pudar = .08) => [n, { dari, ke, masa, pudar }];
// Key: names of the pose sequence the scene asks for. Durations are timed so the blade lands on the hit.
const GERAK = {
  "pecut angkat tebas1 ikut1 kiri tebas2 ikut2 ikut2": [S1("Sprint_Loop", 0, .3, .3), S1("Sword_Regular_A", .06, .28, .21), S1("Sword_Regular_A", .28, .43, .14, .03), S1("Sword_Regular_B", 0, .24, .26), S1("Sword_Regular_B", .24, .53, .36, .03)],
  "angkat tebas1 kiri tebas2 angkat hentam hentam": [S1("Sword_Regular_A", .1, .3, .17, .05), S1("Sword_Regular_B", .04, .26, .17, .05), S1("Sword_Regular_C", .36, .62, .17, .05), S1("Sword_Regular_C", .62, .95, .35, .03)],
  "pecut gulung angkat hentam hentam": [S1("NinjaJump_Start", 0, .22, .16), S1("Sword_Regular_C", .12, .61, .6, .1), S1("Sword_Regular_C", .61, .95, .6, .03)],
  "hadap hadap seru seru": [S1("Spell_Simple_Enter", 0, .53, .55), S1("Sword_Regular_B", .05, .53, .5, .2)],
  "angkat lepas lepas": [S1("Sword_Attack", .22, .42, .3, .12), S1("Sword_Attack", .42, .75, .9, .03)],
  "gulung SEDIA": [S1("NinjaJump_Start", .15, .6, .4, .08), S1("NinjaJump_Land", 0, .7, .4, .08)],
  "sakit sakit SEDIA": [S1("Hit_Chest", 0, .33, .5, .05)],
  "sakit lutut": [S1("Death01", 0, 2.1, 1.35, .1)],
  "kiri tebas2 menang": [S1("Sword_Regular_A", 0, .43, .5, .15)],
  "gulung gulung pecut": [S1("NinjaJump_Start", .06, .7, .55, .06), S1("NinjaJump_Land", .1, .4, .25, .06)]
};
export function heroModel(nama, pedang, warna) {
  const G = () => new T.Group(), akar = G(), pusing = G(), tubuh = G(), siap = {}; let b = null, pd = null;  // siap: bodies already built, by hero and suit
  akar.add(pusing); pusing.add(tubuh); pusing.position.y = 1.5; tubuh.position.y = -1.5;
  const urutan = t => GERAK[t.map(q => nama.get(q[1])).join(" ")], H = {
    model: true, akar, pusing, tubuh, warna, rank: 0, get pd() { return pd; },
    // r: rank number. From Knight upwards the hero wears that rank's suit and sword; ranks above Legend keep Legend's.
    tukar(w, r = 0) {
      r = SUT[r = Math.min(6, r)] ? r : 0;
      const k = "hero-" + (w === "p" ? "p" : "l"), kunci = adaModel(k) ? k : k === "hero-p" ? "hero-l" : "hero-p"; if (b?.kunci === kunci && b.rank === r) return; if (b) tubuh.remove(b.akar, ...(b.fx ? [b.fx.badan] : [])); H.rank = r; H.warna = r ? SUT[r].nyala : warna;
      for (const n in siap) if (siap[n].rank && siap[n].rank !== r) { buang(siap[n].fx.badan); buang(siap[n].akar); delete siap[n]; }
      const nm = kunci + r; if (!siap[nm]) {
        const p = pelaku(kunci), g = new T.Group(), ps = r ? pakaiSut(p, r) : null, s = r ? pedangRank(g, r) : pedang(g, warna); genggam(p, g, r === 6 ? .54 : .58 + !r * .02); p.kunci = kunci; p.rank = r; p.pd = s;
        p.akar.traverse(x => { if (x.name === "hood") x.visible = false; if (x.isMesh) { x.castShadow = true; if (!r && /Ranger/.test(x.material.name)) x.material.color.setScalar(1.75); } });
        if (r) { leburkan(p); p.sut = ps; p.fx = kesanRank(p, s, r); } p.akar.scale.setScalar(1.66); siap[nm] = p;
      }
      b = siap[nm]; pd = b.pd; tubuh.add(b.akar); if (b.fx) tubuh.add(b.fx.badan); b.ulang("Sword_Idle", 1, 0); if (H.hemat) b.fx?.ringkas();
    },
    lari(l) { b.ulang("Sprint_Loop", .5 + l * .052, .15); },
    ke(p) { const n = nama.get(p); if (n === "menang") b.main([S1("Sword_Regular_B", .02, .53, .5, .2)]); else b.ulang("Sword_Idle", 1, .22); },
    main(t) { const u = urutan(t); if (u) b.main(u, t.at(-1) && nama.get(t.at(-1)[1]) === "SEDIA" ? "Sword_Idle" : ""); },
    aktif: () => b.aktif(), maju: dt => b.maju(dt), kain(t, laju) { if (!b.sut) return; const v = Math.min(1, laju / 13); b.sut.gerak(t, v); b.fx.maju(t, v); }, ringkas() { H.hemat = true; b.fx?.ringkas(); }
  };
  H.tukar("l"); return H;
}

/* ---------- plants and rocks ---------- */
const alam = {};
export function bahanAlam(n) {   // → [{ geo, mat, daun }]
  return alam[n] ??= (() => { const o = M3.alam?.scene.getObjectByName(n), r = []; if (!o) return null; o.updateWorldMatrix(true, true); o.traverse(x => { if (x.isMesh) r.push({ geo: x.geometry.clone().applyMatrix4(x.matrixWorld), mat: x.material, daun: /Leaves|Grass|Flower/.test(x.material.name) }); }); return r; })();
}
