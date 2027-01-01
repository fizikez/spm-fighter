// FZCalc engine: evaluates an expression tree and formats the answer. No DOM here, so it can be tested on its own.
// A row is an array of items. An item is a token {t} or a template {k, s:[rows]}.
export const SYN = "Syntax ERROR", MATH = "Math ERROR";
const ralat = m => { throw Error(m); };
const kemas = (v, n = 14) => +v.toPrecision(n);
const sah = v => { if (typeof v !== "number" || !isFinite(v) || Math.abs(v) >= 1e100) ralat(MATH); return Math.abs(v) < 1e-99 ? 0 : v; };

// Values as printed in the SPM Physics formula sheet.
export const PEMALAR = { g: ["g", 9.81, "gravity, m s⁻²"], c: ["c", 3e8, "speed of light, m s⁻¹"], h: ["h", 6.63e-34, "Planck, J s"], qe: ["qₑ", 1.6e-19, "electron charge, C"], me: ["mₑ", 9.11e-31, "electron mass, kg"], u: ["u", 1.66e-27, "atomic mass unit, kg"], NA: ["Nᴀ", 6.02e23, "Avogadro, mol⁻¹"] };
export const TUKAR = [["km/h", "m/s", v => v / 3.6], ["m/s", "km/h", v => v * 3.6], ["°C", "K", v => v + 273], ["K", "°C", v => v - 273], ["cm²", "m²", v => v * 1e-4], ["m²", "cm²", v => v * 1e4], ["cm³", "m³", v => v * 1e-6], ["m³", "cm³", v => v * 1e6], ["h", "s", v => v * 3600], ["min", "s", v => v * 60], ["eV", "J", v => v * 1.6e-19], ["J", "eV", v => v / 1.6e-19], ["kWh", "J", v => v * 3.6e6], ["J", "kWh", v => v / 3.6e6], ["u", "kg", v => v * 1.66e-27], ["kg", "u", v => v / 1.66e-27]];
export const ENJIN = { m: 1e-3, "μ": 1e-6, n: 1e-9, p: 1e-12, f: 1e-15, k: 1e3, M: 1e6, G: 1e9, T: 1e12, P: 1e15, E: 1e18 };
export const PEMBOLEH = ["A", "B", "C", "D", "E", "F", "x", "y", "M"];

const sinD = d => { d %= 360; if (d < 0) return -sinD(-d); if (d > 180) return -sinD(d - 180); if (d > 90) d = 180 - d; return d === 0 ? 0 : d === 30 ? .5 : d === 90 ? 1 : Math.sin(d * Math.PI / 180); };
const PER = { D: 1, R: 180 / Math.PI, G: .9 };
const keDarjah = (v, u) => { const d = v * PER[u], b = Math.round(d); return Math.abs(d - b) < 1e-11 * Math.max(1, Math.abs(b)) ? b : d; };
const faktorial = n => { if (n < 0 || n > 69 || n !== Math.round(n)) ralat(MATH); let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const bulat = (...a) => a.forEach(n => { if (n !== Math.round(n) || Math.abs(n) >= 1e10) ralat(MATH); });
const fpb = (a, b) => { bulat(a, b); a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
function kuasa(a, n) {
  if (a === 0 && n <= 0) ralat(MATH);
  if (a < 0 && n !== Math.round(n)) { for (let q = 3; q < 100; q += 2) { const p = n * q; if (Math.abs(p - Math.round(p)) < 1e-11) return (Math.round(p) % 2 ? -1 : 1) * Math.pow(-a, n); } ralat(MATH); }
  return n === Math.round(n) ? Math.pow(a, n) : kemas(Math.pow(a, n));
}
const tambah = (a, b) => { const r = a + b; return Math.abs(r) < 5e-15 * Math.max(Math.abs(a), Math.abs(b)) ? 0 : r; };
const ANGKA = /^[0-9.]$/, TUTUP = new Set([")", ",", "=", "+", "−", "×", "÷", "nP", "nC", "neg", "!", "%", "°", "ᵒ", "ʳ", "ᵍ"]);
const mulaOperan = x => x && (x.k ? x.k !== "pow" && x.k !== "e10" : !TUTUP.has(x.t) && !/^(en|cv):/.test(x.t));

const FUNGSI = {
  "sin(": (a, v) => sinD(keDarjah(a, v.sudut)), "cos(": (a, v) => sinD(90 - keDarjah(a, v.sudut)),
  "tan(": (a, v) => { const d = keDarjah(a, v.sudut), c = sinD(90 - d); if (!c) ralat(MATH); return d % 180 === 45 ? 1 : d % 180 === 135 ? -1 : sinD(d) / c; },
  "asin(": (a, v) => Math.abs(a) > 1 ? ralat(MATH) : kemas(Math.asin(a) * 180 / Math.PI / PER[v.sudut]), "acos(": (a, v) => Math.abs(a) > 1 ? ralat(MATH) : kemas(Math.acos(a) * 180 / Math.PI / PER[v.sudut]), "atan(": (a, v) => kemas(Math.atan(a) * 180 / Math.PI / PER[v.sudut]),
  "sinh(": Math.sinh, "cosh(": Math.cosh, "tanh(": Math.tanh, "asinh(": Math.asinh, "acosh(": Math.acosh, "atanh(": Math.atanh,
  "log(": a => a > 0 ? Math.log10(a) : ralat(MATH), "ln(": a => a > 0 ? Math.log(a) : ralat(MATH),
  "Int(": Math.trunc, "Intg(": Math.floor, "Rnd(": (a, v) => bundar(a, v.papar)
};
const FUNGSI2 = {
  "GCD(": fpb, "LCM(": (a, b) => a && b ? Math.abs(a * b) / fpb(a, b) : 0,
  "RanInt(": (a, b) => { bulat(a, b); return a > b ? ralat(MATH) : a + Math.floor(Math.random() * (b - a + 1)); },
  "Pol(": (x, y, v) => { const r = Math.hypot(x, y); v.dua = [["r", r], ["θ", FUNGSI["atan("](0, v) + kemas(Math.atan2(y, x) * 180 / Math.PI / PER[v.sudut])]]; return r; },
  "Rec(": (r, t, v) => { const d = keDarjah(t, v.sudut), x = r * sinD(90 - d); v.dua = [["x", x], ["y", r * sinD(d)]]; return x; }
};

// env: {sudut:"D"|"R"|"G", papar, ans, v:{A..M}}
export function kira(row, env) {
  let p = 0; const lihat = () => row[p], ada = t => row[p]?.t === t && ++p;
  if (!row.length) ralat(SYN);
  const ungkapan = () => { let v = darab(); for (;;) { if (ada("+")) v = sah(tambah(v, darab())); else if (ada("−")) v = sah(tambah(v, -darab())); else return v; } };
  const darab = () => { let v = pilih(); for (;;) { if (ada("×")) v = sah(v * pilih()); else if (ada("÷")) { const b = pilih(); if (!b) ralat(MATH); v = sah(v / b); } else return v; } };
  const pilih = () => { let n = tersirat(); for (;;) { const P = ada("nP"), C = !P && ada("nC"); if (!P && !C) return n; const r = tersirat(); bulat(n, r); if (r < 0 || r > n) ralat(MATH); let h = 1; for (let i = 0; i < r; i++) h *= P ? n - i : (n - i) / (i + 1); n = sah(Math.round(h) < 1e15 ? Math.round(h) : h); } };
  const tersirat = () => { let v = awalan(); while (mulaOperan(lihat())) v = sah(v * akhiran()); return v; };
  const awalan = () => ada("neg") || ada("−") ? -awalan() : ada("+") ? awalan() : akhiran();
  const nombor = () => { let s = ""; while (row[p]?.t && ANGKA.test(row[p].t)) s += row[p++].t; if (!s || s === "." || s.split(".").length > 2) ralat(SYN); return +s; };
  const akhiran = () => {
    let v = asas();
    for (;;) {
      const x = lihat(); if (!x) return v;
      if (x.k === "pow") { p++; v = kuasa(v, kira(x.s[0], env)); } else if (x.k === "e10") { p++; const e = kira(x.s[0], env); v = e === Math.round(e) ? +`${v}e${e}` || v * 10 ** e : v * 10 ** e; }
      else if (ada("!")) v = faktorial(v); else if (ada("%")) v /= 100;
      else if (ada("ᵒ")) v /= PER[env.sudut]; else if (ada("ʳ")) v *= PER.R / PER[env.sudut]; else if (ada("ᵍ")) v *= .9 / PER[env.sudut];
      else if (ada("°")) { for (const b of [60, 3600]) { const q = p; if (!ANGKA.test(row[p]?.t || "")) break; const m = nombor(); if (!ada("°")) { p = q; break; } v += m / b; } }
      else if (x.t?.startsWith("en:")) { p++; v *= ENJIN[x.t.slice(3)]; } else if (x.t?.startsWith("cv:")) { p++; v = kemas(TUKAR[x.t.slice(3)][2](v)); } else return v;
      v = sah(v);
    }
  };
  const denganX = (r, x) => kira(r, { ...env, v: { ...env.v, x } });
  const asas = () => {
    const x = lihat(); if (!x) ralat(SYN);
    if (x.k) {
      p++; const n = i => kira(x.s[i], env);
      switch (x.k) {
        case "frac": { const a = n(0), b = n(1); return b ? sah(a / b) : ralat(MATH); }
        case "mix": { const w = n(0), a = n(1), b = n(2); return b ? sah(w < 0 ? w - a / b : w + a / b) : ralat(MATH); }
        case "sqrt": { const a = n(0); return a < 0 ? ralat(MATH) : Math.sqrt(a); } case "cbrt": return Math.cbrt(n(0));
        case "root": { const a = n(0), b = n(1); if (!a) ralat(MATH); const r = Math.round(Math.pow(Math.abs(b), 1 / a)); return b >= 0 && a > 0 && Math.pow(r, a) === b ? r : kuasa(b, 1 / a); }
        case "tenpow": { const e = n(0); return sah(e === Math.round(e) ? +`1e${e}` : 10 ** e); } case "epow": return sah(Math.exp(n(0)));
        case "logb": { const b = n(0), a = n(1); return a > 0 && b > 0 && b !== 1 ? kemas(Math.log(a) / Math.log(b)) : ralat(MATH); }
        case "abs": return Math.abs(n(0));
        case "int": return kamir(t => denganX(x.s[0], t), n(1), n(2)); case "dif": return beza(t => denganX(x.s[0], t), n(1));
        case "sum": { const a = n(1), b = n(2); bulat(a, b); if (a > b || b - a > 1e5) ralat(MATH); let r = 0; for (let i = a; i <= b; i++) r += denganX(x.s[0], i); return sah(r); }
      }
      ralat(SYN);
    }
    if (ANGKA.test(x.t)) return nombor();
    if (ada("(")) { const v = ungkapan(); if (!ada(")") && p < row.length) ralat(SYN); return v; }
    if (FUNGSI[x.t] || FUNGSI2[x.t]) { p++; const a = ungkapan(), f2 = FUNGSI2[x.t]; let b; if (f2) { if (!ada(",")) ralat(SYN); b = ungkapan(); } if (!ada(")") && p < row.length) ralat(SYN); return sah(f2 ? f2.length === 3 ? f2(a, b, env) : f2(a, b) : FUNGSI[x.t](a, env)); }
    p++;
    if (x.t === "π") return Math.PI; if (x.t === "e") return Math.E; if (x.t === "Ans") return env.ans; if (x.t === "Ran#") return Math.floor(Math.random() * 1000) / 1000;
    if (x.t.startsWith("k:")) return PEMALAR[x.t.slice(2)][1]; if (PEMBOLEH.includes(x.t)) return env.v[x.t] || 0;
    ralat(SYN);
  };
  const v = ungkapan(); if (p < row.length) ralat(SYN); return sah(v);
}
function kamir(f, a, b) {
  const S = (h, x, y, z) => h / 6 * (x + 4 * y + z); let bil = 0;
  const r = (a, fa, b, fb, m, fm, s, e, d) => { if (++bil > 60000) ralat("Time Out"); const l = (a + m) / 2, n = (m + b) / 2, fl = f(l), fn = f(n), kiri = S(m - a, fa, fl, fm), kanan = S(b - m, fm, fn, fb), q = kiri + kanan - s; return d <= 0 || (d < 40 && Math.abs(q) <= 15 * e) ? kiri + kanan + q / 15 : r(a, fa, m, fm, l, fl, kiri, e / 2, d - 1) + r(m, fm, b, fb, n, fn, kanan, e / 2, d - 1); };
  const fa = f(a), fb = f(b), m = (a + b) / 2, fm = f(m), s = S(b - a, fa, fm, fb), skala = Math.max(...[.1, .27, .5, .73, .9].map(k => Math.abs(f(a + (b - a) * k)))) * Math.abs(b - a);
  return kemas(r(a, fa, b, fb, m, fm, s, 1e-12 * skala || 1e-30, 44), 11);
}
function beza(f, x) {
  let h = .1 * Math.max(Math.abs(x), .1), A = [], baik = NaN, silap = Infinity;
  for (let i = 0; i < 12; i++, h /= 1.6) { let b; try { b = [(f(x + h) - f(x - h)) / 2 / h]; } catch { A = []; continue; } let k = 1; for (let j = 1; j <= A.length; j++) { k *= 2.56; b[j] = b[j - 1] + (b[j - 1] - A[j - 1]) / (k - 1); const e = Math.max(Math.abs(b[j] - b[j - 1]), Math.abs(b[j] - A[j - 1])); if (e < silap) { silap = e; baik = b[j]; } } A = b; }
  f(x); return isNaN(baik) ? ralat(MATH) : Math.abs(baik) < 1e-11 * Math.max(1, Math.abs(f(x))) ? 0 : kemas(baik, 10);
}
// Solves left = right for x, starting from x0.
export function selesai(row, env, x0) {
  const q = row.findIndex(i => i.t === "="), L = q < 0 ? row : row.slice(0, q), R = q < 0 ? [{ t: "0" }] : row.slice(q + 1);
  kiraBentuk(L, env); kiraBentuk(R, env);
  const f = x => { try { const e = { ...env, v: { ...env.v, x } }; return kira(L, e) - kira(R, e); } catch { return NaN; } };
  for (const m of [x0, x0 + 1, 1, -1, 10, -10, .1, 100, -100, 1e3, 1e-3, 1e5, 1e-6, 1e8, 1e-10, 1e-20, 1e15]) {
    let x = m;
    for (let i = 0; i < 80; i++) {
      const y = f(x); if (isNaN(y)) break; if (y === 0) return { x: kemas(x, 13), baki: 0 };
      const h = Math.max(Math.abs(x) * 1e-6, 1e-30 + (x ? 0 : 1e-6)), g = (f(x + h) - f(x - h)) / 2 / h; if (!g || isNaN(g)) break;
      let d = y / g, n = 0; while (n++ < 30 && !(Math.abs(f(x - d)) <= Math.abs(y))) d /= 2; x -= d; if (Math.abs(d) <= 1e-15 * Math.abs(x)) break;
    }
    const y = Math.abs(f(x)), d = .1 * Math.max(Math.abs(x), 1e-6), skala = Math.max(...[f(x + d), f(x - d)].map(v => isNaN(v) ? 0 : Math.abs(v)));
    if (y <= 1e-9 * skala) { const b = kemas(x, 11), z = Math.abs(f(b)) <= 1e-9 * skala ? b : x; return { x: Math.abs(z) < 1e-12 && Math.abs(x0) < 1e6 && Math.abs(f(0)) <= 1e-9 * Math.abs(f(1)) ? 0 : z, baki: 0 }; }
  }
  ralat("Can't Solve");
}
const kiraBentuk = (r, env) => { try { kira(r, { ...env, v: Object.fromEntries(PEMBOLEH.map(k => [k, env.v[k] || 1.37])) }); } catch (e) { if (e.message === SYN) throw e; } };
export const cari = (row, uji) => row.some(i => uji(i) || i.s?.some(r => cari(r, uji)));
export const pembolehDalam = row => PEMBOLEH.filter(v => cari(row, i => i.t === v));

/* ---------- output ---------- */
const buang0 = s => s.includes(".") ? s.replace(/\.?0+$/, "") : s;
const eksp = v => +v.toExponential(9).split("e")[1];
export function bundar(v, papar = "norm1") { const [j, n] = papar.split(":"); return j === "fix" ? +v.toFixed(n) : j === "sci" ? +v.toPrecision(+n || 10) : +v.toPrecision(10); }
// -> {m: mantissa text, e: power of ten or null}
export function perpuluhan(v, papar = "norm1") {
  const [j, n] = papar.split(":"); if (v === 0 && j !== "sci") return { m: j === "fix" ? (0).toFixed(n) : "0", e: null };
  const x = eksp(v); if (j === "sci") { const [m, e] = v.toExponential((+n || 10) - 1).split("e"); return { m, e: +e }; }
  if (j === "fix" && Math.abs(v) < 1e10) return { m: v.toFixed(Math.min(+n, Math.max(0, 9 - Math.max(0, x)))), e: null };
  if (x >= 10 || x < (papar === "norm1" ? -2 : -9)) { const [m, e] = v.toExponential(9).split("e"); return { m: buang0(m), e: +e }; }
  return { m: buang0(v.toFixed(Math.min(20, Math.max(0, 9 - x)))), e: null };
}
export function kejuruteraan(v, geser) { const e = v ? Math.floor(eksp(v) / 3) * 3 + geser * 3 : geser * 3; return { m: buang0((v / 10 ** e).toPrecision(10).replace(/e.*/, "")), e, sah: !v || (Math.abs(v / 10 ** e) < 1e10 && Math.abs(v / 10 ** e) >= 1e-9) }; }
export function pecahan(v, had = 9) {
  if (v === Math.round(v) || Math.abs(v) >= 1e9) return null; const a = Math.abs(v); let x = a, h = [0, 1], k = [1, 0];
  for (let i = 0; i < 24; i++) { const n = Math.floor(x); h = [h[1], n * h[1] + h[0]]; k = [k[1], n * k[1] + k[0]]; if (`${h[1]}${k[1]}`.length > had) return null; if (Math.abs(a - h[1] / k[1]) <= a * 1e-13) return k[1] === 1 ? null : [Math.sign(v) * h[1], k[1]]; x = 1 / (x - n); }
  return null;
}
// Exact form: {j:"frac",a,b} | {j:"akar",a,n,b} meaning a√n/b | {j:"pi",a,b} meaning aπ/b
export function tepat(v, row) {
  if (!v || Math.abs(v) >= 1e9 || Math.abs(v) < 1e-9) return null; const f = pecahan(v); if (f) return { j: "frac", a: f[0], b: f[1] }; if (v === Math.round(v)) return null;
  if (cari(row, i => i.t === "π" || /^a(sin|cos|tan)\($/.test(i.t || ""))) { const q = v / Math.PI, r = Math.round(q), g = Math.abs(q - r) < 1e-12 * Math.abs(q) ? [r, 1] : pecahan(q, 6); if (g) return { j: "pi", a: g[0], b: g[1] }; }
  if (cari(row, i => i.k === "sqrt" || i.k === "pow" || /^(sin|cos|tan)\($/.test(i.t || ""))) {
    const q = v * v, r = Math.round(q), g = Math.abs(q - r) < 1e-12 * q ? [r, 1] : pecahan(q, 7); if (!g || g[0] * g[1] > 1e6) return null;
    let n = g[0] * g[1], a = 1; for (let d = 2; d * d <= n; d++) while (n % (d * d) === 0) { n /= d * d; a *= d; } const t = fpb(a, g[1]); return n === 1 ? null : { j: "akar", a: Math.sign(v) * a / t, n, b: g[1] / t };
  }
  return null;
}
export function dms(v) { const t = Math.abs(v); let d = Math.floor(t + 1e-10), m = Math.floor((t - d) * 60 + 1e-8), s = Math.abs(+(((t - d) * 60 - m) * 60).toFixed(2)); if (s >= 60) { s = 0; m++; } if (m >= 60) { m = 0; d++; } return `${v < 0 ? "−" : ""}${d}°${m}′${s}″`; }
export function faktor(v) { if (v !== Math.round(v) || v < 2 || v >= 1e10) return null; const r = []; for (let d = 2; d * d <= v; d++) { let n = 0; while (v % d === 0) { v /= d; n++; } if (n) r.push([d, n]); } if (v > 1) r.push([v, 1]); return r; }
