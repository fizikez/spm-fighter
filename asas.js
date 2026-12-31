// Shared building blocks: materials, geometry helpers, glow sprites and cloth.
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export { T };
export const rnd = (a, b) => a + Math.random() * (b - a);
export const mix = (a, b, k) => a + (b - a) * k;
export const halus = k => k * k * (3 - 2 * k);
export const hex = c => new T.Color(c);

// Soft shading: one gentle edge between shadow and light instead of hard bands.
export const grad = new T.DataTexture(new Uint8Array(Array.from({ length: 64 }, (_, i) => { const k = Math.min(1, Math.max(0, (i / 63 - .4) / .26)); return 112 + 118 * k * k * (3 - 2 * k) + 25 * i / 63; })), 64, 1, T.RedFormat);
grad.minFilter = grad.magFilter = T.LinearFilter; grad.needsUpdate = true;
export const rim = { value: hex(0xbfd8ff) };
// Physically based material with procedural surface detail, so nothing looks like flat plastic.
// kilat: gloss from 0 (cloth) to 1 (polished). jenis: kain, kulit, batu, kayu, sisik, rambut.
const JENIS_B = { kain: 0, kulit: 1, batu: 2, kayu: 3, sisik: 4, rambut: 5, licin: 6 };
export function toon(c, { kilat = 0, jenis, lumut, lumutK = 1, bara, ...o } = {}) {
  jenis ??= o.map ? "licin" : kilat > .2 ? "kulit" : "kain";
  const a = new T.MeshStandardMaterial({ color: c, roughness: jenis === "rambut" ? .42 : .94 - .5 * kilat, metalness: 0, envMapIntensity: .9, ...o });
  a.defines = { STANDARD: "", JN: JENIS_B[jenis] }; if (lumut != null) a.defines.LUMUT = 1; if (bara != null) a.defines.BARA = 1; if (jenis === "rambut") a.defines.USE_UV = "";
  a.onBeforeCompile = s => {
    s.uniforms.rimC = rim; s.uniforms.lumutC = { value: hex(lumut ?? 0) }; s.uniforms.lumutK = { value: lumutK }; s.uniforms.baraC = { value: hex(bara ?? 0) };
    s.vertexShader = "varying vec3 vRh; varying vec3 vNw;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvRh=position;").replace("#include <project_vertex>", `#include <project_vertex>
      #ifdef USE_INSTANCING
      vNw=mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal;
      #else
      vNw=mat3(modelMatrix)*objectNormal;
      #endif`);
    s.fragmentShader = `varying vec3 vRh; varying vec3 vNw; uniform vec3 rimC,lumutC,baraC; uniform float lumutK;
      float hs(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float f3(vec3 p){ return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*8.9)*.08; }
      float sel(vec3 p){ vec3 i=floor(p),f=fract(p); float a=9.,b=9.; for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec3 o=vec3(x,y,z); vec3 c=i+o; vec3 q=o+.5+(vec3(hs(c),hs(c+5.),hs(c+11.))-.5)*.6-f; float d=dot(q,q); if(d<a){b=a;a=d;}else b=min(b,d);} return smoothstep(0.,.45,sqrt(b)-sqrt(a)); }
      float tk=1., kt=0.;\n` + s.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      { float dk=clamp(1.4-vViewPosition.z/16.,.15,1.);
      #if JN==0
        tk=.55+.35*f3(vRh*9.)+.1*sin(vRh.x*420.)*sin(vRh.y*420.)*dk; kt=.0028;
      #elif JN==1
        tk=f3(vRh*26.)*.6+f3(vRh*6.)*.4; kt=.0035;
      #elif JN==2
        tk=f3(vRh*3.2)*.62+f3(vRh*13.)*.38; tk-=.35*smoothstep(.05,.0,abs(n3(vRh*2.3+4.)-.5)); kt=.05;
      #elif JN==3
        tk=f3(vRh*vec3(9.,1.5,9.))*.7+.3*f3(vRh*vec3(30.,6.,30.)); tk=smoothstep(.2,.75,tk); kt=.05;
      #elif JN==4
        tk=sel(vRh*vec3(15.,17.,15.)); tk=tk*.75+.25*f3(vRh*8.); kt=.009;
      #elif JN==5
        float ur=vUv.x*13.; tk=n3(vec3(ur*2.,vUv.y*1.5,floor(vRh.x*20.)))*.6+n3(vec3(ur*5.,vUv.y*2.,2.))*.4; kt=.004;
      #endif
      #if JN<6
        diffuseColor.rgb*=mix(1.,mix(.52,1.36,tk),
        #if JN==2 || JN==3
          1.
        #elif JN==5
          .9
        #else
          .62
        #endif
        );
      #endif
      #ifdef LUMUT
        float lm=smoothstep(.35,.75,normalize(vNw).y+(tk-.5)*.9)*lumutK; diffuseColor.rgb=mix(diffuseColor.rgb,lumutC*(.55+.7*f3(vRh*17.)),clamp(lm,0.,1.));
      #endif
      kt*=dk; }`).replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(.5-tk)*.3,.06,1.);").replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
      #if JN<6
      { vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px); float dt=dot(px,r1)*faceDirection; vec3 gr=sign(dt)*(dFdx(tk)*r1+dFdy(tk)*r2)*kt; vec3 nn=abs(dt)*normal-gr; if(dot(nn,nn)>1e-16) normal=normalize(nn); }
      #endif`).replace("#include <opaque_fragment>", `
      vec3 pdg=normalize(vViewPosition); float tepiR=1.-abs(dot(normal,pdg)); outgoingLight+=rimC*(diffuseColor.rgb*.7+.05)*pow(tepiR,3.)*.55;
      #if JN==6
        outgoingLight+=diffuseColor.rgb*vec3(.34,.1,.06)*pow(tepiR,1.6)*.5;
      #endif
      #ifdef BARA
        outgoingLight+=baraC*smoothstep(.055,.0,abs(n3(vRh*2.3+4.)-.5))*2.4*smoothstep(3.6,.0,vRh.y);
      #endif
      #include <opaque_fragment>`);
  };
  return a;
}
export const logam = (c, kasar = .34, o = {}) => new T.MeshStandardMaterial({ color: c, metalness: .82, roughness: kasar, envMapIntensity: 1.25, ...o });
export const nyala = (c, k = 1) => new T.MeshBasicMaterial({ color: hex(c).multiplyScalar(k) });
export const garis = new T.MeshBasicMaterial({ color: 0x1a1430, side: T.BackSide });
garis.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normalize(normal) * 0.0065;"); };

export function m(induk, geo, mat, x = 0, y = 0, z = 0, garisan = true) {
  const a = new T.Mesh(geo, mat); a.position.set(x, y, z); a.castShadow = true;
  
  induk.add(a); return a;
}
export const g = (induk, x = 0, y = 0, z = 0) => { const a = new T.Group(); a.position.set(x, y, z); a.rotation.order = "YXZ"; induk.add(a); return a; };
export const bola = (r, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 32, 22).scale(sx, sy, sz);
export const kon = (r, h, n = 20) => new T.ConeGeometry(r, h, n);
export const kapsul = (r, h) => new T.CapsuleGeometry(r, h, 8, 20);
export const kotak = (a, b, c) => new T.BoxGeometry(a, b, c);
export const batuG = (r, d = 0) => new T.IcosahedronGeometry(r, d);
export const okta = (r, sy = 1, sx = 1, sz = 1) => new T.OctahedronGeometry(r).scale(sx, sy, sz);
export const gabung = (a, uv = false) => mergeGeometries(a.map(x => { const b = x.index ? x.toNonIndexed() : x; if (!uv) b.deleteAttribute("uv"); return b; }));
// Smooth tapered limb. Profile is [radius, y] from top to bottom.
export const larik = (p, sz = 1, sx = 1) => new T.LatheGeometry(new T.SplineCurve([...p].reverse().map(q => new T.Vector2(q[0], q[1]))).getPoints(26), 32).scale(sx, 1, sz);
// Curved spike used for hair, manes and horns.
export function jambak(pangkal, arah, pj, r, lentur = 0, pipih = .55, seg = 12) {
  const q = new T.ConeGeometry(r, pj, 14, seg).translate(0, pj / 2, 0), P = q.attributes.position, v = new T.Vector3(), d = new T.Vector3(...arah).normalize();
  const k = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const t = v.y / pj; const b = 1 + Math.sin(t * Math.PI) * .35; v.x *= b; v.z *= b * pipih; v.applyQuaternion(k); v.y -= lentur * t * t; P.setXYZ(i, v.x + pangkal[0], v.y + pangkal[1], v.z + pangkal[2]); }
  q.computeVertexNormals(); return q;
}
export const pelat = (titik, tebal, bevel = .02) => {
  const s = new T.Shape(titik.map(q => new T.Vector2(q[0], q[1])));
  return new T.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4 }).translate(0, 0, -tebal / 2);
};

const kanvas = (n, f) => { const c = document.createElement("canvas"); c.width = c.height = n; f(c.getContext("2d"), n); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
export const texCahaya = kanvas(64, x => { const q = x.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, "#fff"); q.addColorStop(.28, "rgba(255,255,255,.55)"); q.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); });
export const texBulatan = kanvas(512, x => {
  x.translate(256, 256); x.strokeStyle = x.fillStyle = "#fff"; x.lineWidth = 5;
  const c = r => { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); };
  c(246); x.lineWidth = 3; c(196); c(120); c(60);
  for (let i = 0; i < 48; i++) { const s = Math.sin(i / 48 * 6.2832), k = Math.cos(i / 48 * 6.2832), d = i % 4 ? 182 : 168; x.beginPath(); x.moveTo(s * 196, k * 196); x.lineTo(s * d, k * d); x.stroke(); }
  x.font = "600 27px Georgia,serif"; x.textAlign = "center"; x.textBaseline = "middle";
  ["F=ma", "λ", "E=mc²", "Ω", "V=IR", "Σ", "v=fλ", "Δ", "E=hf", "π", "P=hρg", "θ"].forEach((s, i) => { x.save(); x.rotate(i / 12 * 6.2832); x.fillText(s, 0, -221); x.restore(); });
});
export function kilau(c, s, o = 1, campur = T.AdditiveBlending) {
  const p = new T.Sprite(new T.SpriteMaterial({ map: texCahaya, color: c, transparent: true, opacity: o, blending: campur, depthWrite: false, fog: false })); p.scale.setScalar(s); return p;
}
export const tambah = (c, o = 1, k = 1) => new T.MeshBasicMaterial({ color: hex(c).multiplyScalar(k), transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false });

// A strip of cloth that bends smoothly. Hangs down from its pivot and swings towards -z.
export function kain(induk, x, y, z, atas, bawah, pj, mat, o = {}) {
  const n = 14, C = 8, q = new T.PlaneGeometry(1, 1, C, n), P = q.attributes.position, a = m(induk, q, mat, x, y, z, false);
  mat.side = T.DoubleSide; a.rotation.order = "YXZ"; a.rotation.y = o.y || 0; const f = rnd(0, 6), koyak = o.koyak || 0, gelung = o.gelung || 0;
  a.frustumCulled = false;
  return (t, angkat, ombak, laju = 4) => {
    let py = 0, pz = 0; const s = pj / n;
    for (let i = 0; i <= n; i++) {
      const k = i / n, w = mix(atas, bawah, k) / 2, th = angkat * (1 - k * .35) + Math.sin(t * laju - i * .62 + f) * ombak * (.25 + k);
      if (i) { py -= Math.cos(th) * s; pz -= Math.sin(th) * s; }
      for (let c = 0; c <= C; c++) { const u = c / C * 2 - 1, hujung = i === n ? koyak * Math.sin(c * 2.2 + f) : 0; P.setXYZ(i * (C + 1) + c, u * w + Math.sin(t * laju * .6 - i * .4 + f) * ombak * k * .25, py - hujung, pz + (1 - u * u) * -gelung * (1 - k * .4)); }
    }
    P.needsUpdate = true; q.computeVertexNormals();
  };
}
export const buang = o => { o.traverse(x => { if (!x.userData.kekal) { if (x.geometry && !x.isSprite) x.geometry.dispose(); if (x.material && x.material !== garis) x.material.dispose(); } x.skeleton?.dispose(); }); o.removeFromParent(); };
