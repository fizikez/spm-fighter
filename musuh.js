// The enemies: ready-made bodies with horns, spikes, cloth, glowing eyes and weapons added on top.
import { T, hex, nyala, m, kilau, kain, buang } from "./asas.js";
import { tirus, rok } from "./bentuk.js";
import { sayap } from "./watak.js";
import { M3, adaModel, pelaku, genggam } from "./model.js";

const V = (x, y, z) => new T.Vector3(x, y, z);
const besi = (c = 0x23242c, kasar = .38) => new T.MeshStandardMaterial({ color: c, metalness: .85, roughness: kasar, envMapIntensity: 1.3 });
const tulangM = (c = 0x3a2f2b) => new T.MeshStandardMaterial({ color: c, roughness: .55, metalness: .05 });
const kainM = c => new T.MeshStandardMaterial({ color: c, roughness: .95, side: T.DoubleSide });
const S1 = (n, dari, ke, masa, pudar = .1) => [n, { dari, ke, masa, pudar }];
const tl = new T.TextureLoader(), petaWarna = {};
export const muatWarna = () => Promise.all(["imp-3", "puglin-2", "orc-2"].map(async n => { try { const t = await tl.loadAsync(`./model/${n}.webp`); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; petaWarna[n] = t; } catch (e) { console.warn("Texture not loaded:", n); } }));

/* ---------- body: a pelaku plus helpers that attach things in the rest pose (y up, z forward, metres) ---------- */
const bahan = {};
function tubuh(kunci, fail, akar, skala, ubah) {
  const p = pelaku(fail); p.akar.updateWorldMatrix(true, true); const rehat = {}; p.akar.traverse(x => { if (x.isBone) rehat[x.name] = { p: x.getWorldPosition(V(0, 0, 0)), q: x.getWorldQuaternion(new T.Quaternion()) }; });
  p.kulit = []; p.akar.traverse(x => { if (x.isMesh) { x.material = bahan[kunci + x.material.name] ??= (() => { const a = x.material.clone(); ubah?.(a, x.name); return a; })(); x.castShadow = true; p.kulit.push(x); } });
  p.pada = (n, x = 0, y = 0, z = 0) => { const o = new T.Group(), b = p.tulang[n], r = rehat[n]; o.quaternion.copy(r.q).invert(); o.position.copy(V(x, y, z).applyQuaternion(o.quaternion)); b.add(o); return o; };
  // Point on the skin seen from outside along `arah`, given relative to a bone.
  p.kulitDi = (n, arah) => { const d = arah.clone().normalize(), o = rehat[n].p.clone().addScaledVector(d, 1.2), h = new T.Raycaster(o, d.clone().negate(), 0, 1.4).intersectObjects(p.kulit.filter(x => x.visible), false)[0]; return h ? h.point.sub(rehat[n].p) : d.multiplyScalar(.1); };
  p.duri = (n, arah, pj, r, mat, lengkung = .25, tegak = V(0, 1, 0)) => { const a = p.kulitDi(n, arah), d = arah.clone().normalize(), o = p.pada(n), e = a.clone().addScaledVector(d, pj).addScaledVector(tegak, pj * lengkung); return m(o, tirus([a.clone().addScaledVector(d, -.03).toArray(), a.clone().addScaledVector(d, pj * .55).toArray(), e.toArray()], t => r * Math.pow(1 - t, .85) + .001, 14, 9), mat, 0, 0, 0, false); };
  // Cloth hangs straight down even when the body leans.
  p.tegak = []; p.gantung = (n, x, y, z) => { const o = p.pada(n, x, y, z); p.tegak.push(o); return o; };
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(); p.luruskan = () => { p.akar.updateWorldMatrix(true, true); akar.getWorldQuaternion(q2); p.tegak.forEach(o => { o.parent.getWorldQuaternion(q1).invert(); o.quaternion.copy(q1.multiply(q2)); }); };
  p.saiz = (n, s) => p.tulang[n]?.scale.setScalar(s); p.akar.scale.setScalar(skala); akar.add(p.akar); return p;
}
const mataNyala = (p, c, x, y, z, s = .3, r = .013, miring = .35) => { const o = p.pada("Head"); [-1, 1].forEach(k => { const e = m(o, new T.SphereGeometry(r, 14, 10).scale(2, .75, .8), nyala(c, 4), k * x, y, z, false); e.rotation.z = k * miring; const g = kilau(c, s * .55, .4); g.position.set(k * x, y, z + .02); o.add(g); }); return o; };
const tanduk = (p, titik, r, mat, cincin = .07) => { const o = p.pada("Head"); [-1, 1].forEach(k => m(o, tirus(titik.map(q => [q[0] * k, q[1], q[2]]), t => r * Math.pow(1 - t, .75) * (1 + cincin * Math.sin(t * 75)) + .0015, 60, 14), mat, 0, 0, 0, false)); return o; };
const bentukPlat = (titik, tebal, bevel, mat) => { const q = new T.ExtrudeGeometry(new T.Shape(titik.map(a => new T.Vector2(...a))), { depth: tebal, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 }); q.translate(0, 0, -tebal / 2); return new T.Mesh(q, mat); };
const hulu = (o, a, b, r, mat) => m(o, tirus([[0, a, 0], [0, (a + b) / 2, 0], [0, b, 0]], t => r * (1 + .1 * Math.sin(t * 90)), 60, 10), mat, 0, 0, 0, false);
const titikPd = (o, a, b) => { const f = v => { const g = new T.Group(); g.position.set(...v); o.add(g); return g; }; return { pangkal: f(a), hujung: f(b) }; };

/* ---------- weapons (grip at the origin, blade along +y, edge along +x) ---------- */
function kapak(c, dua = true) {
  const o = new T.Group(), b = besi(0x4b4f5c, .3); hulu(o, -.4, 1.0, .021, tulangM(0x2c1d15)); const P = [[.02, .62], [.16, .6], [.34, .4], [.45, .62], [.47, .8], [.42, .98], [.32, 1.14], [.17, .94], [.02, .93]];
  [1, dua ? -1 : 0].forEach(k => { if (!k) return; const a = bentukPlat(P, .02, .014, b); a.scale.x = k; if (k < 0) { a.material = b.clone(); a.material.side = T.DoubleSide; } o.add(a); m(o, tirus([[k * .1, .77, 0], [k * .2, .8, 0], [k * .33, .77, 0]], t => .02 * Math.sin(Math.min(1, t + .05) * 3.05) + .002, 12, 6), nyala(c, 2.4), 0, 0, 0, false); });
  m(o, new T.ConeGeometry(.04, .26, 8), b, 0, 1.12, 0, false); m(o, new T.TorusGeometry(.035, .014, 8, 18).rotateX(Math.PI / 2), besi(0x8a6a3a, .35), 0, .55, 0, false); m(o, new T.OctahedronGeometry(.045), besi(), 0, -.43, 0, false);
  return { o, pd: titikPd(o, [.1, .7, 0], [.45, .85, 0]) };
}
function pedangGelap(c, pj = 1.35) {
  const o = new T.Group(), L = .085, P = [[-L * .8, .14]], n = 6; for (let i = 0; i < n; i++) { const y = .2 + i / n * (pj - .35); P.push([-L * (1 - i * .05), y], [-L * 1.7 * (1 - i * .07), y + .07]); } P.push([.02, pj + .12]); for (let i = n - 1; i >= 0; i--) { const y = .2 + i / n * (pj - .35); P.push([L * 1.35 * (1 - i * .06), y + .1], [L * (1 - i * .05), y]); } P.push([L * .8, .14]);
  o.add(bentukPlat(P, .012, .012, besi(0x1a1b22, .28))); m(o, tirus([[0, .2, 0], [.005, pj * .5, 0], [.01, pj - .08, 0]], t => .017 * (1 - t * .7), 20, 6), nyala(c, 3), 0, 0, 0, false).scale.z = 1.6; hulu(o, -.24, .12, .019, tulangM(0x1c1718));
  [-1, 1].forEach(k => m(o, tirus([[0, .13, 0], [k * .14, .12, 0], [k * .25, .24, 0]], t => .034 * Math.pow(1 - t, .7) + .002, 14, 8), besi(0x2c2d36), 0, 0, 0, false)); m(o, new T.SphereGeometry(.032, 14, 10), nyala(c, 2.4), 0, .13, .02, false); m(o, new T.OctahedronGeometry(.045), besi(), 0, -.27, 0, false);
  return { o, pd: titikPd(o, [0, .3, 0], [0, pj + .1, 0]) };
}
function sabit(c) {
  const o = new T.Group(); m(o, tirus([[0, -.75, 0], [.03, -.1, 0], [-.03, .5, 0], [.01, 1.12, 0]], () => .019, 50, 10), tulangM(0x2b2126), 0, 0, 0, false);
  o.add(bentukPlat([[-.1, 1.02], [.04, 1.2], [.36, 1.24], [.68, 1.1], [.9, .84], [1.0, .5], [.84, .74], [.62, .9], [.36, .99], [.08, 1.02]], .01, .01, besi(0x6d7280, .22))); m(o, tirus([[.05, 1.05, 0], [.38, 1.05, 0], [.66, .94, 0], [.93, .64, 0]], t => .011 * (1 - t * .8), 30, 6), nyala(c, 2.8), 0, 0, 0, false).scale.z = 1.8;
  [-1, 1].forEach(k => m(o, tirus([[0, 1.1, 0], [-.07, 1.22, k * .06], [-.05, 1.4, k * .1]], t => .022 * (1 - t) + .002, 10, 7), tulangM(0x8d8272), 0, 0, 0, false)); m(o, new T.SphereGeometry(.03, 14, 10), nyala(c, 3), 0, 1.1, .02, false); return { o, pd: titikPd(o, [.3, 1.1, 0], [.98, .55, 0]) };
}
function tongkat(c) {
  const o = new T.Group(); m(o, tirus([[0, -.8, 0], [.025, -.2, 0], [-.02, .4, 0], [0, .92, 0]], t => .019 + .006 * Math.sin(t * 23), 50, 10), tulangM(0x2a2026), 0, 0, 0, false);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .5, s = Math.sin(a), k = Math.cos(a); m(o, tirus([[0, .86, 0], [s * .13, .98, k * .13], [s * .11, 1.14, k * .11], [s * .02, 1.28, k * .02]], t => .02 * Math.pow(1 - t, .6) + .002, 16, 7), besi(0x2a2a34), 0, 0, 0, false); } m(o, new T.OctahedronGeometry(.07).scale(1, 1.5, 1), nyala(c, 2.6), 0, 1.06, 0, false); const g = kilau(c, .7, .7); g.position.y = 1.06; o.add(g); return { o, pd: titikPd(o, [0, .9, 0], [0, 1.2, 0]) };
}
const pegang = (p, s, skala = 1) => { p.senjata = genggam(p, s.o, skala).o; return s.pd; };
// Staff and scythe stand upright while waiting and return to the natural grip for a strike.
function tegakkan(p, akar, sudut) { const asal = p.senjata.quaternion.clone(), a = new T.Quaternion(), b = new T.Quaternion(), mahu = new T.Quaternion().setFromEuler(new T.Euler(...sudut)); let k = 1; return () => { k += ((p.kini?.ulang ? 1 : 0) - k) * .14; p.senjata.parent.updateWorldMatrix(true, false); p.senjata.parent.getWorldQuaternion(a).invert(); akar.getWorldQuaternion(b); a.multiply(b).multiply(mahu); p.senjata.quaternion.slerpQuaternions(asal, a, k); }; }
// Dark face inside a hood: nothing but shadow and eyes.
function mukaGelap(p, c, s) { p.akar.traverse(x => { if (x.isMesh && x.name === "hood") x.material.side = T.DoubleSide; }); const o = p.pada("Head"); m(o, new T.SphereGeometry(.098, 24, 18).scale(.92, 1.25, .95), new T.MeshBasicMaterial({ color: 0x020204 }), 0, .085, .012, false); return mataNyala(p, c, .036, .105, .1, s, .0105, .42); }
const pelindung = (p, mat, duriM, pj, n = 3) => [["upperarm_l", 1], ["upperarm_r", -1]].forEach(([b, k]) => { const o = p.pada(b, k * .02, .03, 0); [0, 1, 2].forEach(i => { const a = m(o, new T.SphereGeometry(.125 - i * .012, 24, 14, 0, 6.283, 0, 1.35).scale(1.15, .8, 1.1), mat, k * i * .055, .012 - i * .035, 0, false); a.rotation.z = -k * (.25 + i * .28); }); for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * .085; m(o, tirus([[k * .03, .07, z], [k * .07, .07 + pj * .55, z * 1.3], [k * (.05 + pj * .35), .07 + pj, z * 1.5]], t => .03 * Math.pow(1 - t, .8) + .001, 14, 8), duriM, 0, 0, 0, false); } });

/* ---------- roster ---------- */
const tetak = [S1("Sword_Attack", 0, .4, .54), S1("Sword_Attack", .4, 1.35, .8, .03)], cakarA = [S1("Zombie_Scratch", 0, .45, .54), S1("Zombie_Scratch", .45, 1.2, .7, .03)];
const hayun = [S1("Sword_Attack", 0, .4, .66), S1("Sword_Attack", .4, 1.35, .85, .03)], pusing = [S1("Sword_Regular_C", 0, .61, .68), S1("Sword_Regular_C", .61, 1.7, .9, .03)], libas = [S1("Sword_Regular_A", 0, .28, .66), S1("Sword_Regular_A", .28, .43, .2, .03), S1("Sword_Regular_B", 0, .3, .5)];
const lontar = [S1("Spell_Simple_Enter", 0, .53, .55), S1("Spell_Simple_Idle_Loop", 0, .3, .3), S1("Spell_Simple_Shoot", 0, .5, .5)];
const gelapkan = (c, f = 1) => a => { a.color.set(c).multiplyScalar(f); }, mataM = (c, k) => a => { a.emissive.set(c); a.emissiveIntensity = k; };
const jubah = (p, warna, atas, bawah, pj, koyak) => { const f = kain(p.gantung("spine_03", 0, .16, -.1), 0, 0, 0, atas, bawah, pj, kainM(warna), { koyak, gelung: .1 }); return (t, laju = 1) => f(t, .3, .1, 2.6 * laju); };
export const RAKSASA = {
  1: { nama: "Goblin", tinggi: 1.9, serang: "terkam", fail: "puglin", diam: "Zombie_Idle_Loop", pukul: cakarA, bina(a) {
    const p = tubuh("1", "puglin", a, 1.9, b => { b.color.setRGB(.5, .52, .36); mataM(0xff8a10, 6)(b); }), g = tulangM(0x4a3a2c); [.0, .1, .2].forEach((y, i) => p.duri("spine_03", V(0, .35 + y * 3, -1), .13, .028, g, .5)); p.saiz("Head", .84); p.saiz("hand_l", 1.3); p.saiz("hand_r", 1.15); tanduk(p, [[.1, .19, .02], [.19, .26, .03], [.25, .36, .1]], .034, g); [["upperarm_l", 1], ["upperarm_r", -1]].forEach(([n, k]) => p.duri(n, V(k * .3, 1, 0), .12, .026, g, .1)); return p;
  } },
  2: { nama: "Imp", tinggi: 2.3, serang: "terkam", fail: "imp", diam: "Sword_Idle", pukul: tetak, bina(a) {
    const p = tubuh("2", "imp", a, 1.6, b => { b.color.setRGB(.72, .5, .5); mataM(0xffd040, 6)(b); }), g = tulangM(0x1d1518); [["spine_03", .22], ["spine_02", .15]].forEach(([n, l]) => p.duri(n, V(0, .3, -1), l, .026, g, .5)); return p;
  } },
  3: { nama: "Orc Raider", tinggi: 2.9, serang: "tebas", fail: "orc", diam: "Sword_Idle", pukul: hayun, bina(a, c) {
    const p = tubuh("3", "orc", a, 1.68, (b, n) => { if (n === "zirah") b.color.setScalar(1.3); if (n === "badan") b.color.setRGB(.6, .62, .5); }); p.saiz("spine_03", 1.14); p.saiz("Head", .95); mataNyala(p, 0xff3a1c, .034, .098, .113, .16, .008); p.pd = pegang(p, kapak(0xff5a20, false), .85); return p;
  } },
  4: { nama: "Dark Mage", tinggi: 3, serang: "bola", fail: "gelap", diam: "Idle_Loop", pukul: lontar, apung: .12, bina(a, c) {
    const p = tubuh("4", "gelap", a, 1.72, gelapkan(0x8f7fd0, .75)); mukaGelap(p, 0xb06bff, .34); p.pd = pegang(p, tongkat(0xa050ff), .95); const f = rok(p.gantung("pelvis", 0, .08, 0), 0, .17, .5, 1.02, kainM(0x241a3d), { lipat: 9, koyak: .16, buka: .35 }), j = jubah(p, 0x1b1230, .5, 1.0, 1.35, .12); const u = tegakkan(p, a, [.12, 0, -.08]); p.gerak = t => { f(t, 0, .05); j(t); u(); }; return p;
  } },
  5: { nama: "Ogre", tinggi: 3.2, serang: "terkam", fail: "puglin", diam: "Zombie_Idle_Loop", pukul: [S1("Sword_Attack", 0, .4, .54), S1("Sword_Attack", .4, 1.35, .9, .03)], bina(a) {
    const p = tubuh("5", "puglin", a, 3.1, b => { if (petaWarna["puglin-2"]) b.map = petaWarna["puglin-2"]; b.color.setRGB(.62, .5, .5); mataM(0xffd040, 6)(b); }), g = tulangM(0x2a2122); p.saiz("spine_03", 1.12); p.saiz("Head", .82); p.saiz("hand_l", 1.35);
    [["spine_03", .3, .05], ["spine_02", .26, .045], ["spine_01", .18, .035]].forEach(([n, l, r]) => [-.45, 0, .45].forEach(x => p.duri(n, V(x, .35, -1), l * (x ? .75 : 1), r, g, .5))); tanduk(p, [[.12, .2, .02], [.26, .27, .04], [.34, .42, .1], [.3, .55, .2]], .05, g); [["upperarm_l", 1], ["upperarm_r", -1]].forEach(([n, k]) => [-.3, .3].forEach(z => p.duri(n, V(k * .25, 1, z), .15, .034, g, .1))); return p;
  } },
  6: { nama: "Reaper", tinggi: 3.3, serang: "tebas", fail: "gelap", diam: "Idle_Loop", pukul: pusing, apung: .22, bina(a) {
    const p = tubuh("6", "gelap", a, 1.86, gelapkan(0x8b93a8, .8)); mukaGelap(p, 0x38ffd0, .4); p.pd = pegang(p, sabit(0x2effc8), 1.05); const f = rok(p.gantung("pelvis", 0, .1, 0), 0, .16, .46, 1.05, kainM(0x0e1116), { lipat: 7, koyak: .34 }), j = jubah(p, 0x0b0d12, .56, 1.25, 1.5, .3); const u = tegakkan(p, a, [.1, 2.7, .1]); p.gerak = t => { f(t, 0, .08); j(t, 1.2); u(); }; return p;
  } },
  7: { nama: "Frost Demon", tinggi: 3.2, serang: "terkam", fail: "imp", diam: "Sword_Idle", pukul: cakarA, bina(a) {
    const p = tubuh("7", "imp", a, 2.15, b => { if (petaWarna["imp-3"]) b.map = petaWarna["imp-3"]; b.color.setRGB(.55, .68, .85); mataM(0x7fe8ff, 6)(b); }), es = new T.MeshStandardMaterial({ color: 0x8fdcff, emissive: 0x2f9fe0, emissiveIntensity: .55, roughness: .12, metalness: .1 }); p.saiz("spine_03", 1.12); p.saiz("Head", .92); tanduk(p, [[.07, .19, .03], [.19, .27, .0], [.27, .42, -.04], [.21, .58, .02]], .04, es, .04);
    [["spine_03", .32], ["spine_02", .25], ["spine_01", .18]].forEach(([n, l]) => [-.35, .35].forEach(x => p.duri(n, V(x, .35, -1), l, .036, es, .4))); [["upperarm_l", 1], ["upperarm_r", -1]].forEach(([n, k]) => [-.5, 0, .5].forEach(z => p.duri(n, V(k * .4, 1, z), .2, .034, es, .1))); [["lowerarm_l", 1], ["lowerarm_r", -1]].forEach(([n]) => p.duri(n, V(0, .3, -1), .17, .028, es, .1)); return p;
  } },
  8: { nama: "Dread Knight", tinggi: 3.4, serang: "tebas", fail: "gelap", diam: "Sword_Idle", pukul: libas, bina(a) {
    const p = tubuh("8", "gelap", a, 1.88, b => { b.color.setRGB(.95, .95, 1.05); b.metalness = .75; b.roughness = .7; }), g = besi(0x1b1c24, .3), d = besi(0x5c2020, .4); p.saiz("spine_03", 1.12); p.saiz("Head", .9); mukaGelap(p, 0xff2418, .42); tanduk(p, [[.1, .2, .02], [.24, .25, .01], [.35, .4, .05], [.33, .58, .14]], .042, g); pelindung(p, g, g, .2); p.pd = pegang(p, pedangGelap(0xff2a18, 1.45), 1); const j = jubah(p, 0x3a0a0c, .55, 1.05, 1.42, .2); p.gerak = t => j(t); return p;
  } },
  9: { nama: "Orc Warlord", tinggi: 4, serang: "tebas", fail: "orc", diam: "Sword_Idle", pukul: hayun, bina(a) {
    const p = tubuh("9", "orc", a, 2.25, (b, n) => { if (n === "badan") { if (petaWarna["orc-2"]) b.map = petaWarna["orc-2"]; b.color.setRGB(.75, .62, .58); } if (n === "zirah") { b.color.setRGB(1.2, .9, .8); b.metalness = .5; } }), g = tulangM(0x231b1a), s = besi(0x3a3034, .4); p.saiz("spine_03", 1.22); p.saiz("Head", .84); mataNyala(p, 0xffa010, .034, .098, .113, .24, .009);
    tanduk(p, [[.09, .17, .02], [.24, .2, -.02], [.36, .3, .04], [.38, .46, .16]], .05, g); pelindung(p, s, g, .28); p.pd = pegang(p, kapak(0xff7a18), 1.12); const j = jubah(p, 0x40120c, .56, 1.0, 1.3, .25); p.gerak = t => j(t); return p;
  } },
  10: { nama: "Overlord", tinggi: 4.6, serang: "bola", fail: "gelap", diam: "Sword_Idle", pukul: lontar, bina(a) {
    const p = tubuh("10", "gelap", a, 2.45, b => { b.color.setRGB(.75, .62, .95); b.metalness = .7; b.roughness = .65; }), g = besi(0x14121c, .26), e = besi(0x7a5a2a, .3); p.saiz("spine_03", 1.2); p.saiz("Head", .86); mukaGelap(p, 0xff3b1a, .5);
    tanduk(p, [[.09, .21, .02], [.28, .24, -.03], [.44, .42, -.02], [.42, .72, .12]], .055, g); tanduk(p, [[.06, .25, .03], [.13, .36, -.02], [.16, .52, -.06], [.12, .66, -.04]], .032, e); tanduk(p, [[.1, .06, .06], [.2, .02, .08], [.27, .08, .16], [.26, .18, .24]], .028, g);
    pelindung(p, g, g, .36, 4); [["spine_03", .42], ["spine_02", .3]].forEach(([n, l]) => [-.6, -.25, .25, .6].forEach(x => p.duri(n, V(x, .5, -1), l * .7, .036, g, .7))); const sy = sayap(p.pada("spine_03"), .95, .1, .16, -.13, new T.MeshStandardMaterial({ color: 0x4a0f1c, roughness: .8, side: T.DoubleSide }), g); p.pd = pegang(p, pedangGelap(0xff4a1a, 1.5), .95); const j = jubah(p, 0x1a0a2a, .62, 1.3, 1.5, .3), f = rok(p.gantung("pelvis", 0, .08, 0), 0, .19, .4, .72, kainM(0x150a22), { lipat: 7, koyak: .22, buka: .75 }); p.gerak = t => { j(t); f(t, 0, .05); sy.forEach(w => { const k = w.userData.k; w.rotation.set(0, k * (.35 + Math.sin(t * 1.7) * .14), k * (.12 + Math.sin(t * 1.7) * .08)); }); }; return p;
  } }
};
export function musuhModel(lv, akar) {
  const q = RAKSASA[lv]; if (!q || !adaModel(q.fail)) return null; const p = q.bina(akar), y0 = p.akar.position.y; p.ulang(q.diam, 1, 0); p.maju(.01);
  return { q, rig: { maju: dt => p.maju(dt), main: () => p.main(q.pukul, q.diam) }, pd: q.serang === "tebas" ? p.pd : null, anim(t) { if (q.apung) p.akar.position.y = y0 + q.apung + Math.sin(t * 1.8) * q.apung * .5; if (p.tegak.length) { p.luruskan(); p.gerak(t); } }, sakit: () => p.main([S1("Hit_Head", 0, .43, .4, .04)], q.diam) };
}
