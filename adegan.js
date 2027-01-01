// 3D scene: world, camera, combat animation and magic.
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { buatDunia, arahSuria, RUPA } from "./dunia.js";
import { batuHalus, tirus } from "./bentuk.js";
import { T, rnd, mix, halus, hex, toon, nyala, rim, m, g, bola, kon, kapsul, kotak, batuG, okta, kilau, tambah, texBulatan, buang } from "./asas.js";
import { buatHero, pedangBesar, JENIS, SEDIA, poseLari } from "./watak.js";
import { muatModel, adaModel, heroModel } from "./model.js";
import { semburApi } from "./sut.js";
import { musuhModel, muatWarna } from "./musuh.js";
import { kesan } from "./bunyi.js";

export const sedia = maju => Promise.all([muatModel(maju), muatWarna()]);

export const TEMA = {
  "F4-1": { atas: 0x2f7fd6, bawah: 0xffe3b0, tanah: 0x6fbf5a, jalan: 0xd9b98a, prop: ["pokok", "batu"],       aksen: 0xffb443, malam: 1, sihir: "bilah" },
  "F4-2": { atas: 0x1c5f7a, bawah: 0xbfe8a8, tanah: 0x3f8f4c, jalan: 0xa98a64, prop: ["pain", "cendawan"],    aksen: 0x8be04e, malam: 1, sihir: "meteor" },
  "F4-3": { atas: 0x0c0a35, bawah: 0x7a4fc4, tanah: 0x6a5aa8, jalan: 0xb9a7e8, prop: ["terapung", "kristal"], aksen: 0xb58cff, malam: 1, sihir: "lohong" },
  "F4-4": { atas: 0x2a0710, bawah: 0xff7a3c, tanah: 0x5b2a2a, jalan: 0x8c5a48, prop: ["lava", "batu"],        aksen: 0xff6a2b, malam: 1, sihir: "meteor" },
  "F4-5": { atas: 0x1478c8, bawah: 0xbdf3f0, tanah: 0xe8d6a0, jalan: 0xc2a878, prop: ["karang", "palma"],     aksen: 0x35d6d0, malam: 1, sihir: "pusar" },
  "F4-6": { atas: 0x6d5bd0, bawah: 0xffd9e8, tanah: 0xb7a2d0, jalan: 0xe6d6c0, prop: ["tiang", "kristal"],    aksen: 0xffd23e, malam: 1, sihir: "cahaya" },
  "F5-1": { atas: 0x3b78c2, bawah: 0xd6e8f8, tanah: 0xb9cfe2, jalan: 0x8fa5bd, prop: ["salji", "batu"],       aksen: 0x4fb8ff, malam: 1, sihir: "bilah" },
  "F5-2": { atas: 0x0a4a63, bawah: 0x7fd8c8, tanah: 0x2f7f78, jalan: 0x9cc7b8, prop: ["karang", "cendawan"],  aksen: 0x3be0b5, malam: 1, sihir: "pusar" },
  "F5-3": { atas: 0x0b1030, bawah: 0x3d5bd6, tanah: 0x2a3358, jalan: 0x5a6aa0, prop: ["lampu", "tiang"],      aksen: 0xffe14a, malam: 1, sihir: "petir" },
  "F5-4": { atas: 0x7a2948, bawah: 0xffc08a, tanah: 0x8a5a5a, jalan: 0xd3a08a, prop: ["magnet", "batu"],      aksen: 0xff5470, malam: 1, sihir: "bilah" },
  "F5-5": { atas: 0x04231f, bawah: 0x2fae86, tanah: 0x164a40, jalan: 0x3f8a76, prop: ["lampu", "kristal"],    aksen: 0x4dffb8, malam: 1, sihir: "petir" },
  "F5-6": { atas: 0xb8562a, bawah: 0xffe59a, tanah: 0xe0a860, jalan: 0xb87f48, prop: ["kaktus", "batu"],      aksen: 0xa6e83c, malam: 1, sihir: "cahaya" },
  "F5-7": { atas: 0x08031f, bawah: 0xd6409f, tanah: 0x3a1d5c, jalan: 0x7a4bb0, prop: ["terapung", "kristal"], aksen: 0xff6be8, malam: 1, sihir: "lohong" }
};
const V3 = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- hero poses ---------- */
const P = {
  pecut: { p: [0, -.2, 0], hips: [.2, -.3, 0], spine: [.35, -.2, 0], chest: [.12, -.3, 0], neck: [-.5, .4, 0], sR: [.95, -.35, -.5], eR: [-.25], wR: [.55], sL: [-.9, .3, .3], eL: [-.9], tL: [-1.25, 0, .05], kL: [1.25], aL: [-.1], tR: [.75, 0, -.05], kR: [.45], aR: [.4] },
  angkat: { p: [0, -.02, 0], hips: [-.08, -.55, 0], spine: [-.12, -.32, 0], chest: [-.16, -.42, .08], neck: [.05, .7, 0], sR: [-2.75, .15, -.3], eR: [-1.0], wR: [-.35], sL: [-1.25, .1, .25], eL: [-.7], tL: [-.75, .1, .1], kL: [.65], aL: [0], tR: [.25, -.25, -.15], kR: [.25], aR: [-.4] },
  tebas1: { p: [0, -.3, .12], hips: [.12, .3, 0], spine: [.32, .3, 0], chest: [.22, .45, -.08], neck: [-.35, -.55, 0], sR: [-1.15, .5, -.05], eR: [-.12], wR: [1.0], sL: [.5, .1, .7], eL: [-.6], tL: [-1.05, .1, .08], kL: [1.0], aL: [0], tR: [.65, -.3, -.12], kR: [.3], aR: [-.5] },
  ikut1: { p: [0, -.38, .14], hips: [.14, .55, 0], spine: [.42, .4, 0], chest: [.25, .55, -.1], neck: [-.45, -.75, 0], sR: [-.35, 1.0, -.1], eR: [-.3], wR: [1.15], sL: [.75, 0, .75], eL: [-.7], tL: [-1.1, .1, .08], kL: [1.15], aL: [0], tR: [.7, -.3, -.12], kR: [.35], aR: [-.5] },
  kiri: { p: [0, -.28, .08], hips: [.05, .6, 0], spine: [.15, .5, 0], chest: [.05, .6, 0], neck: [-.1, -.95, 0], sR: [-1.5, 1.25, 0], eR: [-1.15], wR: [.6], sL: [.3, .3, .5], eL: [-1], tL: [-.8, .1, .1], kL: [.95], aL: [-.15], tR: [.5, -.3, -.12], kR: [.4], aR: [-.5] },
  tebas2: { p: [0, -.26, .16], hips: [.05, -.35, 0], spine: [.15, -.35, 0], chest: [.05, -.5, 0], neck: [-.15, .75, 0], sR: [-1.5, -.55, 0], eR: [-.08], wR: [1.5], sL: [.35, -.2, .8], eL: [-.5], tL: [-.95, .1, .08], kL: [.95], aL: [0], tR: [.65, -.3, -.12], kR: [.3], aR: [-.5] },
  ikut2: { p: [0, -.26, .14], hips: [.03, -.7, 0], spine: [.1, -.5, 0], chest: [0, -.65, 0], neck: [-.1, 1.05, 0], sR: [-1.2, -1.45, -.1], eR: [-.25], wR: [1.5], sL: [.1, -.2, .8], eL: [-.6], tL: [-.85, .1, .08], kL: [.9], aL: [-.05], tR: [.55, -.3, -.12], kR: [.3], aR: [-.5] },
  gulung: { p: [0, .1, 0], hips: [0, 0, 0], spine: [.5, 0, 0], chest: [.3, 0, 0], neck: [.2, 0, 0], sR: [-2.4, 0, -.35], eR: [-.6], wR: [.4], sL: [-1.2, 0, .3], eL: [-1.7], tL: [-1.7, 0, .05], kL: [2.0], aL: [.4], tR: [-1.2, 0, -.05], kR: [1.9], aR: [.4] },
  hentam: { p: [0, -.55, .1], hips: [.25, 0, 0], spine: [.55, .1, 0], chest: [.3, .1, 0], neck: [-.6, 0, 0], sR: [-.95, .3, 0], eR: [-.1], wR: [1.35], sL: [-.85, .1, .1], eL: [-.4], tL: [-1.5, .15, .1], kL: [1.75], aL: [-.2], tR: [.45, -.3, -.12], kR: [1.1], aR: [.3] },
  hadap: { p: [0, 0, 0], hips: [0, -.1, 0], spine: [-.02, 0, 0], chest: [-.05, .05, 0], neck: [.12, 0, 0], sR: [-1.2, .55, 0], eR: [-1.55], wR: [1.15], sL: [-1.2, -.5, 0], eL: [-1.6], tL: [-.12, .1, .1], kL: [.12], aL: [0], tR: [.08, -.1, -.1], kR: [.1], aR: [-.1] },
  seru: { p: [0, .1, 0], hips: [-.05, -.1, 0], spine: [-.15, 0, 0], chest: [-.25, 0, 0], neck: [-.25, 0, 0], sR: [-3.0, 0, -.18], eR: [-.12], wR: [1.6], sL: [-.35, 0, 1.15], eL: [-.5], tL: [-.25, .1, .12], kL: [.35], aL: [.45], tR: [.2, -.1, -.1], kR: [.35], aR: [.5] },
  lepas: { p: [0, -.25, .15], hips: [.1, .1, 0], spine: [.25, .1, 0], chest: [.15, .2, 0], neck: [-.25, -.2, 0], sR: [-1.5, .15, 0], eR: [-.05], wR: [1.5], sL: [.55, 0, .75], eL: [-.4], tL: [-.95, .1, .1], kL: [.95], aL: [0], tR: [.6, -.3, -.12], kR: [.25], aR: [-.45] },
  sakit: { p: [0, -.12, -.1], hips: [-.25, -.2, 0], spine: [-.35, .1, 0], chest: [-.3, .2, 0], neck: [.45, 0, .1], sR: [-.6, -.3, -.9], eR: [-.6], sL: [-1.0, .2, .8], eL: [-1.1], tL: [-.75, .1, .1], kL: [.9], aL: [-.1], tR: [-.05, -.2, -.15], kR: [.55], aR: [-.3] },
  menang: { p: [0, 0, 0], hips: [0, .15, .04], spine: [-.05, 0, 0], chest: [-.1, .1, 0], neck: [.05, -.15, .04], sR: [-2.95, 0, -.3], eR: [-.1], wR: [1.62], sL: [.15, 0, .55], eL: [-1.75], tL: [-.05, .15, .14], kL: [.08], aL: [0], tR: [.04, -.2, -.14], kR: [.05], aR: [-.05] },
  lutut: { p: [0, -.72, 0], hips: [.1, 0, 0], spine: [.45, 0, 0], chest: [.35, 0, 0], neck: [.45, 0, 0], sR: [-.75, .1, -.15], eR: [-.55], wR: [2.6], sL: [-.35, 0, .2], eL: [-.7], tL: [-1.5, .1, .1], kL: [1.6], aL: [-.1], tR: [.15, 0, -.05], kR: [1.75], aR: [.6] },
  mCaj: { spine: [-.2, -.3, 0], chest: [-.2, -.35, 0], sR: [-2.8, .1, -.35], eR: [-.9], wR: [-.2], sL: [-1.7, 0, .7], eL: [-.7] },
  mTebas: { p: [0, -.3, .1], spine: [.45, .35, 0], chest: [.25, .5, 0], neck: [-.4, -.4, 0], sR: [-.8, .8, 0], eR: [-.15], wR: [1.1], sL: [.4, 0, .7], eL: [-.5] },
  mSeru: { spine: [-.15, 0, 0], chest: [-.2, 0, 0], sR: [-2.5, 0, -.45], eR: [-.5], sL: [-2.5, 0, .45], eL: [-.5] },
  mLempar: { spine: [.4, 0, 0], chest: [.25, 0, 0], sR: [-1.5, .1, -.1], eR: [-.1], sL: [-1.5, -.1, .1], eL: [-.1] }
};

export function buatAdegan(canvas) {
  const kurangGerak = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let nisbah = Math.min(devicePixelRatio, 1.75);
  R.setPixelRatio(nisbah); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.32;
  const S = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, .1, 300);
  S.fog = new T.Fog(0xffffff, 30, 135);
  const K = new EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })); K.addPass(new RenderPass(S, cam));
  const bloom = new UnrealBloomPass(new T.Vector2(256, 256), .4, .7, 1.05); K.addPass(bloom); K.addPass(new OutputPass());
  // Final grade: gentle contrast, cool shadows, warm highlights, sharpening and a vignette.
  const gred = new ShaderPass({ uniforms: { tDiffuse: { value: null }, px: { value: new T.Vector2() } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec2 vUv; uniform sampler2D tDiffuse; uniform vec2 px; void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb, b=(texture2D(tDiffuse,vUv+vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv-vec2(px.x,0.)).rgb+texture2D(tDiffuse,vUv+vec2(0.,px.y)).rgb+texture2D(tDiffuse,vUv-vec2(0.,px.y)).rgb)*.25; c=clamp(c+(c-b)*.32,0.,1.); float l=dot(c,vec3(.3,.59,.11)); c=mix(c,c*c*(3.-2.*c),.22); c+=mix(vec3(-.008,.0,.018),vec3(.022,.008,-.02),smoothstep(.1,.8,l)); vec2 q=vUv-.5; c*=1.-dot(q,q)*.62; gl_FragColor=vec4(c,1.); }" }); K.addPass(gred);
  let guna = true;

  /* ---------- light & sky ---------- */
  const hemi = new T.HemisphereLight(0xffffff, 0x8888aa, 1.5); S.add(hemi);
  const matahari = new T.DirectionalLight(0xffffff, 2.3);
  matahari.position.copy(arahSuria).multiplyScalar(24); matahari.castShadow = true; matahari.shadow.mapSize.set(2048, 2048); matahari.shadow.bias = -.001; matahari.shadow.normalBias = .04;
  Object.assign(matahari.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, far: 60 }); S.add(matahari);
  // A soft light beside the camera keeps faces readable when the sun is behind them.
  const isi = new T.DirectionalLight(0xfff4ea, .95); S.add(isi, isi.target); isi.target.position.set(0, 1.6, -2);
  const lampuFx = new T.PointLight(0xffffff, 0, 22, 1.4); S.add(lampuFx);
  // Night dressing: coloured light behind the enemy and slow mist over the ground.
  const aura = new T.PointLight(0xffffff, 0, 16, 1.6); aura.position.set(1.6, 2.6, -8.5); S.add(aura);
  const sorot = new T.SpotLight(0xdfe8ff, 0, 16, .5, .8, 1.2); S.add(sorot, sorot.target);
  const texKabus = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 128; const x = c.getContext("2d"); for (let i = 0; i < 26; i++) { const r = rnd(18, 46), px = rnd(50, 206), py = rnd(48, 80), q = x.createRadialGradient(px, py, 0, px, py, r); q.addColorStop(0, "rgba(255,255,255,.16)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 256, 128); } return new T.CanvasTexture(c); })();
  const kabusR = Array.from({ length: 9 }, (_, i) => { const p = new T.Sprite(new T.SpriteMaterial({ map: texKabus, transparent: true, depthWrite: false, opacity: 0, fog: false })); p.scale.set(rnd(11, 17), rnd(2.6, 4), 1); p.position.set((i % 2 ? 1 : -1) * rnd(1.5, 9), rnd(.5, 1.1), -5 - i * 3.6); p.userData.f = rnd(0, 6); S.add(p); return p; });
  const dunia = buatDunia(S, R);
  let tema = null, kunciTema = "", hemiAsas = .5, suriaAsas = 3; const kabusAsas = hex(0);
  function setDunia(kunci) {
    if (kunci === kunciTema) return;
    kunciTema = kunci; const L = RUPA[kunci]; tema = { ...TEMA[kunci], jalan: L.tn };
    dunia.bina(tema, kunci); kabusAsas.set(L.hz); hemiAsas = L.malam ? .8 : .4; suriaAsas = L.k;
    hemi.color = hex(L.hz).lerp(hex(L.z), .3); hemi.groundColor = hex(L.tn); matahari.color = hex(L.m); isi.color = hex(L.hz).lerp(hex(0xffffff), .55); rim.value = hex(L.m); aura.color = hex(tema.aksen); kabusR.forEach(p => p.material.color = hex(L.hz).lerp(hex(L.m), .1));
  }

  /* ---------- tweens & effects ---------- */
  const tween = []; let gelap = 0, gelapS = 0, gegar = 0, perlahan = 1;
  const ayun = (d, f) => new Promise(ok => tween.push({ u: 0, d, f, ok })), tunggu = d => ayun(d, () => {});
  const goncang = x => { gegar = Math.max(gegar, kurangGerak ? 0 : x); };
  let fx = new T.Group(); S.add(fx);
  const zarah = [];
  function letup(pos, warna, n, laju = 6, saiz = .5, graviti = 7) {
    for (let i = 0; i < n; i++) { const p = kilau(i % 3 ? warna : 0xffffff, rnd(saiz * .4, saiz * 1.3)); p.position.copy(pos); const v = V3(rnd(-1, 1), rnd(-.3, 1.2), rnd(-1, 1)).normalize().multiplyScalar(rnd(laju * .3, laju)); p.position.addScaledVector(v, rnd(.03, .1)); zarah.push({ p, v, u: 0, h: rnd(.4, 1), s: p.scale.x, gr: graviti, o: .6 }); S.add(p); }
  }
  function debu(x, z, n = 1) { for (let i = 0; i < n; i++) { const p = kilau(hex(tema?.jalan ?? 0xffffff).lerp(hex(0xffffff), .35), rnd(.3, .55), .5, T.NormalBlending); p.position.set(x + rnd(-.15, .15), .12, z + rnd(-.1, .2)); zarah.push({ p, v: V3(rnd(-.7, .7), rnd(.4, 1.3), rnd(1, 3)), u: 0, h: rnd(.35, .6), s: p.scale.x, gr: 1, kembang: 2.2, o: .5 }); S.add(p); } }
  const habis = o => { o.removeFromParent(); o.traverse(x => { x.material?.dispose(); if (!x.isSprite) x.geometry?.dispose(); }); };
  function gelang(pos, warna, r, d = .5, tegak = false) { const a = new T.Mesh(new T.RingGeometry(.82, 1, 56), tambah(warna, .9, 1.6)); a.position.copy(pos); if (tegak) a.quaternion.copy(cam.quaternion); else a.rotation.x = -Math.PI / 2; fx.add(a); ayun(d, k => { a.scale.setScalar(.2 + r * (1 - (1 - k) ** 3)); a.material.opacity = .9 * (1 - k); }).then(() => habis(a)); }
  function bulatan(x, z, r, warna, y = .14) { const a = new T.Mesh(new T.PlaneGeometry(2, 2), tambah(warna, 0, 1.7)); a.material.map = texBulatan; a.rotation.x = -Math.PI / 2; a.position.set(x, y, z); fx.add(a); return { a, set(k, t) { a.scale.setScalar(Math.max(.001, r * k)); a.rotation.z = t; a.material.opacity = Math.min(1, k); } }; }
  function sabit(pos, warna, putar, besar, d = .3) { const a = new T.Mesh(new T.RingGeometry(1.25, 1.95, 44, 1, 0, Math.PI * 1.05), tambah(warna, .75, 1.35)); const P2 = a.geometry.attributes.position; for (let i = 0; i <= 44; i++) { const k = i / 44, th = k * Math.PI * 1.05, w = Math.sin(k * Math.PI) * .42; P2.setXY(i, Math.cos(th) * (1.6 - w * .6), Math.sin(th) * (1.6 - w * .6)); P2.setXY(i + 45, Math.cos(th) * (1.6 + w * .5), Math.sin(th) * (1.6 + w * .5)); } a.position.copy(pos); a.quaternion.copy(cam.quaternion); a.rotateZ(putar); fx.add(a); ayun(d, k => { a.scale.setScalar(besar * (.55 + (1 - (1 - k) ** 3) * .65)); a.rotateZ(-.09); a.material.opacity = .75 * (1 - k * k); }).then(() => habis(a)); }
  const lampu = (pos, warna, kuat, d) => { lampuFx.position.copy(pos); lampuFx.color.set(warna); ayun(d, k => { lampuFx.intensity = kuat * (.22 + gelap * .3) * (1 - k); }); };
  function ledakan(pos, warna, r) {
    const a = new T.Mesh(new T.IcosahedronGeometry(1, 3), tambah(warna, .8, 1.5)), b = new T.Mesh(new T.IcosahedronGeometry(1, 3), tambah(0xffffff, .9, 1.5)), s = kilau(warna, 1, 1); [a, b, s].forEach(x => { x.position.copy(pos); fx.add(x); });
    ayun(.7, k => { const e = 1 - (1 - k) ** 4; a.scale.setScalar(.1 + r * e); b.scale.setScalar(.1 + r * .62 * e); s.scale.setScalar(r * 5 * e); a.material.opacity = .7 * (1 - k); b.material.opacity = .85 * Math.max(0, 1 - k * 1.9); s.material.opacity = 1 - k; }).then(() => [a, b, s].forEach(habis));
    const l = pos.clone(); l.y = .15; gelang(l, warna, r * 2.4, .75); gelang(l, 0xffffff, r * 1.7, .55); letup(pos, warna, 64, 13, 1, 6); lampu(pos, warna, 120, .8); goncang(.42);
  }

  /* ---------- sword trail: a spline ribbon through blade positions ---------- */
  function buatJejak(warna) {
    const MAKS = 14, SUB = 7, n = (MAKS - 1) * SUB + 1, q = new T.BufferGeometry(), pos = new Float32Array(n * 6), col = new Float32Array(n * 6), idx = []; for (let i = 0; i < n - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    q.setIndex(idx); q.setAttribute("position", new T.BufferAttribute(pos, 3)); q.setAttribute("color", new T.BufferAttribute(col, 3));
    const mt = tambah(0xffffff, .6, 1); mt.vertexColors = true; const a = new T.Mesh(q, mt); a.frustumCulled = false; S.add(a); const H2 = []; const w = hex(warna).multiplyScalar(1.7), pt = hex(0xffffff).multiplyScalar(1.6), v = V3(0, 0, 0), u = V3(0, 0, 0);
    const cr = (o, k, a, b, c, d) => { const k2 = k * k, k3 = k2 * k; for (const e of ["x", "y", "z"]) o[e] = .5 * (2 * b[e] + (c[e] - a[e]) * k + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * k2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * k3); };
    return { hidup: false, a, warna(c) { w.copy(hex(c)).multiplyScalar(1.7); }, kosong() { H2.length = 0; q.setDrawRange(0, 0); }, maju(pd, dt, kini) {
      for (const h of H2) h.u += dt; while (H2.length && (H2[H2.length - 1].u > .2 || H2.length > MAKS)) H2.pop();
      if (this.hidup) H2.unshift({ a: pd.pangkal.getWorldPosition(V3(0, 0, 0)), b: pd.hujung.getWorldPosition(V3(0, 0, 0)), u: 0 }); if (H2.length > MAKS) H2.pop();
      if (H2.length < 2) return q.setDrawRange(0, 0); let c = 0;
      for (let i = 0; i < H2.length - 1; i++) for (let s = 0; s < SUB; s++) { const k = s / SUB, A = H2[Math.max(0, i - 1)], B = H2[i], C = H2[i + 1], D = H2[Math.min(H2.length - 1, i + 2)]; cr(v, k, A.a, B.a, C.a, D.a); cr(u, k, A.b, B.b, C.b, D.b); const f = Math.max(0, 1 - mix(B.u, C.u, k) / .2); pos.set([v.x, v.y, v.z, u.x, u.y, u.z], c * 6); col.set([w.r * f * .25, w.g * f * .25, w.b * f * .25, mix(w.r, pt.r, f * f) * f, mix(w.g, pt.g, f * f) * f, mix(w.b, pt.b, f * f) * f], c * 6); c++; }
      q.attributes.position.needsUpdate = q.attributes.color.needsUpdate = true; q.setDrawRange(0, Math.max(0, c - 1) * 6);
    } };
  }

  /* ---------- characters ---------- */
  // Soft contact shadow under each fighter's feet.
  const texTapak = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), q = x.createRadialGradient(64, 64, 4, 64, 64, 62); q.addColorStop(0, "rgba(0,0,0,.8)"); q.addColorStop(.5, "rgba(0,0,0,.36)"); q.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = q; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
  const tapak = [1.5, 2.2].map(s => { const a = new T.Mesh(new T.PlaneGeometry(s, s).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: texTapak, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); a.position.y = .03; a.renderOrder = 1; S.add(a); return a; });
  const namaPose = new Map([[SEDIA, "SEDIA"], ...Object.entries(P).map(([k, v]) => [v, k])]), H = adaModel("hero-l") || adaModel("hero-p") ? heroModel(namaPose, pedangBesar, 0x38e8ff) : buatHero(); H.akar.rotation.y = Math.PI; S.add(H.akar); const jejakH = buatJejak(H.warna), jejakM = buatJejak(0xff4a5e); let gayaH = "lari", fasa = 0;
  let M = null;
  function panggil(lv) {
    if (M) buang(M.akar); const akar = new T.Group(), bm = musuhModel(lv, akar), q = bm?.q || JENIS[lv], bn = bm || q.bina(akar, tema.aksen), w = typeof bn === "function" ? { anim: bn } : bn; akar.position.set(0, 0, -JARAK); S.add(akar);
    M = { akar, w, q, lv, hidup: true, z: HENTI - (lv > 8 ? .9 : lv > 4 ? .4 : 0) };
  }
  // Each kind of enemy has its own voice; bigger bodies sound deeper.
  function raung(kuat = 1, lambat = 0, laju = 1) { if (M) { const [n, k] = [["kecil", 1], ["kecil", 1], ["kecil", .86], ["raung", 1.15], ["hantu", 1.12], ["raung", .95], ["hantu", 1], ["raung", 1.08], ["hantu", .8], ["raung", .85], ["raung", .72]][M.lv]; kesan(n, { kuat, laju: k * laju, pan: -.2, lambat }); } }
  const tengahM = (k = .58) => V3(M.akar.position.x, M.akar.position.y + M.q.tinggi * k, M.akar.position.z + .5);
  const kilat = (akar, w = 0xffffff) => { const a = []; akar.traverse(x => { if (x.isMesh && x.material.emissive) { a.push([x.material, x.material.emissive.clone(), x.material.emissiveIntensity]); x.material.emissive.set(w); x.material.emissiveIntensity = .42; } }); setTimeout(() => a.reverse().forEach(q => { q[0].emissive.copy(q[1]); q[0].emissiveIntensity = q[2]; }), 90); };
  function pukul(warna, kuat) { if (!M) return; kilat(M.akar); M.w.sakit?.(); if (kuat >= 1.3) raung(.45, .06, 1.2); const s = M, x = rnd(-.12, .12) * kuat; ayun(.3, k => { const e = Math.sin(k * Math.PI) * (1 - k); s.akar.position.z = s.z - e * .9 * kuat; s.akar.rotation.x = -e * .28 * kuat; s.akar.rotation.z = e * x; }); }

  // Every rank from Knight up leaves its own mark on a hit. k: 1 a slash, 2 a slam, 3 the end of a spell.
  function gempak(k) {
    const r = H.rank; if (!r || !M) return; const A = H.warna, z = M.z, c = tengahM(), pecah = (n, f) => { for (let i = 0; i < n; i++) f(i, i / n * 6.283 + rnd(-.2, .2)); };
    if (r === 2) { const mt = toon(0xbfe6ff, { emissive: 0x2a8cff, emissiveIntensity: .8, transparent: true, opacity: .9 }); pecah(3 + k * 3, (i, a) => { const t = rnd(.5, .8) + k * .25, q = m(fx, okta(.14 + k * .03, 3.6), mt.clone(), Math.sin(a) * (.8 + k * .2), -1, z + Math.cos(a) * (.8 + k * .2), false); q.rotation.set(Math.cos(a) * .5, 0, -Math.sin(a) * .5); ayun(.55 + k * .12, u => { q.position.y = u < .2 ? mix(-1, t * .6, u * 5) : t * .6; q.material.opacity = .9 * Math.min(1, (1 - u) * 3); }).then(() => habis(q)); }); letup(c, 0xcdeaff, 8 + k * 6, 6, .35); }
    if (r === 3) pecah(1 + k, i => { const a = V3(c.x + rnd(-2, 2), 7.5, z + rnd(-1, .5)), b = V3(c.x + rnd(-.5, .5), .2, z + rnd(.1, .7)), L = [petirMesh(a, b, 0xffffff, .05 + k * .015), petirMesh(a, b, A, .13 + k * .04)]; L.forEach(q => { q.visible = false; fx.add(q); }); ayun(.05 + i * .07, () => {}).then(() => { L.forEach(q => q.visible = true); letup(b, A, 8, 7, .4); gelang(V3(b.x, .15, b.z), A, 1.8, .3); return ayun(.24, u => L.forEach(q => q.material.opacity = (1 - u) * (Math.random() < .3 ? .3 : 1))); }).then(() => L.forEach(habis)); });
    if (r === 4) { const o = semburApi(14 + k * 12, .7 + k * .35, 1.2 + k * .8); o.position.set(c.x, .1, z + .3); fx.add(o); ayun(.6 + k * .15, u => o.userData.maju(u)).then(() => habis(o)); letup(V3(c.x, .5, z + .5), A, 10 + k * 8, 7, .45, -3); gelang(V3(c.x, .15, z), A, 2 + k, .45); }
    if (r === 5) { pecah(2 + k, i => ayun(.001 + i * .055, () => {}).then(() => sabit(c, i % 3 ? A : 0xffffff, i * 2.25 + .4, 1.1 + k * .25 + i * .08, .32))); letup(c, 0xff1238, 12 + k * 8, 10, .4); gelang(c.clone(), A, 1.6 + k * .7, .4, true); }
    if (r === 6) { const o = g(fx, c.x, 0, z), T1 = [[.07, 0xffffff, .5], [.24, A, .22], [.55, A, .07]].map(q => { const a = new T.Mesh(new T.CylinderGeometry(q[0], q[0] * 1.2, 18, 20, 1, true), tambah(q[1], q[2], 1.5)); a.position.y = 9; o.add(a); return [a, q[2]]; }); ayun(.4 + k * .15, u => T1.forEach(([a, p]) => { const s = Math.min(1, u * 7) * (.5 + k * .25) * (1 - u * u); a.scale.set(Math.max(.01, s), 1, Math.max(.01, s)); a.material.opacity = p * (1 - u); })).then(() => habis(o));
      pecah(2 + k * 2, (i, a) => { const q = g(fx), d = V3(c.x + Math.cos(a) * 2.6, 5.5 + (i % 2), z + Math.sin(a) * 1.8), e = V3(c.x + rnd(-.5, .5), .7, z + rnd(-.3, .5)); m(q, okta(.13, 6, 1, .4), nyala(A, 1.9), 0, 0, 0, false); m(q, kotak(.5, .06, .06), nyala(0xfff0c0, 1.6), 0, .5, 0, false); q.position.copy(d); q.quaternion.setFromUnitVectors(V3(0, -1, 0), e.clone().sub(d).normalize()); ayun(.12 + i * .04, () => {}).then(() => ayun(.14, u => q.position.lerpVectors(d, e, u * u))).then(() => { letup(e, A, 7, 7, .4); habis(q); }); });
      pecah(k, i => { const a = V3(c.x + rnd(-2.5, 2.5), 7.5, z - .5), b = V3(c.x, .3, z + .4), L = [petirMesh(a, b, 0xffffff, .05), petirMesh(a, b, A, .15)]; L.forEach(q => fx.add(q)); ayun(.25, u => L.forEach(q => q.material.opacity = 1 - u)).then(() => L.forEach(habis)); }); gelang(V3(c.x, .15, z), A, 2.5 + k, .5); gelang(V3(c.x, .15, z), 0xffffff, 1.6 + k, .4); letup(c, A, 14 + k * 10, 9, .5); }
    lampu(c, A, (30 + k * 18) * (r === 6 ? .45 : 1), .35); goncang(.06 + k * .05 + r * .01);
  }

  /* ---------- magic ---------- */
  function petirMesh(a, b, warna, tebal) {
    const n = 9, t = [], p = []; for (let i = 0; i <= n; i++) { const k = i / n, q = a.clone().lerp(b, k); if (i && i < n) { q.x += rnd(-.5, .5); q.z += rnd(-.4, .4); } t.push(q); }
    const sisi = V3(1, 0, 0).applyQuaternion(cam.quaternion); for (let i = 0; i < n; i++) { const A = t[i], B = t[i + 1], w = sisi.clone().multiplyScalar(tebal); [A.clone().sub(w), A.clone().add(w), B.clone().sub(w), A.clone().add(w), B.clone().add(w), B.clone().sub(w)].forEach(q => p.push(q.x, q.y, q.z)); }
    const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(p, 3)); return new T.Mesh(q, tambah(warna, 1, 2));
  }
  const SIHIR = {
    async meteor(c, W, kena) {
      const jatuh = async (x, z, s, besar) => { const o = g(fx), b = m(o, batuG(s, 1), toon(0x3a2228, { emissive: W, emissiveIntensity: .7 }), 0, 0, 0, false), ek = [0, 1, 2, 3, 4].map(i => { const q = kilau(i < 2 ? 0xfff0c0 : W, s * (4.4 - i * .5), .9 - i * .15); q.position.set(-i * s * .75, i * s * 1.7, -i * s * .5); o.add(q); return q; }); await ayun(besar ? .75 : .45, k => { const e = k * k; o.position.set(mix(x - 5, x, e), mix(15, .5, e), mix(z - 4, z, e)); b.rotation.x += .2; b.rotation.z += .15; }); const q = V3(x, .8, z); habis(o); letup(q, W, besar ? 50 : 22, besar ? 13 : 8, .9); gelang(V3(x, .15, z), W, besar ? 5 : 2.6); lampu(q, W, 80, .4); goncang(besar ? .5 : .2); if (!besar) kena(); };
      const T1 = [[-.9, .4], [1, -.3], [.1, .7]].map(async (q, i) => { await tunggu(i * .24 + .001); await jatuh(c.x + q[0], c.z + q[1], .42); }); await Promise.all(T1); await jatuh(c.x, c.z, 1.35, true);
    },
    async petir(c, W, kena) {
      const aw = [0, 1, 2, 3, 4, 5].map(i => { const q = kilau(0x23264a, 6, 0, T.NormalBlending); q.position.set(c.x + (i - 2.5) * 1.6, 8.6 + (i % 2) * .5, c.z - .6); fx.add(q); return q; }); await ayun(.35, k => aw.forEach(q => q.material.opacity = k * .85));
      for (let i = 0; i < 6; i++) { const x = i > 4 ? 0 : rnd(-1.1, 1.1), a = V3(c.x + x * 1.8, 9, c.z), b = V3(c.x + x * .5, .15, c.z + rnd(-.2, .6)), L = i > 4 ? [petirMesh(a, b, 0xffffff, .17), petirMesh(a, b, W, .3), petirMesh(a, b, W, .22), petirMesh(a, b, 0xffffff, .1)] : [petirMesh(a, b, 0xffffff, .07), petirMesh(a, b, W, .15)]; L.forEach(q => fx.add(q)); b.y = .6; letup(b, W, 16, 9, .55); gelang(V3(b.x, .15, b.z), W, 2.3, .35); lampu(V3(b.x, 3, b.z + 1), W, 130, .25); goncang(.22); if (i % 2 === 0 && i < 5) kena(); ayun(i > 4 ? .4 : .2, k => L.forEach(q => q.material.opacity = (1 - k) * (Math.random() < .3 ? .3 : 1))).then(() => L.forEach(habis)); await tunggu(i > 3 ? .3 : .17); } aw.forEach(habis);
    },
    async lohong(c, W, kena) {
      const o = g(fx, c.x, c.y + 1.5, c.z), t = m(o, bola(1), nyala(0x000000), 0, 0, 0, false), c1 = [1.25, 1.65, 2.15].map((r, i) => { const q = new T.Mesh(new T.RingGeometry(r, r + .3, 60, 1, i, 5), tambah(i ? W : 0xffffff, .9, 1.7)); q.rotation.x = -1.2; o.add(q); return q; }), h = kilau(W, 7, .8); o.add(h); const z = []; let n = 0; const asal = M.akar.position.y;
      await ayun(1.75, k => { const s = Math.min(1, k * 3.2) * (1 + .12 * Math.sin(k * 40)); o.scale.setScalar(s); c1.forEach((q, i) => q.rotation.z -= .16 + i * .05); if (z.length < 70) { const q = kilau(Math.random() < .3 ? 0xffffff : W, rnd(.2, .6)); q.userData = { a: rnd(0, 6.3), r: rnd(4, 6), y: rnd(-2, 2) }; fx.add(q); z.push(q); } z.forEach(q => { const u = q.userData; u.r *= .93; u.a += .2 / (u.r * .3 + .25); u.y *= .93; q.position.set(c.x + Math.cos(u.a) * u.r, c.y + 1.5 + u.y, c.z + Math.sin(u.a) * u.r); if (u.r < .4) { u.r = rnd(4, 6); u.y = rnd(-2, 2); } }); if (M) { M.akar.position.y = asal + k * .75 + Math.sin(k * 60) * .05; M.akar.rotation.y = Math.sin(k * 30) * .15 * k; } if (k > .3 + n * .25 && n < 3) { n++; kena(); goncang(.12); } });
      await ayun(.22, k => o.scale.setScalar(1 - k * .95)); habis(o); z.forEach(habis); if (M) { M.akar.position.y = asal; M.akar.rotation.y = 0; }
    },
    async bilah(c, W, kena) {
      const n = 9, B = Array.from({ length: n }, (_, i) => { const o = g(fx), b = m(o, okta(.3, 4.6, 1, .35), toon(W, { emissive: W, emissiveIntensity: .8, transparent: true, opacity: .92 }), 0, 0, 0, false); m(o, okta(.13, 5, 1, 1), nyala(0xffffff, 1.7), 0, 0, 0, false); m(o, kotak(1, .1, .12), nyala(W, 1.8), 0, .85, 0, false); o.add(kilau(W, 2.2, .45)); o.scale.setScalar(.001); return { o, a: i / n * 6.283 }; });
      await ayun(.8, k => B.forEach((q, i) => { const s = Math.min(1, Math.max(0, k * 2.4 - i * .14)), a = q.a + k * 2.4; q.o.scale.setScalar(Math.max(.001, halus(s))); q.o.position.set(c.x + Math.cos(a) * 2.5, 5.6 + Math.sin(k * 9 + i) * .12, c.z + Math.sin(a) * 2.5); q.o.lookAt(c.x, 5.6, c.z); }));
      await Promise.all(B.map(async (q, i) => { await tunggu(i * .085 + .001); const a = q.o.position.clone(), b = V3(c.x + rnd(-.65, .65), .75, c.z + rnd(-.4, .6)), d = b.clone().sub(a).normalize(); q.o.quaternion.setFromUnitVectors(V3(0, -1, 0), d); await ayun(.17, k => q.o.position.lerpVectors(a, b, k * k)); letup(b, W, 9, 7, .5); gelang(V3(b.x, .15, b.z), W, 1.7, .3); goncang(.14); if (i % 3 === 0) kena(); })); await tunggu(.16); B.forEach(q => habis(q.o));
    },
    async cahaya(c, W, kena) {
      const o = g(fx, c.x, 0, c.z), S1 = [[.35, 0xffffff, .95], [.75, W, .55], [1.25, W, .25]].map(q => { const a = new T.Mesh(new T.CylinderGeometry(q[0], q[0] * 1.15, 26, 28, 1, true), tambah(q[1], q[2], 1.6)); a.position.y = 13; o.add(a); return a; }), G = Array.from({ length: 6 }, (_, i) => { const a = new T.Mesh(new T.TorusGeometry(1.7, .035, 6, 50), tambah(i % 2 ? 0xffffff : W, .9, 1.8)); a.rotation.x = Math.PI / 2; o.add(a); return a; }); let n = 0;
      await ayun(.3, k => S1.forEach(q => q.scale.set(.06, 1, .06))); gegar = .1;
      await ayun(1.35, k => { const s = Math.min(1, k * 5) * (1 + Math.sin(k * 75) * .07) * (k > .88 ? (1 - k) / .12 : 1); S1.forEach(q => q.scale.set(Math.max(.02, s), 1, Math.max(.02, s))); G.forEach((q, i) => { const u = (k * 2 + i / 6) % 1; q.position.y = 9 * (1 - u) + .2; q.scale.setScalar(.6 + u * .9); q.material.opacity = Math.sin(u * 3.14) * .9; }); if (Math.random() < .6) letup(V3(c.x, .4, c.z), W, 3, 8, .5, -3); gegar = Math.max(gegar, kurangGerak ? 0 : .09); lampuFx.position.set(c.x, 3, c.z + 2); lampuFx.color.set(W); lampuFx.intensity = 22 * s; if (k > .12 + n * .28 && n < 3) { n++; kena(); } }); lampuFx.intensity = 0; habis(o);
    },
    async pusar(c, W, kena) {
      const Z = Array.from({ length: 90 }, (_, i) => { const q = kilau(i % 4 ? W : 0xffffff, rnd(.35, 1.0), .8); q.userData = { h: i / 90, a: i * .9 }; fx.add(q); return q; }), G = Array.from({ length: 7 }, (_, i) => { const q = new T.Mesh(new T.TorusGeometry(1, .07, 6, 44, 4.6), tambah(i % 2 ? 0xffffff : W, .7, 1.4)); q.rotation.x = Math.PI / 2; fx.add(q); return q; }); let n = 0; const y0 = M.akar.position.y;
      await ayun(1.75, k => { const b = Math.min(1, k * 2.6), r = h => (.75 + h * 1.9) * b; Z.forEach(q => { const u = q.userData; u.a += .24 - u.h * .09; const h = (u.h + k * .9) % 1; q.position.set(c.x + Math.cos(u.a) * r(h), h * 6.4 * b + .1, c.z + Math.sin(u.a) * r(h)); q.material.opacity = .85 * (1 - h * .6); }); G.forEach((q, i) => { const h = i / 7; q.position.set(c.x, h * 6 * b + .3, c.z); q.scale.setScalar(Math.max(.01, r(h))); q.rotation.z -= .3 - h * .1; }); if (M) { M.akar.position.y = y0 + b * .85 + Math.sin(k * 20) * .1; M.akar.rotation.y = k * k * 12.566; } if (k > .28 + n * .24 && n < 3) { n++; kena(); goncang(.14); } });
      Z.forEach(habis); G.forEach(habis); if (M) { M.akar.position.y = y0; M.akar.rotation.y = 0; }
    }
  };

  /* ---------- camera & loop ---------- */
  const JARAK = 60, HENTI = -6.6;
  const POS = { lari: [[.5, 2.7, 5.9], [0, 2.0, -7]], lawan: [[-4.7, 2.15, 4.9], [.1, 1.75, -3.4]], aksi: [[-5.6, 1.7, .4], [.2, 1.65, -3.9]], lompat: [[-6.3, 1.9, 1], [.2, 2.25, -3.9]], seru: [[-2.6, 1.05, -3.6], [.1, 2.15, 0]], sihir: [[-4.2, 1.5, 5.6], [0, 3.1, -5.5]], menang: [[-1.7, 1.75, -4.1], [0, 1.65, 0]], menu: [[-2.7, 1.5, -4.3], [.1, 1.72, 0]] };
  let mod = "menu", W = 1, HH = 1, laju = 0, sasaranLaju = 11, ofs = 0, panelAtas = 0, panelKiri = 0, kalk = 0, ofsX = 0, fovAsas = 50, kLaju = 3.4, langkah = 0;
  let ks = Math.atan2(POS.menu[0][0], POS.menu[0][2]), kj = Math.hypot(POS.menu[0][0], POS.menu[0][2]), kH = 0; const cp = V3(...POS.menu[0]), cl = V3(...POS.menu[1]), v2 = V3(0, 0, 0);
  // Wide screens (same query and column width as index.html): menus sit in a right-hand column. In a fight the question is bottom left, so the hero stands to its right, and both fighters move left while FZCalc is open.
  const mqSisi = matchMedia("(min-width:900px) and (min-height:501px) and (min-aspect-ratio:11/10)"); let lajur = 0;
  const fovUntuk = n => n < 1 ? Math.min(80, 2 * Math.atan(Math.tan(23 * Math.PI / 180) / n) * 180 / Math.PI) : 50;
  function saiz() { W = innerWidth; HH = innerHeight; lajur = mqSisi.matches ? Math.min(580, Math.max(390, W * .4)) : 0; R.setPixelRatio(nisbah); R.setSize(W, HH, false); K.setPixelRatio(nisbah); K.setSize(W, HH); bloom.setSize(W * nisbah * .5, HH * nisbah * .5); gred.uniforms.px.value.set(1 / (W * nisbah), 1 / (HH * nisbah)); cam.aspect = W / HH; fovAsas = fovUntuk(cam.aspect); }
  addEventListener("resize", saiz); saiz();
  const garisLaju = Array.from({ length: 16 }, () => { const a = new T.Mesh(new T.PlaneGeometry(.025, 1), tambah(0xffffff, 0)); a.rotation.x = -Math.PI / 2; a.position.set((Math.random() < .5 ? -1 : 1) * rnd(1.7, 5), rnd(.4, 4.2), rnd(-24, 6)); S.add(a); return a; });
  const terbang = Array.from({ length: 30 }, () => { const p = kilau(0xffffff, rnd(.07, .2), .6); p.position.set(rnd(-9, 9), rnd(.4, 7), rnd(-22, 7)); S.add(p); return p; });
  let jejak = null, rintang = null, lompat = 0, sebelum = performance.now(), masa = 0, lambat = 0, bil = 0;
  function bingkai(kini) {
    requestAnimationFrame(bingkai);
    const nyata = (kini - sebelum) / 1000, dt = Math.min(.05, nyata) * perlahan; sebelum = kini; masa += dt;
    // Lower the picture quality on slow phones instead of dropping frames.
    if (nyata < .3 && ++bil > 60) { lambat = mix(lambat, nyata, .03); if (lambat > .042) { if (nisbah > 1) nisbah = Math.max(1, nisbah - .35); else { guna = false; H.ringkas?.(); } dunia.kualiti(nisbah > 1 ? .7 : .4); saiz(); lambat = 0; bil = -60; } }
    for (let i = tween.length - 1; i >= 0; i--) { const w = tween[i]; w.u += dt; const k = Math.min(1, w.u / w.d); w.f(k); if (k >= 1) { tween.splice(tween.indexOf(w), 1); w.ok(); } }
    laju = mix(laju, sasaranLaju, 1 - Math.exp(-dt * 6)); const d = laju * dt;
    dunia.maju(d, masa, gelap, cam, mod === "lari");
    if (M && jejak) {
      M.akar.position.z = Math.min(M.z, M.akar.position.z + d); const baki = M.z - M.akar.position.z;
      if (baki < 10 && mod === "lari") { mod = "lawan"; kLaju = 3; }
      sasaranLaju = baki < 5 ? Math.max(2.4, baki * 3) : 14.5;
      if (baki <= .01) { sasaranLaju = 0; laju = 0; gayaH = "sedia"; H.ke(SEDIA, 9); debu(0, -.3, 9); raung(.8, .15); const f = jejak; jejak = null; f(); }
    }
    if (rintang) { rintang.position.z += d; if (!lompat && rintang.position.z > -laju * .4) { lompat = 1; ayun(.82, k => { H.akar.position.y = Math.sin(k * Math.PI) * 1.75; H.pusing.rotation.x = 6.2832 * halus(Math.min(1, Math.max(0, (k - .1) / .75))); }).then(() => { H.akar.position.y = 0; H.pusing.rotation.x = 0; lompat = 0; debu(0, 0, 8); }); H.main([[.2, P.gulung], [.62, P.gulung], [.82, P.pecut]]); kesan("lompat", { kuat: .5 }); kesan("langkah", { kuat: .8, laju: .8, lambat: .8 }); } if (rintang.position.z > 10) { buang(rintang); rintang = null; } }
    if (gayaH === "lari") { fasa += dt * (4.5 + laju * .52); if (!H.aktif()) H.model ? H.lari(laju) : H.ke(poseLari(fasa), 26); const l = Math.floor((fasa + 1.2) / Math.PI); if (l !== langkah && !lompat) { langkah = l; debu(l % 2 ? .17 : -.17, .1, 2); kesan("langkah", { kuat: mod === "menu" ? .13 : .38, pan: l % 2 ? .15 : -.15, ragam: .1 }); } }
    H.maju(dt); H.kain(masa, laju); if (gayaH === "sedia") H.tubuh.position.y = -1.5 + Math.sin(masa * 2.4) * .018;
    if (M) { M.w.rig?.maju(dt); if (M.hidup) M.w.anim(masa); }
    tapak[0].position.set(H.akar.position.x, .03, H.akar.position.z); tapak[0].material.opacity = Math.max(0, 1 - H.akar.position.y * .5); tapak[1].visible = !!M?.hidup; if (M) { tapak[1].position.set(M.akar.position.x, .03, M.akar.position.z); tapak[1].scale.setScalar([0, .7, .7, .9, .8, 1.4, .9, 1.1, 1, 1.3, 1.4][M.lv]); }
    S.updateMatrixWorld(); jejakH.maju(H.pd, dt); if (M?.w.pd) jejakM.maju(M.w.pd, dt);
    for (let i = zarah.length - 1; i >= 0; i--) { const z = zarah[i]; z.u += dt; z.v.y -= z.gr * dt; z.p.position.addScaledVector(z.v, dt); if (z.kembang) z.p.position.z += d * .4; const k = z.u / z.h; z.p.material.opacity = (z.o || 1) * Math.max(0, 1 - k); z.p.scale.setScalar(z.s * (z.kembang ? 1 + k * z.kembang : 1 - k * .6)); if (k >= 1) { z.p.removeFromParent(); z.p.material.dispose(); zarah.splice(i, 1); } }
    kabusR.forEach((p, i) => { p.position.z += d; p.position.x += Math.sin(masa * .12 + p.userData.f) * dt * .5; if (p.position.z > 3) p.position.z -= 34; p.material.opacity = tema?.malam ? .5 * Math.min(1, Math.max(0, (1 - p.position.z) / 6)) * (.7 + .3 * Math.sin(masa * .3 + i)) * (1 - gelap * .7) : 0; });
    sorot.intensity = mix(sorot.intensity, M?.hidup && tema?.malam ? 75 : 0, 1 - Math.exp(-dt * 4)); if (M) { sorot.target.position.set(0, M.q.tinggi * .6, M.akar.position.z); sorot.position.set(3.2, M.q.tinggi + 2, M.akar.position.z + 5); }
    aura.intensity = (tema?.malam ? 20 : 0) * (1 - gelap * .5);
    terbang.forEach((p, i) => { p.position.z += d * .9; p.position.y += Math.sin(masa + i) * .004; if (p.position.z > 8) p.position.z -= 30; });
    const pc = kurangGerak ? 0 : Math.max(0, (laju - 9) / 6); garisLaju.forEach(a => { a.position.z += d * 2.1; a.scale.y = 1 + pc * 3; a.visible = pc > 0 && mod === "lari"; a.material.opacity = pc * .3; if (a.position.z > 8) a.position.z -= rnd(30, 40); });
    gelap = mix(gelap, gelapS, 1 - Math.exp(-dt * 5)); bloom.strength = tema?.malam ? .42 : .24 + gelap * .2; hemi.intensity = hemiAsas * (1 - gelap * .6); matahari.intensity = suriaAsas * (1 - gelap * .74); isi.intensity = (tema?.malam ? 1.35 : 1.15) * (1 - gelap * .45); S.environmentIntensity = (tema?.malam ? 1.5 : .85) * (1 - gelap * .6); S.fog.color.copy(kabusAsas).multiplyScalar(1 - gelap * .86);
    const Q = POS[mod], a = 1 - Math.exp(-dt * kLaju), tg = M && ["lawan", "sihir", "aksi"].includes(mod) ? Math.max(0, M.q.tinggi - 3) : 0, zum = 1 + tg * (cam.aspect > 1 ? .24 : .08); ks = mix(ks, Math.atan2(Q[0][0], Q[0][2]), a); kj = mix(kj, Math.hypot(Q[0][0], Q[0][2]) * zum, a); cp.set(Math.sin(ks) * kj, mix(cp.y, Q[0][1], a), Math.cos(ks) * kj); v2.set(...Q[1]).y += tg * .3; cl.lerp(v2, a);
    cam.position.copy(cp); if (mod === "lawan" && !kurangGerak) { cam.position.x += Math.sin(masa * .28) * .75; cam.position.y += Math.sin(masa * .21) * .22; } if (mod === "lari" && !kurangGerak) { cam.position.x += Math.sin(masa * 1.1) * .35; cam.position.y += Math.sin(fasa * 2) * .035; }
    if (gegar > .001) { cam.position.x += rnd(-gegar, gegar); cam.position.y += rnd(-gegar, gegar); gegar *= Math.exp(-dt * 7); }
    const lw = ["lawan", "aksi", "lompat", "seru", "sihir"].includes(mod);
    isi.position.set(cam.position.x + 1.2, cam.position.y + 1.4, cam.position.z); cam.lookAt(cl); if (mod === "lari" && !kurangGerak) cam.rotateZ(Math.sin(masa * 1.1) * .02); cam.fov = mix(cam.fov, (lajur && lw ? 54 + Math.min(7, tg * 3.5) : fovAsas) + pc * (mod === "lari" ? 7 : 0), a);
    const sisi = panelKiri > W * .3 && HH < 500 && lw; ofsX = mix(ofsX, sisi ? .5 - panelKiri / 2 / W : lajur && lw ? (kalk ? kalk / 2 / W : panelAtas ? -.06 : 0) : mod === "menu" && lajur ? lajur / 2 / W : mod === "menu" && cam.aspect > 1.2 ? .22 : 0, a);
    ofs = mix(ofs, sisi ? -.06 : lajur && mod === "menu" ? 0 : lw ? (panelAtas ? Math.max(.05, .5 - (panelAtas + 70) / 2 / HH) : .17) : mod === "menu" ? (cam.aspect > 1.2 ? .02 : cam.aspect > .6 ? -.02 : .02) : 0, a);
    cam.setViewOffset(W, HH, ofsX * W, ofs * HH, W, HH);
    guna ? K.render() : R.render(S, cam);
  }
  requestAnimationFrame(bingkai);

  function bersih() {
    tween.length = 0; jejak = null; lompat = 0; gelapS = 0; perlahan = 1; lampuFx.intensity = 0; jejakH.hidup = jejakM.hidup = false; jejakH.kosong(); jejakM.kosong(); habis(fx); fx = new T.Group(); S.add(fx);
    H.akar.position.set(0, 0, 0); H.akar.rotation.set(0, Math.PI, 0); H.pusing.rotation.set(0, 0, 0); H.tubuh.position.y = -1.5; if (rintang) { buang(rintang); rintang = null; } if (M) { buang(M.akar); M = null; }
  }
  const lompatBalik = async z0 => { jejakH.hidup = false; mod = "lawan"; kLaju = 3; H.main([[.16, P.gulung], [.5, SEDIA]]); debu(0, z0, 5); await ayun(.5, k => { H.akar.position.z = z0 * (1 - halus(k)); H.akar.position.y = Math.sin(k * Math.PI) * 1.15; }); H.akar.position.set(0, 0, 0); debu(0, 0, 5); H.ke(SEDIA, 9); };

  return {
    setDunia,
    hero(w, r = 0) { H.tukar?.(w, r); jejakH.warna(H.warna); },
    // A short reveal when a new rank is reached: the suit changes in a burst of its own colour.
    async naik(w, r) { const c = V3(0, 1.4, 0); gelapS = .5; for (let i = 0; i < 3; i++) gelang(V3(0, .12, 0), H.warna, 1.6 + i, .5); await tunggu(.2); this.hero(w, r); const W0 = H.warna; letup(c, W0, 46, 7, .6, 1); gelang(V3(0, .12, 0), W0, 4.5, .8); gelang(V3(0, .12, 0), 0xffffff, 3, .6); lampu(V3(0, 2, -2), W0, 30, .9); goncang(.15); await tunggu(.5); gelapS = 0; await tunggu(1.6); },
    menu() { bersih(); mod = "menu"; kLaju = 3.4; gayaH = "lari"; sasaranLaju = 11; },
    async lari(lv) {
      bersih(); panggil(lv); gayaH = "lari"; mod = "lari"; kLaju = 2.1; sasaranLaju = 14.5;
      rintang = g(S, 0, 0, -34); m(rintang, tirus([[-2.5, .42, .1], [-.8, .36, -.05], [.9, .38, .05], [2.6, .46, -.1]], t => .36 - t * .08 + .02 * Math.sin(t * 21), 40, 22), toon(0x5b4632, { jenis: "kayu", lumut: RUPA[kunciTema].l > .5 ? RUPA[kunciTema].r2 : null, lumutK: .7 })); m(rintang, tirus([[1.2, .5, 0], [1.4, .95, .1], [1.75, 1.25, .1]], t => .11 * (1 - t * .7)), toon(0x5b4632, { jenis: "kayu" })); m(rintang, batuHalus(.42, 1.2, .8, 1, 4), toon(RUPA[kunciTema].bt, { jenis: "batu" }), -2.3, .15, .45);
      await new Promise(ok => jejak = ok);
    },
    // tier 1: two-hit combo. tier 2: leaping slam. tier 3: chapter spell. genting adds a flurry.
    async serang(tahap, genting, kena) {
      gayaH = "serang"; const W0 = genting > 1 ? 0xffc23d : H.rank ? H.warna : tema.aksen, // a full combo turns every effect gold
         zS = M.z + 2.05; H.tubuh.position.y = -1.5; let ke = 0; const hit = n => () => kena(ke++, n);
      if (tahap === 3) {
        const h = hit(genting ? 5 : 4), bl = bulatan(0, 0, 2.3, W0), b2 = bulatan(0, M.z, 3.1, W0); mod = "seru"; kLaju = 4.2; gelapS = 1; kesan("seru", { kuat: .8, ragam: 0 });
        H.main([[.32, P.hadap], [.75, P.hadap], [1.1, P.seru], [1.5, P.seru]]); const hl = kilau(W0, .1, .9); fx.add(hl);
        await ayun(1.45, k => { bl.set(Math.min(1, k * 2.4), k * 4); H.pd.hujung.getWorldPosition(hl.position); hl.scale.setScalar(.3 + k * 2.6); H.akar.position.y = halus(Math.min(1, Math.max(0, k * 2 - .9))) * .35; if (Math.random() < .75) { const a = rnd(0, 6.3), p = kilau(Math.random() < .3 ? 0xffffff : W0, rnd(.15, .45)); p.position.set(Math.cos(a) * 2, .1, Math.sin(a) * 2); zarah.push({ p, v: V3(-Math.cos(a) * 1.6, rnd(2.5, 5), -Math.sin(a) * 1.6), u: 0, h: rnd(.5, .9), s: p.scale.x, gr: -2 }); S.add(p); } });
        mod = "sihir"; kLaju = 5; H.main([[.16, P.angkat], [.32, P.lepas], [1.2, P.lepas]]); jejakH.hidup = true; kesan("ayun", { kuat: .8, laju: .85 }); ayun(.5, k => { b2.set(halus(k), -k * 3); H.akar.position.y = .35 * (1 - k); }); await tunggu(.34); jejakH.hidup = false; habis(hl); goncang(.12);
        const c = tengahM(.5); kesan("s_" + tema.sihir, { ragam: .02 }); await SIHIR[tema.sihir](c, W0, () => { h(); pukul(W0, .5); });
        ledakan(tengahM(.5), W0, genting ? 4 : 3); pukul(W0, 1.6); h(); gempak(3); if (genting) { await tunggu(.2); for (let i = 0; i < 3; i++) sabit(tengahM(), i % 2 ? W0 : 0xffffff, i * 2.1, 1.9, .45); goncang(.4); h(); }
        gelapS = 0; ayun(.5, k => { bl.set(1 - k, 4 + k); b2.set(1 - k, -3 - k); }).then(() => { habis(bl.a); habis(b2.a); }); await tunggu(.65); mod = "lawan"; kLaju = 3; H.ke(SEDIA, 7); await tunggu(.3); gayaH = "sedia"; return;
      }
      mod = tahap === 2 ? "lompat" : "aksi"; kLaju = 5; debu(0, 0, 8);
      if (tahap === 2) {
        const n = genting ? 5 : 3, h = hit(n); H.main([[.14, P.pecut], [.34, P.gulung], [.66, P.angkat], [.8, P.hentam], [1.25, P.hentam]]);
        await ayun(.14, k => H.akar.position.z = zS * .12 * k); jejakH.hidup = true; kesan("lompat", { kuat: .8 }); kesan("libas", { kuat: .7, lambat: .42 });
        await ayun(.62, k => { H.akar.position.z = mix(zS * .12, zS, halus(k)); H.akar.position.y = Math.sin(Math.min(1, k * 1.02) * Math.PI * .92) * (H.model ? 1.1 : 2.1); if (!H.model) H.pusing.rotation.x = 6.2832 * halus(Math.min(1, k / .78)); }); H.akar.position.y = 0; H.pusing.rotation.x = 0;
        const c = tengahM(), l = V3(0, .15, M.z + .4); h(); pukul(W0, 1.3); gempak(2); goncang(.3); sabit(c, 0xffffff, 1.4, 1.5); gelang(l, W0, 4.6, .55); gelang(l, 0xffffff, 3, .4); letup(V3(0, .5, M.z + .6), W0, 40, 10, .7); lampu(c, W0, 90, .5);
        const kr = Array.from({ length: 7 }, (_, i) => { const q = m(fx, okta(.3, 3.4), toon(W0, { emissive: W0, emissiveIntensity: .75 }), Math.sin(i / 7 * 6.28) * 1.15, -1.2, M.z + Math.cos(i / 7 * 6.28) * 1.15); q.rotation.set(Math.cos(i / 7 * 6.28) * .45, 0, -Math.sin(i / 7 * 6.28) * .45); return q; });
        ayun(.75, k => kr.forEach((q, i) => { q.position.y = k < .25 ? mix(-1.2, .7, k * 4) : k > .7 ? mix(.7, -1.6, (k - .7) / .3) : .7; })).then(() => kr.forEach(habis)); await tunggu(.13); h(); pukul(W0, .8); await tunggu(.14); h(); pukul(W0, .8); jejakH.hidup = false; if (genting) await rentak(h, W0, 2); else await tunggu(.18); await lompatBalik(zS);
      } else {
        const h = hit(genting ? 5 : 2); H.main([[.2, P.pecut], [.4, P.angkat], [.52, P.tebas1], [.64, P.ikut1], [.8, P.kiri], [.92, P.tebas2], [1.06, P.ikut2], [1.3, P.ikut2]]);
        ayun(.4, k => { H.akar.position.z = zS * halus(k); H.akar.position.y = Math.sin(k * Math.PI) * .35; }).then(() => debu(0, zS, 5)); await tunggu(.38); jejakH.hidup = true; kesan("ayun", { kuat: .85 }); kesan("ayun", { kuat: .85, lambat: .4 }); await tunggu(.13); const tk = r => { const c = tengahM(); h(); pukul(W0, .8); gempak(1); letup(c, W0, 18, 8, .5); sabit(c, W0, r, 1.05, .24); goncang(.13); lampu(c, W0, 40, .25); };
        tk(.9); await tunggu(.4); tk(3.2); await tunggu(.2); jejakH.hidup = false; if (genting) await rentak(h, W0, 3); await lompatBalik(zS);
      }
      gayaH = "sedia";
    },
    async kena(kenaF) {
      const s = M, r = s.w.rig, gaya = s.w.gaya || SEDIA, A = tema.aksen, cara = s.q.serang; H.tubuh.position.y = -1.5; raung(.9);
      const tamat = () => { letup(V3(0, 1.5, -.4), 0xff4a5e, 26, 7, .6); kilat(H.akar, 0xff5566); goncang(.26); gelang(V3(0, 1.5, -.3), 0xff4a5e, 2, .35, true); H.main([[.1, P.sakit], [.42, P.sakit], [.8, SEDIA]]); gayaH = "sakit"; kenaF(); ayun(.55, k => { H.akar.position.z = Math.sin(k * Math.PI) * .75; }); };
      if (cara === "bola") {
        r?.main([[.35, P.mSeru], [.75, P.mSeru], [.92, P.mLempar], [1.5, gaya]]); kesan("bola_caj", { kuat: .8, ragam: 0 }); kesan("bola", { kuat: .9, lambat: .85 }); const b = kilau(0xff3d6e, .1, 1), i = m(fx, bola(.24), nyala(A, 2.4), 0, 0, 0, false); fx.add(b); const a = V3(0, s.q.tinggi * .85 + .3, s.z + 1.1), bl = bulatan(0, s.z, 1.9, 0xff4a6e);
        await ayun(.85, k => { b.position.copy(a); i.position.copy(a); i.scale.setScalar(.2 + k * 1.3); b.scale.setScalar(.4 + k * 2.8 + Math.sin(k * 50) * .15); bl.set(Math.min(1, k * 2), k * 3); if (Math.random() < .5) { const p = kilau(A, .3), v = V3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(1.6); p.position.copy(a).add(v); zarah.push({ p, v: v.multiplyScalar(-2.4), u: 0, h: .5, s: .3, gr: 0 }); S.add(p); } });
        const t = V3(0, 1.45, -.3); await ayun(.27, k => { b.position.lerpVectors(a, t, k * k); b.position.y += Math.sin(k * Math.PI) * .5; i.position.copy(b.position); }); habis(b); habis(i); tamat(); ayun(.4, k => bl.set(1 - k, 3 + k)).then(() => habis(bl.a));
      } else if (cara === "tebas") {
        jejakM.kosong(); r.main([[.35, P.mCaj], [.62, P.mCaj], [.74, P.mTebas], [1.0, P.mTebas], [1.5, gaya]]); await ayun(.42, k => s.akar.position.z = s.z - Math.sin(k * 1.57) * .5); jejakM.hidup = true; kesan("libas", { laju: M.lv > 7 ? .85 : 1 }); await ayun(.24, k => s.akar.position.z = mix(s.z - .5, -2.3, halus(k))); sabit(V3(0, 1.6, -.4), 0xff4a5e, .9, 1.1); tamat(); await tunggu(.15); jejakM.hidup = false; await ayun(.45, k => s.akar.position.z = mix(-2.3, s.z, halus(k)));
      } else {
        r?.main([[.3, P.mCaj], [.5, P.mTebas], [.75, P.mTebas], [1.15, gaya]]); await ayun(.34, k => { s.akar.position.z = s.z - Math.sin(k * 1.57) * .8; s.akar.rotation.x = -k * .2; s.akar.scale.set(1 + k * .05, 1 - k * .1, 1 + k * .05); });
        kesan("ayun", { laju: .75 }); await ayun(.2, k => { s.akar.position.z = mix(s.z - .8, -2.4, halus(k)); s.akar.position.y = Math.sin(k * Math.PI) * .7; s.akar.rotation.x = mix(-.2, .25, k); s.akar.scale.set(1, 1, 1); }); [-.3, 0, .3].forEach(x => sabit(V3(x, 1.5 + x, -.4), 0xff4a5e, .9, .85, .28)); tamat();
        await ayun(.45, k => { s.akar.position.z = mix(-2.4, s.z, halus(k)); s.akar.position.y = Math.sin(k * Math.PI) * .4; s.akar.rotation.x = .25 * (1 - k); }); s.akar.position.y = 0;
      }
      s.akar.position.z = s.z; s.akar.rotation.x = 0; await tunggu(.25); H.akar.position.z = 0; gayaH = "sedia"; H.ke(SEDIA, 9);
    },
    async tewas() {
      const c = tengahM(.5), s = M; s.hidup = false; perlahan = .4; kesan("tumbang", { laju: s.lv > 4 ? .88 : 1.05 }); goncang(.2); letup(c, tema.aksen, 30, 6, .7, 1); await tunggu(.22); perlahan = 1;
      const tg = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, q = new T.Mesh(new T.PlaneGeometry(.12, 7), tambah(i % 2 ? 0xffffff : tema.aksen, 0, 1.5)); q.position.set(c.x + Math.cos(a) * .9, 3, c.z + Math.sin(a) * .9); fx.add(q); tg.push(q); }
      await ayun(.95, k => { const e = 1 - k; s.akar.scale.set(e, 1 + k * .35, e); s.akar.position.y = k * k * 1.8; s.akar.rotation.y = k * k * 7; tg.forEach((q, i) => { q.material.opacity = Math.sin(Math.min(1, k * 1.15) * 3.14) * .8; q.position.y = 3 + k * 1.5; }); if (Math.random() < .8) letup(V3(c.x + rnd(-.7, .7), rnd(.2, s.q.tinggi), c.z), tema.aksen, 3, 3, .5, -4); });
      tg.forEach(habis); ledakan(V3(c.x, c.y + 1, c.z), tema.aksen, 1.6); buang(s.akar); M = null; gayaH = "menang"; mod = "menang"; kLaju = 3.2; H.main([[.22, P.kiri], [.42, P.tebas2], [.75, P.menang]]); jejakH.hidup = true; await tunggu(.6); jejakH.hidup = false; H.ke(P.menang, 8); await tunggu(1.25);
    },
    async kalah() { gayaH = "kalah"; H.main([[.25, P.sakit], [.85, P.lutut]]); await tunggu(1.3); },
    ruang(atas, kiri, k = 0) { panelAtas = atas; panelKiri = kiri; kalk = k; },
    skrinMusuh() { return skrin(M ? V3(M.akar.position.x, M.q.tinggi * .85, M.akar.position.z) : V3(0, 2, HENTI)); },
    skrinHero() { return skrin(V3(0, 2.7, 0)); }
  };
  async function rentak(h, W0, n) { H.main([[.1, P.angkat], [.18, P.tebas1], [.28, P.kiri], [.36, P.tebas2], [.46, P.angkat], [.56, P.hentam], [.8, P.hentam]]); jejakH.hidup = true; for (let i = 0; i < n; i++) { kesan("ayun", { kuat: .7, laju: 1.15, lambat: .04 }); await tunggu(.17); const c = tengahM(); h(); pukul(W0, 1); if (i === n - 1) gempak(2); for (let q = 0; q < 2; q++) sabit(c, q ? W0 : 0xffffff, i * 1.9 + q * 2.6, 1.3 + i * .25, .3); letup(c, W0, 22, 11, .6); goncang(.2 + i * .06); } jejakH.hidup = false; await tunggu(.12); }
  function skrin(v) { v.project(cam); return { x: Math.min(W - 60, Math.max(60, (v.x + 1) / 2 * W)), y: Math.max(130, (1 - v.y) / 2 * HH) }; }
}
