// Formula card: opens beside FZCalc for questions that need a formula. Formulas and symbols follow Sir Berg's "Senarai Formula Fizik SPM".
// Notation: {a|b} fraction, [x] square root, ^ power, _ subscript, _(...) word subscript, ~text~ upright. A 1 at the end marks a helper formula that is not on that list.
const RUMUS = {
  ga: ["v=u+at","v u a t"],
  gc: ["s=ut+{1|2}at^2","s u a t"],
  ge: ["~Momentum~=mv","m v"],
  gf: ["F=ma","F m a"],
  k1: ["F={Gm_1m_2|r^2}","Fg G m12 r"],
  k2: ["g={Gm|r^2}","g G m r"],
  k3: ["F={mv^2|r}","Fm m v rj"],
  k7: ["v=[{GM|r}]","vs G M r"],
  h1: ["Q=mcθ","Q m ch θ"],
  h2: ["Q=ml","Q m l"],
  h3: ["Q=Pt","Q P t"],
  h4: ["P_1V_1=P_2V_2","P12 V12"],
  h5: ["{V_1|T_1}={V_2|T_2}","V12 T12"],
  h6: ["{P_1|T_1}={P_2|T_2}","P12 T12"],
  w1: ["v=fλ","vg f λ"],
  w2: ["λ={ax|D}","λ aw xw D"],
  c1: ["n={c|v}","n c vm"],
  c4: ["n={H|h}","n H hk"],
  c5: ["{1|f}={1|u}+{1|v}","ff uo vi"],
  c7: ["m={v|u}","mp vi uo"],
  s1: ["F=kx","F k x"],
  s2: ["E={1|2}Fx","Ek F x"],
  s3: ["E={1|2}kx^2","Ek k x"],
  t1: ["P={F|A}","Pt F A"],
  t2: ["P=hρg","Pt hd ρ g"],
  tk: ["ρ={m|V}","ρ m Vi"],
  e2: ["I={Q|t}","I q t"],
  e3: ["V={E|Q}","V E q"],
  e4: ["V=IR","V I R"],
  e5: ["R={ρl|A}","R ρr lw Ak"],
  e6: ["ε=V+Ir","ε Vt I ri"],
  e7: ["P=IV","P I V"],
  e8: ["P={E|t}","P E t"],
  e9: ["E={V|d}","Em V d"],
  m1: ["{V_S|V_P}={N_S|N_P}","Vsp Nsp"],
  m2: ["η={P_(output)|P_(input)}×100%","η Po Pi"],
  l1: ["E=eV","Ep e V"],
  l2: ["E={1|2}mv^2","Et me v"],
  b3: ["β={I_C|I_B}","β Ic Ib"],
  b4: ["V_(out)={R_2|R_1+R_2}V_(in)","Vo Vn R12"],
  n1: ["N=({1|2})^nN_0","N N0 nh"],
  q1: ["E=hf","Ef hp f"],
  q5: ["E={hc|λ}","Ef hp c λ"],
  q3: ["λ={h|p}","λ hp pm"],
  q6: ["p=nhf","pk nf hp f"],
  q7: ["hf=W+{1|2}mv^2_(maks)","hfe Wf Km"],
  uk: ["1 ~km/h~={1000 ~m~|3600 ~s~}","",1],
  gr: ["m={y_2−y_1|x_2−x_1}","mg",1],
  lj: ["v={s|t}","v s t",1],
  bw: ["W=mg","Wb m g",1],
  im: ["Ft=mv−mu","F t m v u",1],
  pm: ["m_1u_1+m_2u_2=m_1v_1+m_2v_2","m12 u v",1],
  kv: ["T~(K)~=θ~(°C)~+273","Tk θc",1],
  fo: ["f={n|t}","f no t",1],
  ft: ["f={1|T}","f T",1],
  gm: ["d={vt|2}","dg vg tg",1],
  kp: ["P={1|f}","Pk fm",1],
  mh: ["m={h_i|h_o}","mp hi ho",1],
  tl: ["M={f_o|f_e}","Mt fo fe",1],
  ph: ["F=[F_1^2+F_2^2]","Fp F12",1],
  fk: ["F_x=F~cos~θ","Fx F θs",1],
  ws: ["F=W~sin~θ","Fc Wb θc2",1],
  lf: ["R=m(g±a)","Rl m g al",1],
  pc: ["{F_1|A_1}={F_2|A_2}","F12 A12",1],
  ap: ["F_B=ρVg","FB ρ Vs g",1],
  rs: ["R=R_1+R_2","Rj R12",1],
  rp: ["{1|R}={1|R_1}+{1|R_2}+…","Rj R12",1],
  pr: ["P=I^2R","P I R",1],
  pv: ["P={V^2|R}","P V R",1],
  vi: ["V_PI_P=V_SI_S","Vsp Isp",1],
  ie: ["I_E=I_B+I_C","Ie Ib Ic",1],
  nf: ["E=nhf","Ej nj hfe",1]
};
// symbol: [as shown, BM, English, unit]
const SIMBOL = {
  "v": ["v","halaju akhir","final velocity","m s⁻¹"],
  "u": ["u","halaju awal","initial velocity","m s⁻¹"],
  "a": ["a","pecutan","acceleration","m s⁻²"],
  "t": ["t","masa","time","s"],
  "s": ["s","sesaran","displacement","m"],
  "m": ["m","jisim","mass","kg"],
  "F": ["F","daya","force","N"],
  "Fg": ["F","daya graviti","gravitational force","N"],
  "G": ["G","pemalar kegravitian","gravitational constant","N m² kg⁻²"],
  "m12": ["m_1, m_2","jisim jasad 1, 2","masses","kg"],
  "r": ["r","jarak antara pusat","distance between centres","m"],
  "g": ["g","pecutan graviti","gravity","m s⁻²"],
  "Fm": ["F","daya memusat","centripetal force","N"],
  "rj": ["r","jejari orbit","orbital radius","m"],
  "vs": ["v","laju satelit","satellite speed","m s⁻¹"],
  "M": ["M","jisim Bumi","mass of Earth","kg"],
  "Q": ["Q","haba","heat","J"],
  "ch": ["c","muatan haba tentu","specific heat capacity","J kg⁻¹ °C⁻¹"],
  "θ": ["θ","perubahan suhu","temperature change","°C"],
  "l": ["l","haba pendam tentu","specific latent heat","J kg⁻¹"],
  "P": ["P","kuasa","power","W"],
  "P12": ["P_1, P_2","tekanan awal, akhir","pressure","Pa"],
  "V12": ["V_1, V_2","isi padu awal, akhir","volume","m³"],
  "T12": ["T_1, T_2","suhu mutlak awal, akhir","absolute temperature","K"],
  "vg": ["v","laju gelombang","wave speed","m s⁻¹"],
  "f": ["f","frekuensi","frequency","Hz"],
  "λ": ["λ","panjang gelombang","wavelength","m"],
  "aw": ["a","jarak antara dua sumber","source separation","m"],
  "xw": ["x","jarak antara dua pinggir","fringe spacing","m"],
  "D": ["D","jarak sumber ke skrin","source-screen distance","m"],
  "n": ["n","indeks biasan","refractive index",""],
  "c": ["c","laju cahaya, vakum","speed of light in vacuum","m s⁻¹"],
  "vm": ["v","laju cahaya, medium","speed of light in medium","m s⁻¹"],
  "H": ["H","dalam nyata","real depth","m"],
  "hk": ["h","dalam ketara","apparent depth","m"],
  "ff": ["f","panjang fokus","focal length","cm"],
  "uo": ["u","jarak objek","object distance","cm"],
  "vi": ["v","jarak imej","image distance","cm"],
  "mp": ["m","pembesaran linear","linear magnification",""],
  "k": ["k","pemalar spring","spring constant","N m⁻¹"],
  "x": ["x","pemanjangan / mampatan","extension / compression","m"],
  "Ek": ["E","tenaga keupayaan kenyal","elastic P.E.","J"],
  "Pt": ["P","tekanan","pressure","Pa"],
  "A": ["A","luas permukaan","area","m²"],
  "hd": ["h","kedalaman","depth","m"],
  "ρ": ["ρ","ketumpatan","density","kg m⁻³"],
  "Vi": ["V","isi padu","volume","m³"],
  "I": ["I","arus","current","A"],
  "q": ["Q","cas","charge","C"],
  "V": ["V","beza keupayaan","p.d.","V"],
  "E": ["E","tenaga / kerja","energy / work","J"],
  "R": ["R","rintangan","resistance","Ω"],
  "ρr": ["ρ","kerintangan","resistivity","Ω m"],
  "lw": ["l","panjang dawai","length of wire","m"],
  "Ak": ["A","luas keratan rentas","cross-sectional area","m²"],
  "ε": ["ε","daya gerak elektrik","e.m.f.","V"],
  "Vt": ["V","beza keupayaan terminal","terminal p.d.","V"],
  "ri": ["r","rintangan dalam","internal resistance","Ω"],
  "Em": ["E","kekuatan medan elektrik","electric field strength","V m⁻¹"],
  "d": ["d","jarak antara plat","plate distance","m"],
  "Vsp": ["V_S, V_P","voltan sekunder, primer","secondary, primary voltage","V"],
  "Nsp": ["N_S, N_P","bil. lilitan sekunder, primer","secondary, primary turns",""],
  "Isp": ["I_S, I_P","arus sekunder, primer","secondary, primary current","A"],
  "η": ["η","kecekapan","efficiency","%"],
  "Po": ["P_(output)","kuasa output","output power","W"],
  "Pi": ["P_(input)","kuasa input","input power","W"],
  "Ep": ["E","tenaga keupayaan","potential energy","J"],
  "Et": ["E","tenaga kinetik maks.","max. kinetic energy","J"],
  "e": ["e","cas elektron","electron charge","C"],
  "me": ["m","jisim elektron","electron mass","kg"],
  "β": ["β","faktor gandaan arus","current gain",""],
  "Ic": ["I_C","arus pengumpul","collector current","A"],
  "Ib": ["I_B","arus tapak","base current","A"],
  "Ie": ["I_E","arus pengeluar","emitter current","A"],
  "Vo": ["V_(out)","voltan output","output voltage","V"],
  "Vn": ["V_(in)","voltan input","input voltage","V"],
  "R12": ["R_1, R_2","rintangan","resistance","Ω"],
  "N": ["N","bil. nukleus belum mereput","undecayed nuclei",""],
  "N0": ["N_0","bil. nukleus asal","original nuclei",""],
  "nh": ["n","bil. separuh hayat","number of half-lives",""],
  "Ef": ["E","tenaga foton","photon energy","J"],
  "hp": ["h","pemalar Planck","Planck constant","J s"],
  "pm": ["p","momentum","momentum","kg m s⁻¹"],
  "pk": ["p","kuasa","power","W"],
  "nf": ["n","bil. foton sesaat","photons per second","s⁻¹"],
  "hfe": ["hf","tenaga satu foton","energy of one photon","J"],
  "Wf": ["W","fungsi kerja","work function","J"],
  "Km": ["{1|2}mv^2_(maks)","tenaga kinetik maks.","max. kinetic energy","J"],
  "mg": ["m","kecerunan","gradient",""],
  "Wb": ["W","berat","weight","N"],
  "Tk": ["T","suhu mutlak","absolute temperature","K"],
  "θc": ["θ","suhu","temperature","°C"],
  "no": ["n","bil. ayunan","number of oscillations",""],
  "T": ["T","tempoh","period","s"],
  "dg": ["d","jarak sehala","one-way distance","m"],
  "tg": ["t","masa pergi dan balik","time there and back","s"],
  "Pk": ["P","kuasa kanta","lens power","D"],
  "fm": ["f","panjang fokus","focal length","m"],
  "hi": ["h_i","tinggi imej","image height","cm"],
  "ho": ["h_o","tinggi objek","object height","cm"],
  "Mt": ["M","pembesaran teleskop","telescope magnification",""],
  "fo": ["f_o","panjang fokus kanta objek","objective focal length","cm"],
  "fe": ["f_e","panjang fokus kanta mata","eyepiece focal length","cm"],
  "Fp": ["F","daya paduan (90°)","resultant force (90°)","N"],
  "F12": ["F_1, F_2","daya 1, 2","forces","N"],
  "A12": ["A_1, A_2","luas omboh 1, 2","piston areas","m²"],
  "Fx": ["F_x","komponen mengufuk","horizontal component","N"],
  "θs": ["θ","sudut dengan ufuk","angle to the horizontal","°"],
  "Fc": ["F","komponen sepanjang satah","component along the slope","N"],
  "θc2": ["θ","sudut satah","angle of slope","°"],
  "Rl": ["R","bacaan skala / daya normal","scale reading / normal force","N"],
  "al": ["a","pecutan (+ ke atas, − ke bawah)","acceleration (+ up, − down)","m s⁻²"],
  "FB": ["F_B","daya apungan","buoyant force","N"],
  "Vs": ["V","isi padu cecair disesarkan","volume of fluid displaced","m³"],
  "Rj": ["R","rintangan berkesan","effective resistance","Ω"],
  "Ej": ["E","jumlah tenaga","total energy","J"],
  "nj": ["n","bil. foton","number of photons",""]
};
// question key (kunciQ in permainan.js): formulas it needs
const PADAN = {"a1cbdr":"uk","36uto0":"gf","56xswg":"gr","1vk0bw4":"tk","8ci4eu":"lj","o9z1un":"uk","jeaq9b":"gr","1bhly1x":"tk","1yxnnud":"ga","znem6e":"lj","16lheeq":"gf","ik3fe4":"bw","1jgs8kh":"ge","d39ew0":"ga","l6hkp8":"ga","1odjiy6":"im","326j7m":"pm","1jqolux":"gc","1cs9m40":"gf","1b8mfpj":"ga","1u8v1o3":"ga","qtlyn8":"im","55n4k1":"im","1pqpp9r":"gc","6vi4l1":"gf","tb2xys":"k1","1r6qsvq":"k1","tk2o0l":"k7","d4dwhh":"k1","spv0yx":"k1","1g2fko8":"k2","pqxx9o":"k1","1h75tb3":"k3","15mhtuv":"k3","p84vfl":"k2","143f7gq":"h4","1cul0q0":"kv","1oiddxt":"h6","ldmjbk":"h1","dmhtx2":"h2","1tywbn2":"h5","mpxt4k":"h3","w8yb6l":"kv","15tn1f1":"h1","icje8l":"h4","kl99gn":"h6","gosu61":"h1","p1t4x2":"h3","zzujhj":"w1","epftd4":"fo","d5u3ol":"ft","1emr3dg":"gm","awe07l":"w1","dig0hv":"ft","a0q3y6":"w1","1g02ias":"w2","a55e9h":"gm","vl4g7s":"c1","isz96t":"kp","19hgnvk":"mh","10id55g":"c5","1rz6eaa":"c1","mislbn":"kp","cp7k0f":"c1","1xoqm5":"kp","13amylz":"c7","14q1tc0":"c1","1lgun2i":"c4","100wts6":"tl","1n9vi03":"s1","1ny5ptw":"ph","5lszdp":"s2","1p83ghv":"fk","1t9ck72":"ws","knke5x":"s3","rphfwt":"ph","1tzksld":"s1","1esc6od":"s3","kev6za":"lf","p7bjho":"lf","1xl9y4t":"ws","t5ugcm":"gf","1jhs6jc":"t1","1kflu3g":"t1","y7i0tg":"t2","1r544ub":"pc","vfje0e":"t1","1kdxvkr":"pc","ho8ot1":"ap","1rym7xa":"t2","1dftwl0":"e4","1khjr78":"rs","j2whnd":"e2","x8j7hx":"e7","i4fypm":"e4","482yq9":"rp","yuomqb":"e5","k85cqp":"e8","4sqa0z":"e6","beg3m1":"e5","1wdo7nf":"pr","1di7363":"e4","vbv2vn":"e2","1c3gndr":"e3","1bmb0nt":"e6 e4","1pc39c2":"e9","1ot8tkf":"e8","13hefvh":"pv","g0iawl":"rp","fm02k2":"m1","ejoe5b":"m2","r4twkw":"vi","4b629s":"m1","gfukgk":"m2","3pu4yj":"pr","11js1zn":"pr","1g49bfe":"b3","1aaga76":"ie","r1ma7z":"ie","kqrq2":"b3","1jn8nju":"b4","oyojdw":"l1 l2","18rub05":"n1","1rz4414":"n1","xhg5si":"n1","15z956s":"n1","1svxal2":"q1","viw3yr":"q5","1z0qze5":"q7","10gg8pv":"q3","1832ft8":"q7","1xn9uvq":"q7","12s7lff":"nf","t9tnhl":"q7","1bul1ga":"q7","12hu1xc":"q1","1tkyrat":"e8","wmj64t":"q6"};

const CSS = `#alat{display:flex;gap:8px;flex-wrap:wrap}#rumusBtn{align-self:flex-start;display:flex;gap:8px;align-items:center;min-height:44px;padding:4px 14px;margin:6px 0;border-color:#ffd873;font-size:15px}#rumusBtn i{font:italic 19px/1 "Times New Roman",Times,serif;color:#ffd873}#rumusBtn[aria-expanded=true],#fzRumus[aria-expanded=true]{background:#ffd873;color:#2a1a00}#rumusBtn[aria-expanded=true] i{color:inherit}#panel.aksi #rumusBtn{display:none}
@media(max-height:760px){#panel #rumusBtn{min-height:40px;margin:2px 0}}#hud>#rumusBtn{position:fixed;left:calc(max(14px,env(safe-area-inset-left)) + 122px);bottom:14px;margin:0}#hud>#rumusBtn[aria-expanded=false]{background:rgba(8,14,40,.88)}#hud:has(#panel[hidden])>#rumusBtn,#hud:has(#panel.aksi)>#rumusBtn{display:none}
#fzRumus{font:600 14px/1 var(--teks);min-height:36px;padding:0 12px;border-radius:9px;border:1px solid #ffd873;background:none;color:#ffd873;margin-left:auto;margin-right:8px}
#rumus{position:fixed;z-index:7;overflow-y:auto;overscroll-behavior:contain;padding:10px 14px 12px;border-color:#ffd873;background:linear-gradient(175deg,#1b2340,#0b0f1f)}
#rumus .kepala{display:flex;align-items:center;justify-content:space-between;font:400 19px/1.2 var(--tajuk);color:#ffd873}#rumusX{width:44px;height:44px;margin:-8px -10px -8px 0;border:0;background:none;font:400 26px/1 var(--teks);color:#fff}
.rms+.rms{margin-top:10px;padding-top:10px;border-top:1px solid rgba(223,231,255,.25)}.rmsF{display:flex;align-items:center;flex-wrap:wrap;gap:4px 12px;margin:6px 0 8px;font:400 27px/1.15 "Times New Roman",Times,serif}.rmsF em{font:400 13px/1.3 var(--teks);color:var(--redup)}
.mt{display:inline-flex;align-items:center;white-space:nowrap}.mt i{font-style:italic;padding:0 .03em}.mt .op{padding:0 .2em}.mt .tg{padding:0 .1em}.mt .pc{display:inline-flex;flex-direction:column;text-align:center;font-size:.82em;margin:0 .1em}.mt .pc>span{justify-content:center;padding:0 .15em}.mt .pc>span+span{border-top:1.5px solid currentColor}.mt .kc{display:inline-flex;align-items:stretch}.mt .kc>span{border-top:1.5px solid currentColor;padding:2px .1em 0}.mt .kc svg{width:.55em;fill:none;stroke:currentColor;stroke-width:1.5;margin-right:-1px}.mt sup,.mt sub{font-size:.6em;line-height:1;position:relative;vertical-align:baseline}.mt sup{top:-.62em}.mt sub{top:.5em}.mt .dua{display:inline-grid;font-size:.6em;line-height:1}.mt .dua *{font-size:1em;position:static}
#rumus dl{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:3px 12px;align-items:baseline;font-size:15px;line-height:1.3}#rumus dl div{display:contents}#rumus dt{font:400 18px/1.2 "Times New Roman",Times,serif;color:#ffd873}#rumus dt .mt{font-size:1em}#rumus dd{margin:0}#rumus dd small{font-size:13px;font-style:italic;color:#c3cff8}#rumus dd+dd{color:#dbe3ff;text-align:right;white-space:nowrap}`;

const E = (t, k, isi) => { const e = document.createElement(t); if (k) e.className = k; if (isi != null) e.append(...[isi].flat()); return e; };
// Turns the notation above into elements.
function tulis(s) {
  let i = 0;
  const senarai = henti => { const r = E("span", "mt"); while (i < s.length && !henti.includes(s[i])) r.append(satu()); return r; };
  const indeks = () => { if (s[i] === "(") { i++; const j = s.indexOf(")", i), t = s.slice(i, j); i = j + 1; return t; } return s[i++]; };
  function satu() {
    const c = s[i++];
    if (c === "{") { const a = senarai("|"); i++; const b = senarai("}"); i++; return E("span", "pc", [a, b]); }
    if (c === "[") { const a = senarai("]"); i++; const k = E("span", "kc"); k.innerHTML = '<svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12l3-1 3 8L10 .7" vector-effect="non-scaling-stroke"/></svg>'; k.append(a); return k; }
    if (c === "^" || c === "_") {
      const t = indeks(), a = E(c === "^" ? "sup" : "sub", "", t), l = c === "^" ? "_" : "^"; if (s[i] !== l) return a;
      i++; const b = E(l === "^" ? "sup" : "sub", "", indeks()); return E("span", "dua", c === "^" ? [a, b] : [b, a]);
    }
    if (c === "~") { const j = s.indexOf("~", i), t = s.slice(i, j); i = j + 1; return E("span", "tg", t); }
    if ("=+−×±".includes(c)) return E("span", "op", c);
    return /[a-zA-Zα-ωΑ-Ω]/.test(c) ? E("i", "", c) : document.createTextNode(c === " " ? " " : c);
  }
  return senarai("");
}
export function buatRumus({ panel, butang, soalan }) {
  document.head.append(E("style", "", CSS));
  const K = E("section", "tetingkap"); K.id = "rumus"; K.hidden = true; K.setAttribute("aria-label", "Formula"); document.body.append(K);
  const fz = document.getElementById("fz"), kedua = E("button", "", "Formula"); kedua.id = "fzRumus"; kedua.type = "button"; fz?.querySelector(".kpl button")?.before(kedua);
  const tel = matchMedia("(max-height:500px) and (min-width:600px)"), lebar = matchMedia("(min-width:900px) and (min-height:501px) and (min-aspect-ratio:11/10)"), rumah = butang.parentNode;
  const susun = () => { (tel.matches ? panel.parentNode : rumah).append(butang); letak(); };
  // The card sits just above the question, or above FZCalc when that is open, so both stay readable.
  function letak() {
    if (K.hidden) return; const k = fz && !fz.classList.contains("sorok"), p = panel.getBoundingClientRect(), st = K.style; st.cssText = "";
    if (tel.matches) { if (k) { st.top = "8px"; st.left = "8px"; st.width = "min(420px,55vw)"; st.maxHeight = "62vh"; } else { st.left = "max(14px,env(safe-area-inset-left))"; st.width = "calc(48% - 24px)"; st.bottom = "68px"; st.maxHeight = "calc(100dvh - 82px)"; } return; }
    const atas = k && !lebar.matches ? innerHeight - fz.offsetHeight : p.top; 
    // Little room above on small phones: cover the answers, or with FZCalc open everything above its screen. The question stays readable beside the answers.
    const q = panel.querySelector("#soalan").getBoundingClientRect().bottom;
    if (atas >= 260) { st.bottom = innerHeight - atas + 8 + "px"; st.maxHeight = atas - 16 + "px"; }
    else if (k) { st.top = "8px"; st.maxHeight = Math.max(120, innerHeight - fz.offsetHeight + document.getElementById("fzLcd").offsetTop - 14) + "px"; }
    else { st.top = q + 6 + "px"; st.maxHeight = innerHeight - q - 14 + "px"; }
    if (lebar.matches) { st.left = "16px"; st.width = "min(520px,calc(100vw - 438px))"; } else { const w = Math.min(k ? 430 : 760, innerWidth - 16); st.width = w + "px"; st.left = (innerWidth - w) / 2 + "px"; }
  }
  const tetap = b => { K.hidden = !b; [butang, kedua].forEach(x => x.setAttribute("aria-expanded", b)); if (b) { K.scrollTop = 0; letak(); } };
  const x = E("button", "", "×"); x.id = "rumusX"; x.type = "button"; x.setAttribute("aria-label", "Close formula"); x.onclick = () => { tetap(false); (butang.offsetParent ? butang : kedua).focus({ preventScroll: true }); };
  butang.onclick = kedua.onclick = () => tetap(K.hidden); tel.addEventListener("change", susun); addEventListener("resize", letak); new ResizeObserver(letak).observe(panel); susun(); tetap(false);
  addEventListener("keydown", e => { if (e.key === "Escape" && !K.hidden) tetap(false); });
  return {
    letak, tutup: () => tetap(false),
    // Called for every question; the button only shows when that question needs a formula.
    soalan(kunci) {
      tetap(false); const r = (PADAN[kunci] || "").split(" ").filter(Boolean); butang.hidden = kedua.hidden = !r.length;
      K.replaceChildren(E("div", "kepala", [E("span", "", "Formula"), x]), ...r.map(k => { const [f, s, lain] = RUMUS[k], F = E("div", "rmsF", tulis(f)); if (lain) F.append(E("em", "", "Not in the exam formula list"));
        const d = E("dl"); s.split(" ").filter(Boolean).forEach(a => { const [t, bm, en, u] = SIMBOL[a], n = E("dd", "", [bm + " ", E("small", "", en === bm ? "" : en)]); n.firstChild.lang = "ms"; d.append(E("div", "", [E("dt", "", tulis(t)), n, E("dd", "", u)])); }); return E("div", "rms", [F, d]); }));
    }
  };
}
