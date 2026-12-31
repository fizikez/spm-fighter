// The world: baked sky, rolling terrain with a cobbled road, wind-blown grass, foliage and mountains.
import { bahanAlam } from "./model.js";
import { T, rnd, mix, hex, toon, nyala, m, g, bola, gabung, kilau } from "./asas.js";
import { tirus, batuHalus } from "./bentuk.js";

export const PANJANG = 110;
export const arahSuria = new T.Vector3(.58, .78, -.42).normalize();
const TAU = Math.PI * 2;
const NOISE = `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n+7.1)); }
float vn(vec2 p,float P){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h21(mod(i,P)),h21(mod(i+vec2(1,0),P)),f.x),mix(h21(mod(i+vec2(0,1),P)),h21(mod(i+vec2(1,1),P)),f.x),f.y); }
float fbm(vec2 p,float P){ float a=.5,s=0.; for(int i=0;i<6;i++){ s+=a*vn(p,P); p*=2.; P*=2.; a*=.5; } return s; }
`;
const QUAD = "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }";
function bakar(R, w, h, frag, uniforms = {}, o = {}) {
  const rt = new T.WebGLRenderTarget(w, h, { type: o.half ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: false, generateMipmaps: !o.half, minFilter: o.half ? T.LinearFilter : T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: o.half ? T.ClampToEdgeWrapping : T.RepeatWrapping, anisotropy: 8 });
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader: "varying vec2 vUv;\n" + NOISE + frag, uniforms, depthTest: false })), s = new T.Scene(); s.add(q);
  const tm = R.toneMapping; R.toneMapping = T.NoToneMapping; R.setRenderTarget(rt); R.render(s, new T.Camera()); R.setRenderTarget(null); R.toneMapping = tm; q.geometry.dispose(); q.material.dispose(); return rt;
}

/* ---------- palettes: ground, soil, rock, sky ---------- */
// r1/r2 grass root and tip, l how much grows, tn soil, bt rock, z/hz sky zenith and horizon, m sunlight, aw cloud cover
export const RUPA = {
  "F4-1": { r1: 0x35511a, r2: 0xa8bf50, l: 1, tn: 0x6a5538, bt: 0x908a7c, z: 0x050b1c, hz: 0x2a3f5c, m: 0xa9c4ff, k: 2.3, aw: 0.42, malam: 1 },
  "F4-2": { r1: 0x18300f, r2: 0x6f8f35, l: 1, tn: 0x43351f, bt: 0x6d7060, z: 0x04100f, hz: 0x25463f, m: 0xb4e6d4, k: 2.2, aw: 0.45, malam: 1 },
  "F4-3": { r1: 0x22264a, r2: 0x7f78ae, l: .8, tn: 0x2c2846, bt: 0x565175, z: 0x05061c, hz: 0x383064, m: 0xcfcaf6, k: 2.1, aw: 0.4, malam: 1 },
  "F4-4": { r1: 0x1c100c, r2: 0x5c2c18, l: .12, tn: 0x2a1c19, bt: 0x3d3230, z: 0x0c0507, hz: 0x6a2c1c, m: 0xffb088, k: 2.2, aw: 0.6, malam: 1, bara: 1 },
  "F4-5": { r1: 0x5c6a2c, r2: 0xc3bd6d, l: .3, tn: 0xcdb27c, bt: 0xa3957a, z: 0x03101f, hz: 0x1d485c, m: 0xb8e8ff, k: 2.3, aw: 0.35, malam: 1 },
  "F4-6": { r1: 0x374023, r2: 0xb5a96d, l: .85, tn: 0x7d6c54, bt: 0xb4a894, z: 0x0a0a24, hz: 0x40365c, m: 0xdccdff, k: 2.2, aw: 0.42, malam: 1 },
  "F5-1": { r1: 0x7c8a92, r2: 0xe6eef4, l: .22, tn: 0xdde7f0, bt: 0x79828e, z: 0x060e20, hz: 0x37506e, m: 0xcfe0ff, k: 1.8, aw: 0.42, salji: 1, malam: 1 },
  "F5-2": { r1: 0x0c3a34, r2: 0x4fa48a, l: 1, tn: 0x24483f, bt: 0x587a72, z: 0x021418, hz: 0x1d4a4c, m: 0xb0f2e6, k: 2.1, aw: 0.45, malam: 1 },
  "F5-3": { r1: 0x1a2a2c, r2: 0x5d7a72, l: .8, tn: 0x232a40, bt: 0x4b536c, z: 0x040818, hz: 0x2b3d66, m: 0xd0dcfa, k: 2.1, aw: 0.5, malam: 1 },
  "F5-4": { r1: 0x4a3420, r2: 0xa9804a, l: .4, tn: 0x7c4c36, bt: 0x92644c, z: 0x10070f, hz: 0x55292f, m: 0xffc4a6, k: 2.2, aw: 0.48, malam: 1 },
  "F5-5": { r1: 0x07231c, r2: 0x2f8263, l: .9, tn: 0x15322a, bt: 0x3d5a50, z: 0x021513, hz: 0x225044, m: 0xc4f2e0, k: 2.0, aw: 0.45, malam: 1 },
  "F5-6": { r1: 0x6d5a2a, r2: 0xc9a75a, l: .22, tn: 0xc08d54, bt: 0xb07f55, z: 0x0a0b1e, hz: 0x46384a, m: 0xffdcb4, k: 2.3, aw: 0.25, malam: 1 },
  "F5-7": { r1: 0x25103c, r2: 0x9f4a9c, l: .8, tn: 0x2c1b3c, bt: 0x5a4470, z: 0x07031a, hz: 0x542a56, m: 0xf0c8ec, k: 2.1, aw: 0.45, malam: 1 }
};
// How dark the nights are: one place to tune sky, haze, ground and moonlight together.
export const GELAP = { z: .5, hz: .36, r1: .5, r2: .5, tn: .5, bt: .55, k: .62 };
for (const L of Object.values(RUPA)) for (const [n, f] of Object.entries(GELAP)) L[n] = n === "k" ? L.k * f : new T.Color(L[n]).multiplyScalar(f).getHex();

/* ---------- terrain: must match the GLSL version below, repeats every PANJANG ---------- */
const sst = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const K1 = TAU / PANJANG;
export const tinggi = (x, z) => { const a = Math.abs(x); return sst(3.6, 24, a) * (1.5 + 1.5 * Math.sin(K1 * 2 * z + x * .13) + .8 * Math.sin(K1 * 5 * z - x * .21 + 1.3)) + sst(2.6, 6, a) * (.16 + .13 * Math.sin(K1 * 9 * z + x * .7)) + Math.max(0, a - 22) * .16; };
const TINGGI = `
float tinggiT(float x,float z){ float a=abs(x),K=${K1.toFixed(8)}; return smoothstep(3.6,24.,a)*(1.5+1.5*sin(K*2.*z+x*.13)+.8*sin(K*5.*z-x*.21+1.3))+smoothstep(2.6,6.,a)*(.16+.13*sin(K*9.*z+x*.7))+max(0.,a-22.)*.16; }
`;

/* ---------- foliage textures ---------- */
function texDaun(jenis) {
  const n = 512, c = document.createElement("canvas"); c.width = c.height = n; const x = c.getContext("2d");
  const daun = (px, py, a, L, w, warna) => { x.save(); x.translate(px, py); x.rotate(a); x.fillStyle = warna; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(w, -L * .45, 0, -L); x.quadraticCurveTo(-w, -L * .45, 0, 0); x.fill(); x.strokeStyle = "rgba(0,0,0,.16)"; x.lineWidth = 1.5; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -L * .9); x.stroke(); x.restore(); };
  if (jenis === "daun") for (let i = 0; i < 210; i++) { const a = rnd(0, TAU), r = Math.sqrt(Math.random()) * 190, v = 150 + i * .42 + rnd(-22, 22) | 0; daun(256 + Math.cos(a) * r, 262 + Math.sin(a) * r, a + rnd(-.9, .9) + 1.57, rnd(44, 74), rnd(14, 24), `rgb(${v},${v},${v * .92 | 0})`); }
  else { x.strokeStyle = "#5a5a5a"; x.lineWidth = 7; x.beginPath(); x.moveTo(256, 506); x.lineTo(256, 20); x.stroke(); for (let s = 0; s < 3; s++) for (let i = 0; i < 26; i++) { const y = 490 - i * 18.4, L = (1 - i / 26) * 190 + 26, d = i % 2 ? 1 : -1, v = 118 + s * 36; x.lineWidth = 3; for (const k of [d, -d]) { const ex = 256 + k * L * (.92 - s * .06), ey = y - L * .42; x.strokeStyle = "#555"; x.beginPath(); x.moveTo(256, y); x.lineTo(ex, ey); x.stroke(); for (let j = 0; j <= 13; j++) { const u = j / 13, bx = mix(256, ex, u), by = mix(y, ey, u); for (const q of [-1, 1]) { const w = v + rnd(-20, 20) | 0; x.strokeStyle = `rgb(${w},${w},${w})`; x.lineWidth = 3.4; x.beginPath(); x.moveTo(bx, by); x.lineTo(bx + k * 13 + q * rnd(2, 8), by - rnd(8, 14) + q * 14); x.stroke(); } } } } }
  const im = x.getImageData(0, 0, n, n), D = im.data; for (let i = 0; i < D.length; i += 4) if (D[i + 3] < 8) D[i] = D[i + 1] = D[i + 2] = 120; x.putImageData(im, 0, 0);
  const t = new T.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = T.SRGBColorSpace; return t;
}
const kad = (P, N, U, I, A, c, u, v, n, w, h, gelapK, bawah = .5) => { const b = P.length / 3; for (const [a, d] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { const p = c.clone().addScaledVector(u, a * w * .5).addScaledVector(v, (d - bawah) * h); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); U.push((a + 1) / 2, d); A.push(gelapK, gelapK, gelapK); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
const jadi = (P, N, U, I, A) => { const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); q.setAttribute("color", new T.Float32BufferAttribute(A, 3)); q.setIndex(I); return q; };
const V = (x, y, z) => new T.Vector3(x, y, z), ATAS = V(0, 1, 0);
// Leaf crown: overlapping leaf cards laid over soft masses, shaded as one round volume.
function mahkota(gumpal, saiz) {
  const P = [], N = [], U = [], I = [], A = [], ys = gumpal.map(q => q[1]), y0 = Math.min(...ys) - 1, y1 = Math.max(...ys) + 1;
  for (const [x, y, z, r, n] of gumpal) for (let i = 0; i < n; i++) { const e = Math.acos(1 - 2 * (i + .5) / n), a = i * 2.39996, d = V(Math.sin(e) * Math.cos(a), Math.cos(e) * .82, Math.sin(e) * Math.sin(a)), k = rnd(.62, 1.02), c = V(x, y, z).addScaledVector(d, r * k); if (d.y < -.75) continue; const f = d.clone().add(V(rnd(-.7, .7), rnd(-.5, .7), rnd(-.7, .7))).normalize(), u = V(0, 0, 0).crossVectors(f, ATAS).normalize().applyAxisAngle(f, rnd(-.8, .8)), v = V(0, 0, 0).crossVectors(u, f); kad(P, N, U, I, A, c, u, v, d.clone().add(V(0, .35, 0)).normalize(), saiz * rnd(.8, 1.25), saiz * rnd(.8, 1.25), mix(.42, 1.08, (c.y - y0) / (y1 - y0)) * mix(.72, 1.05, (k - .62) / .4) * rnd(.88, 1.1)); }
  return jadi(P, N, U, I, A);
}
function dahanPain(H, R0) {
  const P = [], N = [], U = [], I = [], A = [], n = 92; for (let i = 0; i < n; i++) { const t = Math.pow(i / n, .86), y = mix(1.1, H - .2, t), L = mix(R0, .34, Math.pow(t, .82)) * rnd(.82, 1.14), a = i * 2.39996 + rnd(-.2, .2), d = V(Math.cos(a), mix(-.42, .5, t), Math.sin(a)).normalize(), u = V(-Math.sin(a), rnd(-.24, .24), Math.cos(a)).normalize(), c = V(0, y, 0); kad(P, N, U, I, A, c, u, d, V(d.x * .8, .72, d.z * .8).normalize(), L * .92, L * 1.12, mix(.6, 1.1, t) * rnd(.85, 1.1), .02); }
  for (let i = 0; i < 3; i++) { const a = i * 1.05; kad(P, N, U, I, A, V(0, H - .7, 0), V(Math.cos(a), 0, Math.sin(a)), ATAS, ATAS, .7, 1.5, 1.1, 0); } return jadi(P, N, U, I, A);
}

export function buatDunia(S, R) {
  const u = { gulir: { value: 0 }, masa: { value: 0 }, gelap: { value: 0 }, kabus: { value: hex(0) }, sinar: { value: hex(0) }, arah: { value: new T.Vector3(.57, .25, -.78).normalize() } };
  /* ---------- baked tiling surfaces: rg normal, b height, a variation ---------- */
  const NORMAL = "void main(){ float e=1./1024.; vec4 t=H(vUv); float dx=H(vUv+vec2(e,0)).x-t.x, dy=H(vUv+vec2(0,e)).x-t.x; vec3 n=normalize(vec3(-dx*KUAT,-dy*KUAT,1.)); gl_FragColor=vec4(n.xy*.5+.5,t.x,t.y); }";
  const batuJalan = bakar(R, 1024, 1024, `#define KUAT 26.
    vec4 H(vec2 uv){ float P=7.; vec2 w=vec2(fbm(uv*6.,6.),fbm(uv*6.+3.,6.))-.5, p=(uv+w*.035)*P, i=floor(p), f=fract(p); float d1=9.,d2=9.; vec2 id; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y), c=mod(i+o,P), q=o+.5+(h22(c)-.5)*.72-f; float d=max(length(q),max(abs(q.x),abs(q.y))*1.08); if(d<d1){d2=d1;d1=d;id=c;} else d2=min(d2,d); }
      float b=smoothstep(.02,.26,d2-d1), r=h21(id+3.); float k=b*(.62+.24*r)+fbm(uv*24.,24.)*.16*b+fbm(uv*40.,40.)*.1; return vec4(k,r,0.,0.); }` + NORMAL).texture;
  const tanahT = bakar(R, 1024, 1024, `#define KUAT 14.
    vec4 H(vec2 uv){ float a=fbm(uv*8.,8.), b=fbm(uv*32.+a,32.), P=30.; vec2 p=uv*P,i=floor(p),f=fract(p); float d1=9.,r=0.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(x,y),c=mod(i+o,P),q=o+h22(c)-f; float d=length(q)/(.3+.5*h21(c+9.)); if(d<d1){d1=d;r=h21(c+2.);} } float kr=smoothstep(.62,.2,d1)*step(.62,r); return vec4(a*.45+b*.4+kr*.22,fbm(uv*5.+7.,5.),0.,0.); }` + NORMAL).texture;

  /* ---------- sky ---------- */
  const LANGIT = `
    uniform vec3 z,hz,sn,arah; uniform float aw,malam,cakera; 
    vec3 langit(vec3 d){ float y=max(d.y,0.), s=max(dot(d,arah),0.); vec3 c=mix(hz,z,pow(clamp(y*1.7,0.,1.),.42)); c+=sn*(pow(s,6.)*.2+pow(s,60.)*.45)*(1.-malam*.95);
      if(malam>.5){ vec2 q=vec2(atan(d.z,d.x)*60.,d.y*70.); vec2 i=floor(q); float r=h21(i); vec2 o=fract(q)-.5; c+=vec3(.9,.95,1.)*step(.955,r)*smoothstep(.16,.0,length(o-(h22(i)-.5)*.6))*2.2*smoothstep(.05,.3,d.y)*cakera; float nb=fbm(d.xz*2.6/(d.y+.7)+5.,64.); c+=mix(hz,sn,.2)*pow(nb,3.)*.9*smoothstep(.0,.4,d.y); }
      c+=sn*cakera*(malam>.5? smoothstep(.9962,.9966,dot(d,arah))*(.12+.24*fbm(d.xy*34.+2.,256.))+pow(s,260.)*.07+pow(s,30.)*.025: smoothstep(.9993,.9997,dot(d,arah))*26.);
      if(d.y>.005){ vec2 p=d.xz/(d.y+.16)*1.15; float e=fbm(p*1.5+vec2(3.,8.),256.), n=fbm(p*1.6+e*1.1,256.), n2=fbm((p+arah.xz*.16)*1.6+e*1.1,256.), k=smoothstep(1.-aw-.13,1.-aw+.24,n+.06), tb=clamp((n2-n)*3.6+.62,0.,1.); vec3 gelapA=mix(z*.55+hz*.42,hz*.5,.35), terang=mix(hz,sn*mix(1.25,.16,malam),.72)*1.12; vec3 w=mix(terang,gelapA,tb*.85); w+=sn*pow(s,10.)*(1.-k)*mix(1.3,.09,malam); c=mix(c,w,k*.94*smoothstep(.0,.2,d.y)); }
      float kb=exp(-max(d.y,0.)*13.); c=mix(c,hz*1.02+sn*pow(s,5.)*mix(.32,.02,malam),kb*.85); if(d.y<0.) c=mix(c,hz*.5,smoothstep(0.,-.35,d.y)); return c; }
    void main(){ float a=(vUv.x-.5)*6.2831853, b=(vUv.y-.5)*3.14159265; gl_FragColor=vec4(langit(vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a))),1.); }`;
  const langitU = { peta: { value: null }, gelap: u.gelap }, langit = new T.Mesh(new T.SphereGeometry(230, 48, 32), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: langitU,
    vertexShader: "varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec3 p; uniform sampler2D peta; uniform float gelap; void main(){ vec3 d=normalize(p); gl_FragColor=vec4(textureLod(peta,vec2(atan(d.z,d.x)/6.2831853+.5,asin(d.y)/3.14159265+.5),0.).rgb*(1.-.88*gelap),1.); }" }));
  langit.renderOrder = -5; S.add(langit); let rtLangit = null, rtEnv = null;

  /* ---------- ground ---------- */
  const gu = { batuJ: { value: batuJalan }, tanahJ: { value: tanahT }, r1: { value: hex(0) }, r2: { value: hex(0) }, tn: { value: hex(0) }, bt: { value: hex(0) }, lebat: { value: 1 }, salji: { value: 0 }, bara: { value: 0 }, ak: { value: hex(0) }, gulir: u.gulir, masa: u.masa };
  const tanahMat = new T.MeshStandardMaterial({ roughness: .95, metalness: 0, envMapIntensity: .8 });
  tanahMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, gu);
    s.vertexShader = "varying vec3 vD; uniform float gulir;\n" + TINGGI + s.vertexShader.replace("#include <beginnormal_vertex>", `float zw=position.z-gulir; float h0=tinggiT(position.x,zw), e=.35; vec3 objectNormal=normalize(vec3((h0-tinggiT(position.x+e,zw))/e,1.,(h0-tinggiT(position.x,zw+e))/e));`).replace("#include <begin_vertex>", "vec3 transformed=vec3(position.x,h0,position.z); vD=vec3(position.x,h0,zw);");
    s.fragmentShader = `varying vec3 vD; uniform sampler2D batuJ,tanahJ; uniform vec3 r1,r2,tn,bt,ak; uniform float lebat,salji,bara,masa; float bs,jl,ak1;\n` + s.fragmentShader.replace("#include <map_fragment>", `
      vec4 lo=texture2D(tanahJ,vD.xz/22.), mi=texture2D(tanahJ,vD.xz/5.5), dk=texture2D(tanahJ,vD.xz/2.2), ko=texture2D(batuJ,vD.xz/5.5);
      float tepi=abs(vD.x)+(lo.b-.45)*2.2+(mi.b-.45)*1.3; jl=1.-smoothstep(1.75,2.45,tepi+(1.-ko.b)*.5);
      vec3 tanahC=tn*(.45+1.05*mi.b)*(.72+.6*dk.b); vec3 rumputC=mix(r1,mix(r1,r2,.55),smoothstep(.25,.7,mi.b*.5+lo.b*.6))*(.65+.7*dk.b);
      float rp=lebat>.5? smoothstep(.62,.36,lo.a*.55+mi.a*.45-(lebat-.6)*.4):lebat*smoothstep(.6,.3,lo.a); vec3 asasC=mix(tanahC,rumputC,clamp(rp,0.,1.)*smoothstep(1.9,3.1,tepi));
      asasC=mix(asasC,bt*(.4+mi.b)*(.7+.5*dk.b),smoothstep(.55,.7,1.-normalize(vNormal).y*0.-lo.a)*.0);
      vec3 batuC=bt*(.36+.8*ko.b)*(.7+.55*ko.a)*(.8+.4*dk.b); batuC=mix(tanahC*.55,batuC,smoothstep(.12,.42,ko.b)); batuC=mix(batuC,rumputC*.9,smoothstep(.36,.12,ko.b)*clamp(lebat,0.,1.)*.75*smoothstep(.35,.6,lo.b));
      diffuseColor.rgb=mix(asasC,batuC,jl); if(salji>.5){ float sj=smoothstep(.1,.5,mi.b+jl*(-.32)+(1.-ko.b)*jl*.5); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.39,.46)*(.86+.2*dk.b),sj); }
      ak1=bara*smoothstep(.33,.22,mix(mi.b,ko.b*.9+.05,jl))*smoothstep(.35,.62,lo.b);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(.97,mix(.9,.55,ko.b*(.5+.5*ko.a)),jl); if(salji>.5) roughnessFactor=.8;")
      .replace("#include <normal_fragment_maps>", `vec2 nb=mix((mi.xy-.5)*1.3+(dk.xy-.5)*.9,(ko.xy-.5)*1.7+(dk.xy-.5)*.5,jl)*2.*smoothstep(70.,6.,vViewPosition.z); vec3 kx=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz), kz=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz); normal=normalize(normal+kx*nb.x+kz*nb.y);`)
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance+=ak*ak1*(1.4+.6*sin(masa*1.3+vD.z*.6))*1.5;")
      .replace("#include <aomap_fragment>", "float aoG=mix(.55+.6*mi.b,.35+.85*ko.b,jl); reflectedLight.indirectDiffuse*=min(aoG,1.); reflectedLight.directDiffuse*=mix(1.,min(aoG,1.),.35);");
  };
  { const q = new T.PlaneGeometry(1, 1, 170, 150).rotateX(-Math.PI / 2), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i) * 2, b = P.getZ(i) + .5; P.setX(i, Math.sign(a) * (Math.abs(a) * 12 + Math.pow(Math.abs(a), 3.2) * 108)); P.setZ(i, 20 - (1 - b) * 26 - Math.pow(1 - b, 2.4) * 122); } q.computeBoundingSphere(); const t = new T.Mesh(q, tanahMat); t.receiveShadow = true; t.frustumCulled = false; S.add(t); }

  /* ---------- grass ---------- */
  const HALA = 55, ru = { ...gu, sinar: u.sinar, arah: u.arah, kabusW: u.kabus, gelapK: u.gelap }, telefon = matchMedia("(pointer: coarse)").matches || innerWidth < 700, BIL = telefon ? 6500 : 13000;
  const bilahG = () => { const P = [], N = [], U = [], I = []; for (let b = 0; b < 6; b++) { const a = b / 6 * TAU + rnd(-.4, .4), r = rnd(.03, .17), L = rnd(.6, 1.15), c = rnd(.16, .5), dx = Math.cos(a), dz = Math.sin(a), s = P.length / 3, w = rnd(.018, .03); for (let i = 0; i <= 3; i++) { const t = i / 3, q = c * t * t * L, y = L * t * (1 - c * t * .3); for (const k of i < 3 ? [-1, 1] : [0]) { P.push(dx * (r + q) - dz * w * k * (1 - t * .75), y, dz * (r + q) + dx * w * k * (1 - t * .75)); N.push(dx * .35 - dz * k * .3, .9, dz * .35 + dx * k * .3); U.push(k, t); } } I.push(s, s + 1, s + 2, s + 1, s + 3, s + 2, s + 2, s + 3, s + 4, s + 3, s + 5, s + 4, s + 4, s + 5, s + 6); } const q = new T.InstancedBufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(P, 3)); q.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(U, 2)); q.setIndex(I); return q; };
  const rq = bilahG(); { const o = new Float32Array(BIL * 4); for (let i = 0; i < BIL; i++) { const s = i % 2 ? 1 : -1; o.set([s * (1.75 + Math.pow(Math.random(), 1.55) * 19), Math.random() * HALA, rnd(0, TAU), Math.random()], i * 4); } rq.setAttribute("ofs", new T.InstancedBufferAttribute(o, 4)); rq.instanceCount = BIL; }
  const rumputMat = new T.MeshLambertMaterial({ side: T.DoubleSide });
  rumputMat.onBeforeCompile = s => {
    Object.assign(s.uniforms, ru);
    s.vertexShader = "attribute vec4 ofs; varying vec4 vR; uniform float gulir,masa,lebat; uniform sampler2D tanahJ;\n" + TINGGI + s.vertexShader.replace("#include <beginnormal_vertex>", "float cr=cos(ofs.z),sr=sin(ofs.z); mat2 pr=mat2(cr,sr,-sr,cr); vec3 objectNormal=normal; objectNormal.xz=pr*objectNormal.xz;")
      .replace("#include <begin_vertex>", `float zp=mod(ofs.y+gulir,${HALA}.)-${HALA - 11}., zw=zp-gulir; vec4 lo=textureLod(tanahJ,vec2(ofs.x,zw)/22.,0.), mi=textureLod(tanahJ,vec2(ofs.x,zw)/5.5,0.);
        float tepi=abs(ofs.x)+(lo.b-.45)*2.2+(mi.b-.45)*1.3, ada=smoothstep(2.05,3.1,tepi)*step(ofs.w,lebat*1.25-smoothstep(.45,.75,lo.a)*.55), sk=ada*(.3+.42*ofs.w+.35*smoothstep(.35,.65,mi.a))*smoothstep(-${HALA - 11}.,-${HALA - 19}.,zp)*(.75+.35*smoothstep(2.4,6.,abs(ofs.x)));
        vec3 transformed=position*vec3(.7+sk*.6,1.,.7+sk*.6)*sk*vec3(1.35,1.,1.35); transformed.xz=pr*transformed.xz; float an=sin(masa*1.5+ofs.x*.35+zw*.28)*.5+sin(masa*2.9+ofs.x*1.1+zw*.7+ofs.w*3.)*.22+.35; float q=uv.y*uv.y*sk; transformed.xz+=vec2(.26,.12)*an*q; transformed.y-=abs(an)*q*.07;
        transformed+=vec3(ofs.x,tinggiT(ofs.x,zw)-.03,zp); vR=vec4(uv.y,ofs.w,mi.b,sk);`);
    s.fragmentShader = "varying vec4 vR; uniform vec3 r1,r2,sinar,arah; uniform float gelapK;\n" + s.fragmentShader.replace("#include <map_fragment>", "vec3 hj=mix(r2,r2*vec3(1.25,1.02,.62),step(.8,vR.y)*.7); diffuseColor.rgb=mix(mix(r1,r2,.18)*.75,mix(mix(r1,r2,.45),hj,vR.y*.7+vR.z*.4),smoothstep(.0,.95,vR.x)); ")
      .replace("#include <opaque_fragment>", "vec3 pd=normalize(vViewPosition); float tl=pow(max(dot(-pd,normalize((viewMatrix*vec4(arah,0.)).xyz)),0.),3.); outgoingLight+=diffuseColor.rgb*sinar*vR.x*(.26+tl*.9)*(1.-gelapK*.8);\n#include <opaque_fragment>");
  };
  const rumput = new T.Mesh(rq, rumputMat); rumput.frustumCulled = false; rumput.receiveShadow = true; S.add(rumput);

  /* ---------- mountains ---------- */
  const nh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b); return mix(mix(nh(i, j), nh(i + 1, j), p), mix(nh(i, j + 1), nh(i + 1, j + 1), p), q); };
  const rabung = (x, y) => { let a = .5, s = 0, w = 1; for (let i = 0; i < 6; i++) { let n = 1 - Math.abs(vn(x, y) * 2 - 1); n *= n * w; w = Math.min(1, n * 1.6); s += n * a; a *= .5; x = x * 2.03 + 3.7; y = y * 2.03 + 1.9; } return s; };
  const gU = { a: { value: hex(0) }, sj: { value: hex(0) }, hz: u.kabus, sn: u.sinar, arah: u.arah, gelap: u.gelap, garisS: { value: .6 } };
  const gunungMat = new T.ShaderMaterial({ fog: false, uniforms: gU, vertexShader: "varying vec3 n,w; varying float t; void main(){ n=normal; w=position; t=position.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: NOISE + "varying vec3 n,w; varying float t; uniform vec3 a,sj,hz,sn,arah; uniform float gelap,garisS; void main(){ vec3 N=normalize(n); float d=fbm(w.xz*.22+w.y*.13,256.), l=max(dot(normalize(N+vec3(d-.5,0.,d-.5)*.7),normalize(arah+vec3(-.35,.1,.7))),0.); vec3 c=mix(a*.7,a*1.25,d); c=mix(c,sj,smoothstep(.0,.18,t/62.-garisS+d*.35+N.y*.18-.2)); c=c*(hz*.6+sn*l*.7); float jauh=clamp((-w.z-88.)/130.,0.,1.), k=clamp(mix(.34,.72,jauh)+exp(-max(t,0.)*.12)*.6,0.,1.); gl_FragColor=vec4(mix(c,hz,k)*(1.-.86*gelap),1.); }" });
  { const Q = []; [[-104, 250, 30, .021, 0], [-150, 420, 58, .0145, 40], [-196, 560, 82, .0105, 90]].forEach(([z, w, h, f, o]) => { const q = new T.PlaneGeometry(w, 60, 190, 26).rotateX(-Math.PI / 2), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getZ(i), k = Math.sin(Math.min(1, Math.max(0, (30 - y) / 60)) * Math.PI), lem = mix(.45, 1, sst(8, 90, Math.abs(x + 12))); P.setY(i, Math.max(-6, rabung((x + o * 7) * f, (y + o) * f * 1.5) * h * 1.75 * k * lem - 5)); } q.translate(0, 0, z); q.computeVertexNormals(); Q.push(q); }); Q.forEach(q => { const a = new T.Mesh(q, gunungMat); a.frustumCulled = false; S.add(a); }); }

  /* ---------- light shafts ---------- */
  const sinarT = (() => { const c = document.createElement("canvas"); c.width = 64; c.height = 128; const x = c.getContext("2d"), im = x.createImageData(64, 128); for (let j = 0; j < 128; j++) for (let i = 0; i < 64; i++) { const k = (j * 64 + i) * 4, v = Math.pow(Math.sin(i / 63 * 3.14159), 2) * Math.pow(Math.sin(j / 127 * 3.14159), .8); im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = v * 255; } x.putImageData(im, 0, 0); return new T.CanvasTexture(c); })();
  const tiangSinar = Array.from({ length: 7 }, (_, i) => { const a = new T.Mesh(new T.PlaneGeometry(rnd(1.6, 3.6), 26), new T.MeshBasicMaterial({ map: sinarT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })); a.position.set(-13 + i * 4.4, 8, -14 - (i * 7) % 24); a.rotation.z = .62; a.userData.f = i * 1.7; S.add(a); return a; });

  /* ---------- props ---------- */
  const tD = texDaun("daun"), tP = texDaun("pain"), kongsi = new Map(), sama = (k, f) => { if (!kongsi.has(k)) kongsi.set(k, f()); return kongsi.get(k); };
  const daunMat = (map, c, tembus = .5) => { const a = new T.MeshLambertMaterial({ map, color: c, alphaTest: .42, side: T.DoubleSide, vertexColors: true }); a.onBeforeCompile = s => { Object.assign(s.uniforms, { masa: u.masa, sinar: u.sinar, arah: u.arah, gelapK: u.gelap, tembus: { value: tembus } });
    s.vertexShader = "uniform float masa;\n" + s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed=position; { vec4 wp=modelMatrix*vec4(position,1.); float f=wp.x*.6+position.y*.9; transformed.xz+=vec2(sin(masa*1.4+f),cos(masa*1.1+f*1.3))*.022*position.y*.55; transformed.y+=sin(masa*3.1+f*4.+uv.x*3.)*.018; }");
    s.fragmentShader = "uniform vec3 sinar,arah; uniform float tembus,gelapK;\n" + s.fragmentShader.replace("#include <normal_fragment_begin>", "vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;").replace("#include <opaque_fragment>", "vec3 pd=normalize(vViewPosition); vec3 sv=normalize((viewMatrix*vec4(arah,0.)).xyz); float tl=pow(max(dot(-pd,sv),0.),4.); outgoingLight+=diffuseColor.rgb*sinar*vec3(1.05,1.,.55)*tembus*(tl*.9+.1)*vColor.g*(1.-gelapK*.8); outgoingLight=mix(vec3(dot(outgoingLight,vec3(.3,.59,.11))),outgoingLight,.55)*vec3(.62,.76,.95);\n#include <opaque_fragment>"); }; return a; };
  const kulitKayu = c => toon(c, { jenis: "kayu" }), batuM = (c, o = {}) => toon(c, { jenis: "batu", ...o });
  const kelopak = (o, geo, mat, y = 0) => { const a = m(o, geo, mat, 0, y, 0); a.receiveShadow = true; return a; };
  const BINA = {
    pokok(p, t, L) { const v = Math.random() * 4 | 0, c = L.daun ?? [0x7f9a3c, 0x6d8c38, 0x96a344, 0x5f8436][v]; kelopak(p, sama("bt" + v, () => { const r = [tirus([[0, -.3, 0], [.08 * (v - 1), 1.4, .05], [-.06, 2.8, 0], [.1, 4.2, 0]], q => .3 * (1 - q * .72) + .2 * Math.exp(-q * 16), 26, 14)]; for (let i = 0; i < 5; i++) { const a = i * 1.9 + v, y = 2 + i * .36; r.push(tirus([[0, y, 0], [Math.cos(a) * .7, y + .5, Math.sin(a) * .7], [Math.cos(a) * 1.5, y + 1.3, Math.sin(a) * 1.5]], q => .1 * (1 - q * .7), 12, 8)); } return gabung(r); }), sama("btM", () => kulitKayu(0x5b4632))); kelopak(p, sama("dn" + v, () => mahkota([[0, 4.5, 0, 1.55, 58], [1.3, 3.8, .3, 1.1, 34], [-1.2, 3.9, -.3, 1.15, 36], [.2, 3.7, 1.25, 1.05, 30], [-.1, 3.75, -1.25, 1.05, 30], [.4, 5.4, .1, 1.0, 26]], 1.25)), daunMat(tD, c)); return 1; },
    pain(p, t, L) { const v = Math.random() * 3 | 0, H = 7 + v * 1.2; kelopak(p, sama("pb" + v, () => tirus([[0, -.3, 0], [.04, H * .5, 0], [0, H, 0]], q => .26 * (1 - q * .93) + .15 * Math.exp(-q * 20), 20, 12)), sama("pbM", () => kulitKayu(0x4b382b))); kelopak(p, sama("pd" + v, () => dahanPain(H, 2.5)), daunMat(tP, L.pain ?? [0x4d7040, 0x43683f, 0x5b7a44][v], .3)); return 1; },
    salji(p, t) { BINA.pain(p, t, { pain: 0xa9bfc4 }); return 1; },
    batu(p, t, L) { const v = Math.random() * 5 | 0, mt = batuM(L.bt, { lumut: L.lumut }); kelopak(p, sama("b" + v, () => gabung([batuHalus(1.0, 1.25, .92, 1, v + 1).translate(0, .4, 0), batuHalus(.55, 1.2, .8, 1, v + 9).translate(1.25, .16, .35), batuHalus(.3, 1.2, .8, 1, v + 14).translate(-1.1, .08, .7), batuHalus(.2, 1.2, .8, 1, v + 19).translate(.5, .05, 1.25)])), mt); },
    cendawan(p, t) { const mt = toon(0xe8dcc6, { kilat: .2 }); [[0, 0, 1], [1.0, .5, .55], [-.75, .6, .4]].forEach(([x, z, s]) => { const o = g(p, x, 0, z); o.scale.setScalar(s); o.rotation.z = -x * .1; kelopak(o, sama("ct", () => tirus([[0, -.1, 0], [.09, .8, 0], [0, 1.7, 0]], q => .24 - q * .1 + .08 * Math.exp(-q * 9), 16, 16)), mt); kelopak(o, sama("cp", () => new T.LatheGeometry(new T.SplineCurve([[.1, 1.52], [.6, 1.46], [1.02, 1.42], [1.08, 1.52], [.86, 1.92], [.45, 2.2], [0, 2.3]].map(q => new T.Vector2(...q))).getPoints(34), 40)), toon(hex(t.aksen).lerp(hex(0x6b3a22), .45), { kilat: .6, emissive: t.aksen, emissiveIntensity: .1 })); kelopak(o, sama("cb", () => gabung(Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = .25 + i * .075; return bola(.09 - i * .004, 1, .5, 1).translate(Math.cos(a) * r, 2.27 - r * r * .52, Math.sin(a) * r); }))), toon(0xf6ecd8)); }); },
    kristal(p, t, L) { kelopak(p, sama("krb", () => batuHalus(.95, 1.4, .5, 1.2, 4)), batuM(L.bt, { lumut: L.lumut })); const k = (x, z, h, r, a, b) => { const q = new T.CylinderGeometry(r * .82, r, h, 6, 1), o = new T.ConeGeometry(r * .82, r * 1.5, 6).translate(0, h / 2 + r * .75, 0), s = gabung([q, o]).translate(0, h / 2, 0).rotateZ(a).rotateX(b).translate(x, .1, z); s.computeVertexNormals(); return s; }; kelopak(p, sama("krk", () => gabung([k(0, 0, 2.3, .34, .06, .05), k(.5, .1, 1.4, .24, -.42, .1), k(-.5, .05, 1.6, .25, .4, -.1), k(.1, .5, 1.0, .19, -.1, .5), k(-.2, -.45, 1.2, .2, .15, -.5), k(.75, .4, .7, .14, -.7, .3)])), new T.MeshStandardMaterial({ color: hex(t.aksen).lerp(hex(0xffffff), .15), emissive: t.aksen, emissiveIntensity: .32, roughness: .08, metalness: .1, envMapIntensity: 1.6 })); const s = kilau(t.aksen, 4.5, .2); s.position.y = 1.3; p.add(s); },
    terapung(p, t, L) { const y = rnd(3.5, 8), o = g(p, 0, y, 0); kelopak(o, sama("tr", () => { const q = batuHalus(1.7, 1.2, 1.25, 1.1, 6), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const h = P.getY(i); if (h > 0) P.setY(i, h * .28); else { const k = 1 + h * .28; P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); P.setY(i, h * 1.25); } } q.computeVertexNormals(); return q; }), batuM(L.bt, { lumut: hex(L.r2).lerp(hex(L.r1), .3), lumutK: 1.4 })); const k = g(o, .3, .3, 0); k.scale.setScalar(.6); BINA.kristal(k, t, L); return 1; },
    lava(p, t, L) { kelopak(p, sama("lv", () => gabung([[0, 0, 4.4, .95, 1], [1.1, .4, 2.7, .7, 2], [-1, .3, 3.2, .75, 3], [.2, 1.1, 1.7, .6, 5]].map(([x, z, h, r, s]) => { const q = batuHalus(1, r, h * .62, r, s), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const k = 1.15 - .62 * Math.max(0, P.getY(i) / h); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } q.computeVertexNormals(); return q.translate(x, h * .3, z); }))), batuM(0x352b2a, { bara: t.aksen })); const s = kilau(t.aksen, 5, .16); s.position.y = .9; p.add(s); },
    karang(p, t, L) { const w = [t.aksen, 0xe58a78, 0xd9a65c][Math.random() * 3 | 0]; kelopak(p, sama("kb", () => batuHalus(.9, 1.3, .5, 1.1, 8)), batuM(L.bt, { lumut: L.lumut })); kelopak(p, sama("kr", () => { const G = [], cb = (a, d, L2, r, n) => { const e = a.clone().addScaledVector(d, L2), q = a.clone().addScaledVector(d, L2 * .5).add(V(rnd(-.08, .08), .05, rnd(-.08, .08))); G.push(tirus([a.toArray(), q.toArray(), e.toArray()], k => r * (1 - k * .28), 10, 10)); if (n) for (let i = 0; i < 3; i++) cb(e.clone().addScaledVector(d, -.04), d.clone().add(V(rnd(-.75, .75), rnd(0, .5), rnd(-.75, .75))).normalize(), L2 * .72, r * .72, n - 1); else G.push(bola(r * .74).translate(e.x, e.y, e.z)); }; for (let i = 0; i < 4; i++) cb(V(Math.cos(i * 1.6) * .3, .2, Math.sin(i * 1.6) * .3), V(Math.cos(i * 1.6) * .45, 1, Math.sin(i * 1.6) * .45).normalize(), .8, .13, 2); return gabung(G); }), toon(hex(w).lerp(hex(0x6b4a42), .25), { jenis: "batu", kilat: .3 })); },
    palma(p) { kelopak(p, sama("pl", () => tirus([[0, -.2, 0], [.25, 1.8, 0], [.7, 3.6, 0], [1.3, 5.4, 0]], q => (.2 - q * .07 + .12 * Math.exp(-q * 14)) * (1 + .07 * Math.sin(q * 110)), 90, 14)), kulitKayu(0x8a6c4a)); kelopak(p, sama("pdn", () => { const P = [], N = [], U = [], I = [], A = []; for (let i = 0; i < 13; i++) { const a = i * 2.4, L = rnd(2.2, 3), n0 = i < 5 ? .9 : .35; let c = V(1.3, 5.4, 0), s = V(-Math.sin(a), 0, Math.cos(a)); for (let j = 0; j < 7; j++) { const e = n0 - j * .27, d = V(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), n = V(0, 0, 0).crossVectors(s, d).normalize(); if (n.y < 0) n.negate(); kad(P, N, U, I, A, c, s, d, n.clone().add(ATAS).normalize(), 1.15 * Math.sin((j + 1.6) / 8.2 * 3.14), L / 5.4, mix(.75, 1.1, j / 6), .1); c = c.clone().addScaledVector(d, L / 7); } } return jadi(P, N, U, I, A); }), daunMat(tP, 0x6e9340, .5)); return 1; },
    tiang(p, t, L) { const h = Math.random() < .5 ? 4.6 : rnd(1.8, 3.4), mt = batuM(0xcfc4ae, { lumut: L.lumut, lumutK: .7 }); const al = (r, y0, y1) => { const q = new T.CylinderGeometry(r * .88, r, y1 - y0, 80, 14).translate(0, (y0 + y1) / 2, 0), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 - .055 * Math.pow(Math.abs(Math.sin(a * 10)), .6) * (Math.hypot(P.getX(i), P.getZ(i)) > .1 ? 1 : 0); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); if (P.getY(i) > y1 - .02 && h < 4) P.setY(i, y1 + Math.sin(a * 2 + 1) * .28 + Math.sin(a * 5) * .12); } q.computeVertexNormals(); return q; }; const cc = (r, y, k) => new T.LatheGeometry([[0, 0], [r, 0], [r * 1.06, .09], [r, .2], [r * .92, .27], [0, .27]].map(q => new T.Vector2(q[0], k * q[1])), 44).translate(0, y, 0); kelopak(p, gabung([cc(.82, 0, 1), cc(.68, .27, .8), al(.5, .45, h), ...(h > 4 ? [cc(.62, h, 1), cc(.8, h + .24, 1)] : [batuHalus(.5, 1.4, .6, .9, 3).translate(1.2, .2, .4), batuHalus(.32, 1.2, .8, 1, 5).translate(.8, .12, 1)])]), mt); if (h > 4) { const b = bola(.24); m(p, b, nyala(t.aksen, 1.6), 0, h + .85, 0, false); const s = kilau(t.aksen, 2.6, .35); s.position.y = h + .85; p.add(s); } },
    lampu(p, t) { const mt = sama("lm", () => new T.MeshStandardMaterial({ color: 0x3a3f4e, metalness: .8, roughness: .42 })); kelopak(p, sama("lt", () => gabung([new T.LatheGeometry(new T.SplineCurve([[.36, 0], [.34, .12], [.16, .3], [.12, .55], [.075, .9], [.065, 3.5], [.11, 3.62], [.06, 3.75], [.06, 3.9]].map(q => new T.Vector2(...q))).getPoints(60), 24), tirus([[0, 3.8, 0], [.2, 4.3, 0], [.65, 4.35, 0], [.82, 4.05, 0]], () => .04, 30, 10), new T.LatheGeometry([[.0, 4.12], [.1, 4.08], [.3, 3.92], [.3, 3.88]].map(q => new T.Vector2(...q)), 28).translate(.82, 0, 0), new T.TorusGeometry(.2, .018, 8, 28).rotateX(Math.PI / 2).translate(.82, 3.45, 0), ...[0, 1, 2, 3].map(i => tirus([[.82 + Math.cos(i * 1.57) * .24, 3.9, Math.sin(i * 1.57) * .24], [.82 + Math.cos(i * 1.57) * .23, 3.7, Math.sin(i * 1.57) * .23], [.82 + Math.cos(i * 1.57) * .2, 3.45, Math.sin(i * 1.57) * .2]], () => .014, 6, 8))])), mt); m(p, bola(.15, 1, 1.3, 1), nyala(t.aksen, 2.4), .82, 3.68, 0, false); const s = kilau(t.aksen, 2.6, .4); s.position.set(.82, 3.68, 0); p.add(s); },
    magnet(p, t, L) { const o = g(p, 0, .3, 0); o.rotation.z = rnd(-.25, .25); const mt = toon(0xa62a34, { kilat: .7, jenis: "batu" }), bs = sama("mgM", () => new T.MeshStandardMaterial({ color: 0xc9ccd4, metalness: .9, roughness: .34 })); kelopak(o, sama("mg", () => gabung([new T.TorusGeometry(.95, .3, 24, 60, Math.PI).translate(0, 1.9, 0), new T.CylinderGeometry(.3, .3, 1.1, 32).translate(-.95, 1.36, 0), new T.CylinderGeometry(.3, .3, 1.1, 32).translate(.95, 1.36, 0)])), mt); kelopak(o, sama("mh", () => gabung([-.95, .95].map(x => new T.CylinderGeometry(.305, .305, .6, 32).translate(x, .52, 0)))), bs); kelopak(p, sama("mb", () => batuHalus(.9, 1.7, .42, 1.1, 7)), batuM(L.bt, { lumut: L.lumut })); },
    kaktus(p) { const rusuk = (titik, r) => { const q = tirus(titik, t => r * Math.pow(Math.max(0, 1 - Math.pow(t, 9)), .5) * (.88 + .12 * Math.min(1, t * 6)) + .004, 40, 48), P = q.attributes.position; for (let i = 0; i < P.count; i++) { const c = i % 48, k = (Math.pow(Math.abs(Math.sin(c / 48 * Math.PI * 12)), .7) - .5) * .032; const N = q.attributes.normal; P.setXYZ(i, P.getX(i) + N.getX(i) * k, P.getY(i) + N.getY(i) * k, P.getZ(i) + N.getZ(i) * k); } q.computeVertexNormals(); return q; }; kelopak(p, sama("kk", () => gabung([rusuk([[0, -.2, 0], [.03, 1.8, 0], [0, 3.8, 0]], .4), rusuk([[.2, 1.3, 0], [.95, 1.45, 0], [1.1, 1.95, 0], [1.08, 2.9, 0]], .23), rusuk([[-.2, 1.8, 0], [-.85, 1.9, .1], [-1, 2.4, .1], [-.98, 3.1, .1]], .2)])), toon(0x5f7d4a, { kilat: .2, jenis: "kulit" })); }
  };

  // Ready-made plants and rocks (used where a world lists them); wind and back-light as on the code-built leaves.
  const bahanSiap = new Map(), siapkan = n => bahanAlam(n)?.map(q => { if (!bahanSiap.has(q.mat)) { let a; if (q.daun) { a = daunMat(q.mat.map, 0xffffff, .3); a.color.setRGB(1.3, 1.28, 1.05); a.alphaTest = .45; } else a = new T.MeshLambertMaterial({ map: q.mat.map, normalMap: q.mat.normalMap }); bahanSiap.set(q.mat, a); kongsi.set("siap" + bahanSiap.size, a); } if (!q.geo.attributes.color) { q.geo.computeBoundingBox(); const P = q.geo.attributes.position, h = q.geo.boundingBox.max.y || 1, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) C.fill(q.daun ? .72 + .38 * Math.max(0, P.getY(i) / h) : 1, i * 3, i * 3 + 3); q.geo.setAttribute("color", new T.BufferAttribute(C, 3)); } return { geo: q.geo, mat: bahanSiap.get(q.mat), daun: q.daun }; });
  const HUTAN = { "F4-1": { pokok: [["CommonTree_1", 1.05], ["CommonTree_3", .95], ["CommonTree_5", 1.1], ["CommonTree_1", 1.25], ["TwistedTree_1", .5]], batu: [["Rock_Medium_1", .75], ["Rock_Medium_2", .8], ["Rock_Medium_3", .7]],
    lantai: [["Bush_Common_Flowers", 22, .75, 4.4, 11], ["Bush_Common", 10, .8, 5, 12], ["Flower_3_Group", 22, .5, 2.9, 8], ["Flower_4_Group", 14, .42, 2.9, 8], ["Fern_1", 26, .6, 3.2, 10], ["Plant_1", 18, .7, 2.9, 8], ["Clover_1", 26, .5, 2.7, 7], ["Mushroom_Common", 14, 1, 2.8, 7], ["Grass_Wispy_Tall", 36, .5, 2.8, 9], ["Rock_Medium_2", 16, .28, 2.9, 9], ["Pebble_Round_1", 24, 1.2, 1.9, 4], ["Pebble_Square_2", 24, 1.2, 1.9, 4]] } };
  function letak(p, n, s) { for (const q of siapkan(n)) { const a = new T.Mesh(q.geo, q.mat); a.castShadow = true; a.receiveShadow = !q.daun; a.scale.setScalar(s); p.add(a); } }
  // Ground plants live in blocks that travel and wrap with the road, so blocks out of view are skipped.
  const BLOK = 5, PJ = PANJANG / BLOK;
  function lantaiHutan(senarai) {
    const D = new T.Object3D(); for (const [n, jumlah, s, x0, x1] of senarai) { const bh = siapkan(n) || [], bil = Math.max(1, Math.round(jumlah / BLOK)); for (let k = 0; k < BLOK; k++) { const M = [], zB = 14 - k * PJ; for (let i = 0; i < bil; i++) { const x = (Math.random() < .5 ? 1 : -1) * mix(x0, x1, Math.random() ** 1.6), z = -(i + Math.random()) / bil * PJ; D.position.set(x, tinggi(x, zB + z) - .04, z); D.rotation.set(0, rnd(0, TAU), 0); D.scale.setScalar(s * rnd(.7, 1.35)); D.updateMatrix(); M.push(D.matrix.clone()); }
      for (const q of bh) { const a = new T.InstancedMesh(q.geo, q.mat, bil); M.forEach((x, i) => a.setMatrixAt(i, x)); a.receiveShadow = !q.daun; a.castShadow = s > .3 && !telefon; a.position.z = zB; a.userData.blok = PJ; alam.add(a); } } }
  }

  let alam = new T.Group(); S.add(alam); let L = null;
  function bina(tema, kunci) {
    L = { ...RUPA[kunci] }; L.lumut = L.salji ? 0xe6eef6 : L.l > .5 ? hex(L.r1).lerp(hex(L.r2), .45) : null; L.daun = L.malam || kunci === "F5-2" ? L.r2 : undefined; L.pain = undefined;
    const sn = hex(L.m), hz = hex(L.hz), su = { z: { value: hex(L.z) }, hz: { value: hz }, sn: { value: sn }, arah: u.arah, aw: { value: L.aw }, malam: { value: L.malam ? 1 : 0 }, cakera: { value: 1 } };
    rtLangit?.dispose(); rtLangit = bakar(R, telefon ? 2048 : 4096, telefon ? 1024 : 2048, LANGIT, su, { half: 1 }); langitU.peta.value = rtLangit.texture;
    su.cakera.value = 0; const kecil = bakar(R, 512, 256, LANGIT, su, { half: 1 }); kecil.texture.mapping = T.EquirectangularReflectionMapping; const pm = new T.PMREMGenerator(R); rtEnv?.dispose(); rtEnv = pm.fromEquirectangular(kecil.texture); S.environment = rtEnv.texture; pm.dispose(); kecil.dispose();
    u.kabus.value.copy(hz); u.sinar.value.copy(sn).multiplyScalar(L.malam ? .2 : 1); gu.r1.value = hex(L.r1); gu.r2.value = hex(L.r2); gu.tn.value = hex(L.tn); gu.bt.value = hex(L.bt); gu.ak.value = hex(tema.aksen); gu.lebat.value = L.l; gu.salji.value = L.salji || 0; gu.bara.value = L.bara || 0;
    gU.a.value = hex(L.bt).lerp(hex(L.tn), .3); gU.sj.value = hex(L.salji || !L.bara && L.l > .5 && !L.malam ? 0xf2f6fa : L.bt); gU.garisS.value = L.salji ? .15 : .62; tiangSinar.forEach(a => { a.material.color.copy(sn); });
    alam.removeFromParent(); alam.traverse(x => { if (x.material && ![...kongsi.values()].includes(x.material)) x.material.dispose(); }); alam = new T.Group(); S.add(alam);
    const hutan = bahanAlam("CommonTree_1") && HUTAN[kunci], N = 46; if (hutan) lantaiHutan(hutan.lantai); for (let i = 0; i < N; i++) {
      const p = new T.Group(), kiri = i % 2 ? 1 : -1, j = Math.random() < .64 ? 0 : 1, nm = tema.prop[j], sp = hutan?.[nm], besar = sp ? (letak(p, ...sp[Math.random() * sp.length | 0]), nm === "pokok") : BINA[nm](p, tema, L); let x = kiri * ((besar ? 6.4 : 4.6) + (i % 4) * rnd(1.6, 3.6) + rnd(0, 1.6)); const z = 14 - i / N * PANJANG; p.position.set(x, 0, z); p.userData.zw = z; p.position.y = tinggi(x, z) - (sp ? .3 : .08); p.rotation.y = rnd(0, TAU); p.scale.setScalar(rnd(.8, 1.35)); alam.add(p);
    }
    // small stones scattered along the verge keep the road from looking ruled
    const bk = new T.InstancedMesh(sama("krikil", () => batuHalus(.16, 1.3, .7, 1, 3)), batuM(L.bt, { lumut: L.lumut, lumutK: .5 }), 120), D = new T.Object3D(); for (let i = 0; i < 120; i++) { const s = i % 2 ? 1 : -1, x = s * rnd(2.1, 7), z = 14 - Math.random() * PANJANG; D.position.set(x, tinggi(x, z), z); D.rotation.set(rnd(0, 3), rnd(0, 6), 0); D.scale.setScalar(rnd(.4, 1.7)); D.updateMatrix(); bk.setMatrixAt(i, D.matrix); } bk.frustumCulled = false; bk.receiveShadow = true; bk.userData.pusing = 1; alam.add(bk); const bk2 = bk.clone(); bk2.position.z = -PANJANG; alam.add(bk2);
  }
  return {
    bina, u, langit, get L() { return L; },
    kualiti(k) { rq.instanceCount = Math.round(BIL * k); },
    maju(d, masa, gelap, cam, lari) {
      u.gulir.value = (u.gulir.value + d) % PANJANG; u.masa.value = masa; u.gelap.value = gelap; langit.position.copy(cam.position);
      for (const o of alam.children) { o.position.z += d; if (o.userData.pusing) { if (o.position.z > PANJANG - 0) o.position.z -= PANJANG * 2; continue; } if (o.userData.blok) { if (o.position.z > 14 + PJ) o.position.z -= PANJANG; continue; } if (o.position.z > 14) o.position.z -= PANJANG; o.visible = lari || Math.hypot(o.position.x - cam.position.x, o.position.z - cam.position.z) > 7; }
      tiangSinar.forEach(a => { a.material.opacity = (L?.malam ? .008 : .075) * (.6 + .4 * Math.sin(masa * .4 + a.userData.f)) * (1 - gelap); });
    }
  };
}
