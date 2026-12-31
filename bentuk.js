// Smooth organic bodies. Shapes are blended as distance fields, turned into one
// continuous mesh, then skinned to the joints so they bend without visible seams.
import { T, m, garis } from "./asas.js";

/* ---------- shapes, in the local space of joint o ---------- */
export const K = (o, a, b, r1, r2, x = {}) => ({ o, t: 0, a, b, r1, r2, ...x });          // rounded cone from a to b
export const E = (o, c, r, x = {}) => ({ o, t: 1, a: c, r: Array.isArray(r) ? r : [r, r, r], ...x }); // ellipsoid
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);

function siap(p, akarInv) {
  const M = new T.Matrix4().multiplyMatrices(akarInv, p.o.matrixWorld), s = new T.Vector3().setFromMatrixScale(M).x, L = new T.Matrix4();
  if (p.put) L.makeRotationFromEuler(new T.Euler(...p.put)).setPosition(...p.a);
  const I = (p.put ? new T.Matrix4().multiplyMatrices(M, L) : M).clone().invert().elements, c = p.put ? [0, 0, 0] : p.a, sz = p.sz || 1;
  if (p.t) { const [rx, ry, rz] = p.r, mn = Math.min(rx, ry, rz); return (X, Y, Z) => { const x = I[0] * X + I[4] * Y + I[8] * Z + I[12] - c[0], y = I[1] * X + I[5] * Y + I[9] * Z + I[13] - c[1], z = I[2] * X + I[6] * Y + I[10] * Z + I[14] - c[2]; const a = x / rx, b = y / ry, e = z / rz, k0 = Math.sqrt(a * a + b * b + e * e), k1 = Math.sqrt(a * a / rx / rx + b * b / ry / ry + e * e / rz / rz); let d = k1 < 1e-5 ? -mn : k0 * (k0 - 1) / k1; if (p.y) d = smax(d, Math.max(y + c[1] - p.y[1], p.y[0] - y - c[1]), .015); return d * s; }; }
  const [ax, ay, az] = p.a, bx = p.b[0] - ax, by = p.b[1] - ay, bz = (p.b[2] - az) / sz, l2 = bx * bx + by * by + bz * bz, rr = p.r1 - p.r2, a2 = l2 - rr * rr, il = 1 / l2, sg = Math.sign, f = Math.min(1, sz) * s;
  return (X, Y, Z) => {
    const px = I[0] * X + I[4] * Y + I[8] * Z + I[12], py = I[1] * X + I[5] * Y + I[9] * Z + I[13], x = px - ax, y = py - ay, z = (I[2] * X + I[6] * Y + I[10] * Z + I[14] - az) / sz;
    const u = x * bx + y * by + z * bz, v = u - l2, qx = x * l2 - bx * u, qy = y * l2 - by * u, qz = z * l2 - bz * u, x2 = qx * qx + qy * qy + qz * qz, y2 = u * u * l2, z2 = v * v * l2, k = sg(rr) * rr * rr * x2;
    let d = sg(v) * a2 * z2 > k ? Math.sqrt(x2 + z2) * il - p.r2 : sg(u) * a2 * y2 < k ? Math.sqrt(x2 + y2) * il - p.r1 : (Math.sqrt(x2 * a2 * il) + u * rr) * il - p.r1;
    if (p.y) d = smax(d, Math.max(py - p.y[1], p.y[0] - py), .012); return d * f;
  };
}

const simpanan = new Map();
/* o: k blend radius, sel cell size, had(d,x,y,z) extra carving, warna2 + cat(x,y,z,nx,ny,nz) second colour, uv(x,y,z), kunci cache key */
export function badan(akar, prims, mat, o = {}) {
  akar.updateWorldMatrix(true, true);
  const inv = akar.matrixWorld.clone().invert(), tulang = [...new Set(prims.map(p => p.o))], rehat = tulang.map(t => new T.Matrix4().multiplyMatrices(inv, t.matrixWorld).invert());
  let G = simpanan.get(o.kunci);
  if (!G) { G = bina(prims, inv, tulang, o); if (o.kunci) simpanan.set(o.kunci, G); }
  const q = new T.BufferGeometry(); q.setIndex(new T.BufferAttribute(G.idx, 1)); q.setAttribute("position", new T.BufferAttribute(G.pos, 3)); q.setAttribute("normal", new T.BufferAttribute(G.nor, 3));
  q.setAttribute("skinIndex", new T.BufferAttribute(G.si, 4)); q.setAttribute("skinWeight", new T.BufferAttribute(G.sw, 4)); if (G.uv) q.setAttribute("uv", new T.BufferAttribute(G.uv, 2));
  if (o.warna2 !== undefined) { const a = mat.color.clone(), b = new T.Color(o.warna2), c = new T.Color(), w = new Float32Array(G.pos.length); for (let i = 0; i < G.cat.length; i++) { c.lerpColors(a, b, G.cat[i]); w.set([c.r, c.g, c.b], i * 3); } q.setAttribute("color", new T.BufferAttribute(w, 3)); mat.vertexColors = true; mat.color.set(0xffffff); }
  const rangka = new T.Skeleton(tulang, rehat), a = new T.SkinnedMesh(q, mat); a.castShadow = true; a.frustumCulled = false; akar.add(a); a.bind(rangka, new T.Matrix4());
  if (o.garis === true) { const b = new T.SkinnedMesh(q, garis); b.frustumCulled = false; akar.add(b); b.bind(rangka, new T.Matrix4()); }
  return a;
}
// Front surface depth at (x, y), used to lay trims exactly on top of a body.
export function hadapan(akar, prims, o = {}) { akar.updateWorldMatrix(true, true); const f = medan(prims, akar.matrixWorld.clone().invert(), o).f; return (x, y) => { let z = .8; for (let i = 0; i < 60; i++) { const d = f(x, y, z); if (d < .001) break; z -= d * .8; if (z < -.6) return 0; } return z; }; }
function medan(prims, inv, o) {
  const F = prims.map(p => siap(p, inv)), kk = prims.map(p => p.k ?? o.k ?? .06), neg = prims.map(p => !!p.neg), had = o.had;
  const f = (x, y, z) => { let d = 9; for (let i = 0; i < F.length; i++) if (!neg[i]) d = smin(d, F[i](x, y, z), kk[i]); for (let i = 0; i < F.length; i++) if (neg[i]) d = smax(d, -F[i](x, y, z), kk[i]); return had ? had(d, x, y, z) : d; };
  return { F, neg, f };
}
function bina(prims, inv, tulang, o) {
  const { F, neg, f } = medan(prims, inv, o), h = o.sel || .028, lo = [9, 9, 9], hi = [-9, -9, -9], M = new T.Matrix4(), v = new T.Vector3();
  prims.forEach(p => { if (p.neg) return; M.multiplyMatrices(inv, p.o.matrixWorld); const s = new T.Vector3().setFromMatrixScale(M).x, r = (p.t ? Math.max(...p.r) : Math.max(p.r1, p.r2) * Math.max(1, p.sz || 1)) * s + h * 2.5; (p.t ? [p.a] : [p.a, p.b]).forEach(q => { v.set(...q).applyMatrix4(M).toArray().forEach((c, i) => { lo[i] = Math.min(lo[i], c - r); hi[i] = Math.max(hi[i], c + r); }); }); });
  const B = 4, n = lo.map((c, i) => Math.ceil((hi[i] - c) / h / B) * B + 1), [nx, ny, nz] = n, D = new Float32Array(nx * ny * nz).fill(1), at = (x, y, z) => x + nx * (y + ny * z), jr = h * B * .87 * 1.9;
  for (let bz = 0; bz < nz - 1; bz += B) for (let by = 0; by < ny - 1; by += B) for (let bx = 0; bx < nx - 1; bx += B) {
    const c = f(lo[0] + (bx + 2) * h, lo[1] + (by + 2) * h, lo[2] + (bz + 2) * h), jauh = Math.abs(c) > jr;
    for (let z = bz; z <= bz + B; z++) for (let y = by; y <= by + B; y++) for (let x = bx; x <= bx + B; x++) { const i = at(x, y, z); if (jauh) { if (D[i] === 1) D[i] = c > 0 ? 1.01 : -1; } else if (D[i] === 1 || D[i] === 1.0099999904632568 || D[i] === -1) D[i] = f(lo[0] + x * h, lo[1] + y * h, lo[2] + z * h); }
  }
  const pos = [], idx = [], peta = new Int32Array(nx * ny * nz).fill(-1), tepi = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) tepi.push([a, a | b]);
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const c = []; let t = 0; for (let k = 0; k < 8; k++) { c[k] = D[at(x + (k & 1), y + (k >> 1 & 1), z + (k >> 2))]; if (c[k] < 0) t++; } if (!t || t === 8) continue;
    let sx = 0, sy = 0, sz = 0, j = 0; for (const [a, b] of tepi) if (c[a] < 0 !== c[b] < 0) { const u = c[a] / (c[a] - c[b]); sx += (a & 1) + u * ((b & 1) - (a & 1)); sy += (a >> 1 & 1) + u * ((b >> 1 & 1) - (a >> 1 & 1)); sz += (a >> 2) + u * ((b >> 2) - (a >> 2)); j++; }
    peta[at(x, y, z)] = pos.length / 3; pos.push(lo[0] + (x + sx / j) * h, lo[1] + (y + sy / j) * h, lo[2] + (z + sz / j) * h);
  }
  const quad = (a, b, c, d, balik) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; balik ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const s = D[at(x, y, z)] < 0; if (s !== D[at(x + 1, y, z)] < 0) quad(peta[at(x, y - 1, z - 1)], peta[at(x, y, z - 1)], peta[at(x, y, z)], peta[at(x, y - 1, z)], !s);
    if (s !== D[at(x, y + 1, z)] < 0) quad(peta[at(x - 1, y, z - 1)], peta[at(x - 1, y, z)], peta[at(x, y, z)], peta[at(x, y, z - 1)], !s);
    if (s !== D[at(x, y, z + 1)] < 0) quad(peta[at(x - 1, y - 1, z)], peta[at(x, y - 1, z)], peta[at(x, y, z)], peta[at(x - 1, y, z)], !s);
  }
  const N = pos.length / 3, P = new Float32Array(pos), nor = new Float32Array(N * 3), si = new Uint16Array(N * 4), sw = new Float32Array(N * 4), cat = o.cat && new Float32Array(N), uv = o.uv && new Float32Array(N * 2), e = h * .35, jw = o.lembut || .035, ti = prims.map(p => tulang.indexOf(p.o));
  for (let i = 0; i < N; i++) {
    let x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], gx, gy, gz;
    for (let u = 0; u < 3; u++) { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; if (u < 2) { const d = Math.max(-h * .6, Math.min(h * .6, f(x, y, z))); x -= gx * d; y -= gy * d; z -= gz * d; } }
    P.set([x, y, z], i * 3); nor.set([gx, gy, gz], i * 3); const w = new Float64Array(tulang.length); let mn = 9; const ds = F.map((q, k) => neg[k] ? 9 : q(x, y, z)); ds.forEach(d => mn = Math.min(mn, d)); ds.forEach((d, k) => { if (!neg[k]) w[ti[k]] = Math.max(w[ti[k]], Math.exp((mn - d) / jw)); });
    const u = [...w.keys()].sort((a, b) => w[b] - w[a]).slice(0, 4), jm = u.reduce((a, k) => a + w[k], 0); u.forEach((k, c) => { si[i * 4 + c] = k; sw[i * 4 + c] = w[k] / jm; });
    if (cat) cat[i] = Math.min(1, Math.max(0, o.cat(x, y, z, gx, gy, gz))); if (uv) uv.set(o.uv(x, y, z), i * 2);
  }
  return { pos: P, nor, idx: N > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), si, sw, cat, uv };
}

/* ---------- swept shapes ---------- */
function sapu(titik, rangka, ns, nr) {
  const P = new Float32Array((ns + 1) * nr * 3), W = new Float32Array((ns + 1) * nr * 2), I = []; for (let i = 0; i <= ns; i++) { const { p, u, v, a, b } = rangka(i / ns); for (let c = 0; c < nr; c++) { const t = c / nr * 6.28319, x = Math.cos(t) * a, y = Math.sin(t) * b; P.set([p.x + u.x * x + v.x * y, p.y + u.y * x + v.y * y, p.z + u.z * x + v.z * y], (i * nr + c) * 3); W.set([c / nr, i / ns], (i * nr + c) * 2); if (i < ns) { const d = (c + 1) % nr, A = i * nr + c, B = i * nr + d; I.push(A, B, A + nr, B, B + nr, A + nr); } } }
  const q = new T.BufferGeometry(); q.setAttribute("position", new T.BufferAttribute(P, 3)); q.setAttribute("uv", new T.BufferAttribute(W, 2)); q.setIndex(I); q.computeVertexNormals(); return q;
}
const V = a => new T.Vector3(...a);
// A lock of hair or fur: flat, curved and pointed. pusat is the centre it lies around.
export function helai(a, b, c, lebar, tebal, pusat = [0, 0, 0], ns = 14, nr = 10, runcing = 0) {
  const k = new T.QuadraticBezierCurve3(V(a), V(b), V(c)), o = V(pusat);
  return sapu(null, t => { const p = k.getPoint(t), d = k.getTangent(t), v = p.clone().sub(o); v.addScaledVector(d, -v.dot(d)).normalize(); const u = new T.Vector3().crossVectors(d, v), f = runcing ? (.75 + .25 * Math.sin(Math.min(1, t * 4) * 1.5708)) * Math.pow(1 - t, .82) + .003 : (.6 + .4 * Math.sin(Math.min(1, t * 2.4) * 1.5708)) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.4)), .75) + .004; return { p, u: v, v: u, a: tebal * f, b: lebar * f }; }, ns, nr);
}
// A tapered tube through points: horns, tails, claws, fingers and trims.
export function tirus(titik, jejari, ns = 22, nr = 12, pipih = 1) {
  const k = new T.CatmullRomCurve3(titik.map(V)), F = k.computeFrenetFrames(ns), j = typeof jejari === "function" ? jejari : t => jejari * Math.pow(1 - t, .8) + .003; let i = 0;
  return sapu(null, t => { const r = j(t), q = i++; return { p: k.getPointAt(t), u: F.normals[q], v: F.binormals[q], a: r * pipih, b: r }; }, ns, nr);
}
// Blade with a lens-shaped cross section. lebar(t) is half the width along its length.
export const bilah = (pj, lebar, tebal, geser = () => 0) => sapu(null, t => ({ p: new T.Vector3(geser(t), t * pj, 0), u: new T.Vector3(0, 0, 1), v: new T.Vector3(1, 0, 0), a: tebal * Math.min(1, lebar(t) * 14), b: lebar(t) + .001 }), 44, 12);
// A weathered boulder: rounded but with worn flat faces.
export function batuHalus(r, sx = 1, sy = 1, sz = 1, biji = 1) {
  const q = new T.SphereGeometry(1, 40, 28), P = q.attributes.position, A = Array.from({ length: 13 }, (_, i) => { const a = (Math.sin(biji * 12.9 + i * 78.2) * 43758.5) % 1 * 6.283, b = (Math.sin(biji * 4.1 + i * 37.7) * 24634.6) % 1; return [Math.cos(a) * Math.sqrt(1 - b * b), b, Math.sin(a) * Math.sqrt(1 - b * b), .8 + Math.abs(Math.sin(i * 3.7 + biji)) * .1]; });
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let d = 1; for (const a of A) { const u = x * a[0] + y * a[1] + z * a[2]; if (u > .1) d = smin(d, a[3] / u, .09); } d += Math.sin(x * 7 + biji) * Math.sin(y * 6) * Math.sin(z * 8 + biji) * .018; P.setXYZ(i, x * d * r * sx, y * d * r * sy, z * d * r * sz); }
  q.computeVertexNormals(); const N = q.attributes.normal; for (let y = 0; y <= 28; y++) { const a = y * 41, b = a + 40, v = new T.Vector3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return q;
}
// A full skirt or robe hem with soft folds that sways.
export function rok(induk, y, r0, r1, pj, mat, o = {}) {
  const C = 60, n = 14, q = new T.PlaneGeometry(1, 1, C, n), P = q.attributes.position, sz = o.sz || .8, lp = o.lipat || 9, ky = o.koyak || 0, buka = o.buka || 0; mat.side = T.DoubleSide; const a = m(induk, q, mat, 0, y, o.z || 0, false); a.frustumCulled = false;
  return (t, ayun = 0, ombak = .05, laju = 2.6) => {
    for (let i = 0; i <= n; i++) { const k = i / n, r = r0 + (r1 - r0) * Math.pow(k, o.lengkung || 1.15); for (let c = 0; c <= C; c++) { const u = c / C, th = Math.PI + buka + u * (6.28319 - buka * 2), w = 1 + Math.sin(th * lp + Math.sin(th * 3) * .8) * .1 * k + Math.sin(t * laju - k * 3 + th * 2) * ombak * k, hj = i === n ? ky * (.5 + .5 * Math.sin(c * 1.9) * Math.sin(c * .7 + 1)) : 0; P.setXYZ(i * (C + 1) + c, -Math.sin(th) * r * w, -pj * k + hj, -Math.cos(th) * r * w * sz - ayun * k * k * pj + Math.sin(t * laju * .7 - k * 2) * ombak * k * .6); } }
    P.needsUpdate = true; q.computeVertexNormals();
  };
}
