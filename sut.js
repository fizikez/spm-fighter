// Armour, sword and effects for the hero from the rank Knight upwards. Plates are fitted to the body by measuring its skin once.
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { T, rnd, mix, hex, toon, nyala as nyalaA, m, kain, tambah, okta, larik } from "./asas.js";
import { tirus } from "./bentuk.js";

const V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
// seri: 1 Knight and Elite, 2 Champion and Master, 3 Legend. The two ranks of a pair share every shape; only colours and effects change.
export const SUT = {
  2: { nama: "Knight", seri: 1, plat: 0x7f9ccf, dua: 0x2546a8, tepi: 0xe9f1ff, kain: 0x1d3c9c, sut: 0x2a3a66, bilah: 0x5f78ad, nyala: 0x58b4ff, kesan: "ais" },
  3: { nama: "Elite", seri: 1, plat: 0x8a6fd0, dua: 0x5a1c9a, tepi: 0xf0e2ff, kain: 0x6a149c, sut: 0x3a2560, bilah: 0x6b4fb0, nyala: 0xc060ff, kesan: "petir" },
  4: { nama: "Champion", seri: 2, plat: 0xd0642a, dua: 0x5c1a0c, tepi: 0xffcf6a, kain: 0xa84408, sut: 0x4a2014, bilah: 0x8a3d1c, nyala: 0xff8420, kesan: "api" },
  5: { nama: "Master", seri: 2, plat: 0xb01734, dua: 0x26060e, tepi: 0xffe3e6, kain: 0x6c0418, sut: 0x2c0a14, bilah: 0x6a1020, nyala: 0xff3358, kesan: "darah" },
  6: { nama: "Legend", seri: 3, plat: 0xf0b640, dua: 0x18277e, tepi: 0xfff4d2, kain: 0x14206c, sut: 0x1b2450, bilah: 0x2c3f9c, nyala: 0xffd24a, kesan: "cahaya" }
};
// One material per look, so that everything of the same look can be drawn in one go.
let bekas = {}; const ingat = (k, f) => bekas[k] ??= f(), nyala = (c, k = 1) => ingat("n" + c + "," + k, () => nyalaA(c, k));
const logamS = (c, kilat = .85) => ingat("l" + c + "," + kilat, () => toon(c, { kilat, metalness: .78, jenis: "kulit", envMapIntensity: .62, side: T.DoubleSide }));
const tepiM = c => ingat("t" + c, () => new T.MeshStandardMaterial({ color: c, metalness: .9, roughness: .24, envMapIntensity: .7 }));
const kainM = c => toon(c, { jenis: "kain", side: T.DoubleSide });
const plat = (titik, tebal, b, mat, z = 0) => { const q = new T.ExtrudeGeometry(new T.Shape(titik.map(a => new T.Vector2(...a))), { depth: tebal, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3 }); q.translate(0, 0, -tebal / 2 + z); return new T.Mesh(q, mat); };
const warnakan = (a, c, k) => { const b = a.clone(), u = { value: hex(c) }; b.color.setScalar(1); b.onBeforeCompile = s => { s.uniforms.sutC = u; s.fragmentShader = "uniform vec3 sutC;\n" + s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>\n{ float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)); diffuseColor.rgb=sutC*pow(l,.8)*${k.toFixed(2)}; }`); }; b.customProgramCacheKey = () => "sut" + k; return b; };

/* ---------- measuring the body in its rest pose ---------- */
function ukur(p) {
  p.akar.updateWorldMatrix(true, true); p.rehat = {}; p.akar.traverse(x => { if (x.isBone) p.rehat[x.name] = { p: x.getWorldPosition(V()), q: x.getWorldQuaternion(new T.Quaternion()) }; });
  p.titik = []; const v = V(); p.akar.traverse(x => { if (!x.isSkinnedMesh || x.name === "hood" || /Eyes/.test(x.name)) return; const rambut = /rambut/.test(x.name); x.skeleton.update(); for (let i = 0, n = x.geometry.attributes.position.count; i < n; i++) { x.getVertexPosition(i, v); v.applyMatrix4(x.matrixWorld); p.titik.push([v.x, v.y, v.z, rambut]); } });
  p.pada = (n, x = 0, y = 0, z = 0) => { const o = new T.Group(), r = p.rehat[n]; o.quaternion.copy(r.q).invert(); o.position.copy(V(x, y, z).applyQuaternion(o.quaternion)); p.tulang[n].add(o); return o; };
  p.tegak = []; p.gantung = (...a) => { const o = p.pada(...a); o.userData.tl = a[0]; p.tegak.push(o); return o; };
  // Pull the old leather in under the plates so that none of it shows through.
  p.kempis = () => { const r = p.rehat, yB = r.upperarm_l.p.y, lb = r.upperarm_l.p.x, yL = r.neck_01.p.y, zt = (r.spine_02.p.z + r.spine_03.p.z) / 2 - .02, za = r.upperarm_l.p.z; p.akar.traverse(x => { if (!x.isSkinnedMesh || !/Ranger/.test(x.material.name)) return; x.geometry = x.geometry.clone(); const P = x.geometry.attributes.position = x.geometry.attributes.position.clone(), inv = x.matrixWorld.clone().invert(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(x.matrixWorld); const ax = Math.abs(v.x), had = (oy, oz, m0) => { const d = Math.hypot(v.y - oy, v.z - oz); if (d > m0) { v.y = oy + (v.y - oy) * m0 / d; v.z = oz + (v.z - oz) * m0 / d; } };
    if (ax > lb - .03 && v.y > yB - .2) had(yB, za, ax < lb + .2 ? .066 : 1); else if (ax < lb + .02 && v.y > 1.1 && v.y < yL - .05) { v.x *= .9; v.z = zt + (v.z - zt) * .9; } else if (v.y < r.calf_l.p.y - .05 && v.y > .12) { const c = Math.sign(v.x) * r.calf_l.p.x; v.x = c + (v.x - c) * .9; v.z = r.calf_l.p.z + (v.z - r.calf_l.p.z) * .9; }
    v.applyMatrix4(inv); P.setXYZ(i, v.x, v.y, v.z); } }); };
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), q4 = new T.Quaternion(), Y = V(0, 1, 0);
  p.luruskan = () => { p.akar.updateWorldMatrix(true, true); p.akar.getWorldQuaternion(q2); p.tegak.forEach(o => { o.parent.getWorldQuaternion(q1); q3.copy(q2).invert().multiply(q1).multiply(q4.copy(p.rehat[o.userData.tl].q).invert()); const y = 2 * Math.atan2(q3.y, q3.w); q4.copy(q2).multiply(q3.setFromAxisAngle(Y, y)); o.quaternion.copy(q1.invert().multiply(q4)); }); };
}
// A plate wrapped around a line from `a` along `arah`. Angle 0 faces `depan`. hujung0 and hujung1 give where the plate starts and ends at each angle.
function cangkerang(p, { tulang, a, arah, depan = [0, 0, 1], pj, rmax = .2, off = .012, sudut = [-PI, PI], h0, h1, angkat = () => 0, mat, tepi, rt = .006, n = 34, k = 8, rambut = false, sisi = false }) {
  const D = V(...arah), E1 = V(...depan), E2 = D.clone().cross(E1).normalize(), O = V(...a), NA = 40, NT = 18, R = new Float32Array(NA * NT), w = V();
  for (const q of p.titik) { if (q[3] && !rambut) continue; w.set(q[0], q[1], q[2]).sub(O); const t = w.dot(D); if (t < -.02 || t > pj + .02) continue; const x = w.dot(E1), y = w.dot(E2), r = Math.hypot(x, y); if (r > rmax) continue; const i = Math.floor((Math.atan2(y, x) / (2 * PI) + 1) * NA + .5) % NA, j = Math.min(NT - 1, Math.max(0, Math.round(t / pj * (NT - 1)))); R[i * NT + j] = Math.max(R[i * NT + j], r); }
  const di = (i, j) => R[((i + NA) % NA) * NT + Math.min(NT - 1, Math.max(0, j))];
  for (let z = 0; z < 40; z++) { let kosong = 0; const B = R.slice(); for (let i = 0; i < NA; i++) for (let j = 0; j < NT; j++) if (!B[i * NT + j]) { let s = 0, c = 0; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const r = di(i + x, j + y); if (r) { s += r; c++; } } if (c) B[i * NT + j] = s / c; else kosong++; } R.set(B); if (!kosong) break; }
  for (let z = 0; z < 5; z++) { const B = R.slice(); for (let i = 0; i < NA; i++) for (let j = 0; j < NT; j++) B[i * NT + j] = Math.max(di(i, j) * .985, (di(i, j) * 2 + di(i + 1, j) + di(i - 1, j) + di(i, j + 1) + di(i, j - 1)) / 6); R.set(B); }
  const jejari = (th, t) => { const x = ((th / (2 * PI) + 1) * NA) % NA, y = Math.min(NT - 1.001, Math.max(0, t / pj * (NT - 1))), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return mix(mix(di(i, j), di(i + 1, j), u), mix(di(i, j + 1), di(i + 1, j + 1), u), v); };
  const asas = p.rehat[tulang].p, pt = (th, t, e = 0) => { const r = jejari(th, t) + off + e; return O.clone().addScaledVector(D, t).addScaledVector(E1, Math.cos(th) * r).addScaledVector(E2, Math.sin(th) * r).sub(asas); };
  const P = [], I = [], U = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= k; j++) { const th = mix(...sudut, i / n), v = j / k, q = pt(th, mix(h0(th), h1(th), v), angkat(th, v)); P.push(q.x, q.y, q.z); U.push(i / n, v); if (i < n && j < k) { const s = i * (k + 1) + j, d = s + k + 1; I.push(s, d, s + 1, s + 1, d, d + 1); } }
  const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); q.setIndex(I); q.computeVertexNormals(); const o = p.pada(tulang); m(o, q, mat);
  const jalur = (f, r, bahan, c = 34) => m(o, tirus(Array.from({ length: c + 1 }, (_, i) => f(i / c).toArray()), () => r, c, 5), bahan, 0, 0, 0, false);
  if (tepi) { [0, 1].forEach(v => jalur(u => { const th = mix(...sudut, u); return pt(th, mix(h0(th), h1(th), v), angkat(th, v)); }, rt, tepi)); if (sisi) [0, 1].forEach(s => jalur(v => { const th = sudut[s]; return pt(th, mix(h0(th), h1(th), v), angkat(th, v)); }, rt, tepi, 16)); }
  return { o, pt, jalur };
}
const gaus = (x, w) => Math.exp(-(x / w) * (x / w));
const permata = (o, v, r, c, tepi, sy = 1.35) => { m(o, okta(r * 1.45, sy, 1, .5), tepi, v.x, v.y, v.z, false); m(o, okta(r, sy, 1, .8), nyala(c, 2.6), v.x, v.y, v.z + r * .35, false); };
const sesudu = (o, titik, r, mat) => m(o, tirus(titik, t => r * Math.pow(1 - t, .75) + .0012, 14, 7, 1.5), mat, 0, 0, 0, false);

/* ---------- the suit ---------- */
export function pakaiSut(p, i) {
  bekas = {};
  const c = SUT[i], s = c.seri; ukur(p); const r = p.rehat, M1 = logamS(c.plat), M2 = logamS(c.dua), TP = tepiM(c.tepi), KN = kainM(c.kain), e = nyala(c.nyala, 2.3), yB = r.upperarm_l.p.y, yL = r.neck_01.p.y, lebar = r.upperarm_l.p.x, kl = yB / 1.425, gerak = [];
  p.akar.traverse(x => { if (x.isMesh && /Ranger/.test(x.material.name)) x.material = warnakan(x.material, c.sut, 9); });
  const zt = (r.spine_02.p.z + r.spine_03.p.z) / 2 - .02, dari = 1.0, tors = { tulang: "spine_03", a: [0, dari, zt], arah: [0, 1, 0], pj: yL - dari + .02, rmax: lebar + .035 };
  // D = up and front = +z gives E2 = +x, so positive angles are the left side of the body
  const atas = th => mix(yB - .1, yL - .04, Math.pow(Math.abs(Math.cos(th)), 1.1)) - dari;
  const dada = cangkerang(p, { ...tors, off: .016, h0: th => .1 - .05 * gaus(th, .35), h1: atas, angkat: (th, v) => .012 * gaus(th, .16) * (1 - v * .6) + .006 * gaus(v - .03, .06), mat: M1, tepi: TP, rt: .007 });
  const d2 = cangkerang(p, { ...tors, off: .03, sudut: [-1.25, 1.25], h0: th => .25 - .1 * gaus(th, .5) + .05 * Math.abs(th), h1: th => atas(th) - .012, angkat: (th, v) => .014 * gaus(th, .14), mat: M2, tepi: TP, rt: .006, sisi: true });
  cangkerang(p, { ...tors, off: .028, sudut: [PI - 1.2, PI + 1.2], h0: th => .22 - .12 * gaus(th - PI, .35), h1: th => atas(th) - .012, mat: M2, tepi: TP, rt: .006, sisi: true });
  [-1, 1].forEach(k => d2.jalur(u => d2.pt(k * mix(.14, 1.0, u), mix(.27, yB - dari - .03, u) + .03 * Math.sin(u * PI), .006), .0045, e, 24));
  permata(d2.o, d2.pt(0, yB - dari - .085 * kl, .012), .024 + s * .004, c.nyala, TP);
  // collar
  cangkerang(p, { tulang: "spine_03", a: [0, yL - .05, r.neck_01.p.z + .03], arah: [0, 1, 0], pj: .12, rmax: .105, off: .016, sudut: s > 1 ? [.55, 2 * PI - .55] : [-PI, PI], h0: () => 0, h1: th => s > 1 ? .07 + .035 * Math.abs(Math.sin(th)) : .05, angkat: (th, v) => .012 * v * s, mat: M1, tepi: TP, rt: .005, sisi: s > 1 });
  // waist lames and belt
  const ping = { a: [0, .9, r.spine_01.p.z - .015], arah: [0, 1, 0], pj: .3, rmax: .2 };
  const sabuk = cangkerang(p, { ...ping, tulang: "spine_01", off: .02, h0: th => .1 - .02 * gaus(th, .4), h1: () => .17, mat: M2, tepi: TP, rt: .006 }); permata(sabuk.o, sabuk.pt(0, .13, .01), .02, c.nyala, TP, 1);
  // hip plates follow the thighs; cloth hangs in front and behind
  [["l", 1], ["r", -1]].forEach(([b, k]) => {
    const pt = r["thigh_" + b].p, pl = r["calf_" + b].p, lp = pt.y - pl.y, paha = { tulang: "thigh_" + b, a: [pt.x, pt.y + .02, pt.z], arah: [0, -1, 0], pj: lp, rmax: .15 }, sud = (x, y) => k > 0 ? [-y, -x] : [x, y]; // axis points down, so angles are mirrored
    const luar = k > 0 ? -1.25 : 1.25;
    [[.02, .19, .05], [.0, .12, .066]].slice(0, s > 1 ? 2 : 1).forEach(([x0, x1, of], n) => cangkerang(p, { ...paha, off: of, sudut: sud(.3, 2.3), h0: () => x0, h1: th => x1 + (.06 + s * .012) * gaus(th - luar, .55), angkat: (th, v) => .03 * v + .01 * gaus(th - luar, .12), mat: n ? M2 : M1, tepi: TP, rt: .0055, sisi: true }));
    cangkerang(p, { ...paha, off: .012, sudut: [-1.25, 1.25], h0: th => lp * .52 - .04 * gaus(th, .5), h1: () => lp * .88, mat: M2, tepi: TP, rt: .004, sisi: true });
    const bt = { tulang: "calf_" + b, a: [pl.x, pl.y + .09, pl.z], arah: [0, -1, 0], pj: pl.y - r["foot_" + b].p.y + .09, rmax: .13 };
    const lutut = cangkerang(p, { ...bt, off: .026, sudut: [-1.25, 1.25], h0: th => .05 - .05 * gaus(th, .5), h1: th => .14 + .035 * gaus(th, .4), angkat: (th, v) => .03 * Math.sin(v * PI) * gaus(th, .7) + .016 * gaus(th, .12), mat: M1, tepi: TP, rt: .005, sisi: true });
    if (s > 1) { const q = lutut.pt(0, .09, .03); sesudu(lutut.o, [q.toArray(), [q.x, q.y + .05, q.z + .035], [q.x, q.y + .13, q.z + .03]], .02, TP); }
    const betis = cangkerang(p, { ...bt, off: .014, h0: th => .17 - .03 * gaus(th, .5), h1: () => bt.pj - .035, angkat: (th, v) => .014 * gaus(th, .18) + .01 * gaus(v - 1, .12), mat: M1, tepi: TP, rt: .0055 });
    betis.jalur(u => betis.pt(0, mix(.19, bt.pj - .07, u), .0165), .0035, e, 16); if (s > 1) [-1, 1].forEach(z => betis.jalur(u => betis.pt(z * mix(.2, 1.1, u), mix(bt.pj - .1, .2, u), .004), .003, TP, 16));
    // foot plates
    const kf = p.pada("foot_" + b), ft = r["foot_" + b].p, bl = r["ball_" + b].p; [0, 1, 2].forEach(n => { const a = m(kf, new T.SphereGeometry(.062 - n * .004, 16, 7, 0, 2 * PI, 0, PI / 2).scale(.92, .85, .72), n % 2 ? M2 : M1, 0, .012 - ft.y * .35 - n * .012, .045 + n * .042); a.rotation.x = .35 + n * .12; });
    /* arms: the rest pose holds them straight out to the side */
    const sk = r["lowerarm_" + b].p, tg = r["hand_" + b].p, ll = Math.abs(tg.x - sk.x), ar = { tulang: "lowerarm_" + b, a: sk.toArray(), arah: tg.clone().sub(sk).normalize().toArray(), depan: [0, 1, 0], pj: ll, rmax: .1 };
    const lengan = cangkerang(p, { ...ar, off: .013, h0: th => ll * .2 - .05 * gaus(th, .6), h1: () => ll * .97, angkat: (th, v) => .014 * gaus(v, .25) + .012 * gaus(v - 1, .16) + .01 * gaus(th, .2), mat: M1, tepi: TP, rt: .005 });
    lengan.jalur(u => lengan.pt(0, mix(ll * .2, ll * .85, u), .016 + .012 * gaus(u, .25)), .0035, e, 14);
    if (s > 1) for (let n = 0; n < s + 1; n++) { const q = lengan.pt(0, ll * (.3 + n * .2), .008); sesudu(lengan.o, [q.toArray(), [q.x - k * .015, q.y + .045, q.z - .005], [q.x - k * .06, q.y + .085 + (s > 2) * .03, q.z - .012]], .016, n % 2 ? TP : M2); }
    const tgn = p.pada("hand_" + b); m(tgn, new T.SphereGeometry(.05, 16, 7, 0, 2 * PI, 0, PI / 2).scale(1.05, .5, .85), M2, k * .045, .012, .005);
    /* shoulders */
    const bh = p.pada("upperarm_" + b, k * .012, .016, .012), rb = (.105 + s * .016) * (kl * .92 + .08) * (lebar > .16 ? 1 : .88);
    for (let n = 0; n < 3; n++) { const q = new T.Group(), z = rb * (1 - n * .09); q.position.set(k * (.0 + n * .048), .018 - n * .03, 0); q.rotation.z = -k * (.12 + n * .3); bh.add(q);
      m(q, larik([[.003, z * .74], [z * .45, z * .68], [z * .82, z * .4], [z, .0]], 1.12), n % 2 ? M2 : M1); const t = m(q, new T.TorusGeometry(z, .0062, 5, 32).rotateX(PI / 2).scale(1, 1, 1.12), TP, 0, 0, 0, false); t.castShadow = false;
      if (!n) { m(q, tirus(Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * PI * .96; return [0, z * .76 * Math.cos(a) + .002, z * 1.1 * Math.sin(a)]; }), () => .0085, 20, 6), TP, 0, 0, 0, false);
        if (s === 2) [-1, 0, 1].forEach(u => sesudu(q, [[k * .02, z * .6, u * .05], [k * .05, z * .95 + .05, u * .075], [k * (.02 - .05), z + .13 - Math.abs(u) * .03, u * .1]], .022, u ? M2 : TP));
        if (s === 3) for (let u = 0; u < 5; u++) { const a = (u - 2) * .03, L = .2 + .1 * (1 - Math.abs(u - 2) / 2.6); sesudu(q, [[k * (-.01 + u * .008), z * .58, a * .8], [k * (.05 + u * .016), z * .7 + L * .45, a * 1.7 - .02], [k * (.035 + u * .03), z * .7 + L, a * 2.4 - .07]], .026, u % 2 ? M1 : TP); } } }
    { const v = V(k * .035, rb * .66, rb * .74); const q = p.pada("upperarm_" + b, k * .012, .03, .012); m(q, okta(.021, 1.3, 1, .7), nyala(c.nyala, 2.4), v.x, v.y * .72, v.z * .98, false); }
  });
  p.kempis();
  // capes and hanging cloth
  const gaun = (n, x, y, z, a, b, L, mat, o, ang = .12, om = .07, lw = 0) => { const f = kain(p.gantung(n, x, y, z), 0, 0, 0, a, b, L, mat, o); gerak.push((t, v) => f(t, ang + v * lw, om + v * .05, 2.4 + v * 7)); };
  gaun("pelvis", 0, .07, .15, .15, .21, .5 * kl, KN, { koyak: .03, gelung: -.02 }, -.1, .05, -.3); gaun("pelvis", 0, .07, -.17, .24, .36, .56 * kl, KN, { koyak: .04, gelung: .03 }, .14, .06, .6);
  const yj = yL - r.spine_03.p.y - .075, zj = r.neck_01.p.z - r.spine_03.p.z - .165;
  if (s === 1) gaun("spine_03", 0, yj, zj, .3, .5, .72 * kl, KN, { koyak: .07, gelung: .07 }, .2, .09, .85); else gaun("spine_03", 0, yj, zj, .34 + s * .02, .62 + s * .13, (s > 2 ? 1.22 : 1.08) * kl, KN, { koyak: .07, gelung: .09 }, .24, .09, .85);
  if (s === 3) gaun("spine_03", 0, yj + .005, zj - .02, .26, .5, .74 * kl, kainM(c.plat), { koyak: .09, gelung: .1 }, .3, .1, .9);
  [-1, 1].forEach(k => m(dada.o, okta(.022, 1, 1, .6), TP, k * .1, yj + .02, dada.pt(k * .5, yL - dari - .07).z + .004, false));
  // brow band from Champion, winged crown for Legend
  if (s > 1) { const H = r.Head.p, yk = (p.rehat.Head.p.y > 1.57 ? .128 : .122); const b = cangkerang(p, { tulang: "Head", a: [0, H.y + yk, H.z + .02], arah: [0, 1, 0], pj: .05, rmax: .13, off: .004, rambut: true, h0: th => .012 - .012 * gaus(th, .3), h1: th => .024 + .03 * gaus(th, .22) + (s > 2 ? .012 : 0), mat: s > 2 ? M1 : M2, tepi: TP, rt: .003, n: 48, k: 3 });
    permata(b.o, b.pt(0, .024, .004), .0105, c.nyala, TP); [-1, 1].forEach(k => { for (let n = 0; n < s; n++) { const q = b.pt(k * (1.25 + n * .16), .02, .002); sesudu(b.o, [q.toArray(), [q.x + k * .022, q.y + .04 + n * .006, q.z - .035], [q.x + k * (.03 + n * .006), q.y + .1 + (s > 2 ? .045 : 0) - n * .018, q.z - .1 - n * .012]], .013, n % 2 ? M1 : TP); } }); }
  return { c, gerak(t, v = 0) { p.luruskan(); gerak.forEach(f => f(t, v)); } };
}

/* ---------- swords: grip at the origin, blade along +y ---------- */
// A blade with a dark flat body and bright ground edges. wL and wR are the half widths on each side.
function mata(o, y0, pj, wL, wR, tebal, badan, tajam, { x0 = () => 0, tirusan = .7, n = 70 } = {}) {
  const buat = (f, mat) => { const P = []; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const z of [1, -1]) f(a, b, z).forEach(([p, q, r, s]) => { const tri = z > 0 ? [p, r, q, q, r, s] : [p, q, r, q, s, r]; tri.forEach(v => P.push(...v)); }); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return m(o, g, mat); };
  const T0 = t => tebal * Math.min(1, (wL(t) + wR(t)) * 3.6), y = t => y0 + t * pj; badan.side = tajam.side = T.DoubleSide;
  buat((a, b, z) => [[[x0(a) - wL(a) * tirusan, y(a), z * T0(a)], [x0(a) + wR(a) * tirusan, y(a), z * T0(a)], [x0(b) - wL(b) * tirusan, y(b), z * T0(b)], [x0(b) + wR(b) * tirusan, y(b), z * T0(b)]]], badan);
  buat((a, b, z) => [[[x0(a) - wL(a), y(a), 0], [x0(a) - wL(a) * tirusan, y(a), z * T0(a)], [x0(b) - wL(b), y(b), 0], [x0(b) - wL(b) * tirusan, y(b), z * T0(b)]], [[x0(a) + wR(a) * tirusan, y(a), z * T0(a)], [x0(a) + wR(a), y(a), 0], [x0(b) + wR(b) * tirusan, y(b), z * T0(b)], [x0(b) + wR(b), y(b), 0]]], tajam);
}
export function pedangRank(induk, i) {
  const c = SUT[i], s = c.seri, p = new T.Group(); p.position.set(0, -.07, .02); p.rotation.x = PI / 2; induk.add(p); const TP = tepiM(c.tepi), B = new T.MeshStandardMaterial({ side: T.DoubleSide, color: hex(c.bilah).multiplyScalar(i === 6 ? .55 : .3), metalness: .75, roughness: .32, envMapIntensity: .8 }), D = logamS(c.dua), M1 = logamS(c.plat), e = nyala(c.nyala, 2.2), TJ = Object.assign(tepiM(mixW(c.nyala, i === 6 ? .5 : .62)).clone(), { side: T.DoubleSide, roughness: .2, emissive: hex(c.nyala), emissiveIntensity: .12 });
  m(p, tirus([[0, -.5, 0], [0, -.15, 0], [0, .2, 0]], t => .031 + Math.sin(t * 70) * .0035, 36, 9), toon(c.sut, { kilat: .4 })); [-.34, -.05].forEach(y => m(p, new T.TorusGeometry(.036, .009, 8, 20).rotateX(PI / 2), TP, 0, y, 0, false));
  const kilat = (titik, z, r = .0075) => [-1, 1].forEach(k => m(p, tirus(titik.map(q => [q[0], q[1], k * z]), () => r, 20, 5), e, 0, 0, 0, false)), hujungS = (t, a, w) => t < a ? 1 : Math.pow(1 - (t - a) / (1 - a), w); let pj;
  if (s === 1) { pj = 2.3; const w = t => (.095 + .055 * Math.sin(Math.min(1, t / .8) * 1.5) - .035 * gaus(t - .1, .05)) * hujungS(t, .84, .85); mata(p, .28, pj, w, w, .034, B, TJ);
    [-1, 1].forEach(z => { p.add(plat([[-.016, .5], [0, .42], [.016, .5], [.02, 1.95], [0, 2.1], [-.02, 1.95]], .004, .003, e, z * .037)); for (let n = 0; n < 4; n++) m(p, okta(.026, 1.5, 1, .35), TP, 0, .72 + n * .34, z * .042, false); });
    [-1, 1].forEach(k => { const a = plat([[.03, .16], [.2, .2], [.36, .36], [.31, .24], [.22, .1], [.05, .06]].map(q => [q[0] * k, q[1]]), .06, .014, M1); p.add(a); sesudu(p, [[k * .2, .17, 0], [k * .36, .27, 0], [k * .42, .5, 0]], .032, TP); });
    m(p, okta(.1, 1.1, 1, .8), M1, 0, .2, 0); [-1, 1].forEach(z => m(p, okta(.052, 1.3, 1, .5), e, 0, .2, z * .068, false)); m(p, okta(.06, 1.3), TP, 0, -.57, 0); }
  if (s === 2) { pj = 2.6; const g = t => { const a = (t * 6.2) % 1; return .1 * Math.pow(a, 2.4) * (t > .1 && t < .86 ? 1 : 0); }, w = t => (.135 + .05 * Math.sin(Math.min(1, t / .82) * 1.9) + g(t)) * hujungS(t, .84, .8); mata(p, .3, pj, t => w(t), t => w(Math.min(1, t * 1.0)) * .96, .042, B, TJ, { n: 110, tirusan: .74 });
    [-1, 1].forEach(z => { p.add(plat([[-.055, .56], [0, .44], [.055, .56], [.06, 1.1], [.028, 1.3], [.05, 1.6], [0, 2.35], [-.05, 1.6], [-.028, 1.3], [-.06, 1.1]], .004, .004, D, z * .045)); }); kilat([[0, .5, 0], [.03, .8, 0], [-.03, 1.1, 0], [.022, 1.45, 0], [-.015, 1.8, 0], [0, 2.3, 0]], .052, .011); [-1, 1].forEach(k => kilat([[k * .05, .62, 0], [k * .09, .85, 0], [k * .075, 1.1, 0]], .05, .006));
    [-1, 1].forEach(k => { for (let n = 0; n < 3; n++) { const L = .52 - n * .1, y = .3 - n * .1; p.add(plat([[.05, y - .07], [L * .55, y - .03 - n * .04], [L, y + .25 - n * .1], [L * .62, y + .09 - n * .04], [.05, y + .03]].map(q => [q[0] * k, q[1]]), .05 - n * .01, .012, n % 2 ? D : M1)); sesudu(p, [[k * L * .55, y - .02, 0], [k * L * .9, y + .12 - n * .06, 0], [k * (L + .05), y + .4 - n * .14, 0]], .03 - n * .005, TP); }
      const w2 = t => .05 * hujungS(t, .5, .8); mata(p, .42, .62, w2, w2, .02, B, TJ, { x0: t => k * (.24 + .03 * Math.sin(t * 3)), n: 20 }); });
    m(p, okta(.13, 1.15, 1, .75), M1, 0, .24, 0); [-1, 1].forEach(z => m(p, okta(.07, 1.35, 1, .5), e, 0, .24, z * .085, false)); [0, 1, 2, 3].forEach(n => { const a = n * PI / 2; sesudu(p, [[0, -.52, 0], [Math.cos(a) * .07, -.58, Math.sin(a) * .07], [Math.cos(a) * .035, -.72, Math.sin(a) * .035]], .024, TP); }); m(p, okta(.042, 1.4), e, 0, -.62, 0, false); }
  if (s === 3) { pj = 2.95; [-1, 1].forEach(k => { const luar = t => (.1 + .045 * Math.sin(Math.min(1, t / .8) * 2.3) + .075 * Math.pow((t * 4.1) % 1, 2.4) * (t > .1 && t < .8 ? 1 : 0)) * hujungS(t, .8, .8), dalam = t => .05 * hujungS(t, .8, .7); mata(p, .34, pj, k > 0 ? dalam : luar, k > 0 ? luar : dalam, .04, k > 0 ? B : B, TJ, { x0: t => k * (.095 - .085 * Math.pow(t, 5)), n: 100, tirusan: .68 }); });
    m(p, tirus([[0, .4, 0], [0, 1.6, 0], [0, 3.1, 0]], t => .04 * (1 - t * .75), 40, 10), nyala(c.nyala, 1.7), 0, 0, 0, false);
    for (let n = 0; n < 5; n++) [-1, 1].forEach(z => { const a = plat([[-.1, .0], [0, .05], [.1, 0], [0, .11]], .01, .006, logamS(c.plat)); a.position.set(0, .75 + n * .42, z * .045); p.add(a); });
    [-1, 1].forEach(k => { for (let n = 0; n < 5; n++) { const L = .78 - n * .11, y = .34 - n * .065, a = [[.04, y - .05], [L * .5, y + .02], [L, y + .42 - n * .1], [L * .8, y + .18 - n * .06], [L * .5, y + .12 - n * .02], [.04, y + .05]]; p.add(plat(a.map(q => [q[0] * k, q[1]]), .07 - n * .011, .004, n % 2 ? D : M1, 0)); sesudu(p, [[k * .1, y, .0], [k * L * .55, y + .07, 0], [k * (L + .02), y + .45 - n * .1, 0]], .017, TP); } });
    for (let n = 0; n < 7; n++) { const k = n % 2 ? 1 : -1, y = 1.1 + n * .33; const a = m(p, okta(.05 - n * .003, 2.6, 1, .5), n % 3 ? M1 : TP, k * (.33 + .05 * Math.sin(n * 2.4)), y, .03 * Math.sin(n), false); a.rotation.z = -k * .25; }
    m(p, okta(.16, 1.15, 1, .7), M1, 0, .28, 0); [-1, 1].forEach(z => m(p, okta(.09, 1.35, 1, .5), nyala(c.nyala, 3), 0, .28, z * .1, false)); [0, 1, 2, 3, 4].forEach(n => { const a = n * PI / 2.5; sesudu(p, [[0, -.5, 0], [Math.cos(a) * .08, -.56, Math.sin(a) * .08], [Math.cos(a) * .05, -.74, Math.sin(a) * .05]], .024, TP); }); m(p, okta(.05, 1.4), e, 0, -.62, 0, false); }
  const t = y => { const g = new T.Group(); g.position.y = y; p.add(g); return g; }; return { p, pangkal: t(.55), hujung: t((s === 1 ? 2.55 : s === 2 ? 2.85 : 3.25)) };
}
function mixW(c, k) { return hex(c).lerp(hex(0xffffff), k).getHex(); }


/* ---------- drawing it all cheaply ---------- */
// Every plate is fixed to one bone, so the whole suit and sword can become a few skinned meshes, one per material.
export function leburkan(p) {
  p.akar.updateWorldMatrix(true, true); const tulang = [], noInv = [], kumpul = new Map(), lama = [], kn = new T.Matrix4();
  const jalan = (o, b) => { if (o.isBone) b = o; if (p.tegak.includes(o) || o.isSkinnedMesh) return; if (o.isMesh && b && !o.userData.kekal) { let i = tulang.indexOf(b); if (i < 0) { i = tulang.push(b) - 1; noInv.push(b.matrixWorld.clone().invert()); } const q = o.geometry.clone().applyMatrix4(o.matrixWorld), n = q.attributes.position.count; for (const k in q.attributes) if (k !== "position" && k !== "normal") q.deleteAttribute(k); if (!q.index) q.setIndex([...Array(n).keys()]); if (o.matrixWorld.determinant() < 0) { const a = q.index.array; for (let j = 0; j < a.length; j += 3) [a[j], a[j + 1]] = [a[j + 1], a[j]]; }
    const si = new Uint8Array(n * 4), sw = new Float32Array(n * 4); for (let j = 0; j < n; j++) { si[j * 4] = i; sw[j * 4] = 1; } q.setAttribute("skinIndex", new T.BufferAttribute(si, 4)); q.setAttribute("skinWeight", new T.BufferAttribute(sw, 4)); if (!kumpul.has(o.material)) kumpul.set(o.material, []); kumpul.get(o.material).push(q); lama.push(o); } o.children.forEach(c => jalan(c, b)); };
  jalan(p.akar, null); lama.forEach(o => { o.geometry.dispose(); o.removeFromParent(); }); const sk = new T.Skeleton(tulang, noInv);
  kumpul.forEach((a, mat) => { const s = new T.SkinnedMesh(mergeGeometries(a.map(q => q.index.array instanceof Uint32Array ? q : (q.setIndex([...q.index.array]), q))), mat); a.forEach(q => q.dispose()); s.frustumCulled = false; s.castShadow = !mat.isMeshBasicMaterial; p.akar.add(s); s.bind(sk, kn); });
}

/* ---------- effects ---------- */
// A cloud of small camera-facing sprites moved on the graphics chip: one draw each, however many there are.
// f(i) → { p, v: travel over one life, c, s: size, r: lives per second, d: start phase, q: spin }. jenis 0 soft dot, 1 flame, 2 shard.
function awan(n, jenis, f) {
  const q = new T.InstancedBufferGeometry(), A = { aP: 3, aV: 3, aC: 3, aS: 4 }, D = {}; for (const k in A) D[k] = new Float32Array(n * A[k]); q.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); q.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < n; i++) { const z = f(i), c = hex(z.c); D.aP.set(z.p, i * 3); D.aV.set(z.v || [0, 0, 0], i * 3); D.aC.set([c.r, c.g, c.b], i * 3); D.aS.set([z.s, z.r, z.d ?? Math.random(), z.q || 0], i * 4); } for (const k in A) q.setAttribute(k, new T.InstancedBufferAttribute(D[k], A[k])); q.instanceCount = n;
  const u = { uT: { value: 0 }, uL: { value: 0 }, uA: { value: 1 }, uK: { value: 0 } }, a = new T.Mesh(q, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, defines: { JN: jenis },
    vertexShader: `attribute vec3 aP,aV,aC; attribute vec4 aS; uniform float uT,uL,uK; varying vec2 vU; varying vec3 vC; varying float vK;
void main(){ float u=uK>0.?clamp(uK*1.35-aS.z*.35,0.,1.):fract(uT*aS.y+aS.z); vec4 w=modelMatrix*vec4(aP,1.); w.xyz+=aV*u; w.z+=uL*u/max(.3,aS.y); vU=position.xy; vC=aC; vK=u; float s=aS.x; vec2 q=position.xy;
#if JN==0
 s*=sin(u*3.1416);
#elif JN==1
 s*=(1.-u*.55)*smoothstep(0.,.15,u); q.x*=.5; q.y+=.6;
#else
 s*=sin(u*3.1416); float a=aS.w+uT*1.7+aS.z*6.; q.x*=.5*abs(cos(a*1.6))+.06; q=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
#endif
 vec4 v=viewMatrix*w; v.xy+=q*s; gl_Position=projectionMatrix*v; }`,
    fragmentShader: `uniform float uA,uT; varying vec2 vU; varying vec3 vC; varying float vK;
void main(){ vec3 c=vC; float a;
#if JN==0
 float d=length(vU); a=pow(max(0.,1.-d),2.2); c=mix(c,vec3(1.),a*.6);
#elif JN==1
 float y=vU.y*.5+.5, x=vU.x+.3*sin(y*6.-uT*9.+vK*9.)*y, w=.85*sin(pow(y,.62)*3.0)+.02; a=pow(max(0.,1.-abs(x)/w),1.3)*smoothstep(0.,.25,y)*smoothstep(1.,.55,y); c=mix(c,vec3(1.,.8,.4),a*a*.75); a*=(1.-vK)*.9;
#else
 a=step(abs(vU.x)+abs(vU.y),1.)*(.55+.45*step(0.,vU.x));
#endif
 if(a<.004) discard; gl_FragColor=vec4(c*1.25,a*uA);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  a.frustumCulled = false; a.userData.u = u; a.userData.n = n; return a;
}
// A burst of fire for a hit; maju(0..1) plays it once.
export function semburApi(n, lebar, tinggi) { const a = awan(n, 1, i => { const q = rnd(0, 6.283), r = Math.sqrt(Math.random()) * lebar; return { p: [Math.cos(q) * r, 0, Math.sin(q) * r], v: [Math.cos(q) * .5, rnd(.5, 1) * tinggi, Math.sin(q) * .5], c: i % 3 ? 0xff5a10 : 0xffa830, s: rnd(.35, .8), r: 1 }; }); a.userData.maju = k => { a.userData.u.uK.value = Math.max(.001, k); a.userData.u.uT.value = k * .8; }; return a; }
const geoWarna = (P, C, I) => { const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setAttribute("color", new T.Float32BufferAttribute(C, 3)); q.setIndex(I); return q; };
const cahayaM = () => new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });
// A ribbon wound round the body whose light fades at both ends.
function pita(f, lebar, c, n = 72, kuat = 1) { const P = [], C = [], I = [], w = hex(c).multiplyScalar(kuat); for (let i = 0; i <= n; i++) { const t = i / n, a = f(t), b = Math.pow(Math.sin(t * PI), 1.2), L = lebar * Math.sin(Math.pow(t, .7) * PI); [-1, 0, 1].forEach(k => { P.push(a[0], a[1] + k * L / 2, a[2]); const g = k ? .05 * b : b; C.push(w.r * g, w.g * g, w.b * g); }); if (i < n) { const s = i * 3; for (const k of [0, 1]) I.push(s + k, s + k + 3, s + k + 1, s + k + 1, s + k + 3, s + k + 4); } } const a = new T.Mesh(geoWarna(P, C, I), cahayaM()); a.frustumCulled = false; return a; }
const lilit = (r0, r1, y0, y1, a0, a1) => t => { const a = mix(a0, a1, t), r = mix(r0, r1, t); return [Math.cos(a) * r, mix(y0, y1, t), Math.sin(a) * r]; };
// A forked bolt as one mesh: a bright core inside a faint sheath.
function petir(a, b, c, goyang, r = .007, cabang = 2) {
  const P = [], C = [], I = [], teras = hex(mixW(c, .7)).multiplyScalar(1.9), sinar = hex(c).multiplyScalar(.17), x = V(), y = V(), d = V();
  const jalan = (a, b, gy, n, r, cb) => { let q = [a, b], g = gy * 1.5; while (q.length < n) { const u = [q[0]]; for (let k = 1; k < q.length; k++) u.push(q[k - 1].clone().lerp(q[k], rnd(.4, .6)).add(V(rnd(-g, g), rnd(-g, g) * .6, rnd(-g, g))), q[k]); q = u; g *= .52; } const N = q.length - 1;
    [[1, teras], [5.5, sinar]].forEach(([lb, w]) => { const s = P.length / 3; q.forEach((v, k) => { d.copy(q[Math.min(N, k + 1)]).sub(q[Math.max(0, k - 1)]).normalize(); x.set(-d.y, d.x, .01).normalize(); y.crossVectors(d, x); const z = r * lb * (.3 + .7 * Math.sin((k + .5) / (N + 1) * PI)); for (let j = 0; j < 4; j++) { const e = j * PI / 2, u = v.clone().addScaledVector(x, Math.cos(e) * z).addScaledVector(y, Math.sin(e) * z); P.push(u.x, u.y, u.z); C.push(w.r, w.g, w.b); } if (k < N) for (let j = 0; j < 4; j++) { const A = s + k * 4 + j, B = s + k * 4 + (j + 1) % 4; I.push(A, A + 4, B, B, A + 4, B + 4); } }); });
    for (let k = 0; k < cb; k++) { const s = q[Math.floor(rnd(.2, .8) * N)]; jalan(s, s.clone().add(V(rnd(-.3, .3), rnd(-.25, .25), rnd(-.1, .3))), gy * .5, 6, r * .6, 0); } };
  jalan(a, b, goyang, 17, r, cabang); const o = new T.Mesh(geoWarna(P, C, I), cahayaM()); o.frustumCulled = false; return o;
}
// Two wings of light, each one mesh.
function sayapCahaya(w) { const S = new T.Group(); S.userData.s = [-1, 1].map(k => { const P = [], C = [], I = [], M = new T.Matrix4(), v = V(), E = new T.Euler(); [[11, .95, .066, .24], [9, .66, .055, .2], [7, .4, .05, .18]].forEach(([n, L0, W, ku], j) => { for (let i = 0; i < n; i++) { const t = i / (n - 1), L = L0 * (1 - .45 * t), a = hex(j ? 0xffc04a : w).multiplyScalar(ku), b = hex(0xffdf9a).multiplyScalar(ku); M.makeRotationFromEuler(E.set(0, 0, -(.25 + t * 1.75 + j * .05))).setPosition(.06 + .38 * (1 - t) * (1 - j * .12), .02 + .34 * Math.sin((1 - t) * 1.5), -.01 - j * .012); const s = P.length / 3, N = 9; for (let e = 0; e <= N; e++) { const u = e / N, l = W * Math.pow(Math.sin(Math.pow(u, .62) * PI), .8) + .002; [-1, 0, 1].forEach(z => { v.set(z * l + .12 * L * u * u, u * L, z ? 0 : .01).applyMatrix4(M); P.push(v.x, v.y, v.z); const q = (z ? .32 : 1) * (.25 + .75 * u) * (1 - Math.pow(u, 9)), c = z ? a : b; C.push(c.r * q, c.g * q, c.b * q); }); if (e < N) for (const z of [0, 1]) { const A = s + e * 3 + z; I.push(A, A + 3, A + 1, A + 1, A + 3, A + 4); } } } }); const o = new T.Mesh(geoWarna(P, C, I), cahayaM()); o.frustumCulled = false; const g = new T.Group(); g.scale.x = k; g.add(o); S.add(g); return o; }); return S; }

// badan moves with the body and stands on the ground; the rest hangs on the sword. v: 0 standing, 1 at full run.
export function kesanRank(p, pd, i) {
  const c = SUT[i], w = c.nyala, B = new T.Group(), P = new T.Group(), y0 = pd.pangkal.position.y, y1 = pd.hujung.position.y, A = [], F = []; pd.p.add(P); let pudar = 1;
  const beri = (induk, a) => { induk.add(a); A.push(a); return a; }, keliling = r => { const q = rnd(0, 6.283), d = r * Math.sqrt(rnd(.15, 1)); return [Math.cos(q) * d, Math.sin(q) * d]; };
  const habuk = (n, c2, v, r = 1.1, s = [.03, .075]) => beri(B, awan(n, 0, j => { const [x, z] = keliling(r); return { p: [x, rnd(.1, 2), z], v: [rnd(-.2, .2), rnd(...v), rnd(-.2, .2)], c: j % 3 ? w : c2, s: rnd(...s), r: rnd(.3, .6) }; })), bara = (n, v) => beri(P, awan(n, 0, j => ({ p: [rnd(-.1, .1), rnd(y0, y1), rnd(-.05, .05)], v: [rnd(-.25, .25), rnd(...v), rnd(-.25, .25)], c: j % 3 ? w : 0xffffff, s: rnd(.03, .09), r: rnd(.7, 1.4) })));
  const reben = (q, l, cc, ku, lj) => { const a = pita(lilit(...q), l, cc, 72, ku); B.add(a); F.push((t, v) => { a.rotation.y = -t * lj; a.material.opacity = 1 - v * .65; }); }, kelip = (induk, buat, n, kerap) => { const L = Array.from({ length: n }, () => { const a = buat(); a.visible = false; induk.add(a); return a; }); let lepas = 0; F.push((t, v) => { if (t < lepas && t > lepas - 1) return; lepas = t + rnd(.05, .11); L.forEach(a => a.visible = false); if (Math.random() < kerap * (1 - v * .4)) L[Math.floor(Math.random() * n)].visible = true; }); };
  const d = t => V(0, mix(y0, y1, t), 0);
  if (c.kesan === "ais") {
    const mt = new T.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x2a78d8, emissiveIntensity: .7, roughness: .15, transparent: true, opacity: .85 }), L = [], M = new T.Matrix4(), q = new T.Quaternion(), E = new T.Euler();
    for (let n = 0; n < 14; n++) L.push(okta(rnd(.022, .048), 2.8).applyMatrix4(M.compose(V(rnd(.1, .24) * (n % 2 ? 1 : -1), mix(y0, y1, n / 13), rnd(-.08, .08)), q.setFromEuler(E.set(rnd(-.7, .7), 0, rnd(-.7, .7))), V(1, 1, 1)))); const s = new T.Mesh(mergeGeometries(L), mt); P.add(s); F.push(t => s.position.y = Math.sin(t * 1.7) * .03);
    const D = []; for (let n = 0; n < 11; n++) { const a = n / 11 * 6.283 + .3, h = rnd(.12, .3); D.push(new T.ConeGeometry(.035, h, 5).applyMatrix4(M.compose(V(Math.cos(a) * .78, h / 2, Math.sin(a) * .62), q.setFromEuler(E.set(Math.sin(a) * .35, 0, -Math.cos(a) * .35)), V(1, 1, 1)))); } const e = new T.Mesh(mergeGeometries(D), mt); B.add(e); F.push((t, v) => { const k = Math.max(0, 1 - v * 3); e.visible = k > .02; e.scale.set(1, Math.max(.02, k), 1); });
    reben([.75, .55, .15, 1.5, .4, 7.4], .1, w, .8, 1); habuk(34, 0xffffff, [-.9, -.3]); bara(16, [-.5, -.1]);
  }
  if (c.kesan === "petir") { kelip(P, () => petir(d(rnd(0, .3)), d(rnd(.7, 1)), w, .2), 5, .85); kelip(P, () => petir(d(rnd(.6, 1)), d(1).add(V(rnd(-.35, .35), rnd(.1, .6), rnd(-.3, .3))), w, .16), 4, .5); kelip(B, () => { const a = rnd(0, 6.283); return petir(V(Math.cos(a) * .8, .02, Math.sin(a) * .7), V(Math.cos(a + .5) * .4, rnd(.8, 1.7), Math.sin(a + .5) * .4), w, .15, .006); }, 7, .7); habuk(30, 0xffffff, [.2, .9]); bara(16, [-.3, .3]); }
  if (c.kesan === "api") { beri(P, awan(34, 1, n => ({ p: [rnd(-.1, .1), mix(y0, y1, n / 34), rnd(-.06, .06)], v: [rnd(-.1, .1), rnd(.25, .6), rnd(-.1, .1)], c: n % 3 ? 0xff5a10 : 0xffa830, s: rnd(.16, .3), r: rnd(1, 1.8) }))); const a = beri(B, awan(30, 1, n => { const q = rnd(0, 6.283); return { p: [Math.cos(q) * rnd(.6, .95), 0, Math.sin(q) * rnd(.45, .8)], v: [0, rnd(.15, .5), 0], c: n % 2 ? 0xff5a10 : 0xff9a24, s: rnd(.12, .34), r: rnd(.8, 1.5) }; })); a.userData.v = .7; habuk(40, 0xffd070, [.6, 1.8]); }
  if (c.kesan === "darah") { reben([1, .72, .35, 1.75, 1, 6.4], .26, w, .85, 1.5); reben([.85, 1.05, .9, .2, 3.6, 8.2], .18, w, .8, -1.1); const a = pita(t => [Math.sin(t * 14) * .15, mix(y0, y1, t), Math.cos(t * 14) * .15], .09, w, 90, 1.2); P.add(a); F.push(t => a.rotation.y = t * 4); beri(B, awan(28, 2, () => { const [x, z] = keliling(1.15); return { p: [x, rnd(.1, 1.9), z], v: [-z * .7, rnd(.1, .7), x * .7], c: 0xd01030, s: rnd(.04, .08), r: rnd(.25, .5), q: rnd(0, 6) }; })); habuk(24, 0xffb0b8, [.2, .9]); bara(14, [-.3, .3]); }
  if (c.kesan === "cahaya") {
    const s = sayapCahaya(w), h = p.pada("spine_03", 0, .06, -.17); h.add(s); F.push((t, v) => s.userData.s.forEach((o, k) => { const e = Math.sin(t * (1.6 + v * 3)) * (.1 + v * .05); o.parent.rotation.set(0, (k ? 1 : -1) * (.25 + v * .75 + e), 0); o.rotation.z = -v * .35 + e * .4; o.material.opacity = 1 - v * .45; }));
    kelip(P, () => petir(d(rnd(0, .3)), d(rnd(.7, 1)), w, .22, .006), 5, .7); reben([1.05, .7, .1, 2.2, .8, 8.2], .15, w, .9, 1.2); reben([.9, 1.1, .1, 1.5, 4, 10], .1, 0x7fb0ff, .75, -.9);
    const C = [], Q = [], I = []; for (let n = 0; n < 16; n++) { const q = rnd(0, 6.283), h2 = rnd(.7, 2.4), l = rnd(.012, .035), x = Math.cos(q) * rnd(.75, 1.15), z = Math.sin(q) * rnd(.6, .9), e = hex(w).multiplyScalar(rnd(.12, .3)); Q.push(x - l, 0, z, x, 0, z, x + l, 0, z, x, h2, z); C.push(0, 0, 0, e.r, e.g, e.b, 0, 0, 0, 0, 0, 0); I.push(n * 4, n * 4 + 1, n * 4 + 3, n * 4 + 1, n * 4 + 2, n * 4 + 3); } const a = new T.Mesh(geoWarna(Q, C, I), cahayaM()); B.add(a); F.push((t, v) => { a.scale.y = .8 + .2 * Math.sin(t * 2); a.material.opacity = Math.max(0, 1 - v * 1.6); }); habuk(60, 0xfff4cc, [.4, 1.5], 1.3); bara(24, [-.2, .5]);
  }
  return { badan: B, maju(t, v) { A.forEach(a => { const u = a.userData.u; u.uT.value = t; u.uL.value = a.parent === B ? v * 2.2 : v * .5; u.uA.value = 1 - v * (a.userData.v || .25); }); F.forEach(f => f(t, v)); }, ringkas() { A.forEach(a => a.geometry.instanceCount = Math.ceil(a.userData.n / 2)); } };
}
