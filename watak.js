// Rigged characters: the hero and ten villains.
import { K, E, badan, hadapan, smax, helai, tirus, bilah, batuHalus, rok } from "./bentuk.js";
import { T, rnd, mix, hex, toon, logam, nyala, m, g, bola, kon, kapsul, kotak, batuG, okta, gabung, larik, jambak, pelat, kilau, kain, tambah } from "./asas.js";

/* ---------- rig ---------- */
const NAMA = ["p", "hips", "spine", "chest", "neck", "sL", "eL", "wL", "sR", "eR", "wR", "tL", "kL", "aL", "tR", "kR", "aR"], N = NAMA.length * 3;
export const SEDIA = {
  p: [0, -.16, 0], hips: [0, -.45, 0], spine: [.14, .12, 0], chest: [.06, .16, 0], neck: [-.12, .22, 0],
  sL: [-.5, .1, .38], eL: [-1.15, 0, 0], wL: [0, 0, 0], sR: [-.2, -.2, -.42], eR: [-.85, 0, 0], wR: [.4, 0, 0],
  tL: [-.62, .12, .1], kL: [.72, 0, 0], aL: [-.1, 0, 0], tR: [.33, -.3, -.2], kR: [.28, 0, 0], aR: [-.55, 0, 0]
};
const rata = o => { const a = new Float32Array(N); NAMA.forEach((n, i) => { const v = o[n] ?? SEDIA[n]; for (let c = 0; c < 3; c++) a[i * 3 + c] = v[c] || 0; }); return a; };
const cache = new WeakMap(); const pose = o => { if (!cache.has(o)) cache.set(o, rata(o)); return cache.get(o); };

export function buatRig(o = {}) {
  const akar = new T.Group(), pusing = g(akar, 0, 1.5, 0), tubuh = g(pusing, 0, -1.5, 0), j = {};
  j.hips = g(tubuh, 0, 1.42, 0); j.spine = g(j.hips, 0, .1, 0); j.chest = g(j.spine, 0, .34, 0); j.neck = g(j.chest, 0, .52, 0);
  const lb = o.bahu || .34;
  for (const [s, k] of [[1, "L"], [-1, "R"]]) {
    j["s" + k] = g(j.chest, s * lb, .37, 0); j["e" + k] = g(j["s" + k], 0, -.42, 0); j["w" + k] = g(j["e" + k], 0, -.42, 0);
    j["t" + k] = g(j.hips, s * .17, 0, 0); j["k" + k] = g(j["t" + k], 0, -.66, 0); j["a" + k] = g(j["k" + k], 0, -.62, 0);
  }
  const kini = rata({}); let sasar = pose(SEDIA), lam = 12, klip = null;
  const pasang = () => NAMA.forEach((n, i) => { const x = kini[i * 3], y = kini[i * 3 + 1], z = kini[i * 3 + 2]; n === "p" ? j.hips.position.set(x, 1.42 + y, z) : j[n].rotation.set(x, y, z); });
  return {
    akar, pusing, tubuh, j,
    ke(o, l = 12) { klip = null; sasar = o instanceof Float32Array ? o : pose(o); lam = l; },
    // Keyframes [time, pose]. Cubic curves pass through every key without overshoot.
    main(kunci, tamat) {
      const K = [[0, Float32Array.from(kini)], ...kunci.map(q => [q[0], pose(q[1])])], M = K.map(() => new Float32Array(N));
      for (let i = 1; i < K.length - 1; i++) for (let c = 0; c < N; c++) { const a = (K[i][1][c] - K[i - 1][1][c]) / (K[i][0] - K[i - 1][0]), b = (K[i + 1][1][c] - K[i][1][c]) / (K[i + 1][0] - K[i][0]); M[i][c] = a * b <= 0 ? 0 : 2 * a * b / (a + b); }
      klip = { K, M, u: 0 }; sasar = K[K.length - 1][1]; lam = 12;
    },
    maju(dt) {
      if (klip) {
        const { K, M } = klip; klip.u += dt; let i = 0; while (i < K.length - 2 && klip.u > K[i + 1][0]) i++;
        const h = K[i + 1][0] - K[i][0], t = Math.min(1, (klip.u - K[i][0]) / h), t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = (t3 - 2 * t2 + t) * h, c = 3 * t2 - 2 * t3, d = (t3 - t2) * h;
        for (let k = 0; k < N; k++) kini[k] = a * K[i][1][k] + b * M[i][k] + c * K[i + 1][1][k] + d * M[i + 1][k];
        if (klip.u >= K[K.length - 1][0]) klip = null;
      } else { const a = 1 - Math.exp(-dt * lam); for (let k = 0; k < N; k++) kini[k] += (sasar[k] - kini[k]) * a; }
      pasang();
    },
    aktif: () => !!klip
  };
}
const larianA = new Float32Array(N), iN = Object.fromEntries(NAMA.map((n, i) => [n, i * 3]));
export function poseLari(f) {
  const s = Math.sin(f), c = Math.cos(f), set = (n, x, y = 0, z = 0) => { larianA[iN[n]] = x; larianA[iN[n] + 1] = y; larianA[iN[n] + 2] = z; };
  const kaki = (k, S, C, z) => { set("t" + k, -.38 - .92 * S, 0, z); set("k" + k, .28 + 1.45 * Math.pow(Math.max(0, .5 + .5 * Math.cos(Math.atan2(S, C) + .45)), 1.8)); set("a" + k, .15 + .45 * Math.max(0, -S)); };
  set("p", 0, -.1 + .13 * Math.abs(Math.cos(f + .5)), 0); set("hips", .1, .2 * s, .05 * c); set("spine", .2, -.12 * s); set("chest", .12, -.3 * s, -.03 * c); set("neck", -.32, .2 * s);
  kaki("L", s, c, .04); kaki("R", -s, -c, -.04);
  set("sL", .1 + .95 * s, 0, .2); set("eL", -1.5 - .3 * s); set("wL", 0);
  set("sR", .75 - .22 * s, -.1, -.38); set("eR", -.3 - .08 * c); set("wR", 2.75 + .07 * s, 0, 0);
  return larianA;
}

// Neutral pose used while a body is being shaped: arms and legs apart so they do not melt together.
const REHAT = { sL: [0, 0, .85], sR: [0, 0, -.85], tL: [0, 0, .2], tR: [0, 0, -.2], aL: [0, 0, -.2], aR: [0, 0, .2] };
const rehat = r => { NAMA.forEach(n => { if (n !== "p") r.j[n].rotation.set(...(REHAT[n] || [0, 0, 0])); }); r.j.hips.position.set(0, 1.42, 0); };
const dua = f => [["L", 1], ["R", -1]].flatMap(q => f(...q));

/* ---------- face ---------- */
const FW = .52, uvMuka = pusatY => (x, y, z) => { const u = .5 + x / FW; return [z < .02 ? (x < 0 ? .02 : .98) : u, (y - pusatY) / FW + .5]; };
function texMuka(kulit, iris, iris2, kening, { sx = 1.24, sy = 1.32, x: ex = 178, keras = 0 } = {}) {
  const n = 1024, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d"); x.fillStyle = kulit; x.fillRect(0, 0, n, n);
  const kabur = (px, py, r, w) => { const q = x.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, w); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(px - r, py - r, r * 2, r * 2); };
  [-1, 1].forEach(s => kabur(512 + s * 215, 690, 110, `rgba(255,120,105,${keras ? .1 : .3})`)); kabur(512, 905, 130, "rgba(190,95,80,.20)");
  for (const s of [-1, 1]) {
    x.save(); x.translate(512 + s * ex, 590); x.scale(s * sx, sy);
    kabur(4, -44, 120, "rgba(190,105,90,.22)");
    const mata = () => { x.beginPath(); x.moveTo(-78, 26); x.bezierCurveTo(-62, -36, -8, -62, 40, -54); x.bezierCurveTo(74, -48, 92, -22, 98, -4); x.bezierCurveTo(88, 34, 52, 56, 10, 56); x.bezierCurveTo(-32, 56, -62, 46, -78, 26); };
    mata(); x.fillStyle = "#fbfdff"; x.fill(); x.save(); mata(); x.clip();
    let q = x.createLinearGradient(0, -60, 0, 58); q.addColorStop(0, iris2); q.addColorStop(.5, iris); q.addColorStop(1, "#b8fff6"); x.fillStyle = q; x.beginPath(); x.ellipse(12, 0, 50, 62, 0, 0, 7); x.fill();
    x.strokeStyle = iris2; x.lineWidth = 6; x.stroke(); x.fillStyle = "#071026"; x.beginPath(); x.ellipse(12, 0, 20, 31, 0, 0, 7); x.fill();
    kabur(14, 36, 34, "rgba(200,255,250,.75)"); q = x.createLinearGradient(0, -62, 0, -8); q.addColorStop(0, "rgba(20,20,60,.55)"); q.addColorStop(1, "rgba(20,20,60,0)"); x.fillStyle = q; x.fillRect(-90, -70, 200, 70);
    x.fillStyle = "#fff"; x.beginPath(); x.ellipse(-8 * s + 10, -24, 15, 18, 0, 0, 7); x.fill(); x.beginPath(); x.arc(34, 26, 7, 0, 7); x.fill(); x.restore();
    x.fillStyle = "#1c1428"; x.beginPath(); x.moveTo(-84, 32); x.bezierCurveTo(-66, -44, -8, -76, 44, -68); x.bezierCurveTo(84, -60, 104, -34, 124, -30); x.bezierCurveTo(112, -14, 104, -8, 98, 2); x.bezierCurveTo(90, -28, 70, -46, 38, -50); x.bezierCurveTo(-8, -56, -58, -30, -84, 32); x.fill();
    x.strokeStyle = "rgba(90,45,50,.75)"; x.lineCap = "round"; x.lineWidth = 5; x.beginPath(); x.moveTo(-30, 58); x.quadraticCurveTo(30, 70, 78, 36); x.stroke(); x.lineWidth = 4; x.strokeStyle = "rgba(140,75,65,.55)"; x.beginPath(); x.moveTo(-50, -62); x.quadraticCurveTo(10, -96, 78, -72); x.stroke();
    x.fillStyle = kening; x.beginPath(); x.moveTo(-82, -104); if (keras) { x.moveTo(-92, -74); x.bezierCurveTo(-40, -112, 40, -146, 126, -122); x.bezierCurveTo(50, -112, -20, -84, -86, -46); } else { x.bezierCurveTo(-30, -146, 40, -158, 112, -128); x.bezierCurveTo(40, -140, -26, -122, -76, -84); } x.closePath(); x.fill(); x.restore();
  }
  x.strokeStyle = "rgba(175,95,80,.6)"; x.lineCap = "round"; x.lineWidth = 5; x.beginPath(); x.moveTo(498, 736); x.quadraticCurveTo(512, 746, 526, 736); x.stroke();
  x.strokeStyle = "#8c4640"; x.lineWidth = 6; x.beginPath(); x.moveTo(452, 816); x.quadraticCurveTo(490, 826, 512, 821); x.quadraticCurveTo(536, 826, 578, 808); x.stroke(); kabur(512, 846, 38, "rgba(210,100,95,.45)");
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Closed hand, ready to hold a handle that runs along z.
function tangan(r, s, k, mat, kunci, b = 1) {
  const o = r.j["w" + s], q = v => [v[0] * k * b, v[1] * b, v[2] * b], P = [E(o, q([.026, -.05, 0]), [.03 * b, .058 * b, .056 * b]), K(o, [0, .03, 0], q([.008, -.02, 0]), .045 * b, .042 * b)];
  for (let i = 0; i < 4; i++) { const z = (i - 1.5) * .03, e = .0165; P.push(K(o, q([.04, -.082, z]), q([.012, -.118, z]), e * b, e * b, { k: .012 }), K(o, q([.012, -.118, z]), q([-.03, -.1, z]), e * b, e * b, { k: .01 }), K(o, q([-.03, -.1, z]), q([-.03, -.068, z]), e * b, .013 * b, { k: .01 })); }
  P.push(K(o, q([.012, -.03, .045]), q([-.034, -.05, .062]), .02 * b, .017 * b, { k: .02 })); return badan(r.tubuh, P, mat, { sel: .0125 * b, kunci: kunci + s, k: .02 });
}

/* ---------- sword ---------- */
function pedang(induk, warna, warnaBilah, pj = 1.95, bentuk = 0) {
  const p = g(induk, 0, -.07, .02), emas = logam(bentuk ? 0x8d7fa8 : 0xf0c765, .28); p.rotation.x = Math.PI / 2; // blade runs along +y of this group, forward from the fist
  m(p, tirus([[0, -.34, 0], [0, -.1, 0], [0, .16, 0]], t => .031 + Math.sin(t * 58) * .0035), toon(0x2b2140, { kilat: .4 })); m(p, bola(.05), emas, 0, -.37, 0); m(p, bola(.03), nyala(warna, 2), 0, -.415, 0, false);
  const lebar = bentuk ? t => (.13 + Math.sin(t * 19) * .028 * (1 - t)) * Math.pow(1 - Math.pow(t, 5), .7) : t => (.062 + .05 * Math.exp(-Math.pow((t - .06) / .07, 2)) + .036 * Math.sin(t * 3.0)) * Math.pow(1 - Math.pow(t, 6), .62), geser = bentuk ? () => 0 : t => -.05 * t * t + .02 * Math.sin(t * 5);
  m(p, bilah(pj, lebar, .024, geser), logam(warnaBilah, .2), 0, .22, 0); m(p, bilah(pj * .78, t => (.02 + .012 * Math.sin(t * 9)) * Math.pow(1 - t, .5), .03, t => geser(t * .78)), nyala(warna, 2), 0, .26, 0, false);
  [-1, 1].forEach(s => { m(p, tirus([[0, .17, 0], [s * .12, .17, 0], [s * .23, .23, 0], [s * .27, .36, 0]], t => .036 * Math.pow(1 - t, .6) + .004), emas); m(p, tirus([[0, .15, 0], [s * .1, .11, 0], [s * .16, .03, 0]], .024), emas); });
  m(p, bola(.062, 1, 1.15, .75), emas, 0, .18, 0); m(p, bola(.036, 1, 1.2, .8), nyala(warna, 2.2), 0, .185, .03, false); m(p, bola(.036, 1, 1.2, .8), nyala(warna, 2.2), 0, .185, -.03, false);
  const pangkal = g(p, 0, .5, 0), hujung = g(p, 0, pj + .22, 0); return { p, pangkal, hujung };
}
// Smooth layered shoulder plate with a rolled rim.
function bahuG(p, k, r, mat, tepi, n = 3) { for (let i = 0; i < n; i++) { const s = 1 - i * .1, q = g(p, k * (.02 + i * .045), .03 - i * .075, 0); q.rotation.z = -k * (.2 + i * .2); m(q, larik([[.012, r * .72 * s], [r * .5 * s, r * .63 * s], [r * .88 * s, r * .3 * s], [r * s, 0]], 1.04), mat); mat.side = T.DoubleSide; const t = m(q, new T.TorusGeometry(r * s, .013, 10, 44).rotateX(Math.PI / 2).scale(1, 1, 1.04), tepi, 0, 0, 0, false); t.castShadow = false; } }

/* ---------- HERO ---------- */
// Greatsword: a broad dark slab with a bright ground edge and a glowing channel down the middle.
export function pedangBesar(induk, warna) {
  const p = g(induk, 0, -.07, .02), gelap = logam(0x4a5168, .42), terang = logam(0xe8eefb, .2), tembaga = logam(0xb98a4a, .34); p.rotation.x = Math.PI / 2;
  m(p, tirus([[0, -.5, 0], [0, -.15, 0], [0, .2, 0]], t => .03 + Math.sin(t * 70) * .0032, 60, 14), toon(0x3a2a2c, { kilat: .4 })); m(p, larik([[.012, -.6], [.045, -.57], [.042, -.51], [.03, -.48]]), tembaga);
  const plat = (titik, tebal, b, mat, z = 0) => { const s = new T.Shape(titik.map(q => new T.Vector2(...q))), q = new T.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4 }); q.translate(0, 0, -tebal / 2 + z); return m(p, q, mat); };
  plat([[-.15, .3], [.12, .3], [.13, 2.02], [-.15, 2.38]], .034, .012, gelap);
  const tajam = new T.BufferGeometry(), P = [], I = [], n = 30; for (let i = 0; i <= n; i++) { const t = i / n, y = .36 + t * 1.66, lebar = .085 * Math.min(1, t * 9 + .25); P.push(.125, y, .03, .125, y, -.03, .13 + lebar, y - t * t * .1, 0); if (i < n) { const a = i * 3, b = a + 3; I.push(a, a + 2, b, b, a + 2, b + 2, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2); } } tajam.setAttribute("position", new T.Float32BufferAttribute(P, 3)); tajam.setIndex(I); tajam.computeVertexNormals(); const tj = terang.clone(); tj.side = T.DoubleSide; m(p, tajam, tj);
  plat([[.125, 1.99], [.205, 1.92], [-.13, 2.43], [-.15, 2.36]], .012, .008, terang);
  plat([[-.02, .52], [.012, .46], [.045, .52], [.045, 1.72], [.012, 1.8], [-.02, 1.74]], .066, .003, nyala(warna, 1.7)); [-1, 1].forEach(z => [[-.09, 1.5], [-.09, 1.0]].forEach(q => m(p, tirus([[q[0], q[1] - .2, z * .03], [q[0], q[1], z * .032], [q[0], q[1] + .2, z * .03]], () => .0065, 12, 8), tembaga, 0, 0, 0, false)));
  plat([[-.21, .2], [-.12, .15], [.12, .15], [.24, .24], [.2, .36], [.1, .33], [-.12, .33], [-.2, .37]], .09, .016, tembaga); [-1, 1].forEach(z => { m(p, bola(.045, 1, 1, .5), gelap, .01, .245, z * .058); m(p, bola(.028, 1, 1, .6), nyala(warna, 2.1), .01, .245, z * .078, false); });
  return { p, pangkal: g(p, 0, .55, 0), hujung: g(p, 0, 2.42, 0) };
}
export function buatHero() {
  const r = buatRig({ bahu: .36 }), j = r.j, C = 0x38e8ff; rehat(r);
  const kulit = "#e0ab88", km = toon(0xe0ab88, { kilat: .75, jenis: "licin" }), rajut = toon(0x1f222b), seluar = toon(0x1c1e26), kulitB = toon(0x54392f, { kilat: .5 }), but = toon(0x4a4a4c, { kilat: .4 }), tapak = toon(0x1b1c26), besi = logam(0x707a96, .34), tepi = logam(0xc9a066, .32), e = nyala(C, 2);
  // sleeveless ribbed top over a trained torso
  const dada = b => [E(j.hips, [0, .05, 0], [.178 + b, .14, .13 + b]), K(j.spine, [0, -.02, 0], [0, .2, .005], .158 + b, .17 + b, { sz: .78 }), E(j.chest, [0, .05, .0], [.205 + b, .2, .145 + b]), E(j.chest, [0, .22, 0], [.255 + b, .2, .158 + b]), ...dua((s, k) => [E(j.chest, [k * .105, .235, .085], [.125 + b, .105, .085 + b], { k: .04 }), E(j.chest, [k * .19, .12, -.045], [.09 + b, .19, .1 + b]), K(j.chest, [k * .05, .44, -.02], [k * .29, .365, 0], .085 + b, .09 + b), ])];
  badan(r.tubuh, [...dada(0), K(j.chest, [0, .4, -.005], [0, .55, .012], .1, .088, { k: .04 })], rajut, { kunci: "z-baju", sel: .02, had: (d, x, y, z) => smax(d, y - 2.405, .012) + Math.sin(x * 210) * .0011 });
  // bare muscular arms, one continuous piece with the shoulder
  dua((s, k) => { const u = j["s" + s], el = j["e" + s]; badan(r.tubuh, [E(u, [k * -.015, -.015, 0], [.125, .135, .12]), K(u, [0, -.02, 0], [0, -.4, 0], .088, .066), E(u, [0, -.2, .035], [.08, .125, .076]), E(u, [0, -.19, -.036], [.078, .14, .07]), K(el, [0, 0, 0], [0, -.4, 0], .07, .046), E(el, [k * .01, -.11, 0], [.086, .14, .08])], km, { kunci: "z-lengan" + s, sel: .02, k: .045 }); return []; });
  // loose trousers gathered into the boots
  const celana = [E(j.hips, [0, .01, 0], [.195, .15, .15]), ...dua((s, k) => [E(j.hips, [k * .1, -.05, -.04], [.115, .13, .125]), K(j["t" + s], [0, .02, 0], [k * .015, -.42, 0], .14, .155), K(j["t" + s], [k * .015, -.42, 0], [0, -.66, 0], .155, .145), K(j["k" + s], [0, 0, .0], [k * .01, -.3, -.012], .148, .158), K(j["k" + s], [k * .01, -.3, -.012], [0, -.44, 0], .155, .085)])];
  badan(r.tubuh, celana, seluar, { kunci: "z-seluar", sel: .024, k: .06, had: (d, x, y, z) => d + (y < 1.25 ? Math.sin(y * 30 + Math.sin(x * 9) * 1.6 + z * 7) * .0062 * Math.min(1, (1.25 - y) * 3) * (y < .5 ? 1.7 : 1) : 0) });
  // sturdy laced boots
  dua((s, k) => { const a = j["a" + s], q = j["k" + s]; badan(r.tubuh, [K(q, [0, -.38, -.005], [0, -.62, 0], .092, .076, { y: [-.9, -.385] }), K(a, [0, -.02, -.025], [0, -.05, .1], .074, .072), E(a, [0, -.058, .155], [.074, .056, .09]), E(a, [0, -.05, -.05], [.064, .066, .06])], but, { kunci: "z-but" + s, sel: .017, k: .05, had: (d, x, y) => smax(d, .026 - y, .01) });
    badan(r.tubuh, [K(a, [0, -.1, -.05], [0, -.1, .15], .075, .083)], tapak, { kunci: "z-tapak" + s, sel: .017, had: (d, x, y) => smax(d, Math.abs(y - .024) - .022, .012) });
    m(q, new T.TorusGeometry(.093, .0135, 10, 36).rotateX(Math.PI / 2), kulitB, 0, -.4, -.005, false); m(q, new T.TorusGeometry(.083, .012, 10, 36).rotateX(Math.PI / 2), kulitB, 0, -.52, -.002, false); m(q, bola(.018, 1, 1, .6), tepi, k * .02, -.52, .083, false); for (let i = 0; i < 3; i++) m(a, tirus([[-.036, .045 - i * .022, .062 + i * .027], [0, .056 - i * .022, .07 + i * .027], [.036, .045 - i * .022, .062 + i * .027]], () => .007, 10, 8), tapak, 0, 0, 0, false); return []; });
  // belts, crossed straps and the core at the chest
  const zf = hadapan(r.tubuh, dada(.012), {}), zb = (x, y) => { const f = zf(x, y); return -f * .92 - .01; };
  const pita = (t, w, mat, d = .012) => { const c = new T.CatmullRomCurve3(t.map(q => new T.Vector3(...q))); return m(j.chest, tirus(t, () => w, 40, 10, 1), mat, 0, 0, d, false); };
  [-1, 1].forEach(s => { const t = []; for (let i = 0; i <= 8; i++) { const u = i / 8, y = 1.6 + u * .68, x = s * (.13 + Math.sin(u * 1.5) * .045); t.push([x, y - 1.86, zf(x, y)]); } pita(t, .019, kulitB, .002); m(j.chest, bola(.02, 1, 1, .5), tepi, t[4][0], t[4][1], t[4][2] + .017, false); });
  { const t = []; for (let i = 0; i <= 12; i++) { const x = -.185 + i / 12 * .37; t.push([x, .1 - Math.cos(x * 7) * .012, zf(x, 1.95)]); } pita(t, .017, kulitB, .001); m(j.chest, bola(.038, 1, 1, .5), tepi, 0, .088, zf(0, 1.95) + .008); m(j.chest, bola(.024, 1, 1, .65), e, 0, .088, zf(0, 1.95) + .023, false); }
  const sb = m(j.hips, new T.TorusGeometry(.2, .03, 12, 48).scale(1, .77, 1).rotateX(Math.PI / 2), kulitB, 0, .1, 0); sb.scale.y = 1.35; m(j.hips, bola(.05, 1.15, .85, .4), tepi, 0, .1, .172); m(j.hips, bola(.021, 1.2, .9, .6), e, 0, .1, .19, false); [-1, 1].forEach(s => m(j.hips, bola(.06, .8, 1.05, .6), kulitB, s * .185, .02, .06));
  // head: leaner, older face
  const kp = g(j.neck, 0, .3, .02); kp.scale.setScalar(.9);
  badan(r.tubuh, [K(j.neck, [0, -.1, -.01], [0, .16, 0], .076, .07), E(kp, [0, .06, -.02], [.186, .2, .208]), E(kp, [0, -.045, .055], [.15, .175, .142]), ...[-1, 1].flatMap(s => [K(kp, [s * .108, -.1, .015], [s * .032, -.205, .118], .052, .038), E(kp, [s * .184, -.03, -.015], [.017, .048, .03], { k: .02 }), K(kp, [s * .03, .055, .182], [s * .11, .05, .15], .014, .01, { k: .045 })]), K(kp, [0, .025, .186], [0, -.082, .222], .009, .0155, { k: .03 }), E(kp, [0, -.148, .176], [.034, .016, .02], { k: .03 })],
    toon(0xffffff, { map: texMuka(kulit, "#2fb6e0", "#0d3a78", "#1d1a26", { sx: 1.0, sy: .84, x: 158, keras: 1 }), kilat: .75 }), { kunci: "z-kepala", sel: .0145, k: .065, uv: uvMuka(2.68), lembut: .02 });
  // spiky swept-back hair
  const R = [], pusat = [0, .03, -.02], acak = i => (Math.sin(i * 91.7) * 4375.5) % 1, rb = toon(0x1d1c24, { jenis: "rambut" }), H = (a, b, c, w = .06, t = .034) => R.push(helai(a, b, c, w, t, pusat, 14, 10, 1));
  R.push(new T.SphereGeometry(.212, 36, 20, 0, 6.2832, 0, 1.62).scale(.95, .99, 1.02).rotateX(-.62).translate(0, .06, -.024));
  // every spike leaves the scalp, then sweeps back and slightly up
  const duri = (az, el, L, w, naik, blk, q) => { const c = Math.cos(el), nx = Math.sin(az) * c, ny = Math.sin(el), nz = Math.cos(az) * c; H([nx * .168, .05 + ny * .172, -.02 + nz * .168], [nx * (.2 + L * .34), .05 + ny * (.2 + L * .34) + naik * .4, -.02 + nz * (.2 + L * .3) - blk * .3], [nx * (.2 + L * .62) + q * .035, .05 + ny * (.2 + L * .5) + naik, -.02 + nz * (.2 + L * .3) - blk], w, .036); };
  [[1.25, 6, .2, .1, .16], [.95, 11, .21, .09, .17], [.62, 12, .21, .05, .17], [.3, 11, .2, 0, .15], [-.04, 10, .19, -.07, .12], [-.36, 8, .16, -.13, .08]].forEach(([el, n, L, naik, blk], b) => { for (let i = 0; i < n; i++) { const lebar = b < 2 ? 6.28 : b === 2 ? 4.5 : 3.4, az = Math.PI + (b < 2 ? (i + b * .5) / n * lebar : (i - (n - 1) / 2) / n * lebar), q = acak(i + b * 13); duri(az, el + q * .1, L * (1 + q * .45), .074, naik + q * .04, blk * (1 + q * .3), q); } });
  for (let i = 0; i < 6; i++) { const s = (i - 2.5) / 2.5, q = acak(i + 70); H([s * .135, .205 - Math.abs(s) * .03, .115 - Math.abs(s) * .05], [s * .175, .33 + q * .02, .13 - Math.abs(s) * .06], [s * .235 + q * .03, .37 + q * .035 - Math.abs(s) * .08, -.12 - Math.abs(s) * .05], .062, .032); }
  [[.035, .06, .2, .088, .03], [-.01, -.05, .19, -.085, .075], [.09, .15, .17, .165, -.01]].forEach(([a, b, f, x, y]) => H([a, .225, .1], [b, .255, .1 + f * .85], [x, y, .232 - Math.abs(x) * .42], .036, .014));
  [-1, 1].forEach(s => { H([s * .165, .13, .04], [s * .215, .04, .075], [s * .178, -.1, .06], .034, .016); H([s * .16, .15, -.03], [s * .27, .09, -.05], [s * .3, .0, -.16], .05, .026); }); m(kp, gabung(R, true), rb);
  m(kp, tirus([[.196, -.075, -.008], [.2, -.1, -.004], [.198, -.125, -.002]], .012, 10, 10), e, 0, 0, 0, false);
  // gloves, forearm guard and asymmetric shoulder armour
  dua((s, k) => { const a = j["e" + s]; tangan(r, s, k, kulitB, "z-tangan"); badan(r.tubuh, [K(a, [0, -.16, 0], [0, -.4, 0], .083, .058, { y: [-.41, s === "L" ? -.17 : -.27] })], kulitB, { kunci: "z-sarung" + s, sel: .017 }); (s === "L" ? [[-.19, .083], [-.28, .074], [-.375, .064]] : [[-.285, .074], [-.375, .064]]).forEach(q => m(a, new T.TorusGeometry(q[1], .0095, 10, 32).rotateX(Math.PI / 2), tepi, 0, q[0], 0, false)); return []; });
  const bh = g(j.sL, .01, .055, 0); bahuG(bh, 1, .19, besi, tepi, 3); m(bh, bola(.05, 1, 1, .5), tepi, .07, .085, .135); m(bh, bola(.03, 1, 1, .65), e, .07, .085, .155, false); const b2 = g(j.sR, -.005, .05, 0); bahuG(b2, -1, .15, besi, tepi, 2);
  // a short split sash gives movement while he runs
  const Q = [kain(j.hips, .1, .1, -.13, .2, .3, .62, toon(0x1c8f98), { y: .3, koyak: .05, gelung: .05 }), kain(j.hips, -.09, .1, -.14, .17, .25, .5, toon(0x176f80), { y: -.3, koyak: .05, gelung: .05 })];
  const pd = pedangBesar(j.wR, C), aura = kilau(C, 1.7, .1); pd.p.add(aura); aura.position.y = 1.3;
  return { ...r, pd, warna: C, kain(t, laju) { const v = Math.min(1, laju / 13); Q.forEach((f, i) => f(t + i * .4, .14 + v * 1.0, .06 + v * .12, 4 + v * 9)); } };
}

/* ---------- VILLAINS ---------- */
const GELAP = 0x2b2742;
// Glowing eyes: slim curved almonds.
const mataN = (p, c, x, y, z, w = .1, h = .035, s = .3) => [-1, 1].forEach(k => { const e = m(p, tirus([[-k * w, 0, .012], [0, h * .35, .02], [k * w, h * .5, -.01]], t => h * Math.pow(Math.sin(Math.min(1, t * .97 + .015) * 3.14159), .8), 14, 10, .5), nyala(c, 2.4), k * x, y, z, false); e.rotation.z = k * s; });
const tanduk = (p, c, x, y, z, pj, r = .08, lentur = -.25, ar = [.9, .6, -.2]) => [-1, 1].forEach(k => { const l = Math.hypot(...ar), d = ar.map(q => q / l * pj); m(p, tirus([[k * x, y, z], [k * (x + d[0] * .5), y + d[1] * .42 + lentur * .1, z + d[2] * .5], [k * (x + d[0]), y + d[1] - lentur, z + d[2]]], t => r * Math.pow(1 - t, .85) * (1 + .07 * Math.sin(t * 46)) + .004, 40, 14), c); });
const sayapG = (L, jari) => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(L * .2, L * .5, L * .42, L * .55); s.quadraticCurveTo(L * .75, L * .55, L, L * .2); for (let i = 0; i < jari; i++) { const a = 1 - (i + 1) / jari; s.quadraticCurveTo(L * (a + .16), L * (.12 - .1 * i), L * a * .95, -L * (.22 + .1 * Math.sin((i + 1) / jari * 3))); } s.lineTo(0, 0); return new T.ShapeGeometry(s, 20); };
export function sayap(p, L, x, y, z, membran, tulang, jari = 3) {
  return [-1, 1].map(k => { const w = g(p, k * x, y, z), d = g(w); d.scale.x = k; m(d, sayapG(L, jari), membran, 0, 0, 0, false);
    m(d, tirus([[0, 0, 0], [L * .2, L * .36, .02], [L * .42, L * .55, .02], [L * .75, L * .47, .01], [L, L * .2, 0]], t => L * .034 * (1 - t * .75), 40, 12), tulang);
    for (let i = 0; i < jari - 1; i++) { const a = 1 - (i + 1) / jari; m(d, tirus([[L * .42, L * .54, .01], [L * (a * .55 + .32), L * .2, .03], [L * a * .95, -L * (.21 + .1 * Math.sin((i + 1) / jari * 3)), 0]], t => L * .018 * (1 - t * .8), 24, 10), tulang, 0, 0, 0, false); }
    m(d, tirus([[L * .4, L * .53, 0], [L * .4, L * .64, .02], [L * .46, L * .72, .04]], L * .03), tulang); w.userData.k = k; return w; });
}
const cakar = (o, mat, n, x, y, z, pj, r, turun = .5) => { const G = []; for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * x; G.push(tirus([[u, y, z], [u * 1.15, y - pj * .12 * turun, z + pj * .55], [u * 1.2, y - pj * turun, z + pj]], r, 14, 10)); } return m(o, gabung(G), mat); };
// A muscular body for creatures that use the rig. t = thickness.
const tubuhP = (r, t = 1, x = {}) => { const j = r.j; return [E(j.hips, [0, .02, 0], [.18 * t, .16, .14 * t]), K(j.spine, [0, 0, 0], [0, .24, 0], .14 * t, .14 * t, { sz: .85 }), E(j.chest, [0, .2, .01], [.23 * t, .23, .16 * t]), ...dua((s, k) => { const b = Math.abs(j["s" + s].position.x); return [E(j.chest, [k * b * .42, .22, .09 * t], [.12 * t, .1, .08 * t]), K(j.chest, [k * .05, .38, -.01], [k * b * .85, .37, 0], .085 * t, .09 * t), E(j["s" + s], [k * .01, -.02, 0], .1 * t), K(j["s" + s], [0, 0, 0], [0, -.4, 0], .085 * t, .06 * t), E(j["s" + s], [0, -.2, .02], [.07 * t, .13, .075 * t]), K(j["e" + s], [0, 0, 0], [0, -.4, 0], .066 * t, .045 * t), E(j["e" + s], [0, -.12, 0], [.074 * t, .13, .075 * t]), K(j["t" + s], [0, .02, 0], [0, -.64, 0], .125 * t, .072 * t), E(j["t" + s], [0, -.22, .02], [.12 * t, .2, .12 * t]), K(j["k" + s], [0, 0, 0], [0, -.6, 0], .076 * t, .046 * t), E(j["k" + s], [0, -.17, -.03], [.075 * t, .15, .08 * t]), K(j["a" + s], [0, -.03, -.03], [0, -.07, .17], .062 * t, .045 * t)]; }), K(j.neck, [0, -.12, 0], [0, .2, .02], .08 * t, .07 * t)]; };
// Plate armour sculpted straight onto the body, so every plate follows it.
function zirah(r, c, warna, o = {}) {
  const j = r.j, g1 = toon(o.kain || 0x1a1730, { kilat: .3 }), g2 = logam(c, .36), lg = logam(o.logam || 0x9aa2c4, .27), e = nyala(warna, 2), kc = o.kunci; rehat(r);
  const b = Math.abs(j.sL.position.x); badan(r.tubuh, tubuhP(r, 1.02), g1, { kunci: kc + "0" });
  const dd = [E(j.chest, [0, .23, .015], [.3, .24, .205]), E(j.chest, [0, .02, .01], [.225, .2, .175]), ...dua((s, k) => [E(j.chest, [k * .13, .25, .1], [.15, .13, .115]), K(j.chest, [k * .06, .41, -.01], [k * b * .8, .38, 0], .1, .11)])];
  badan(r.tubuh, dd, g2, { kunci: kc + "1", sel: .02, k: .05, had: (d, x, y) => { const v = y - 1.86; return smax(smax(d, -.06 - Math.max(0, .1 - Math.abs(x)) * .9 - v, .02), -(.013 - Math.abs(Math.abs(x) - .02 - .5 * Math.max(0, .22 - v))) * (v < .2 && v > -.02 ? 1 : 0) - .02, .02); } });
  const z = hadapan(r.tubuh, dd, { k: .05 }); m(j.chest, bola(.075, 1, 1.25, .5), lg, 0, .22, z(0, 2.08) - .01); m(j.chest, bola(.05, 1, 1.35, .65), e, 0, .22, z(0, 2.08) + .015, false);
  [-1, 1].forEach(s => { const t = []; for (let i = 0; i <= 10; i++) { const u = i / 10, x = s * (.05 + u * .19), y = 2.06 + u * u * .16; t.push([x, y - 1.86, z(x, y) + .002]); } m(j.chest, tirus(t, q => .013 * (1 - q * .5), 30, 8), lg, 0, 0, 0, false); });
  badan(r.tubuh, [E(j.hips, [0, .06, 0], [.215, .1, .175]), ...dua((s, k) => [E(j.hips, [k * .17, -.08, .02], [.1, .17, .14]), E(j.hips, [k * .09, -.06, .1], [.1, .15, .08])])], g2, { kunci: kc + "2", sel: .021, k: .03 }); m(j.hips, new T.TorusGeometry(.215, .021, 10, 44).scale(1, .82, 1).rotateX(Math.PI / 2), lg, 0, .12, 0); m(j.hips, bola(.045, 1, 1, .5), e, 0, .12, .185, false);
  dua((s, k) => {
    const sh = j["s" + s], el = j["e" + s], kn = j["k" + s], an = j["a" + s], bh = g(sh, k * .02, .05, 0); bahuG(bh, k, .235, g2, lg, 4);
    m(bh, tirus([[k * .06, .12, 0], [k * .16, .3, -.02], [k * .3, .44, -.06]], .05), lg); m(bh, tirus([[k * .13, .06, 0], [k * .28, .15, -.02], [k * .42, .21, -.06]], .04), lg);
    badan(r.tubuh, [K(el, [0, .04, 0], [0, -.38, 0], .1, .085, { y: [-.4, .02] }), E(el, [k * .02, -.12, -.03], [.1, .13, .1])], g2, { kunci: kc + "3" + s, sel: .02, k: .04 }); [[-.39, .088], [.012, .1]].forEach(q => m(el, new T.TorusGeometry(q[1], .012, 10, 32).rotateX(Math.PI / 2), lg, 0, q[0], 0, false)); m(el, tirus([[k * .05, -.06, -.06], [k * .1, .02, -.13], [k * .13, .13, -.19]], .035), lg); tangan(r, s, k, g2, kc + "t", 1.15);
    badan(r.tubuh, [K(kn, [0, .06, 0], [0, -.56, 0], .108, .076, { y: [-.57, .06] }), E(kn, [0, .02, .06], [.085, .11, .075]), E(kn, [0, -.2, -.03], [.1, .17, .1])], g2, { kunci: kc + "4" + s, sel: .021, k: .04 }); m(kn, tirus([[0, .04, .11], [0, .1, .18], [0, .2, .22]], .032), lg); m(kn, new T.TorusGeometry(.079, .012, 10, 32).rotateX(Math.PI / 2), lg, 0, -.56, 0, false);
    badan(r.tubuh, [K(an, [0, -.03, -.03], [0, -.055, .12], .085, .075), K(an, [0, -.055, .12], [0, -.085, .27], .07, .02)], g2, { kunci: kc + "5" + s, sel: .019 }); return [];
  });
  return { g1, g2, logam: lg, e };
}
const melayang = (r, t, h = .25) => { r.pusing.position.y = 1.5 + h + Math.sin(t * 1.8) * .12; };

export const JENIS = {
  1: { nama: "Wisp", tinggi: 1.9, serang: "bola", bina(p, c) {
    const b = g(p, 0, 1.35, 0), t0 = [], api = toon(hex(c).lerp(hex(GELAP), .12), { emissive: c, emissiveIntensity: .3, kilat: .6 }), terang = hex(c).lerp(hex(0xffffff), .55);
    badan(b, [E(b, [0, 0, 0], [.5, .5, .46]), K(b, [0, .3, 0], [.1, .72, -.06], .33, .15), K(b, [.1, .72, -.06], [.32, 1.0, -.1], .15, .025), ...[-1, 1].flatMap(s => [K(b, [s * .34, .16, 0], [s * .56, .46, -.05], .16, .06), K(b, [s * .56, .46, -.05], [s * .54, .68, -.08], .06, .012)]), K(b, [0, -.3, 0], [0, -.62, -.1], .34, .2), K(b, [0, -.62, -.1], [.14, -.95, -.22], .2, .02)], api, { kunci: "w", k: .12, warna2: terang, cat: (x, y, z) => Math.max(0, (y - .25) * 1.1) });
    badan(b, [E(b, [0, -.02, .2], [.36, .27, .31])], toon(0x140f26, { kilat: .8 }), { kunci: "w2", garis: false }); mataN(b, 0xffffff, .145, .04, .485, .1, .055, .32);
    m(b, tirus([[-.13, -.12, .475], [-.05, -.155, .5], [.05, -.155, .5], [.13, -.12, .475]], t => .014 * Math.sin(Math.min(1, t * .96 + .02) * 3.14), 18, 8), nyala(terang, 1.5), 0, 0, 0, false);
    const tg = [-1, 1].map(s => { const a = g(b, s * .72, -.18, .2); badan(b, [E(a, [0, 0, 0], [.13, .12, .12]), K(a, [0, -.05, -.03], [s * .06, -.26, -.14], .08, .01), ...[-1, 0, 1].map(i => K(a, [i * .06, .05, .03], [i * .1, .17, .1], .04, .014))], toon(hex(c).lerp(hex(0xffffff), .15), { emissive: c, emissiveIntensity: .3, kilat: .6 }), { kunci: "w3" + s, sel: .02, k: .05 }); return a; });
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; t0.push(kain(b, Math.sin(a) * .36, -.25, Math.cos(a) * .34 - .03, .2, .02, .7 + (i % 3) * .14, toon(i % 2 ? c : terang, { emissive: c, emissiveIntensity: .4, transparent: true, opacity: .8 }), { y: a + Math.PI })); }
    const hl = kilau(c, 2.9, .45); hl.position.z = -.4; b.add(hl); const gl = m(b, new T.TorusGeometry(.98, .014, 10, 70), nyala(c, 1.8), 0, 0, 0, false), bj = [0, 1, 2].map(() => m(b, bola(.055), nyala(terang, 1.8), 0, 0, 0, false));
    return t => { b.position.y = 1.4 + Math.sin(t * 2.2) * .13; b.rotation.z = Math.sin(t * 1.4) * .07; const s = 1 + Math.sin(t * 4.4) * .03; b.scale.set(1 / s, s, 1 / s); hl.material.opacity = .36 + Math.sin(t * 5) * .1; gl.rotation.set(1.3, Math.sin(t) * .35, 0); bj.forEach((q, i) => { const a = t * 1.8 + i * 2.094; q.position.set(Math.cos(a) * .98, Math.sin(a) * .24, Math.sin(a) * .95); }); tg.forEach((a, i) => { a.position.y = -.18 + Math.sin(t * 2.6 + i * 2) * .1; a.rotation.z = Math.sin(t * 2 + i) * .2; }); t0.forEach(f => f(t, .14, .22, 3.5)); };
  } },
  2: { nama: "Imp", tinggi: 2.1, serang: "terkam", bina(p, c) {
    const r = buatRig({ bahu: .27 }), j = r.j, wk = hex(c).lerp(hex(GELAP), .32), k1 = toon(wk, { kilat: .5 }), k2 = toon(GELAP, { kilat: .4 }), tl = toon(0xf2e6d2, { kilat: .7 }); p.add(r.akar); r.akar.scale.setScalar(.78); rehat(r);
    const h = g(j.neck, 0, .32, .05); h.scale.setScalar(1.45), badan(r.tubuh, tubuhP(r, .84), k1, { kunci: "i", warna2: hex(c).lerp(hex(0xffffff), .35), cat: (x, y, z, nx, ny, nz) => Math.max(0, nz - .45) * (Math.abs(x) < .16 && y > 1.35 ? 1.4 : 0) });
    badan(r.tubuh, [E(h, [0, .04, -.02], [.21, .19, .2]), E(h, [0, -.06, .1], [.17, .11, .13]), K(h, [0, -.13, .08], [0, -.2, .15], .08, .035), ...[-1, 1].flatMap(s => [K(h, [s * .03, .07, .18], [s * .15, .115, .13], .034, .03, { k: .03 }), E(h, [s * .145, -.05, .09], [.055, .05, .055]), K(h, [s * .18, .0, -.02], [s * .4, .13, -.13], .06, .01, { sz: .5 }), E(h, [s * .085, .02, .2], [.055, .035, .05], { neg: 1, k: .03 })]), K(h, [0, .01, .2], [0, -.035, .245], .016, .024)], toon(wk, { kilat: .5 }), { kunci: "i2", sel: .021, k: .05 });
    mataN(h, 0xffe36b, .088, .02, .172, .058, .036, .34); m(h, tirus([[-.115, -.075, .185], [-.05, -.11, .222], [.05, -.11, .222], [.115, -.075, .185]], t => .02 * Math.sin(Math.min(1, t * .96 + .02) * 3.14), 18, 8), toon(0x14091c), 0, 0, 0, false); [-.06, -.025, .025, .06].forEach(x => m(h, tirus([[x, -.09, .222 - Math.abs(x) * .2], [x, -.135, .228 - Math.abs(x) * .2]], .012, 8, 8), tl, 0, 0, 0, false));
    tanduk(h, tl, .11, .17, 0, .46, .055, -.12, [.7, .6, -.3]); m(h, gabung([-1, 0, 1].map(i => helai([i * .05, .2, .04], [i * .1, .36, -.02], [i * .13, .33, -.24], .05, .03, [0, 0, 0]))), k2);
    dua((s, k) => { badan(r.tubuh, [E(j["w" + s], [0, -.05, 0], [.055, .07, .045])], k1, { kunci: "i3" + s, sel: .018 }); m(j["w" + s], gabung([-1, 0, 1].map(i => tirus([[i * .035, -.08, .01], [i * .06, -.17, .04], [i * .07, -.24, .11]], .026, 14, 10))), tl); cakar(j["a" + s], tl, 3, .045, -.07, .16, .12, .024); return []; });
    const w = sayap(j.chest, 1.15, .1, .3, -.16, toon(hex(c).lerp(hex(GELAP), .1), { side: T.DoubleSide, kilat: .3 }), k2), ek = []; let e = g(j.hips, 0, 0, -.13); for (let i = 0; i < 6; i++) { ek.push(e); e = g(e, 0, 0, -.2); } badan(r.tubuh, ek.map((q, i) => K(q, [0, 0, 0], [0, 0, -.2], .05 - i * .006, .044 - i * .006)), k1, { kunci: "i4", sel: .018 }); m(e, tirus([[0, 0, .04], [0, .02, -.1], [0, .06, -.26]], t => .085 * Math.sin(Math.min(1, t * .9 + .1) * 3.14), 16, 12, .4), k2);
    const gaya = { p: [0, -.2, 0], spine: [.35, 0, 0], neck: [-.35, 0, 0], sL: [-.7, .2, .55], eL: [-1.3], sR: [-.7, -.2, -.55], eR: [-1.3], tL: [-.75, .3, .15], kL: [1.05], aL: [-.3], tR: [-.35, -.3, -.15], kR: [.95], aR: [-.6] }; r.ke(gaya);
    return { rig: r, gaya, anim: t => { melayang(r, t, .35); w.forEach(q => { q.rotation.y = q.userData.k * (.35 + Math.sin(t * 9) * .5); q.rotation.z = q.userData.k * Math.sin(t * 9 - .6) * .22; }); ek.forEach((q, i) => { q.rotation.x = (i < 3 ? -.32 : .42) + Math.sin(t * 3 - i * .5) * .1; q.rotation.y = Math.sin(t * 2.2 - i * .5) * .22; }); h.rotation.z = Math.sin(t * 2) * .09; } };
  } },
  3: { nama: "Direwolf", tinggi: 2.2, serang: "terkam", bina(p, c) {
    const b = g(p, 0, 0, -.35), wb = hex(0x3b3d47), bulu = toon(wb, { kilat: .35 }), cr = 0xd3d1cb, cerah = toon(cr, { kilat: .4 }), pt = toon(0xe9edf8, { kilat: .8 });
    const h = g(b, 0, 1.78, 1.02), kk = [[-.23, .56], [.23, .56], [-.23, -.72], [.23, -.72]].map((q, i) => { const a = g(b, q[0], 1.32, q[1]), n = g(a, 0, -.6, 0), f = g(n, 0, -.6, 0); return { a, n, f, d: i > 1, k: q[0] < 0 ? -1 : 1 }; });
    badan(b, [E(b, [0, 1.42, .42], [.33, .42, .46]), E(b, [0, 1.4, -.1], [.27, .3, .5]), E(b, [0, 1.42, -.66], [.28, .31, .36]), K(b, [0, 1.55, .6], [0, 1.74, .95], .27, .19), ...kk.flatMap(({ a, n, f, d, k }) => [E(a, [0, -.04, 0], d ? [.17, .28, .24] : [.14, .26, .19]), K(a, [0, -.12, 0], [0, -.58, 0], d ? .15 : .115, .072), K(n, [0, 0, 0], [0, -.55, 0], .074, .052), E(f, [0, -.05, .06], [.088, .062, .125]), ...[-1, 0, 1].map(x => E(f, [x * .045, -.06, .15], [.033, .038, .055], { k: .025 }))]), E(h, [0, .02, -.02], [.18, .175, .2])], bulu, { kunci: "s", sel: .034, k: .09, warna2: cr, cat: (x, y, z, nx, ny) => Math.max(y < .62 ? (.62 - y) * 4 : 0, Math.max(0, -ny - .35) * 1.6) });
    const rh = g(h, 0, -.09, .1); badan(b, [E(h, [0, .03, 0], [.185, .165, .19]), K(h, [0, .0, .12], [0, -.035, .43], .112, .062), E(h, [0, .1, .13], [.12, .06, .12]), ...[-1, 1].flatMap(s => [E(h, [s * .12, -.03, .06], [.09, .1, .12]), K(h, [s * .03, .1, .19], [s * .12, .135, .11], .03, .026, { k: .03 }), K(h, [s * .11, .12, -.04], [s * .17, .4, -.1], .075, .012, { sz: .55, k: .04 }), E(h, [s * .1, .065, .21], [.05, .026, .05], { neg: 1, k: .03 })])], toon(wb, { kilat: .35 }), { kunci: "s2", sel: .02, k: .06, warna2: cr, cat: (x, y, z, nx, ny) => Math.max(0, z - 1.12) * 2.4 * (ny < .35 ? 1 : .25) + Math.max(0, -ny - .2) });
    badan(b, [K(rh, [0, -.02, .02], [0, -.02, .28], .078, .04, { sz: 1 })], toon(cr), { kunci: "s3", sel: .018 }); m(h, bola(.042, 1.15, .8, .8), toon(0x14101c, { kilat: 1 }), 0, -.012, .488); mataN(h, c, .088, .068, .192, .052, .025, .42);
    const gg = []; [-1, 1].forEach(s => { [.41, .33, .26].forEach((z, i) => gg.push(tirus([[s * (.045 + i * .012), -.055, z], [s * (.047 + i * .012), -.12 + i * .02, z + .012]], .015, 8, 8))); }); m(h, gabung(gg), pt, 0, 0, 0, false);
    const F = [], A = i => (Math.sin(i * 57.3) * 4375.5) % 1; for (let i = 0; i < 46; i++) { const a = (i % 12 - 5.5) * .33 + A(i) * .15, l = Math.floor(i / 12), z = .98 - l * .22, R0 = .2 + l * .06, y = 1.7 - l * .09, u = Math.sin(a), v = Math.cos(a), L = .42 + Math.abs(A(i + 9)) * .14; F.push(helai([u * R0, y + v * R0, z], [u * (R0 + .2), y + v * (R0 + .2), z - L * .45], [u * (R0 + .17), y + v * (R0 + .13) - .04, z - L * 1.15], .085, .032, [0, y, z - .3])); }
    m(b, gabung(F), toon(0x565a68, { kilat: .7 })); const D = []; for (let i = 0; i < 9; i++) D.push(helai([0, 1.74 + (i < 3 ? .1 : 0), .3 - i * .13], [0, 1.98 - i * .012, .14 - i * .13], [A(i) * .03, 1.92 - i * .02, -.12 - i * .13], .05, .04, [0, 1.4, 0])); m(b, gabung(D), toon(c, { emissive: c, emissiveIntensity: .55, kilat: .5 }));
    const ek = []; let e = g(b, 0, 1.55, -.95); for (let i = 0; i < 6; i++) { ek.push(e); e = g(e, 0, 0, -.2); } badan(b, ek.map((q, i) => K(q, [0, 0, 0], [0, 0, -.2], [.09, .14, .17, .17, .13, .07][i], [.14, .17, .17, .13, .07, .012][i])), toon(0x565a68, { kilat: .5 }), { kunci: "s4", sel: .03, warna2: cr, cat: (x, y, z) => Math.max(0, -1.65 - z) * 2.4 });
    kk.forEach(k => { cakar(k.f, pt, 3, .045, -.07, .18, .075, .016); k.a.rotation.x = k.d ? -.35 : .12; k.n.rotation.x = k.d ? .75 : -.25; k.f.rotation.x = k.d ? -.4 : .13; });
    return t => { b.position.y = Math.sin(t * 2.6) * .03 - .02; h.rotation.set(.12 + Math.sin(t * 1.7) * .07, Math.sin(t * .9) * .14, 0); rh.rotation.x = .2 + Math.max(0, Math.sin(t * 2.6)) * .14; kk.forEach((k, i) => k.a.rotation.x = (k.d ? -.35 : .12) + Math.sin(t * 2.6 + i) * .03); ek.forEach((q, i) => { q.rotation.x = (i ? .13 : -.55) + Math.sin(t * 2 - i * .4) * .05; q.rotation.y = Math.sin(t * 2.4 - i * .45) * .16; }); };
  } },
  4: { nama: "Masked Seer", tinggi: 2.7, serang: "bola", bina(p, c) {
    const r = buatRig({ bahu: .28 }), j = r.j, k1 = toon(0x4a3590, { kilat: .15 }), k2 = toon(0x241c48), em = logam(0xf0c765, .28), pt = toon(0xfaf5ec, { kilat: .7 }), e = nyala(c, 2.2); p.add(r.akar); r.akar.scale.setScalar(1.02); rehat(r); const h = g(j.neck, 0, .26, .02);
    badan(r.tubuh, [E(j.hips, [0, .05, 0], [.17, .17, .135]), K(j.spine, [0, 0, 0], [0, .24, 0], .14, .145, { sz: .85 }), E(j.chest, [0, .2, 0], [.215, .23, .15]), ...dua((s, k) => [K(j.chest, [k * .05, .39, 0], [k * .24, .37, 0], .08, .08), K(j["s" + s], [0, 0, 0], [0, -.42, 0], .088, .085), K(j["e" + s], [0, 0, 0], [0, -.38, 0], .085, .19, { y: [-.4, 1], sz: .9 })])], k1, { kunci: "m" });
    const mt = [E(j.chest, [0, .33, 0], [.34, .2, .24]), E(j.chest, [0, .2, 0], [.38, .16, .26])]; badan(r.tubuh, mt, k2, { kunci: "m1", had: (d, x, y) => smax(d, 1.86 + .13 + Math.abs(x) * .25 - y, .02) }); const zm = hadapan(r.tubuh, mt); m(j.chest, bola(.07, 1, 1.2, .5), em, 0, .3, zm(0, 2.16) - .01); m(j.chest, bola(.045, 1, 1.3, .7), e, 0, .3, zm(0, 2.16) + .015, false);
    badan(r.tubuh, [E(h, [0, .04, -.03], [.255, .29, .26]), K(h, [0, .2, -.08], [0, .47, -.22], .16, .03), K(h, [0, -.12, -.02], [0, -.28, 0], .21, .25), E(h, [0, -.01, .22], [.165, .225, .2], { neg: 1, k: .04 })], toon(0x4a3590, { kilat: .15 }), { kunci: "m2", sel: .021, k: .07 }); m(h, bola(.2, 1, 1.15, .8), toon(0x0b0816), 0, 0, .02, false);
    const mk = badan(r.tubuh, [E(h, [0, .03, .15], [.142, .165, .075]), K(h, [0, -.05, .16], [0, -.19, .15], .095, .025), K(h, [0, .03, .215], [0, -.05, .235], .012, .016, { k: .03 }), ...[-1, 1].map(s => E(h, [s * .064, .015, .235], [.045, .021, .04], { neg: 1, k: .018, put: [0, 0, s * -.12] }))], pt, { kunci: "m3", sel: .012, k: .05 });
    mataN(h, c, .064, .012, .196, .036, .017, -.12); [-1, 1].forEach(s => m(h, tirus([[s * .075, -.02, .212], [s * .078, -.07, .2], [s * .06, -.12, .185]], .011, 14, 8), toon(0xc93a58), 0, 0, 0, false)); m(h, bola(.02, 1, 1.6, .6), e, 0, .125, .213, false); m(h, tirus([[-.15, .1, .16], [-.1, .2, .16], [0, .235, .16], [.1, .2, .16], [.15, .1, .16]], () => .012, 30, 8), em, 0, 0, 0, false); [-1, 1].forEach(s => m(h, tirus([[s * .11, .2, .15], [s * .2, .34, .1], [s * .2, .52, .02]], .026), em));
    dua((s, k) => { const a = j["e" + s]; m(a, new T.TorusGeometry(.188, .014, 10, 44).scale(1, .9, 1).rotateX(Math.PI / 2), em, 0, -.4, 0, false); m(a, new T.CylinderGeometry(.17, .17, .01, 32), toon(0x0f0b1e), 0, -.385, 0, false); tangan(r, s, k, pt, "m-t", .95); m(j["w" + s], larik([[.04, .08], [.036, -.03]]), pt); return []; });
    const f1 = rok(j.hips, .16, .16, .5, 1.3, toon(0x4a3590), { lipat: 8, koyak: .1 }), f2 = rok(j.hips, .17, .18, .47, .95, toon(0x241c48), { lipat: 8, koyak: .16, buka: .5 }); m(j.hips, new T.TorusGeometry(.175, .02, 10, 40).scale(1, .82, 1).rotateX(Math.PI / 2), em, 0, .15, 0);
    const tk = g(j.wR, 0, -.07, .02); tk.rotation.x = Math.PI / 2; m(tk, tirus([[0, -.85, 0], [0, .3, 0], [0, 1.5, 0]], () => .021, 30, 12), toon(0x2c2150, { kilat: .7 })); [-1, 1].forEach(s => m(tk, tirus([[0, 1.36, 0], [s * .2, 1.48, 0], [s * .21, 1.76, 0], [s * .06, 1.94, 0]], t => .032 * (1 - t * .85)), em)); const bl = m(tk, bola(.1), nyala(c, 2.2), 0, 1.68, 0, false), hl = kilau(c, 1.2, .55); bl.add(hl);
    const or = [0, 1, 2].map(() => { const q = m(p, bola(.075), nyala(c, 2), 0, 0, 0, false); q.add(kilau(c, .65, .5)); return q; });
    const gaya = { p: [0, 0, 0], hips: [0, -.2, 0], spine: [.05, 0, 0], sL: [-.95, .15, .5], eL: [-.7], wL: [-.4], sR: [-.6, -.15, -.35], eR: [-.95], wR: [0], tL: [0, 0, 0], kL: [.2], tR: [0, 0, 0], kR: [.2], aL: [0], aR: [0] }; r.ke(gaya);
    return { rig: r, gaya, anim: t => { melayang(r, t, .12); f1(t, .04, .06); f2(t, .06, .07); or.forEach((q, i) => { const a = t * 1.3 + i * 2.094; q.position.set(Math.sin(a) * 1.05, 2 + Math.sin(t * 2 + i * 2) * .25, Math.cos(a) * 1.05); }); hl.material.opacity = .5 + Math.sin(t * 6) * .15; } };
  } },
  5: { nama: "Stone Golem", tinggi: 3.5, serang: "terkam", bina(p, c) {
    const b = g(p), bt = toon(0x77736e, { jenis: "batu" }), bt2 = toon(0x4d4a48, { jenis: "batu" }), api = nyala(c, 2), kr = toon(hex(c).lerp(hex(0xffffff), .25), { emissive: c, emissiveIntensity: .55, kilat: 1 }), lm = toon(0x6fae6a);
    const kristal = (o, x, y, z, dx, dy, dz, L, w) => m(o, tirus([[x, y, z], [x + dx * L * .5, y + dy * L * .5, z + dz * L * .5], [x + dx * L, y + dy * L, z + dz * L]], t => w * (t < .62 ? .8 + t * .32 : Math.pow((1 - t) / .38, .9)) + .003, 24, 7), kr);
    m(b, batuHalus(1.05, 1.22, .92, .86, 1), bt, 0, 2.35, 0); m(b, batuHalus(.62, 1.1, .85, .9, 2), bt2, 0, 1.36, 0); m(b, batuHalus(.55, .95, .8, .6, 3), bt2, -.42, 2.72, .52); m(b, batuHalus(.55, .95, .8, .6, 4), bt2, .42, 2.72, .52); m(b, batuHalus(.5, 1.2, .62, .62, 5), bt2, 0, 2.02, .56);
    m(b, bola(.215, 1, 1, .7), api, 0, 2.42, .87, false); m(b, new T.TorusGeometry(.25, .05, 14, 40), bt, 0, 2.42, .88); const s = kilau(c, 2, .55); s.position.set(0, 2.42, 1.15); b.add(s);
    const h = g(b, 0, 3.25, .32); m(h, batuHalus(.36, 1, .95, .95, 6), bt); m(h, batuHalus(.2, 1.7, .55, .8, 7), bt2, 0, .13, .24); m(h, batuHalus(.24, 1.1, .62, .8, 8), bt2, 0, -.2, .16); mataN(h, c, .13, .02, .33, .075, .036, .24); [-1, 1].forEach(k => { kristal(h, k * .2, .24, -.05, k * .5, .85, -.1, .5, .085); kristal(h, k * .08, .3, -.08, k * .15, 1, -.1, .36, .065); });
    [[-.8, 2.95, -.35, -.5], [.82, 2.95, -.35, .5], [-.38, 3.15, -.5, -.2], [.4, 3.12, -.5, .2]].forEach(q => kristal(b, q[0], q[1], q[2], q[3], .9, -.2, .68, .13)); [[-.62, 3.14, .1], [.7, 3.1, .05]].forEach((q, i) => m(b, batuHalus(.3, 1.3, .3, 1, 20 + i), lm, ...q));
    [-1, 1].forEach(k => { m(b, batuHalus(.4, 1, 1.25, 1, 9 + k), bt, k * .54, .86, 0); m(b, batuHalus(.45, 1.05, .68, 1.28, 12 + k), bt2, k * .56, .29, .1); });
    const tg = [-1, 1].map(k => { const a = g(b, k * 1.38, 2.9, 0); m(a, batuHalus(.58, 1.04, .95, 1, 15 + k), bt); kristal(a, k * .1, .4, 0, k * .4, .9, 0, .5, .12); kristal(a, k * .3, .28, -.1, k * .75, .6, -.1, .38, .09); m(a, batuHalus(.35, 1, 1.35, 1, 18 + k), bt2, k * .1, -.7, .08); const f = g(a, k * .12, -1.1, .15); m(f, batuHalus(.56, .95, 1.1, 1, 22 + k), bt, 0, -.34, 0); m(f, new T.TorusGeometry(.47, .035, 10, 48), api, 0, -.02, 0, false).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) m(f, batuHalus(.17, .95, 1.35, 1, 30 + i), bt2, (i - 1.5) * .24, -.9, .24); m(f, batuHalus(.17, 1, 1.2, 1, 36), bt2, -k * .46, -.62, .22); return { a, f, k }; });
    return t => { b.position.y = Math.sin(t * 1.6) * .045; tg.forEach(q => { q.a.rotation.x = -.18 + Math.sin(t * 1.6 + q.k) * .1; q.f.rotation.x = -.35 + Math.sin(t * 1.6) * .06; }); h.rotation.y = Math.sin(t * .8) * .18; s.material.opacity = .42 + Math.sin(t * 3.5) * .18; };
  } },
  6: { nama: "Reaper", tinggi: 3, serang: "tebas", bina(p, c) {
    const r = buatRig({ bahu: .31 }), j = r.j, wj = 0x2a2650, h1 = toon(wj, { kilat: .15 }), tl = toon(0xf3ead9, { kilat: .5 }), hit = toon(0x0d0a1a), pk = logam(0xb9c3e2, .25); p.add(r.akar); r.akar.scale.setScalar(1.12); rehat(r); const h = g(j.neck, 0, .28, .03); r.kn = [];
    badan(r.tubuh, [E(j.hips, [0, .06, 0], [.15, .16, .12]), K(j.spine, [0, 0, 0], [0, .24, 0], .115, .13, { sz: .85 }), E(j.chest, [0, .2, 0], [.21, .23, .15]), ...dua((s, k) => [K(j.chest, [k * .06, .4, -.02], [k * .28, .38, 0], .1, .1), K(j["s" + s], [0, .01, 0], [0, -.42, 0], .1, .11), K(j["e" + s], [0, .02, 0], [0, -.26, 0], .11, .17, { y: [-.26, 1] })])], h1, { kunci: "r" });
    [.0, .085, .17, .25].forEach((y, i) => { const q = .125 + i * .02; [-1, 1].forEach(s => m(j.chest, tirus([[s * .015, y, .165], [s * q * .75, y + .025, .155], [s * q * 1.35, y + .045, .06]], t => .017 * (1 - t * .5), 16, 8), tl, 0, 0, .002, false)); }); m(j.chest, tirus([[0, .3, .16], [0, .1, .17], [0, -.04, .155]], .02), tl);
    badan(r.tubuh, [E(h, [0, .04, -.03], [.27, .3, .28]), K(h, [0, .2, -.1], [.02, .5, -.26], .17, .02), K(h, [0, -.13, -.03], [0, -.3, -.02], .23, .27), E(h, [0, -.02, .24], [.18, .24, .22], { neg: 1, k: .04 })], toon(wj, { kilat: .15 }), { kunci: "r2", sel: .022, k: .07 }); m(h, bola(.21, 1, 1.12, .8), hit, 0, 0, .0, false);
    badan(r.tubuh, [E(h, [0, .045, .075], [.148, .145, .15]), E(h, [0, -.065, .13], [.095, .08, .085]), K(h, [-.05, -.15, .13], [.05, -.15, .13], .043, .043), ...[-1, 1].flatMap(s => [E(h, [s * .1, -.045, .13], [.04, .03, .05]), E(h, [s * .06, .012, .22], [.043, .046, .06], { neg: 1, k: .02 }), E(h, [s * .014, -.055, .225], [.012, .024, .03], { neg: 1, k: .01 })])], tl, { kunci: "r3", sel: .0125, k: .035 });
    [-1, 1].forEach(s => { m(h, bola(.044, 1, 1.05, .6), hit, s * .06, .012, .165, false); m(h, bola(.018), nyala(c, 3), s * .06, .012, .2, false); }); const gg = []; for (let i = -3; i <= 3; i++) gg.push(kapsul(.0085, .034).translate(i * .021, -.118, .213 - i * i * .0028)); m(h, gabung(gg), tl); m(h, bola(.075, 1, .42, .3), hit, 0, -.118, .185, false);
    dua((s, k) => { const a = j["e" + s]; [-1, 1].forEach(q => m(a, tirus([[q * .015, -.1, 0], [q * .026, -.25, 0], [q * .014, -.41, 0]], () => .0135, 14, 8), tl)); tangan(r, s, k, tl, "r-t", .95); r.kn.push([kain(a, 0, -.12, -.04, .26, .42, .62, toon(wj), { koyak: .07, gelung: .1 }), .15]); return []; });
    const f1 = rok(j.hips, .2, .15, .52, 1.4, toon(wj), { lipat: 7, koyak: .34 }), f2 = rok(j.hips, .2, .17, .5, 1.02, toon(0x3a3570), { lipat: 7, koyak: .34, buka: .45 }); r.kn.push([kain(j.chest, 0, .42, -.17, .56, 1.2, 1.75, toon(0x3a3570), { koyak: .12, gelung: .14 }), .45]);
    m(j.chest, new T.TorusGeometry(.17, .02, 10, 40).scale(1.35, 1, 1).rotateX(Math.PI / 2 - .25), pk, 0, .42, .02); m(j.chest, bola(.042), nyala(c, 2.2), 0, .36, .19, false);
    const sb = g(j.wR, 0, -.07, .02); sb.rotation.set(Math.PI / 2, 0, 0); m(sb, tirus([[0, -1.0, 0], [0, 0, .02], [0, .9, -.03], [0, 1.68, .02]], () => .023, 40, 12), toon(0x4a3a66, { kilat: .7 })); m(sb, bola(.075, 1, 1.2, 1), pk, 0, 1.64, .02); m(sb, bola(.04), nyala(c, 2.2), .05, 1.64, .02, false); m(sb, tirus([[0, 1.62, 0], [0, 1.7, -.16], [0, 1.64, -.32]], .045), pk);
    m(sb, tirus([[0, 1.62, .02], [0, 1.78, .45], [0, 1.6, .95], [0, 1.13, 1.34]], t => .125 * Math.pow(1 - t, .7) + .002, 44, 14, 1).scale(.16, 1, 1), pk); m(sb, tirus([[0, 1.58, .06], [0, 1.7, .45], [0, 1.53, .92], [0, 1.15, 1.3]], t => .03 * Math.pow(1 - t, .6) + .002, 44, 10).scale(1.05, 1, 1), nyala(c, 1.9), 0, 0, 0, false);
    const pd = { pangkal: g(sb, 0, 1.6, .3), hujung: g(sb, 0, 1.15, 1.3) };
    const gaya = { p: [0, .05, 0], hips: [0, -.3, 0], spine: [.2, 0, 0], neck: [-.1, .2, 0], sL: [-.75, -.2, .3], eL: [-1.1], sR: [-.75, -.15, -.35], eR: [-.8], wR: [.15], tL: [0, 0, 0], kL: [.3], tR: [0, 0, 0], kR: [.3], aL: [0], aR: [0] }; r.ke(gaya);
    return { rig: r, gaya, pd, anim: t => { melayang(r, t, .2); f1(t, .12, .09); f2(t, .14, .1); r.kn.forEach(q => q[0](t, q[1], .12, 2.8)); } };
  } },
  7: { nama: "Scorpion", tinggi: 2.6, serang: "terkam", bina(p, c) {
    const b = g(p, 0, 0, -.3), k1 = toon(hex(0x2c2a38).lerp(hex(c), .1), { kilat: .9 }), k2 = toon(0x4b4654, { kilat: .9 }), kr = toon(hex(c).lerp(hex(0xffffff), .2), { emissive: c, emissiveIntensity: .5, kilat: 1 }), e = nyala(c, 2.3);
    for (let i = 0; i < 5; i++) { m(b, bola(.6 - i * .055, 1.12, .52, .52), i % 2 ? k2 : k1, 0, .95 + Math.sin(i * .7) * .04, .5 - i * .33); m(b, tirus([[0, 1.18, .55 - i * .33], [0, 1.4, .45 - i * .33], [0, 1.5, .26 - i * .33]], .07 - i * .006), kr); [-1, 1].forEach(s => m(b, tirus([[s * .32, 1.12, .52 - i * .33], [s * .42, 1.3, .44 - i * .33], [s * .47, 1.36, .28 - i * .33]], .05 - i * .005), kr)); }
    const h = g(b, 0, 1.0, .92); badan(b, [E(h, [0, 0, 0], [.42, .22, .28]), E(h, [0, .08, .12], [.24, .15, .18]), ...[-1, 1].flatMap(s => [K(h, [s * .3, .06, .02], [s * .47, .1, -.16], .1, .02), K(h, [s * .05, .15, .22], [s * .25, .2, .12], .035, .035, { k: .03 })])], k1, { kunci: "k", k: .07 });
    [[.1, .1, .042], [.21, .12, .03], [.06, .01, .024]].forEach(q => [-1, 1].forEach(s => m(h, bola(q[2]), e, s * q[0], q[1], .295 - q[0] * .32, false))); [-1, 1].forEach(s => m(h, tirus([[s * .1, -.1, .2], [s * .15, -.2, .36], [s * .03, -.27, .45]], .055), k2));
    const kk = []; [-1, 1].forEach(s => { for (let i = 0; i < 4; i++) { const a = g(b, s * .5, .95, .45 - i * .36); a.rotation.y = s * (-.65 + i * .42); const u = g(a); u.rotation.z = s * .55; m(u, tirus([[0, 0, 0], [s * .42, .06, 0], [s * .87, 0, 0]], t => .085 - t * .025 + Math.sin(t * 3.14) * .02), k1); m(u, bola(.078), k2, s * .85, 0, 0); m(u, tirus([[s * .83, .03, 0], [s * .87, .14, 0], [s * .96, .24, 0]], .042), kr); const l = g(u, s * .85, 0, 0); l.rotation.z = -s * 1.75; m(l, tirus([[0, 0, 0], [s * .6, .09, 0], [s * 1.42, -.04, 0]], t => .072 * Math.pow(1 - t, .7) + .006), k2); kk.push({ u, s, i }); } });
    const cp = [-1, 1].map(s => { const a = g(b, s * .5, 1, .85); a.rotation.y = s * .55; m(a, tirus([[0, 0, 0], [0, .05, .38], [0, 0, .75]], t => .1 + Math.sin(t * 6) * .012), k1); const f = g(a, 0, 0, .75); f.rotation.y = -s * .75; m(f, bola(.1), k2); m(f, bola(.27, .85, .66, 1.25), k1, 0, 0, .29); m(f, tirus([[0, .14, .16], [0, .27, .1], [0, .33, -.03]], .055), kr); const j1 = g(f, s * .1, 0, .5), j2 = g(f, -s * .1, 0, .5); m(j1, tirus([[0, 0, -.08], [s * .17, 0, .28], [s * .1, 0, .62], [-s * .05, 0, .8]], t => .135 * Math.pow(1 - t, .65) + .004, 26, 14, .75), k2); m(j2, tirus([[0, 0, -.08], [-s * .12, 0, .26], [-s * .05, 0, .55], [s * .04, 0, .68]], t => .1 * Math.pow(1 - t, .65) + .004, 26, 14, .75), k2); return { a, j1, j2, s }; });
    let q = g(b, 0, 1.02, -.95); q.rotation.x = -.25; const ek = []; for (let i = 0; i < 7; i++) { m(q, larik([[.1 - i * .006, .46], [.2 - i * .016, .36], [.235 - i * .018, .16], [.14 - i * .008, -.02]]), i % 2 ? k2 : k1); m(q, tirus([[0, .24, -.17 + i * .015], [0, .33, -.3 + i * .015], [0, .45, -.36 + i * .015]], .042), kr); ek.push(q); q = g(q, 0, .42, 0); q.rotation.x = .36; } m(q, bola(.19, 1, 1.15, 1), k1, 0, .1, 0); m(q, tirus([[0, .2, 0], [0, .48, .1], [0, .56, .36], [0, .38, .58]], .1), kr); const s = kilau(c, 1.3, .55); s.position.set(0, .45, .45); q.add(s);
    return t => { b.position.y = Math.sin(t * 2.4) * .04; kk.forEach(k => k.u.rotation.z = k.s * (.55 + Math.sin(t * 3.2 + k.i * 1.7 + k.s) * .06)); cp.forEach(k => { const a = Math.max(0, Math.sin(t * 2.4 + k.s)) * .3; k.j1.rotation.y = k.s * a; k.j2.rotation.y = -k.s * a; k.a.rotation.x = Math.sin(t * 1.9 + k.s) * .08; }); ek.forEach((k, i) => { k.rotation.x = (i ? .36 : -.25) + Math.sin(t * 1.8 - i * .35) * .045; k.rotation.z = Math.sin(t * 1.3 - i * .4) * .06; }); s.material.opacity = .42 + Math.sin(t * 5) * .15; };
  } },
  8: { nama: "Dread Knight", tinggi: 3.1, serang: "tebas", bina(p, c) {
    const r = buatRig({ bahu: .38 }), j = r.j; p.add(r.akar); r.akar.scale.setScalar(1.12); const h = g(j.neck, 0, .28, .02), z = zirah(r, 0x3d3a66, c, { kunci: "d" });
    badan(r.tubuh, [E(h, [0, .05, -.01], [.185, .2, .205]), K(h, [0, -.03, .06], [0, -.2, .12], .13, .05), K(h, [0, -.12, -.03], [0, -.24, -.02], .15, .17), K(h, [0, .22, .1], [0, .24, -.14], .025, .03), E(h, [0, .02, .22], [.135, .03, .1], { neg: 1, k: .03 }), ...[-1, 1].map(s => K(h, [s * .035, -.09, .25], [s * .03, -.17, .24], .007, .007, { neg: 1, k: .012 }))], z.g2, { kunci: "d9", sel: .0165, k: .05 });
    m(h, bola(.165, 1, .5, 1), toon(0x0c0916), 0, .02, .0, false); mataN(h, c, .068, .018, .172, .052, .024, .24); m(h, tirus([[-.17, .06, .1], [-.08, .075, .185], [0, .045, .215], [.08, .075, .185], [.17, .06, .1]], () => .015, 30, 10), z.logam); tanduk(h, z.logam, .15, .13, -.01, .66, .062, -.32, [1, .3, -.2]);
    const F = []; for (let i = 0; i < 9; i++) F.push(helai([(i % 3 - 1) * .02, .25, .06 - i * .025], [(i % 3 - 1) * .07, .46 - i * .012, -.12 - i * .02], [(i % 3 - 1) * .13, .2 - i * .055, -.5 - (i % 2) * .08], .05, .035, [0, 0, 0])); m(h, gabung(F), toon(c, { emissive: c, emissiveIntensity: .25, kilat: .8 }));
    const kn = [kain(j.chest, 0, .42, -.19, .62, 1.25, 1.95, toon(hex(c).lerp(hex(0x241636), .45)), { koyak: .07, gelung: .15 }), kain(j.hips, 0, .1, .19, .22, .3, .85, toon(hex(c).lerp(hex(0x241636), .45)), { y: Math.PI, koyak: .04 })];
    const pd = pedang(j.wR, c, 0x57537f, 2.15, 1); r.ke(SEDIA);
    return { rig: r, gaya: SEDIA, pd, anim: t => { r.tubuh.position.y = -1.5 + Math.sin(t * 1.9) * .015; kn[0](t, .35, .08, 2.6); kn[1](t, .12, .05, 2.6); } };
  } },
  9: { nama: "Dragon", tinggi: 3.7, serang: "bola", bina(p, c) {
    const b = g(p, 0, 0, -.6), ws = hex(c).lerp(hex(GELAP), .42), sisik = () => toon(ws, { kilat: .8, jenis: "sisik" }), prt = hex(c).lerp(hex(0xfff0d8), .68), td = toon(0xf5ead6, { kilat: .7 }), kr = toon(hex(c).lerp(hex(0xffffff), .15), { emissive: c, emissiveIntensity: .35, kilat: .6 });
    let q = g(b, 0, 2.15, .8); const lh = []; for (let i = 0; i < 6; i++) { lh.push(q); q = g(q, 0, .36, .02); } const h = g(q, 0, .1, .08), rh = g(h, 0, -.1, .06); let e = g(b, 0, 1.5, -1.1); const ek = []; for (let i = 0; i < 9; i++) { ek.push(e); e = g(e, 0, 0, -.4); }
    const ka = [[-1, .7], [1, .7], [-1, -.72], [1, -.72]].map(([s, z]) => ({ s, z, f: g(b, s * .62, .78, z + .1) }));
    badan(b, [E(b, [0, 1.85, .35], [.62, .68, .66]), E(b, [0, 1.62, -.35], [.58, .6, .8]), K(b, [0, 2.05, .55], [0, 2.2, .82], .46, .37), ...lh.map((o, i) => K(o, [0, 0, 0], [0, .36, .02], .37 - i * .03, .34 - i * .03)), ...ek.map((o, i) => K(o, [0, 0, 0], [0, 0, -.4], .43 - i * .044, .39 - i * .044)), ...ka.flatMap(({ s, z, f }) => [E(b, [s * .52, 1.35, z], z > 0 ? [.25, .42, .32] : [.3, .5, .44]), K(f, [0, .3, -.06], [0, -.05, 0], .22, .15), K(f, [0, -.05, 0], [0, -.6, .02], .15, .115), E(f, [0, -.66, .1], [.18, .1, .24]), ...[-1, 0, 1].map(x => K(f, [x * .09, -.66, .2], [x * .13, -.69, .36], .07, .05, { k: .04 }))])], sisik(), { kunci: "n", sel: .062, k: .16, lembut: .06, warna2: prt, cat: (x, y, z, nx, ny, nz) => { const d = y > 2.05 ? nz : z > .55 ? Math.max(nz * .85, -ny) : -ny; return Math.abs(x) < .5 ? Math.max(0, Math.min(1, (d - .5) * 5)) * (z > -2.6 ? 1 : .4) * (y > .95 ? 1 : 0) : 0; } });
    badan(b, [E(h, [0, .04, .02], [.25, .22, .28]), K(h, [0, .0, .2], [0, -.03, .66], .185, .115, { sz: 1 }), E(h, [0, .03, .7], [.11, .07, .1]), ...[-1, 1].flatMap(s => [E(h, [s * .16, -.03, .06], [.13, .14, .17]), K(h, [s * .09, .15, .34], [s * .22, .2, .04], .05, .05, { k: .05 }), E(h, [s * .055, .085, .76], [.04, .035, .05], { k: .03 }), E(h, [s * .165, .095, .27], [.06, .035, .08], { neg: 1, k: .04 })])], sisik(), { kunci: "n2", sel: .029, k: .08 });
    badan(b, [K(rh, [0, -.05, .02], [0, -.05, .56], .15, .075), ...[-1, 1].map(s => E(rh, [s * .11, -.03, .06], [.09, .09, .14]))], toon(prt, { kilat: .5 }), { kunci: "n3", sel: .029 }); mataN(h, c, .158, .105, .31, .072, .036, .38); [-1, 1].forEach(s => m(h, bola(.014), toon(0x0d0716), s * .055, .1, .806, false));
    const gg = [], sr = []; [-1, 1].forEach(s => { m(h, tirus([[s * .13, .17, -.1], [s * .24, .36, -.4], [s * .3, .4, -.78], [s * .27, .56, -1.08]], t => .085 * Math.pow(1 - t, .8) * (1 + .06 * Math.sin(t * 60)) + .004, 50, 14), td); m(h, tirus([[s * .22, .02, -.08], [s * .38, .04, -.28], [s * .5, .1, -.5]], .062), td); m(h, tirus([[s * .2, -.1, -.04], [s * .32, -.14, -.2], [s * .4, -.12, -.36]], .045), td); [.62, .5, .39, .29].forEach((z, i) => gg.push(tirus([[s * (.075 + i * .022), -.08, z], [s * (.08 + i * .022), -.2 + i * .022, z + .02]], .026, 8, 8))); }); m(h, gabung(gg), td, 0, 0, 0, false);
    const duri = (o, y, z, L, w) => m(o, tirus([[0, y, z], [0, y + L * .6, z - L * .35], [0, y + L * .8, z - L]], w, 18, 12, 1), kr); lh.forEach((o, i) => m(o, tirus([[0, .2, -.27 + i * .026], [0, .32, -.46 + i * .03], [0, .5, -.6 + i * .04]], .085 - i * .007), kr)); [[2.42, .28], [2.38, -.05], [2.25, -.4], [2.08, -.75]].forEach(a => duri(b, a[0], a[1], .38, .1)); ek.forEach((o, i) => duri(o, .33 - i * .036, -.12, .3 - i * .022, .08 - i * .006)); m(e, tirus([[0, 0, .1], [0, .02, -.2], [0, .08, -.6]], t => .24 * Math.sin(Math.min(1, t * .93 + .07) * 3.14), 24, 14, .3), kr);
    const w = sayap(b, 3.1, .42, 2.35, -.1, toon(hex(c).lerp(hex(GELAP), .12), { side: T.DoubleSide, kilat: .3 }), sisik(), 4); ka.forEach(({ f }) => cakar(f, td, 3, .12, -.68, .36, .22, .05));
    return t => { b.position.y = Math.sin(t * 1.7) * .05; w.forEach(k => { const s = k.userData.k; k.rotation.y = s * (.5 + Math.sin(t * 1.7) * .16); k.rotation.z = s * (.18 + Math.sin(t * 1.7 - .5) * .12); }); lh.forEach((l, i) => { l.rotation.x = [.42, -.24, -.2, .04, .26, .38][i] + Math.sin(t * 1.7 - i * .4) * .035; l.rotation.z = Math.sin(t * 1.1 - i * .35) * .045; }); h.rotation.x = -.25; rh.rotation.x = .2 + Math.max(0, Math.sin(t * 1.7)) * .14; ek.forEach((k, i) => { k.rotation.y = Math.sin(t * 1.5 - i * .42) * .16; k.rotation.x = i < 3 ? -.14 : .07; }); };
  } },
  10: { nama: "Overlord", tinggi: 4.3, serang: "bola", bina(p, c) {
    const r = buatRig({ bahu: .4 }), j = r.j; p.add(r.akar); r.akar.scale.setScalar(1.42); const h = g(j.neck, 0, .28, .02), z = zirah(r, 0x43327e, c, { logam: 0xf2c55c, kunci: "o" }), L = z.logam;
    badan(r.tubuh, [E(h, [0, .04, -.01], [.165, .19, .185]), K(h, [0, -.04, .06], [0, -.21, .115], .115, .03), K(h, [0, .03, .175], [0, -.06, .205], .01, .016, { k: .03 }), ...[-1, 1].flatMap(s => [K(h, [s * .02, .055, .17], [s * .12, .1, .12], .022, .02, { k: .025 }), E(h, [s * .066, .02, .19], [.05, .022, .05], { neg: 1, k: .02 }), E(h, [s * .085, -.055, .11], [.05, .045, .05])])], L, { kunci: "o9", sel: .0145, k: .045 });
    mataN(h, c, .064, .02, .152, .046, .023, .3); const F = []; for (let i = 0; i < 13; i++) { const a = (i - 6) * .3, s = Math.sin(a), v = -Math.cos(a), k = i % 2; F.push(helai([s * .12, .14, v * .13], [s * .28, .1, v * .3], [s * (.3 + k * .05), -.55 - k * .15, v * .34 - .06], .075, .035, [0, 0, 0])); } F.push(new T.SphereGeometry(.19, 32, 18, 0, 6.2832, 0, 1.7).rotateX(-.55).translate(0, .06, -.02).deleteAttribute("uv")); m(h, gabung(F), toon(0xe9e3fb, { kilat: 1 }));
    m(h, new T.TorusGeometry(.18, .02, 12, 44).scale(1, 1.08, 1).rotateX(Math.PI / 2 - .2), L, 0, .13, 0); for (let i = -2; i <= 2; i++) m(h, tirus([[i * .068, .15, .17 - i * i * .018], [i * .085, .27 - Math.abs(i) * .02, .19 - i * i * .022], [i * .1, .42 - Math.abs(i) * .05, .15 - i * i * .022]], .03), L); m(h, bola(.028, 1, 1.4, .7), nyala(c, 2.3), 0, .17, .2, false); tanduk(h, L, .14, .17, -.02, .85, .06, -.25, [.75, .6, -.4]);
    const bg = []; [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) { const a = g(j.chest, s * .14, .3, -.26), P = 1.55 - i * .13; m(a, tirus([[0, 0, 0], [s * P * .35, .07, -.02], [s * P * .7, .05, 0], [s * P, -.05, .02]], t => .125 * Math.pow(Math.sin(Math.min(1, t * .86 + .14) * 3.14159), .7) + .003, 34, 14, 1).scale(1, 1, .22), i % 2 ? z.g2 : z.g1); m(a, tirus([[s * .3, .06, 0], [s * P * .65, .055, .01], [s * P * .9, -.02, .02]], t => .018 * Math.sin(Math.min(1, t * .96 + .02) * 3.14), 24, 8, 1), nyala(c, 1.8), 0, 0, .025, false); a.userData = { s, i }; bg.push(a); } });
    
    const f1 = rok(j.hips, .1, .19, .56, 1.42, toon(0x3b2a78), { lipat: 8, koyak: .14, buka: .4 }), kn = [kain(j.chest, 0, .42, -.2, .66, 1.3, 1.95, toon(0x55389e), { koyak: .06, gelung: .16 }), kain(j.hips, 0, .1, .2, .24, .34, 1.05, toon(0x55389e), { y: Math.PI, koyak: .04 })];
    const bl = [0, 1, 2, 3].map(() => { const q = g(p); m(q, bilah(1.0, t => .085 * Math.pow(Math.sin(Math.min(1, t * .88 + .12) * 3.14159), .8), .022), L, 0, -.15, 0); m(q, bilah(.72, t => .02 * (1 - t), .03), nyala(c, 2.2), 0, -.02, 0, false); m(q, tirus([[-.17, .02, 0], [0, -.05, 0], [.17, .02, 0]], t => .028 * Math.sin(Math.min(1, t * .92 + .04) * 3.14)), L, 0, -.12, 0); m(q, tirus([[0, -.14, 0], [0, -.26, 0], [0, -.42, 0]], () => .02), z.g1); m(q, bola(.035), nyala(c, 2), 0, -.44, 0, false); return q; });
    const gaya = { p: [0, 0, 0], hips: [0, -.15, 0], spine: [0, 0, 0], chest: [-.06, 0, 0], neck: [.12, 0, 0], sL: [-.5, .1, .75], eL: [-.85], wL: [-.4], sR: [-.5, -.1, -.75], eR: [-.85], wR: [-.4], tL: [-.2, .1, .06], kL: [.35], aL: [.4], tR: [.1, -.1, -.06], kR: [.45], aR: [.5] }; r.ke(gaya);
    return { rig: r, gaya, anim: t => { melayang(r, t, .22); f1(t, .1, .06); kn[0](t, .3, .09, 2.4); kn[1](t, .1, .05, 2.4); bg.forEach(a => { const { s, i } = a.userData; a.rotation.z = s * (1.15 - i * .36 + Math.sin(t * 1.6 - i * .25) * .09); a.rotation.y = s * (.25 + Math.sin(t * 1.6) * .1); }); bl.forEach((q, i) => { const s = i % 2 ? 1 : -1, y = i > 1 ? 1 : 0; q.position.set(s * (2 - y * .25), 1.9 + y * 1.3 + Math.sin(t * 2 + i) * .13, .15); q.rotation.z = Math.PI + s * .18; }); } };
  } }
};
