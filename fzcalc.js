// FZCalc: the pop-up scientific calculator. Key entry, natural display and menus; the maths is in fzkira.js.
import { kira, selesai, pembolehDalam, cari, perpuluhan, kejuruteraan, tepat, dms, faktor, PEMALAR, TUKAR, ENJIN, SYN } from "./fzkira.js?v=6";

const CSS = `#fz{--bd:#2a0e12;--bd2:#120508;--tepi:#d0573f;--nm:#ffd9c9;--f:#43191e;--ft:#ffece5;--d:#1d1b22;--sk:#f0d9b8;--skt:#2a0e08;--s:#ffc35c;--a:#8fd0ff;--hf:32px;--hd:40px;--lcd:100px;
position:fixed;z-index:6;left:50%;bottom:0;width:min(430px,100vw);max-height:100vh;max-height:100dvh;display:flex;flex-direction:column;gap:8px;translate:-50% 0;color:var(--nm);font-family:var(--teks);user-select:none;-webkit-user-select:none;transition:transform .28s cubic-bezier(.2,.8,.3,1),opacity .2s,visibility .28s}
#fz.sorok{transform:translateY(105%);opacity:0;visibility:hidden;pointer-events:none}
#fz *{box-sizing:border-box}
#fzSoal{flex:0 1 auto;min-height:44px;overflow-y:auto;margin:0 8px;padding:9px 13px;border:1px solid var(--tepi);border-radius:10px;background:rgba(18,5,8,.94);color:#fff;font-size:17px;line-height:1.3;font-weight:600;box-shadow:0 8px 26px rgba(0,0,0,.5)}
#fzSoal small{display:block;font-size:14px;font-weight:400;font-style:italic;color:#ffd9c9;margin-top:3px}
#fzBadan{flex:none;padding:9px 12px calc(10px + env(safe-area-inset-bottom));border:1px solid var(--tepi);border-bottom:0;border-radius:16px 16px 0 0;background:linear-gradient(170deg,var(--bd),var(--bd2));box-shadow:0 -10px 40px rgba(0,0,0,.6)}
#fz .kpl{display:flex;align-items:center;gap:10px;margin-bottom:7px}#fz .kpl b{font:400 27px/1 "Pirata One",serif;letter-spacing:.03em}#fz .kpl img{height:23px;width:auto;margin-right:auto}
#fz button{width:100%;height:var(--hf);padding:0;border:1px solid rgba(0,0,0,.5);border-radius:7px;background:var(--f);color:var(--ft);font:600 14px/1 var(--teks);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 2px 0 rgba(0,0,0,.5);touch-action:manipulation}
#fz button:active{transform:translateY(2px);box-shadow:none;filter:brightness(1.5)}#fz button:focus-visible{outline:2px solid var(--s);outline-offset:1px}#fz button sup,#fz button sub{font-size:.7em;line-height:0}
#fz .kpl button{width:auto;height:32px;padding:0 13px;font-size:14px}
#fzLcd{height:var(--lcd);margin-bottom:6px;padding:4px 10px 5px;border-radius:8px;background:linear-gradient(180deg,var(--sk),#d3bd9b);color:var(--skt);box-shadow:inset 0 2px 8px rgba(0,0,0,.45);position:relative;display:flex;flex-direction:column;overflow:hidden}
#fzTanda{position:absolute;right:10px;top:4px;height:13px;display:flex;gap:8px;font:700 11px/13px var(--teks)}#fzTanda i{font-style:normal;padding:0 3px;border-radius:2px}#fzTanda i.h{background:var(--skt);color:var(--sk)}
#fzUng{flex:1;min-height:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;display:flex;align-items:center;font:400 21px/1.12 "Times New Roman",Times,serif;white-space:nowrap}#fzUng::-webkit-scrollbar{display:none}#fzUng>.r{transform-origin:0 50%}
#fzJwp{flex:none;min-height:30px;display:flex;justify-content:flex-end;align-items:center;font:400 27px/1.05 "Times New Roman",Times,serif;white-space:nowrap}#fzJwp:empty{min-height:0}#fzLcd.tindih #fzJwp{position:absolute;right:10px;bottom:5px}#fzJwp.kecil{font-size:20px}#fzJwp .r.f{font-size:.72em}
#fz .r{display:inline-flex;align-items:center}#fz .op{padding:0 .16em}#fz .kos{width:.62em;height:.86em;border:1px dashed;opacity:.65;margin:0 1px}
#fz .f{display:inline-flex;flex-direction:column;align-items:center;margin:0 2px;font-size:.88em}#fz .f>.r:first-child{border-bottom:1.5px solid;padding:0 3px 1px;align-self:stretch;justify-content:center}#fz .f>.r:last-child{padding:1px 3px 0}
#fz .p{align-self:flex-start;font-size:.66em;margin-top:-.12em}#fz .b{align-self:flex-end;font-size:.62em}#fz .ak{display:inline-flex;align-items:stretch}#fz .ak svg{width:.55em;height:auto;overflow:visible}#fz .ak>.r{border-top:1.5px solid;padding:1px 2px 0}#fz .ak>.p{margin-right:-.4em}
#fz .ab{border-left:1.5px solid;border-right:1.5px solid;padding:0 3px;margin:0 2px}#fz .had{display:inline-flex;flex-direction:column;align-items:center;font-size:.6em;line-height:1.05}#fz .had b{font:400 2em/.9 "Times New Roman",serif}#fz .tg{transform:scaleY(1.75)}
#fz .kur{width:0;height:1.05em;border-left:2px solid #b3261e;margin:0 -1px;animation:fzk 1s steps(1) infinite}@keyframes fzk{50%{opacity:0}}
#fz .snr{flex:1;display:grid;grid-template-rows:repeat(4,1fr);gap:1px}#fz #fzLcd .snr button{height:auto;background:none;border:0;box-shadow:none;color:inherit;text-align:left;font:600 14px/1.1 var(--teks);padding:0 2px;border-radius:3px}#fz #fzLcd .snr button:hover{background:rgba(42,14,8,.16)}
#fz .br{display:grid;gap:3px 6px;margin-bottom:3px}#fz .b6{grid-template-columns:repeat(6,1fr)}#fz .b5{grid-template-columns:repeat(5,1fr);gap:2px 7px;margin:0}
#fz .k small{display:flex;justify-content:space-between;height:12px;padding:0 2px;font:600 10.5px/12px var(--teks);letter-spacing:-.02em;color:var(--s);white-space:nowrap}#fz .k small em{font-style:normal;color:var(--a)}#fz .k small sup{font-size:.8em;line-height:0}
#fz .b5 button{height:var(--hd);font-size:20px;background:var(--d);color:#fff}#fz .b5 .kc{font-size:15px}#fz .b5 .pd{font-size:15px;background:#8c2338}#fz .b5 .sm{background:#e0922a;color:#1b0b00}
#fz .sh{background:var(--s);color:#1b1305}#fz .al{background:var(--a);color:#06141f}#fz.S .sh,#fz.A .al{outline:3px solid #fff;outline-offset:0}#fz.S .k small em,#fz.A .k small span{opacity:.25}
#fz .dp{grid-column:3/5;grid-row:1/3;margin:10px 4px 0;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr);border-radius:16px;background:var(--f);border:1px solid var(--tepi);overflow:hidden}#fz .dp button{height:auto;background:none;border:0;box-shadow:none;border-radius:0;font-size:13px}
#fz .dp button:nth-child(1){grid-area:1/1/2/4}#fz .dp button:nth-child(2){grid-area:2/1/3/2}#fz .dp button:nth-child(3){grid-area:2/3/3/4}#fz .dp button:nth-child(4){grid-area:3/1/4/4}
#fzBtn{justify-self:start;align-self:flex-start;flex:none;display:flex;gap:8px;align-items:center;min-height:44px;padding:4px 14px;margin:6px 0;border-color:#d0573f;font-size:15px}#fzBtn:disabled{opacity:.45;cursor:default}#fzBtn svg{width:18px;height:20px;fill:none;stroke:#ffc35c;stroke-width:2;stroke-linecap:round}#panel.aksi #fzBtn{display:none}@media(max-height:760px){#panel #fzBtn{min-height:40px;margin:2px 0}}
#hud>#fzBtn{position:fixed;left:max(14px,env(safe-area-inset-left));bottom:14px;margin:0;background:rgba(18,5,8,.88)}#hud:has(#panel[hidden])>#fzBtn,#hud:has(#panel.aksi)>#fzBtn{display:none}
@media(max-height:860px){#fz{--hf:29px;--hd:37px;--lcd:94px}}@media(max-height:740px){#fz{--hf:25px;--hd:32px;--lcd:86px}}@media(max-height:640px){#fz{--hf:20.5px;--hd:26px;--lcd:72px}#fzBadan{padding-top:6px}#fzSoal{font-size:15px;padding:6px 12px}}@media(max-height:580px) and (max-width:599px){#fz{--hf:20px;--hd:25px;--lcd:64px;gap:4px}#fz .k small{height:11px;line-height:11px}}
@media (min-width:900px) and (min-height:501px) and (min-aspect-ratio:11/10){#fz{left:auto;right:calc(var(--lajur) + 16px);bottom:14px;width:390px;max-height:calc(100dvh - 24px);translate:none}#fzBadan{border-bottom:1px solid var(--tepi);border-radius:16px}#fz.sorok{transform:translateY(40px) scale(.96)}#fzSoal{margin:0}#panel.aksi #fzBtn{display:flex}}
@media(max-height:500px) and (min-width:600px){#fz{--hf:23px;--hd:40px;--lcd:74px;width:min(860px,100vw - 16px)}#fzBadan{display:grid;grid-template-columns:1.15fr 1fr;gap:0 16px;padding:7px 14px 9px}#fzKiri{grid-column:1}#fzKanan{grid-column:2;align-self:end}#fzSoal{min-height:0;max-height:62px;padding:5px 13px;font-size:15px}#fzSoal small{font-size:13px;margin:0}#fz{gap:4px}}
@media(max-height:350px) and (min-width:600px){#fz{--hf:21px;--hd:34px;--lcd:68px}#fzSoal{max-height:32px}}
@media (min-width:900px) and (min-height:761px) and (max-height:860px) and (min-aspect-ratio:11/10){#panel .jawab button{padding-block:6px;min-height:50px}#panel .jawab,#panel.aksi .jawab{gap:6px}#panel #fzBtn{min-height:40px;margin:3px 0 0}#panel #soalan,#panel.aksi #soalan{margin-bottom:12px}}
@media(prefers-reduced-motion:reduce){#fz{transition:none}#fz .kur{animation:none}}`;

// label, [shift label, shift action], [alpha label, alpha action], action, class, spoken name
const K = (l, a, s, al, c = "", n = "") => ({ l, a, s, al, c, n });
const ATAS = [K("SHIFT", "shift", 0, 0, "sh"), K("ALPHA", "alpha", 0, 0, "al"), "dp", K("MENU", "menu", ["SETUP", "setup"]), K("ON", "ac"), K("OPTN", "optn"), K("CALC", "calc", ["SOLVE", "solve"], ["=", "t:="]), K("∫dx", "p:int", ["d/dx", "p:dif"], 0, "", "integral"), K("x", "t:x", ["Σ", "p:sum"])];
const TENGAH = [K("<sup>a</sup>/<sub>b</sub>", "frac", ["a b/c", "p:mix"], 0, "", "fraction"), K("√", "p:sqrt", ["³√", "p:cbrt"], 0, "", "square root"), K("x²", "pow:2", ["x³", "pow:3"], 0, "", "squared"), K("xⁿ", "q:pow", ["ⁿ√", "p:root"], 0, "", "power"), K("logₐb", "p:logb", ["10ˣ", "p:tenpow"], 0, "", "log base"), K("ln", "t:ln(", ["eˣ", "p:epow"]),
  K("(−)", "t:neg", ["log", "t:log("], ["A", "v:A"], "", "negative"), K("°′″", "dms", ["FACT", "fact"], ["B", "v:B"], "", "degrees minutes seconds"), K("x⁻¹", "pow:-1", ["x!", "q:!"], ["C", "v:C"], "", "inverse"), K("sin", "t:sin(", ["sin⁻¹", "t:asin("], ["D", "v:D"]), K("cos", "t:cos(", ["cos⁻¹", "t:acos("], ["E", "v:E"]), K("tan", "t:tan(", ["tan⁻¹", "t:atan("], ["F", "v:F"]),
  K("STO", "sto", ["RECALL", "rcl"]), K("ENG", "eng:-1", ["←", "eng:1"]), K("(", "t:(", ["Abs", "p:abs"]), K(")", "t:)", [",", "t:,"], ["x", "v:x"]), K("S⇔D", "sd", ["a b/c", "abc"], ["y", "v:y"], "", "fraction or decimal"), K("M+", "m+", ["M−", "m-"], ["M", "v:M"])];
const BAWAH = [K("7", "t:7", ["CONST", "const"]), K("8", "t:8", ["CONV", "conv"]), K("9", "t:9", ["RESET", "reset"]), K("DEL", "del", ["INS", "ins"], 0, "pd"), K("AC", "ac", ["OFF", "off"], 0, "pd"), K("4", "t:4"), K("5", "t:5"), K("6", "t:6"), K("×", "q:×", ["nPr", "q:nP"], ["GCD", "t:GCD("]), K("÷", "q:÷", ["nCr", "q:nC"], ["LCM", "t:LCM("]),
  K("1", "t:1"), K("2", "t:2"), K("3", "t:3"), K("+", "q:+", ["Pol", "t:Pol("], ["Int", "t:Int("]), K("−", "q:−", ["Rec", "t:Rec("], ["Intg", "t:Intg("]), K("0", "t:0", ["Rnd", "t:Rnd("]), K(".", "t:.", ["Ran#", "t:Ran#"], ["RanInt", "t:RanInt("]), K("×10ˣ", "q:e10", ["π", "t:π"], ["e", "t:e"], "kc"), K("Ans", "t:Ans", ["%", "q:%"], 0, "kc"), K("=", "sama", ["≈", "anggar"], 0, "sm")];
const SLOT = { frac: 2, mix: 3, sqrt: 1, cbrt: 1, root: 2, pow: 1, e10: 1, tenpow: 1, epow: 1, logb: 2, abs: 1, int: 3, dif: 2, sum: 3 };
// Slot order from top to bottom, for the up and down keys.
const TEGAK = { frac: [0, 1], mix: [1, 2], int: [2, 0, 1], sum: [2, 0, 1], root: [0, 1], logb: [1, 0] };
const TEKS = { neg: "−", "asin(": "sin<sup>−1</sup>(", "acos(": "cos<sup>−1</sup>(", "atan(": "tan<sup>−1</sup>(", "asinh(": "sinh<sup>−1</sup>(", "acosh(": "cosh<sup>−1</sup>(", "atanh(": "tanh<sup>−1</sup>(", nP: '<span class="op">P</span>', nC: '<span class="op">C</span>', x: "<i>x</i>", y: "<i>y</i>", e: "<i>e</i>", "ᵒ": "°", "RanInt(": "RanInt#(" };
for (const o of ["+", "−", "×", "÷", "="]) TEKS[o] = `<span class="op">${o}</span>`;
const kos = n => Array.from({ length: n }, () => []);
const akar = '<svg viewBox="0 0 10 20" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.5"><path vector-effect="non-scaling-stroke" d="M0 12l2.5-1.5L6 20 10 0"/></svg>';

export function buatFZ({ panel, soalan, butang }) {
  const gaya = document.createElement("style"); gaya.textContent = CSS; document.head.append(gaya);
  const papan = (x, kelas) => `<div class="br ${kelas}">${x.map(k => k === "dp" ? '<div class="dp"><button type="button" data-k="atas" aria-label="Up">▲</button><button type="button" data-k="kiri" aria-label="Left">◀</button><button type="button" data-k="kanan" aria-label="Right">▶</button><button type="button" data-k="bawah" aria-label="Down">▼</button></div>' : `<div class="k"><small aria-hidden="true"><span>${k.s ? k.s[0] : ""}</span><em>${k.al ? k.al[0] : ""}</em></small><button type="button" class="${k.c}" data-k="${k.a}"${k.s ? ` data-s="${k.s[1]}"` : ""}${k.al ? ` data-a="${k.al[1]}"` : ""}${k.n ? ` aria-label="${k.n}"` : ""}>${k.l}</button></div>`).join("")}</div>`;
  const E = document.createElement("section"); E.id = "fz"; E.className = "sorok"; E.setAttribute("aria-label", "FZCalc calculator"); E.inert = true;
  E.innerHTML = `<div id="fzSoal" lang="ms"></div><div id="fzBadan"><div id="fzKiri"><div class="kpl"><b>FZCalc</b><img src="logo.png" alt="Fizik EZ" width="560" height="163"><button type="button" data-k="off">Hide ▾</button></div><div id="fzLcd"><div id="fzTanda"></div><div id="fzUng"></div><div id="fzJwp" aria-live="polite"></div></div>${papan(ATAS, "b6")}${papan(TENGAH, "b6")}</div><div id="fzKanan">${papan(BAWAH, "b5")}</div></div>`;
  document.body.append(E);
  const $ = i => E.querySelector("#" + i), lcd = $("fzLcd"), asalLcd = [...lcd.children];

  const S = { mod: "sunting", row: [], cur: null, tindan: [], ans: 0, v: {}, sudut: "D", papar: "norm1", dahulu: "tepat", hist: [], ih: -1, hasil: null, ralat: "", senarai: null, tanya: null, sifat: "", ins: false, tunggu: null };
  const env = () => ({ sudut: S.sudut, papar: S.papar, ans: S.ans, v: { ...S.v } });
  const baru = (row = [], i = row.length) => { S.row = row; S.cur = { row, i }; S.tindan = []; S.hasil = null; S.mod = "sunting"; S.ralat = ""; };
  baru();

  /* ---------- drawing ---------- */
  const tinggi = r => r.some(x => ["frac", "mix", "int", "sum", "dif"].includes(x.k));
  function lukis(row, kursor) {
    const K0 = kursor && S.cur.row === row, kur = '<span class="kur"></span>'; if (!row.length) return `<span class="r">${K0 ? kur : ""}<span class="kos"></span></span>`;
    const tg = new Set(), buka = []; row.forEach((x, i) => { if (/\($/.test(x.t || "")) buka.push(i); else if (x.t === ")" && buka.length) { const j = buka.pop(); if (tinggi(row.slice(j + 1, i))) tg.add(j).add(i); } });
    let d = 0, h = ""; const L = r => lukis(r, kursor);
    row.forEach((x, i) => {
      if (K0 && S.cur.i === i) h += kur; if (x.t !== "°" && !/^[0-9.]$/.test(x.t || "")) d = 0;
      if (x.t) {
        let t = x.t === "°" ? "°′″"[Math.min(2, d++)] : x.t.startsWith("k:") ? PEMALAR[x.t.slice(2)][0] : x.t.startsWith("en:") ? x.t.slice(3) : x.t.startsWith("cv:") ? `<small style="font:600 .62em var(--teks)">${TUKAR[x.t.slice(3)].slice(0, 2).join("▸")}</small>` : TEKS[x.t] || x.t;
        if (tg.has(i)) t = `${t.replace(/\($/, "")}<span class="tg">${x.t === ")" ? ")" : "("}</span>`.replace(/^\)/, ""); h += `<span>${t}</span>`; return;
      }
      const s = x.s, a = { frac: () => `<span class="f">${L(s[0])}${L(s[1])}</span>`, mix: () => `${L(s[0])}<span class="f">${L(s[1])}${L(s[2])}</span>`, sqrt: () => `<span class="ak">${akar}${L(s[0])}</span>`, cbrt: () => `<span class="ak"><span class="r p">3</span>${akar}${L(s[0])}</span>`, root: () => `<span class="ak"><span class="p">${L(s[0])}</span>${akar}${L(s[1])}</span>`, pow: () => `<span class="p">${L(s[0])}</span>`, e10: () => `<span>×10</span><span class="p">${L(s[0])}</span>`, tenpow: () => `<span>10</span><span class="p">${L(s[0])}</span>`, epow: () => `<i>e</i><span class="p">${L(s[0])}</span>`, logb: () => `<span>log</span><span class="b">${L(s[0])}</span><span>(</span>${L(s[1])}<span>)</span>`, abs: () => `<span class="ab">${L(s[0])}</span>`, int: () => `<span class="had">${L(s[2])}<b>∫</b>${L(s[1])}</span>${L(s[0])}<span>d<i>x</i></span>`, sum: () => `<span class="had">${L(s[2])}<b>Σ</b><span class="r"><i>x</i>=${L(s[1])}</span></span><span>(</span>${L(s[0])}<span>)</span>`, dif: () => `<span class="f"><span class="r">d</span><span class="r">d<i>x</i></span></span><span>(</span>${L(s[0])}<span>)</span><span class="b"><span class="r"><i>x</i>=${L(s[1])}</span></span>` }[x.k];
      h += a();
    });
    return `<span class="r">${h}${K0 && S.cur.i === row.length ? kur : ""}</span>`;
  }
  const tolak = s => String(s).replace("-", "−"), angka = ({ m, e }) => `<span>${tolak(m)}${e === null ? "" : `×10<sup style="font-size:.66em">${tolak(e)}</sup>`}</span>`;
  const pec = (a, b) => `${a < 0 || Object.is(a, -0) ? "−" : ""}<span class="f"><span class="r">${String(a).replace("-", "")}</span><span class="r">${b}</span></span>`;
  function htmlHasil() {
    const H = S.hasil; if (!H) return ""; if (H.teks) return `<span>${H.teks}</span>`; const t = H.tepat, v = H.v;
    if (H.cara === "eng") return angka(kejuruteraan(v, H.geser)); if (H.cara === "dms") return dms(v);
    if (H.cara === "fakt") return faktor(v).map(([p, n]) => p + (n > 1 ? `<sup style="font-size:.66em">${n}</sup>` : "")).join("×");
    if (H.cara === "campur") { const a = Math.abs(t.a), w = Math.floor(a / t.b); return `<span class="r f2">${v < 0 ? "−" : ""}${w}${pec(a % t.b, t.b)}</span>`; }
    if (H.cara === "tepat" && t) { if (t.j === "frac") return pec(t.a, t.b); const n = Math.abs(t.a), atas = t.j === "pi" ? `${n === 1 ? "" : n}π` : `${n === 1 ? "" : n}<span class="ak">${akar}<span class="r">${t.n}</span></span>`, m = t.a < 0 ? "−" : ""; return t.b === 1 ? `<span class="r">${m}${atas}</span>` : `${m}<span class="f"><span class="r">${atas}</span><span class="r">${t.b}</span></span>`; }
    return angka(perpuluhan(v, S.papar));
  }
  function papar() {
    E.classList.toggle("S", S.sifat === "s"); E.classList.toggle("A", S.sifat === "a" || S.tunggu === "sto" || S.tunggu === "rcl");
    if (S.mod === "senarai") {
      const q = S.senarai, h = q.isi.slice(q.h * 4, q.h * 4 + 4), d = document.createElement("div"); d.className = "snr";
      h.forEach((x, i) => { const b = document.createElement("button"); b.type = "button"; b.dataset.i = i; b.innerHTML = `${i + 1}: ${x[0]}`; d.append(b); });
      lcd.replaceChildren(d); if (q.isi.length > 4) { const t = document.createElement("div"); t.style.cssText = "font:700 11px/13px var(--teks);text-align:right"; t.textContent = `▲▼ ${q.h + 1}/${Math.ceil(q.isi.length / 4)}`; lcd.append(t); } return;
    }
    if (lcd.firstChild !== asalLcd[0]) lcd.replaceChildren(...asalLcd);
    const [tanda, ung, jwp] = asalLcd, n = S.papar.split(":");
    tanda.innerHTML = [S.sifat === "s" && '<i class="h">S</i>', (S.sifat === "a") && '<i class="h">A</i>', S.tunggu && `<i class="h">${S.tunggu === "sto" ? "STO" : S.tunggu === "rcl" ? "RECALL" : S.tunggu}</i>`, S.v.M && "<i>M</i>", `<i>${S.sudut}</i>`, "<i>Math</i>", n[1] && `<i>${n[0].toUpperCase()} ${n[1]}</i>`, S.ins && "<i>INS</i>", S.ralat && '<i class="h">AC or ◀ ▶</i>'].filter(Boolean).join("");
    if (S.ralat) { ung.innerHTML = `<span>${S.ralat}</span>`; jwp.innerHTML = ""; return; }
    const T = S.tanya; ung.innerHTML = (T && S.mod === "sunting" ? `<span><i>${T.nama[T.i]}</i>${T.akhir && T.i === T.nama.length - 1 ? " start" : ""} =&nbsp;</span>` : "") + (S.mod === "hasil" ? (S.row.length ? lukis(S.row) : "") : S.row.length ? lukis(S.row, true) : '<span class="kur"></span>');
    jwp.innerHTML = S.mod === "hasil" ? htmlHasil() : T ? angka(perpuluhan(S.v[T.nama[T.i]] || 0, S.papar)) : ""; jwp.className = jwp.textContent.length > 22 ? "kecil" : "";
    const r = ung.querySelector(".r"); lcd.classList.remove("tindih"); if (r && jwp.firstChild && S.mod === "hasil") { const l = [...jwp.children].reduce((a, b) => a + b.getBoundingClientRect().width, 8); r.style.zoom = 1; if (r.getBoundingClientRect().width + l + 24 < ung.clientWidth) lcd.classList.add("tindih"); }
    if (r) { r.style.zoom = 1; const z = (ung.clientHeight - 1) / r.offsetHeight; if (z < 1) r.style.zoom = Math.max(.5, z); }
    const c = ung.querySelector(".kur"); if (c) { const a = c.getBoundingClientRect(), b = ung.getBoundingClientRect(); if (a.right > b.right - 12) ung.scrollLeft += a.right - b.right + 40; else if (a.left < b.left + 4) ung.scrollLeft -= b.left - a.left + 40; } else ung.scrollLeft = 0;
  }

  /* ---------- editing ---------- */
  const c = () => S.cur, masukSlot = (i, s, hujung) => { S.tindan.push({ row: c().row, i, s }); const r = c().row[i].s[s]; S.cur = { row: r, i: hujung ? r.length : 0 }; }, keluar = lepas => { const t = S.tindan.pop(); S.cur = { row: t.row, i: t.i + (lepas ? 1 : 0) }; return t; };
  // A new key after an answer starts a new sum, or carries on from Ans when it needs something before it.
  const sedia = sambung => { if (S.mod === "hasil" || S.ralat) baru(sambung && S.hasil && !S.ralat ? [{ t: "Ans" }] : []); };
  const isi = () => { let n = 0; const f = r => r.forEach(x => { n++; x.s?.forEach(f); }); f(S.row); return n; };
  const letak = x => { if (isi() > 150) return false; c().row.splice(c().i++, 0, x); return true; };
  const akhirOperan = (r, i) => { // start of the operand that ends just before i
    let j = i; const pasca = x => x && (x.k === "pow" || x.k === "e10" || ["!", "%", "°"].includes(x.t) || x.t?.startsWith("en:")); while (pasca(r[j - 1])) j--;
    const x = r[j - 1]; if (!x) return i; if (/^[0-9.]$/.test(x.t || "")) { while (/^[0-9.]$/.test(r[j - 1]?.t || "")) j--; return j; }
    if (x.t === ")") { let d = 0; while (j > 0) { const t = r[--j].t || ""; if (t === ")") d++; else if (/\($/.test(t) && !--d) return j; } return i; }
    return x.k || ["π", "e", "Ans", "Ran#", ...Object.keys({ A: 1, B: 1, C: 1, D: 1, E: 1, F: 1, x: 1, y: 1, M: 1 })].includes(x.t) || x.t?.startsWith("k:") ? j - 1 : i;
  };
  function templat(k, ambilKiri) {
    const r = c().row, i = c().i, x = { k, s: kos(SLOT[k]) };
    if (ambilKiri) { const j = akhirOperan(r, i); if (j < i) { x.s[0] = r.splice(j, i - j); S.cur.i = j; if (letak(x)) masukSlot(j, 1); return; } }
    else if (S.ins && k !== "e10") { S.ins = false; let j = i; while (r[j] && !["+", "−", "×", "÷", ")", ",", "="].includes(r[j].t)) j++; x.s[0] = r.splice(i, j - i); }
    if (letak(x)) masukSlot(S.cur.i - 1, 0);
  }
  function padam() {
    if (S.mod === "hasil" || S.ralat) { const r = S.row; return baru(r); } const { row, i } = c();
    if (!i) { if (!S.tindan.length) return; const t = S.tindan.at(-1), x = t.row[t.i], semua = x.s.flat(), sblm = x.s.slice(0, t.s).flat().length; keluar(); c().row.splice(t.i, 1, ...semua); S.cur.i = t.i + sblm; return; }
    const x = row[i - 1]; if (!x.k || x.tetap || x.s.every(s => !s.length)) { row.splice(i - 1, 1); S.cur.i--; } else masukSlot(i - 1, x.s.length - 1, true);
  }
  function gerak(k) {
    if (S.mod === "senarai") { const q = S.senarai, n = Math.ceil(q.isi.length / 4); if (k === "atas" || k === "bawah") q.h = (q.h + (k === "atas" ? n - 1 : 1)) % n; return; }
    if (S.ralat) { const p = S.semula; S.ralat = ""; S.mod = "sunting"; if (p) Object.assign(S, p); return; }
    if (S.mod === "hasil" && (k === "kiri" || k === "kanan")) { if (S.hasil.teks && !S.row.length) return baru(); return baru(S.row, k === "kiri" ? S.row.length : 0); }
    if (k === "atas" || k === "bawah") {
      if (S.mod === "sunting") for (let n = S.tindan.length - 1; n >= 0; n--) { const t = S.tindan[n], o = TEGAK[t.row[t.i].k], j = o ? o.indexOf(t.s) + (k === "atas" ? -1 : 1) : -1; if (o && o.includes(t.s) && o[j] !== undefined) { S.tindan.length = n; S.cur = { row: t.row, i: t.i }; masukSlot(t.i, o[j], true); return; } }
      if (S.tanya) return; const n = S.hist.length; if (!n) return; if (k === "atas") S.ih = S.ih < 0 ? n - (S.mod === "hasil" && n > 1 ? 2 : 1) : Math.max(0, S.ih - 1); else if (S.ih < 0) return; else S.ih = Math.min(n - 1, S.ih + 1);
      const ih = S.ih; baru(JSON.parse(S.hist[ih])); S.ih = ih; return;
    }
    const { row, i } = c();
    if (k === "kanan") { if (i < row.length) { row[i].k && !row[i].tetap ? masukSlot(i, 0) : S.cur.i++; } else if (S.tindan.length) { const t = S.tindan.at(-1), x = t.row[t.i]; keluar(true); if (t.s + 1 < x.s.length) masukSlot(t.i, t.s + 1); } else S.cur.i = 0; }
    else if (i) { const x = row[i - 1]; x.k && !x.tetap ? masukSlot(i - 1, x.s.length - 1, true) : S.cur.i--; } else if (S.tindan.length) { const t = S.tindan.at(-1); keluar(); if (t.s) masukSlot(t.i, t.s - 1, true); } else S.cur.i = row.length;
  }

  /* ---------- answers ---------- */
  const cuba = f => { const p = { row: S.row, cur: S.cur, tindan: S.tindan }; try { return f(); } catch (e) { S.semula = p; S.ralat = [SYN, "Math ERROR", "Can't Solve", "Time Out"].includes(e.message) ? e.message : e instanceof RangeError ? "Stack ERROR" : SYN; S.mod = "hasil"; return undefined; } };
  const simpanHist = () => { const j = JSON.stringify(S.row); if (S.hist.at(-1) !== j) S.hist.push(j); if (S.hist.length > 30) S.hist.shift(); S.ih = -1; };
  function tunjukHasil(v, cara) { const t = S.papar.startsWith("norm") || cara === "tepat" ? tepat(v, S.row) : null; S.hasil = { v, tepat: t, cara: cara || (S.dahulu === "tepat" && t ? "tepat" : "perpuluhan") }; S.ans = v; S.mod = "hasil"; }
  function nilai() { const e = env(), q = S.row.findIndex(x => x.t === "="), v = kira(q < 0 ? S.row : S.row.slice(q + 1), e); return [+v.toPrecision(14), e.dua]; }
  function sama(cara) {
    if (S.mod === "hasil" && !S.ralat && !S.hasil?.v && S.hasil?.teks) return; if (!S.row.length) return;
    cuba(() => { const [v, dua] = nilai(); simpanHist(); tunjukHasil(v, cara); if (dua) { S.v.x = dua[0][1]; S.v.y = dua[1][1]; S.hasil.teks = dua.map(([n, x]) => `${n}=${angka(perpuluhan(x, S.papar))}`).join(", "); } });
  }
  // CALC and SOLVE ask for each variable in turn.
  function mulaTanya(nama, akhir, tamat) { const asal = S.row; S.tanya = { nama, i: 0, akhir, tamat: () => { S.tanya = null; baru(asal); tamat(); } , asal }; baru(); S.tanya && papar(); }
  function jawabTanya() { const T = S.tanya; if (S.row.length) { const v = cuba(() => nilai()[0]); if (v === undefined) return; S.v[T.nama[T.i]] = v; } if (++T.i < T.nama.length) baru(); else T.tamat(); }
  const batalTanya = () => { const r = S.tanya.asal; S.tanya = null; baru(r); };
  const semasa = () => S.mod === "hasil" && S.hasil?.v !== undefined && !S.ralat ? S.hasil.v : cuba(() => { const v = nilai()[0]; simpanHist(); tunjukHasil(v); return v; });
  const senarai = isi => { S.senarai = { isi, h: 0, balik: S.mod }; S.mod = "senarai"; };
  const pilih = i => { const q = S.senarai, x = q.isi[q.h * 4 + i]; if (!x) return; S.mod = q.balik; S.senarai = null; x[1](); };
  const token = (t, sambung) => () => { sedia(sambung); letak({ t }); };
  const mahuSebelum = t => { sedia(true); if (!c().row.length && !S.tindan.length) letak({ t: "Ans" }); letak({ t }); };

  const AKSI = {
    menu: () => senarai([["Calculate", () => baru()]]),
    setup: () => senarai([["Angle unit", () => AKSI.sudut()], ["Number format", () => senarai([["Fix (decimal places)", () => S.tunggu = "Fix 0~9?"], ["Sci (significant figures)", () => S.tunggu = "Sci 0~9?"], ["Norm 1", () => S.papar = "norm1"], ["Norm 2", () => S.papar = "norm2"]])], ["Answer as fraction first", () => S.dahulu = "tepat"], ["Answer as decimal first", () => S.dahulu = "perpuluhan"]]),
    sudut: () => senarai([["Degree", () => S.sudut = "D"], ["Radian", () => S.sudut = "R"], ["Gradian", () => S.sudut = "G"]]),
    optn: () => senarai([["Hyperbolic function", () => senarai(["sinh(", "cosh(", "tanh(", "asinh(", "acosh(", "atanh("].map(t => [TEKS[t]?.slice(0, -1) || t.slice(0, -1), token(t)]))], ["Angle unit", () => senarai([["° degree", () => mahuSebelum("ᵒ")], ["ʳ radian", () => mahuSebelum("ʳ")], ["ᵍ gradian", () => mahuSebelum("ᵍ")]])], ["Engineering symbol", () => senarai(Object.entries({ m: "milli, 10⁻³", "μ": "micro, 10⁻⁶", n: "nano, 10⁻⁹", p: "pico, 10⁻¹²", k: "kilo, 10³", M: "mega, 10⁶", G: "giga, 10⁹", T: "tera, 10¹²", f: "femto, 10⁻¹⁵", P: "peta, 10¹⁵", E: "exa, 10¹⁸" }).map(([k, n]) => [`${k} &nbsp; ${n}`, () => mahuSebelum("en:" + k)]))]]),
    const: () => senarai(Object.entries(PEMALAR).map(([k, [s, v, n]]) => [`${s} = ${angka(perpuluhan(v, "norm2"))} <span style="font-weight:400">${n}</span>`, token("k:" + k)])),
    conv: () => senarai(TUKAR.map(([a, b], i) => [`${a} ▸ ${b}`, () => mahuSebelum("cv:" + i)])),
    reset: () => senarai([["Reset everything", () => { Object.assign(S, { ans: 0, v: {}, sudut: "D", papar: "norm1", dahulu: "tepat", hist: [], ih: -1, tanya: null }); baru(); }], ["Cancel", () => {}]]),
    ac: () => { if (S.mod === "senarai") { S.mod = S.senarai.balik; S.senarai = null; return; } S.tunggu = null; S.ins = false; S.tanya ? (S.row.length || S.ralat ? baru() : batalTanya()) : baru(); S.ih = -1; },
    off: () => tutup(), del: padam, ins: () => S.ins = !S.ins, sama: () => S.tanya && S.mod === "sunting" ? jawabTanya() : sama(), anggar: () => S.tanya ? jawabTanya() : sama("perpuluhan"),
    frac: () => { sedia(); templat("frac", true); },
    dms: () => { if (S.mod === "hasil" && S.hasil?.v !== undefined && !S.ralat) S.hasil.cara = S.hasil.cara === "dms" ? "perpuluhan" : Math.abs(S.hasil.v) < 1e7 ? "dms" : S.hasil.cara; else if (S.mod === "sunting") letak({ t: "°" }); },
    fact: () => { if (S.mod === "hasil" && S.hasil?.v && !S.ralat) { if (faktor(S.hasil.v)) S.hasil.cara = "fakt"; else S.ralat = "Math ERROR"; } },
    sd: () => { const H = S.hasil; if (S.mod !== "hasil" || !H || S.ralat || H.teks) return; H.tepat ??= tepat(H.v, S.row); H.cara = H.cara === "perpuluhan" && H.tepat ? "tepat" : "perpuluhan"; },
    abc: () => { const H = S.hasil; if (S.mod === "hasil" && H?.tepat?.j === "frac" && Math.abs(H.tepat.a) > H.tepat.b) H.cara = H.cara === "campur" ? "tepat" : "campur"; },
    sto: () => S.tunggu = "sto", rcl: () => S.tunggu = "rcl",
    "m+": () => { const v = semasa(); if (v !== undefined) S.v.M = +((S.v.M || 0) + v).toPrecision(14); }, "m-": () => { const v = semasa(); if (v !== undefined) S.v.M = +((S.v.M || 0) - v).toPrecision(14); },
    calc: () => { if (S.tanya || !S.row.length) return; const q = S.row.findIndex(x => x.t === "="), n = pembolehDalam(q < 0 ? S.row : S.row.slice(q + 1)); n.length ? mulaTanya(n, false, sama) : sama(); },
    solve: () => { if (S.tanya || !S.row.length) return; if (!cari(S.row, x => x.t === "x")) { S.semula = null; S.semula = { row: S.row, cur: S.cur, tindan: S.tindan }; S.ralat = "No x to solve"; S.mod = "hasil"; return; } mulaTanya([...pembolehDalam(S.row).filter(v => v !== "x"), "x"], true, () => cuba(() => { const r = selesai(S.row, env(), S.v.x || 0); simpanHist(); S.v.x = r.x; S.ans = r.x; S.hasil = { v: r.x, teks: `<i>x</i> = ${angka(perpuluhan(r.x, S.papar))}` }; S.mod = "hasil"; })); }
  };
  function tekan(a, asal) {
    if (S.mod === "senarai" && !["atas", "bawah", "ac", "off"].includes(a)) { const n = /^t:([1-4])$/.exec(a); if (n) pilih(n[1] - 1); else if (a === "menu") AKSI.ac(); return papar(); }
    if (S.tunggu && !["sto", "rcl"].includes(S.tunggu)) { const n = /^t:(\d)$/.exec(a); if (n) { S.papar = (S.tunggu.startsWith("Fix") ? "fix:" : "sci:") + (S.tunggu.startsWith("Sci") && n[1] === "0" ? 10 : n[1]); S.tunggu = null; } else if (a === "ac") S.tunggu = null; return papar(); }
    if (S.tunggu) { const V = asal?.dataset.a?.startsWith("v:") ? asal.dataset.a.slice(2) : a === "t:x" ? "x" : null, T = S.tunggu; if (V) { S.tunggu = null; if (T === "sto") { const v = semasa(); if (v !== undefined) { S.v[V] = v; S.hasil = { v, teks: `${V === "x" || V === "y" ? `<i>${V}</i>` : V} = ${angka(perpuluhan(v, S.papar))}` }; } } else token(V)(); return papar(); } S.tunggu = null; if (a === "ac") return papar(); }
    if (S.ralat && !["kiri", "kanan", "ac", "off", "del"].includes(a) && !/^[tpqv]:|^pow|^frac/.test(a)) return papar();
    if (S.ralat && S.tanya) { S.ralat = ""; baru(); }
    if (["atas", "bawah", "kiri", "kanan"].includes(a)) gerak(a);
    else if (a.startsWith("t:") || a.startsWith("v:")) token(a.slice(2))();
    else if (a.startsWith("p:")) { sedia(); templat(a.slice(2)); }
    else if (a.startsWith("q:")) { const t = a.slice(2); sedia(true); if (SLOT[t]) templat(t); else letak({ t }); }
    else if (a.startsWith("pow:")) { sedia(true); const n = a.slice(4); letak({ k: "pow", s: [[...n].map(t => ({ t: t === "-" ? "neg" : t }))], tetap: 1 }); }
    else if (a.startsWith("eng:")) { const H = S.hasil; if (S.mod === "hasil" && H?.v !== undefined && !S.ralat) { const g = H.cara === "eng" ? H.geser + +a.slice(4) : a === "eng:1" ? 1 : 0; if (kejuruteraan(H.v, g).sah) { delete H.teks; H.cara = "eng"; H.geser = g; } } }
    else AKSI[a]?.();
    papar();
  }
  E.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return; if (b.dataset.i) { pilih(+b.dataset.i); return papar(); }
    const a = b.dataset.k; if (a === "shift" || a === "alpha") { const n = a[0]; S.sifat = S.sifat === n ? "" : n; return papar(); }
    const f = S.sifat; S.sifat = ""; if (f && !S.tunggu) { const x = b.dataset[f]; if (x) return tekan(x, b); if (["kiri", "kanan", "atas", "bawah", "off"].includes(a)) return tekan(a, b); return papar(); } tekan(a, b);
  });
  const KEKUNCI = { "+": "q:+", "-": "q:−", "*": "q:×", x: "t:x", "/": "q:÷", "^": "q:pow", "!": "q:!", "%": "q:%", "(": "t:(", ")": "t:)", ",": "t:,", Enter: "sama", "=": "sama", Backspace: "del", Delete: "ac", ArrowLeft: "kiri", ArrowRight: "kanan", ArrowUp: "atas", ArrowDown: "bawah", Escape: "off", p: "t:π", e: "q:e10" };
  addEventListener("keydown", e => {
    if (!buka() || e.ctrlKey || e.metaKey || e.altKey || e.key === "Tab" || e.key === " ") return; if (e.key === "Enter" && E.contains(document.activeElement) && document.activeElement.matches(":focus-visible")) return;
    const a = /^[0-9.]$/.test(e.key) ? "t:" + e.key : KEKUNCI[e.key]; if (!a) return; e.preventDefault(); e.stopImmediatePropagation(); S.sifat = ""; tekan(e.key === "-" && S.mod === "sunting" && (!c().i || ["+", "−", "×", "÷", "(", "="].includes(c().row[c().i - 1]?.t)) ? "t:neg" : a);
  }, true);

  /* ---------- show and hide ---------- */
  const buka = () => !E.classList.contains("sorok");
  const salin = () => $("fzSoal").replaceChildren(...[...soalan.childNodes].map(n => n.cloneNode(true)));
  new MutationObserver(salin).observe(soalan, { childList: true, subtree: true, characterData: true });
  function tetap(b) { E.classList.toggle("sorok", !b); E.inert = !b; butang.setAttribute("aria-expanded", b); butang.querySelector("span").textContent = b ? "Hide FZCalc" : "FZCalc"; if (b) { salin(); papar(); } }
  const tutup = () => { if (!buka()) return; const f = E.contains(document.activeElement); tetap(false); if (f && butang.offsetParent) butang.focus({ preventScroll: true }); };
  // On a phone held sideways the question box has no room for the button, so it moves to the corner of the scene.
  const telMelintang = matchMedia("(max-height:500px) and (min-width:600px)"), rumah = butang.nextSibling, asalRumah = butang.parentNode, susun = () => telMelintang.matches ? panel.parentNode.append(butang) : asalRumah.insertBefore(butang, rumah);
  telMelintang.addEventListener("change", susun); susun();
  butang.onclick = () => tetap(!buka()); addEventListener("resize", () => buka() && papar()); papar();
  return { tutup, sedia: b => { butang.disabled = !b; if (!b) tutup(); } };
}
