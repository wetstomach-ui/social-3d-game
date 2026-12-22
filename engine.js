// 두 게임이 함께 쓰는 3D 세계: 카메라, 격자, 건물, 길, 걸어 다니는 사람
const T = THREE;
const lin = c => new T.Color(c).convertSRGBToLinear();
// 재질: 색에 따라 기와, 벽돌, 볏짚, 나뭇결, 돌, 유리 무늬를 셰이더로 그립니다. (그림 파일이 필요 없어요)
const PAT = {'#3f4a56': 1, '#c96a4b': 2, '#b55b42': 2, '#c8503c': 2, '#8d4a3b': 2, '#a0523d': 2, '#d9b159': 3, '#c79c45': 3, '#8a5a35': 4, '#5c3b24': 4, '#a3602f': 4, '#7d4522': 4, '#7a5236': 4, '#a8713c': 4, '#a5683c': 4, '#c28a56': 4, '#6d4a30': 4, '#a9a79c': 5, '#c7c5ba': 5, '#8f8d83': 5,
  '#8fd0e8': 6, '#cfe9f5': 6, '#dff1f8': 6, '#a9d9ee': 6, '#5b93c4': 6, '#cfeef0': 6, '#27466f': 6, '#a8543c': 8, '#7d3b30': 8, '#57616b': 8, '#ff3d7f': 7, '#2b46d8': 7, '#ffd23a': 7, '#ff8a2a': 7, '#2fa35a': 7, '#e2483d': 7, '#2f6fd6': 7, '#ff5b3d': 7, '#2d5a4a': 7, '#1d2329': 7, '#23282d': 7, '#6a6f75': 7, '#f7f9fc': 7, '#2f9e5b': 7, '#8a53c6': 7, '#ffc933': 7};
const GLSL = `
float h21(vec2 p){p=fract(p*vec2(127.31,311.73));p+=dot(p,p+34.23);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float ln(float x,float w){float a=fwidth(x);return smoothstep(.5-w-a,.5-w+a,abs(fract(x)-.5))*(1.-smoothstep(.3,.8,a));}
`;
function patterned(leaf) {
  const m = Opt.low ? new T.MeshLambertMaterial({vertexColors: true}) : new T.MeshStandardMaterial({vertexColors: true, roughness: .86, metalness: 0, envMapIntensity: .55});
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute float aP;varying float vP;varying vec3 vO;varying vec3 vN0;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=aP;vO=position;vN0=normal;');
    s.fragmentShader = 'varying float vP;varying vec3 vO;varying vec3 vN0;\n' + GLSL + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec3 aN=abs(vN0);vec2 q=aN.y>.75?vO.xz:(aN.x>aN.z?vO.zy:vO.xy);float P=floor(vP+.5),gloss=0.;vec3 K=diffuseColor.rgb;
      ${leaf ? 'K*=.74+.5*vn(vO.xy*13.+vO.z*9.)*vn(vO.zy*21.+3.)+.12*vn(vO.xz*40.);' : `
      if(P==1.){float u=aN.x>aN.z?vO.z:vO.x;float r=abs(sin(u*46.));K*=.62+.62*r;K*=1.-.35*ln(vO.y*19.,.1);gloss=.25;}
      else if(P==2.){vec2 g=vec2(q.x/.115,q.y/.05);g.x+=.5*mod(floor(g.y),2.);K*=.84+.3*h21(floor(g));K=mix(K,vec3(.72,.62,.52),.75*max(ln(g.x,.045),ln(g.y,.09)));}
      else if(P==3.){K*=.68+.5*vn(vec2(atan(vO.z,vO.x)*34.,length(vO)*7.));K*=1.-.4*ln(length(vO.xz)*9.,.07);}
      else if(P==4.){float g=vn(vec2(q.x*52.,q.y*5.))*.6+vn(vec2(q.x*7.,q.y*60.))*.4;K*=.76+.46*g;}
      else if(P==5.){vec2 g=vec2(q.x/.17,q.y/.11);g.x+=.5*mod(floor(g.y),2.);K*=.82+.28*h21(floor(g))+.1*vn(q*60.);K*=1.-.4*max(ln(g.x,.05),ln(g.y,.07));}
      else if(P==6.){float d=q.x+q.y;K=mix(K*.55,K*1.12,smoothstep(-.3,1.4,vO.y));K+=.2*smoothstep(.44,.5,abs(fract(d*3.2)-.5))+.1*smoothstep(.4,.42,abs(fract(d*3.2+.3)-.5));gloss=.85;}
      else if(P==7.){gloss=.6;}
      else if(P==8.){vec2 g=vec2((aN.x>aN.z?vO.z:vO.x)/.085,vO.y/.05);g.x+=.5*mod(floor(g.y),2.);K*=.82+.3*h21(floor(g));K*=1.-.42*max(ln(g.y,.1),.6*ln(g.x,.05));}
      else K*=.95+.09*vn(q*34.);`}
      diffuseColor.rgb=K;`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.12,gloss);');
  };
  m.customProgramCacheKey = () => 'pat' + !!leaf + Opt.low; return m;
}
const MAT = {main: patterned(false), leaf: patterned(true)};
MAT.leaf.color = lin('#5fae4a');

// 땅, 길, 물의 결. 세계 좌표로 그려서 칸이 이어져 보입니다.
const CLOCK = {value: 0};
function surface(kind, opt = {}) {
  const m = Opt.low || kind !== 'water' ? new T.MeshLambertMaterial(opt) : new T.MeshStandardMaterial({roughness: .16, metalness: .05, envMapIntensity: .9, ...opt}); m.userData.k = {value: 0};
  m.onBeforeCompile = s => {
    s.uniforms.uT = CLOCK; s.uniforms.uK = m.userData.k;
    s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvW=(modelMatrix*wp).xyz;');
    s.fragmentShader = 'varying vec3 vW;uniform float uT;uniform float uK;\n' + GLSL + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec2 q=vW.xz;vec3 K=diffuseColor.rgb;' + {
      grass: 'K*=.8+.26*vn(q*.55)+.16*vn(q*3.1);float bl=vn(vec2(q.x*31.,q.y*9.))*vn(vec2(q.x*11.,q.y*37.)+7.);K*=.86+.5*bl;K=mix(K,K*vec3(1.18,1.08,.7),.35*smoothstep(.6,.85,vn(q*.9+11.)));',
      road: `if(uK<.5){K*=.8+.22*vn(q*5.)+.2*vn(q*23.);K*=1.-.14*smoothstep(.74,.9,vn(q*17.+4.));}
        else if(uK<1.5){vec2 g=q*vec2(3.,4.);g.x+=.5*mod(floor(g.y),2.);K*=.8+.32*h21(floor(g));K*=.94+.12*vn(q*40.);K*=1.-.34*max(ln(g.x,.04),ln(g.y,.05));}
        else if(uK<2.5){K*=.82+.2*vn(q*48.)+.12*vn(q*3.);}
        else {vec2 g=vec2(q.x+q.y,q.x-q.y)*2.8;K*=.86+.24*h21(floor(g));K*=1.-.26*max(ln(g.x,.035),ln(g.y,.035));}`,
      water: 'float w1=vn(q*vec2(1.7,1.1)+vec2(0.,uT*.55)),w2=vn(q*vec2(3.7,2.3)-vec2(uT*.25,uT*.8));K*=.74+.34*w1+.2*w2;float rp=abs(vn(q*vec2(4.5,2.6)+vec2(uT*.2,-uT*.5))-.5);K+=.16*(1.-smoothstep(0.,.035,rp))*smoothstep(.45,.8,w1);',
      sand: 'K*=.84+.18*vn(q*7.)+.14*vn(q*36.);'
    }[kind] + 'diffuseColor.rgb=K;');
  };
  m.customProgramCacheKey = () => kind + Opt.low; return m;
}
// 하늘빛이 유리와 물에 비치게 하는 환경 조명
function skyLight(r) {
  if (Opt.low) return null;
  const s = new T.Scene(), g = new T.SphereGeometry(10, 32, 24), c = [], p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10, k = y > 0 ? lin('#e8f4fa').lerp(lin('#5fb4ea'), Math.min(1, y * 1.5)) : lin('#dfe6cf').lerp(lin('#86a866'), Math.min(1, -y * 3)); c.push(k.r, k.g, k.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); s.add(new T.Mesh(g, new T.MeshBasicMaterial({vertexColors: true, side: T.BackSide})));
  const sun = new T.Mesh(new T.SphereGeometry(1.1, 12, 10), new T.MeshBasicMaterial({color: new T.Color(9, 8.2, 6.6)})); sun.position.set(4.6, 7, 3.6); s.add(sun);
  const G = new T.PMREMGenerator(r), t = G.fromScene(s, .02); G.dispose(); return t.texture;
}

// 모서리를 둥글린 상자
function softBox(w, h, d) {
  const H = [w / 2, h / 2, d / 2], b = Math.min(.035, Math.min(w, h, d) * .2); if (Opt.low || Math.min(w, h, d) < .05) return new T.BoxGeometry(w, h, d);
  const P = [], N = [], vert = (a, s) => { const p = s.map((q, i) => q * (i === a ? H[i] : H[i] - b)), n = [0, 0, 0]; n[a] = s[a]; return [p, n]; };
  const tri = (A, B, C) => { const u = B[0].map((v, i) => v - A[0][i]), v = C[0].map((t, i) => t - A[0][i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], k = n.reduce((t, q, i) => t + q * (A[1][i] + B[1][i] + C[1][i]), 0); for (const e of k < 0 ? [A, C, B] : [A, B, C]) { P.push(...e[0]); N.push(...e[1]); } };
  const quad = (A, B, C, D) => { tri(A, B, C); tri(A, C, D); }, S = [-1, 1];
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3, at = (x, i, j, k) => { const s = [0, 0, 0]; s[a] = i; s[u] = j; s[v] = k; return vert(x, s); };
    for (const i of S) quad(at(a, i, -1, -1), at(a, i, 1, -1), at(a, i, 1, 1), at(a, i, -1, 1));
    for (const i of S) for (const j of S) quad(at(a, i, j, -1), at(a, i, j, 1), at(u, i, j, 1), at(u, i, j, -1)); }
  for (const x of S) for (const y of S) for (const z of S) tri(vert(0, [x, y, z]), vert(1, [x, y, z]), vert(2, [x, y, z]));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); return g;
}
// 울퉁불퉁한 잎 뭉치
function leafBlob(r, det) {
  const g = new T.IcosahedronGeometry(r, Opt.low ? 1 : det), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const u = v.clone().normalize(), k = 1 + .1 * Math.sin(u.x * 9 + r * 50) * Math.sin(u.y * 8 + 1) + .07 * Math.sin(u.z * 13 + u.x * 6); n.setXYZ(i, u.x, u.y, u.z); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } return g;
}

// 작은 도형을 이어 붙여 한 덩어리로 만드는 모형 조립 도구
class Kit {
  constructor() { this.p = []; this.l = []; }
  add(g, c, x = 0, y = 0, z = 0, o = {}) {
    if (g.index) g = g.toNonIndexed();
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new T.Vector3(o.sx || 1, o.sy || 1, o.sz || 1)));
    (o.leaf ? this.l : this.p).push([g, lin(c), o.pat !== undefined ? o.pat : PAT[c] || 0]);
    return this;
  }
  box(c, w, h, d, x = 0, y = 0, z = 0, o) { return this.add(softBox(w, h, d), c, x, y + h / 2, z, o); }
  cyl(c, a, b, h, x = 0, y = 0, z = 0, o = {}) { return this.add(new T.CylinderGeometry(a, b, h, o.seg || (Opt.low ? 10 : 18)), c, x, y + h / 2, z, o); }
  cone(c, r, h, x = 0, y = 0, z = 0, o = {}) { return this.add(new T.ConeGeometry(r, h, o.seg || (Opt.low ? 8 : 14)), c, x, y + h / 2, z, o); }
  ball(c, r, x = 0, y = 0, z = 0, o = {}) { return this.add(o.leaf ? leafBlob(r, 2) : o.low ? new T.SphereGeometry(r, 9, 7) : new T.SphereGeometry(r, Opt.low ? 10 : 18, Opt.low ? 8 : 13), c, x, y, z, o); }
  ring(c, r, t, x = 0, y = 0, z = 0, o = {}) { return this.add(new T.TorusGeometry(r, t, 6, o.seg || 28), c, x, y, z, o); }
  // 지붕: ridge 1 = 맞배지붕, 0 = 뾰족지붕
  roof(c, w, h, d, x = 0, y = 0, z = 0, ridge = 1, o) {
    const a = w / 2, b = d / 2, r = a * ridge, A = [-a, 0, b], B = [a, 0, b], C = [a, 0, -b], D = [-a, 0, -b], E = [-r, h, 0], F = [r, h, 0];
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute([A, B, F, A, F, E, C, D, E, C, E, F, B, C, F, D, A, E, D, C, B, D, B, A].flat(), 3));
    g.computeVertexNormals();
    return this.add(g, c, x, y, z, o);
  }
  tree(x, z, s = 1, kind = 0, far) {
    const j = Math.abs(Math.sin(x * 12.9 + z * 78.2)) * 6.28, tk = '#7a5236';
    if (kind) {
      this.cyl(tk, .035 * s, .06 * s, .4 * s, x, 0, z, {seg: 8});
      for (let i = 0; i < 4; i++) { const r = (.3 - i * .06) * s, h = (.34 - i * .03) * s; this.cone(['#2a6b45', '#2f7a4d', '#378a58', '#46996a'][i], r, h, x, (.2 + i * .2) * s, z, {seg: far ? 7 : 11, ry: j + i}); }
      return this;
    }
    this.cyl(tk, .035 * s, .065 * s, .42 * s, x, 0, z, {seg: 8});
    if (!far) { for (const a of [j, j + 2.4]) this.cyl(tk, .015 * s, .025 * s, .22 * s, x + Math.cos(a) * .06 * s, .27 * s, z + Math.sin(a) * .06 * s, {seg: 6, rz: -Math.cos(a) * .7, rx: Math.sin(a) * .7}); for (let i = 0; i < 4; i++) this.cone(tk, .03 * s, .07 * s, x + Math.cos(j + i * 1.57) * .05 * s, 0, z + Math.sin(j + i * 1.57) * .05 * s, {seg: 5}); }
    const B = [['#ffffff', .25, 0, .66, 0], ['#dbe8cf', .19, .19, .5, 0], ['#d3e2c6', .18, -.1, .5, .16], ['#cfdfc1', .18, -.1, .49, -.17], ['#f7fdec', .15, .08, .8, .06]];
    for (const [c, r, d, y, w] of far ? B.slice(0, 3) : B) { const X = d * Math.cos(j) - w * Math.sin(j), Z = d * Math.sin(j) + w * Math.cos(j); this.add(leafBlob(r * s, far ? 1 : 2), c, x + X * s, y * s, z + Z * s, {leaf: 1}); }
    return this;
  }
  static merge(list, mat, shade) {
    let n = 0; list.forEach(e => n += e[0].attributes.position.count);
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), Q = new Float32Array(n); let i = 0;
    for (const [g, c, pt] of list) {
      P.set(g.attributes.position.array, i * 3); N.set(g.attributes.normal.array, i * 3);
      for (let k = 0; k < g.attributes.position.count; k++) { const s = shade ? .72 + .28 * Math.min(1, Math.max(0, g.attributes.position.getY(k)) / .42) : 1; C[(i + k) * 3] = c.r * s; C[(i + k) * 3 + 1] = c.g * s; C[(i + k) * 3 + 2] = c.b * s; Q[i + k] = pt || 0; }
      i += g.attributes.position.count;
    }
    const G = new T.BufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('color', new T.BufferAttribute(C, 3)); G.setAttribute('aP', new T.BufferAttribute(Q, 1));
    const m = new T.Mesh(G, mat); m.castShadow = m.receiveShadow = true; return m;
  }
  into(g, shade) {
    if (this.p.length) g.add(Kit.merge(this.p, MAT.main, shade));
    if (this.l.length) g.add(Kit.merge(this.l, MAT.leaf, shade));
    this.p = []; this.l = []; return g;
  }
}
// 움직이는 부품
function part(parent, fn, x = 0, y = 0, z = 0) { const g = new T.Group(), k = new Kit(); fn(k, g); k.into(g); g.position.set(x, y, z); parent.add(g); return g; }

const signCache = {};
function sign(g, text, w, h, x, y, z, bg = '#12695b', fg = '#fff', ry = 0) {
  const key = text + bg + fg + w + h;
  if (!signCache[key]) {
    const c = document.createElement('canvas'); c.height = 64; c.width = Math.round(64 * w / h);
    const q = c.getContext('2d'); q.fillStyle = bg; q.fillRect(0, 0, c.width, 64); q.fillStyle = fg;
    let s = 46; do { q.font = `700 ${s}px Jua, "Malgun Gothic", sans-serif`; s -= 2; } while (q.measureText(text).width > c.width - 12 && s > 10);
    q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(text, c.width / 2, 35);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4;
    signCache[key] = [new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: t, side: T.DoubleSide})];
  }
  const m = new T.Mesh(...signCache[key]); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
}

const protos = {};
function makeModel(id) {
  if (protos[id]) return protos[id].clone();
  const g = new T.Group(), k = new Kit();
  MODELS[id](k, g); k.into(g, true);
  if (!g.userData.tick) { protos[id] = g; return g.clone(); }
  return g;
}

function setupLights(scene, shadow, span) {
  scene.add(new T.HemisphereLight(0xdff1ff, 0x7f8a5e, Opt.low ? .55 : .3));
  const s = new T.DirectionalLight(0xffecc8, Opt.low ? .8 : .92); s.position.set(span * .6, span * 1.1, span * .45);
  if (shadow) {
    s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0006; s.shadow.normalBias = .03;
    const c = s.shadow.camera; c.left = c.bottom = -span * .8; c.right = c.top = span * .8; c.near = 1; c.far = span * 3;
  }
  scene.add(s); return s;
}

// 건설 메뉴의 그림과 첫 화면의 모형도 같은 3D 모형으로 찍어 냅니다.
const Studio = {
  cache: {},
  shoot(w, h, fill) {
    const r = this.r || (this.r = new T.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true}));
    r.setSize(w, h, false); r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; if (!this.env) this.env = skyLight(r);
    const s = new T.Scene(); s.environment = this.env; setupLights(s, true, 14);
    const cam = fill(s, w / h); r.render(s, cam); return r.domElement.toDataURL('image/png');
  },
  thumb(id) {
    return this.cache[id] || (this.cache[id] = this.shoot(176, 132, (s, asp) => {
      const g = makeModel(id); s.add(g); g.updateMatrixWorld(true);
      if (g.userData.tick) g.userData.tick(1.2, 0);
      const b = new T.Box3().setFromObject(g), c = b.getCenter(new T.Vector3()), R = b.getBoundingSphere(new T.Sphere()).radius;
      const cam = new T.PerspectiveCamera(26, asp, .1, 200); cam.position.copy(c).add(new T.Vector3(.75, .65, 1.25).normalize().multiplyScalar(R * 4.1)); cam.lookAt(c); return cam;
    }));
  },
  diorama(items, w, h, ground, base) {
    return this.shoot(w, h, (s, asp) => {
      const k = new Kit(); k.cyl(ground, 6.6, 6.6, .3, 0, -.3, 0, {seg: 60}); k.cyl(base, 6.6, 5.6, 1, 0, -1.3, 0, {seg: 60}); const G = new T.Group(); k.into(G); s.add(G);
      for (const [id, x, z, ry = 0, sc = 1] of items) { const m = makeModel(id); m.position.set(x, 0, z); m.rotation.y = ry; m.scale.setScalar(sc); s.add(m); m.updateMatrixWorld(true); if (m.userData.tick) m.userData.tick(1.2, 0); }
      const cam = new T.PerspectiveCamera(30, asp, .1, 200), f = Math.max(1, 1.25 / asp); cam.position.set(7.6 * f, 9.6 * f, 18 * f); cam.lookAt(0, .6, 0); return cam;
    });
  },
  end() { if (this.r) { this.r.dispose(); this.r.forceContextLoss(); this.r = this.env = null; } }
};

class World {
  constructor(host, {n, ground, field, road, water, low}) {
    Object.assign(this, {host, n, low, objs: [], movers: [], marks: [], t: 0, speed: 1});
    this.cells = new Array(n * n).fill(null); this.road = new Uint8Array(n * n); this.wet = new Uint8Array(n * n);
    const r = this.r = new T.WebGLRenderer({antialias: !low, alpha: true, powerPreference: 'high-performance'});
    r.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, 2)); r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = !low; r.shadowMap.type = T.PCFSoftShadowMap;
    host.prepend(r.domElement); this.el = r.domElement; this.el.className = 'world';
    this.over = document.createElement('div'); this.over.className = 'over'; host.append(this.over);
    this.scene = new T.Scene(); this.scene.environment = skyLight(r); this.scene.fog = new T.Fog(lin('#d4ecf2'), 48, 105);
    this.cam = new T.PerspectiveCamera(36, 1, .05, 240);
    this.view = {x: 0, z: 1, d: n * 1.15, yaw: .7, pitch: .82}; this.eye = {...this.view};
    setupLights(this.scene, !low, n * 1.3);
    this.gm = surface('grass', {color: lin(ground)});
    const G = new T.Mesh(new T.CircleGeometry(130, 48), this.gm); G.rotation.x = -Math.PI / 2; G.position.y = -.03; this.scene.add(G);
    const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d');
    q.fillStyle = '#fff'; q.fillRect(0, 0, 128, 128); q.fillStyle = '#f3f3ee'; q.fillRect(0, 0, 64, 64); q.fillRect(64, 64, 64, 64);
    const tx = new T.CanvasTexture(c); tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.repeat.set(n / 2, n / 2); tx.encoding = T.sRGBEncoding; tx.anisotropy = 4;
    this.fm = surface('grass', {map: tx, color: lin(field)});
    const F = new T.Mesh(new T.PlaneGeometry(n, n), this.fm); F.rotation.x = -Math.PI / 2; F.receiveShadow = true; this.scene.add(F);
    part(this.scene, k => { for (const s of [-1, 1]) { k.box(road, n + .3, .1, .15, 0, -.03, s * (n / 2 + .08)); k.box(road, .15, .1, n + .3, s * (n / 2 + .08), -.03, 0); } });
    this.roadMesh = new T.InstancedMesh(new T.BoxGeometry(1, .09, 1), this.rm = surface('road', {color: 0xffffff}), n * n); this.rm.userData.k.value = 3;
    this.roadMesh.receiveShadow = true; this.roadMesh.frustumCulled = false; this.scene.add(this.roadMesh); this.roadColor = road; this.roadMesh.setColorAt(0, lin(road)); this.drawRoads();
    this.ghostPad = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({color: 0x22cc66, transparent: true, opacity: .5, depthWrite: false}));
    this.ghostPad.rotation.x = -Math.PI / 2; this.ghostPad.position.y = .09; this.ghostPad.visible = false; this.scene.add(this.ghostPad);
    this.lines = new T.GridHelper(n, n, 0xffffff, 0xffffff); this.lines.material.transparent = true; this.lines.material.opacity = .38; this.lines.position.y = .014; this.lines.visible = false; this.scene.add(this.lines);
    if (water) this.river(water);
    this.scenery(); this.input();
    this.fit = () => { const w = host.clientWidth || 1, h = host.clientHeight || 1; r.setSize(w, h); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); };
    this.ro = new ResizeObserver(this.fit); this.ro.observe(host); this.fit();
    this.clock = performance.now(); this.alive = true;
    const loop = () => { if (!this.alive) return; this.raf = requestAnimationFrame(loop); const now = performance.now(), dt = Math.min(.05, (now - this.clock) / 1000); this.clock = now; this.step(dt); };
    loop();
  }
  dispose() { this.alive = false; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.r.dispose(); this.r.forceContextLoss(); this.el.remove(); this.over.remove(); this.off(); }
  key(x, z) { return z * this.n + x; }
  inside(x, z) { return x >= 0 && z >= 0 && x < this.n && z < this.n; }
  pos(x, z, w = 1, d = 1) { return [x + w / 2 - this.n / 2, z + d / 2 - this.n / 2]; }

  river(f) {
    const band = (hw, y, c, kind) => {
      const P = [], I = []; let i = 0;
      for (let z = -90; z <= 90; z += .5, i++) { const x = f(z + this.n / 2) - this.n / 2; P.push(x - hw, y, z, x + hw, y, z); if (i) { const a = i * 2 - 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      const m = new T.Mesh(g, surface(kind, {color: lin(c), side: T.DoubleSide})); m.receiveShadow = true; this.scene.add(m); return m;
    };
    band(1.6, .008, '#e2cf9a', 'sand'); band(1.27, .012, '#bfa873', 'sand'); band(1.18, .018, '#2f9cc4', 'water');
    part(this.scene, k => { for (let z = -this.n; z < this.n; z += .55) for (const s of [-1, 1]) if (Math.abs(Math.sin(z * 91.7 + s)) > .45) { const r = .05 + Math.abs(Math.sin(z * 37)) * .08; k.ball('#a9a79c', r, f(z + this.n / 2) - this.n / 2 + s * (1.24 + Math.sin(z * 13) * .1), .02, z, {sy: .6, low: 1}); } });
    for (let z = 0; z < this.n; z++) for (let x = 0; x < this.n; x++) if (Math.abs(x + .5 - f(z + .5)) < 1.5) this.wet[this.key(x, z)] = 1;
    this.riverX = f;
  }
  scenery() {
    const n = this.n, spots = []; let guard = 0;
    while (spots.length < (this.low ? 90 : 230) && guard++ < 4000) {
      const a = Math.random() * 6.283, d = n * .56 + Math.random() ** 1.4 * 44, x = Math.cos(a) * d * 1.15, z = Math.sin(a) * d * 1.15;
      if (Math.abs(x) < n / 2 + 1 && Math.abs(z) < n / 2 + 1) continue;
      if (this.riverX && Math.abs(x - this.riverX(z + n / 2) + n / 2) < 2.4) continue;
      spots.push([x, z, .8 + Math.random() * 1.3]);
    }
    for (const kind of [0, 1]) {
      const g = new T.Group(); new Kit().tree(0, 0, 1.5, kind, true).into(g, true); const set = spots.filter((_, i) => i % 3 === 0 === !!kind), o = new T.Object3D();
      for (const m of g.children) { const im = new T.InstancedMesh(m.geometry, m.material, set.length); set.forEach((s, i) => { o.position.set(s[0], 0, s[1]); o.scale.setScalar(s[2]); o.rotation.y = i; o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; this.scene.add(im); }
    }
    if (!this.low) { // 풀포기와 들꽃
      const g = new T.Group(); new Kit().add(new T.ConeGeometry(.016, .17, 4), '#79b04c', 0, .08, 0).add(new T.ConeGeometry(.015, .14, 4), '#8fc45c', .035, .06, .01, {rz: -.4}).add(new T.ConeGeometry(.015, .13, 4), '#6aa142', -.03, .06, .015, {rz: .45}).into(g);
      const f = new T.Group(); new Kit().cyl('#5f9a40', .008, .008, .14, 0, 0, 0, {seg: 4}).ball('#ffffff', .035, 0, .15, 0, {sy: .5, low: 1}).ball('#ffc933', .016, 0, .168, 0, {low: 1}).into(f);
      for (const [src, N] of [[g, 900], [f, 170]]) { const im = new T.InstancedMesh(src.children[0].geometry, MAT.main, N), o = new T.Object3D(); for (let i = 0; i < N; i++) { let x, z; do { x = (Math.random() - .5) * n * 2.3; z = (Math.random() - .5) * n * 2.3; } while ((Math.abs(x) < n / 2 + .3 && Math.abs(z) < n / 2 + .3) || (this.riverX && Math.abs(x - this.riverX(z + n / 2) + n / 2) < 1.8)); o.position.set(x, -.03, z); o.rotation.y = i; o.scale.setScalar(.8 + Math.random() * .9); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.frustumCulled = false; this.scene.add(im); }
    }
    part(this.scene, k => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + Math.random() * .2, d = 62 + Math.random() * 20, s = 7 + Math.random() * 11; k.cone(i % 2 ? '#7fae8d' : '#6f9f86', s * 1.5, s, Math.cos(a) * d, -.4, Math.sin(a) * d, {seg: 7}); } });
    this.clouds = [0, 1, 2, 3, 4].map(i => { const c = part(this.scene, k => { for (let j = 0; j < 4; j++) k.ball('#ffffff', 1 + Math.random() * .7, j * 1.3 - 2, Math.random() * .4, Math.random() * .8, {sy: .55, low: 1}); }, -40 + i * 18, 11 + i % 3 * 2, (i % 2 ? 36 : -36) - i); c.children.forEach(m => m.castShadow = false); return c; });
  }
  drawRoads() {
    const o = new T.Object3D(), c = new T.Color(); let i = 0;
    for (let z = 0; z < this.n; z++) for (let x = 0; x < this.n; x++) if (this.road[this.key(x, z)]) {
      const [px, pz] = this.pos(x, z), wet = this.wet[this.key(x, z)]; o.position.set(px, wet ? .09 : .02, pz); o.updateMatrix(); this.roadMesh.setMatrixAt(i, o.matrix);
      c.copy(lin(wet ? '#a5744a' : this.roadColor)).multiplyScalar(1.06); this.roadMesh.setColorAt(i, c); i++;
    }
    this.roadMesh.count = i; this.roadMesh.instanceMatrix.needsUpdate = true; if (this.roadMesh.instanceColor) this.roadMesh.instanceColor.needsUpdate = true;
  }
  setRoad(x, z, on) { this.road[this.key(x, z)] = on ? 1 : 0; this.drawRoads(); }
  size(def, r) { return r % 2 ? [def.d, def.w] : [def.w, def.d]; }
  fits(def, x, z, r) {
    const [w, d] = this.size(def, r);
    for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) { if (!this.inside(x + i, z + j)) return false; const k = this.key(x + i, z + j); if (this.cells[k] || this.road[k] || this.wet[k]) return false; }
    return true;
  }
  add(def, x, z, r, quiet) {
    const [w, d] = this.size(def, r), g = makeModel(def.model || def.id), [px, pz] = this.pos(x, z, w, d), o = {def, x, z, r, w, d, g, born: quiet ? 9 : 0};
    g.position.set(px, .02, pz); g.rotation.y = r * Math.PI / 2; g.userData.obj = o; if (!quiet) g.scale.setScalar(.01); this.scene.add(g); this.objs.push(o);
    this.fill(o, o); return o;
  }
  fill(o, v) { for (let j = 0; j < o.d; j++) for (let i = 0; i < o.w; i++) this.cells[this.key(o.x + i, o.z + j)] = v; }
  remove(o) { this.scene.remove(o.g); this.objs = this.objs.filter(e => e !== o); this.fill(o, null); this.unmark(o); }
  swap(o, def) { this.scene.remove(o.g); const g = makeModel(def.model || def.id); g.position.copy(o.g.position); g.rotation.copy(o.g.rotation); g.scale.setScalar(.01); g.userData.obj = o; o.def = def; o.g = g; o.born = 0; this.scene.add(g); }
  doors(o) { // 건물에 맞닿은 길 칸
    const a = []; const t = (x, z) => { if (this.inside(x, z) && this.road[this.key(x, z)]) a.push([x, z]); };
    for (let i = 0; i < o.w; i++) { t(o.x + i, o.z - 1); t(o.x + i, o.z + o.d); } for (let j = 0; j < o.d; j++) { t(o.x - 1, o.z + j); t(o.x + o.w, o.z + j); } return a;
  }
  nexts(x, z) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(e => [x + e[0], z + e[1]]).filter(e => this.inside(...e) && this.road[this.key(...e)]); }
  flood(starts) { // 시작 칸들에서 갈 수 있는 모든 길
    const from = new Map(), q = []; starts.forEach(s => { const k = this.key(...s); if (!from.has(k)) { from.set(k, null); q.push(s); } });
    for (let i = 0; i < q.length; i++) for (const e of this.nexts(...q[i])) { const k = this.key(...e); if (!from.has(k)) { from.set(k, q[i]); q.push(e); } } return from;
  }
  route(from, goals) { const f = this.flood([from]); const g = goals.filter(e => f.has(this.key(...e)))[0]; if (!g) return null; const p = []; for (let c = g; c; c = f.get(this.key(...c))) p.unshift(c); return p; }

  mover(model, x, z, speed, next) {
    const g = makeModel(model), [px, pz] = this.pos(x, z), off = (Math.random() - .5) * .5; g.position.set(px + off, .06, pz + off); this.scene.add(g);
    const m = {g, x, z, speed, next, off, path: [], wait: Math.random(), bob: Math.random() * 6}; this.movers.push(m); return m;
  }
  dropMover(m) { this.scene.remove(m.g); this.movers = this.movers.filter(e => e !== m); }

  // 건물 위에 뜨는 말풍선
  mark(o, text, fn, cls = '') { this.unmark(o); const b = document.createElement('button'); b.className = 'mark ' + cls; b.textContent = text; b.onclick = e => { e.stopPropagation(); fn(); }; this.over.append(b); this.marks.push({o, b}); }
  unmark(o) { this.marks = this.marks.filter(m => m.o !== o || (m.b.remove(), false)); }
  float(text, x, y, z) { const d = document.createElement('div'); d.className = 'float'; d.textContent = text; this.over.append(d); this.marks.push({p: new T.Vector3(x, y, z), b: d, life: 1.6}); }
  floatOn(o, text) { this.float(text, o.g.position.x, (o.def.h || 1.2) + .3, o.g.position.z); }

  step(dt) {
    const s = dt * this.speed; this.t += s; const t = this.t; CLOCK.value += dt;
    for (const o of this.objs) {
      if (o.born < .5) { o.born += dt; const u = Math.min(1, o.born / .45), v = 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; o.g.scale.set(1, 1, 1).multiplyScalar(Math.max(.01, v)); }
      if (o.g.userData.tick && !o.broken) o.g.userData.tick(o.clock = (o.clock || 0) + s, s);
    }
    for (const c of this.clouds) { c.position.x += dt * .35; if (c.position.x > 48) c.position.x = -48; }
    for (const m of this.movers.slice()) {
      if (m.wait > 0) { m.wait -= s; continue; }
      if (!m.path.length) { m.next(m); if (!m.path.length) { if (!(m.wait > 0)) m.wait = .6; continue; } }
      const [tx, tz] = this.pos(...m.path[0]), X = tx + m.off, Z = tz + m.off, dx = X - m.g.position.x, dz = Z - m.g.position.z, D = Math.hypot(dx, dz), v = m.speed * s;
      if (D <= v) { m.g.position.x = X; m.g.position.z = Z; [m.x, m.z] = m.path.shift(); }
      else { m.g.position.x += dx / D * v; m.g.position.z += dz / D * v; const want = Math.atan2(dx, dz); let a = want - m.g.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); m.g.rotation.y += a * Math.min(1, dt * 10); }
      m.g.position.y = .06 + (m.hop ? Math.abs(Math.sin(t * 9 + m.bob)) * .04 : 0) + (this.wet[this.key(m.x, m.z)] ? .07 : 0);
    }
    if (this.fall) { const a = this.fall.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * this.fall.v; if (y < 0) y += 12; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t + i) * dt * .5); } a.needsUpdate = true; }
    if (this.onStep) this.onStep(s);
    this.camera(dt); this.r.render(this.scene, this.cam); this.placeMarks(dt);
  }
  camera(dt) {
    if (this.ride) {
      const st = this.ride; this.scene.fog.near = 40; this.scene.fog.far = 110; st.updateWorldMatrix(true, false); this.cam.position.copy(st.localToWorld(new T.Vector3(0, .38, -.12))); this.cam.up.set(0, 1, 0); this.cam.lookAt(st.localToWorld(new T.Vector3(0, .3, 2)));
      if (this.cam.fov !== 74) { this.cam.fov = 74; this.cam.updateProjectionMatrix(); } return;
    }
    if (this.cam.fov !== 36) { this.cam.fov = 36; this.cam.updateProjectionMatrix(); }
    const v = this.view, e = this.eye, L = this.n / 2 + 2, k = 1 - Math.exp(-dt * 11);
    v.x = Math.max(-L, Math.min(L, v.x)); v.z = Math.max(-L, Math.min(L, v.z)); v.d = Math.max(5, Math.min(this.n * 2, v.d)); v.pitch = Math.max(.3, Math.min(1.45, v.pitch));
    for (const p in e) e[p] += (v[p] - e[p]) * k;
    const wide = Math.min(1.7, Math.max(1, 1.25 / this.cam.aspect)), D = e.d * wide; this.scene.fog.near = D + 22; this.scene.fog.far = D + 80;
    this.cam.position.set(e.x + Math.sin(e.yaw) * Math.cos(e.pitch) * D, Math.sin(e.pitch) * D, e.z + Math.cos(e.yaw) * Math.cos(e.pitch) * D); this.cam.lookAt(e.x, 0, e.z);
  }
  placeMarks(dt) {
    const w = this.host.clientWidth, h = this.host.clientHeight, p = new T.Vector3();
    for (const m of this.marks.slice()) {
      if (m.life !== undefined) { m.life -= dt; m.p.y += dt * .7; if (m.life <= 0) { m.b.remove(); this.marks = this.marks.filter(e => e !== m); continue; } m.b.style.opacity = Math.min(1, m.life * 1.6); p.copy(m.p); }
      else p.set(m.o.g.position.x, (m.o.def.h || 1.2) + .25, m.o.g.position.z);
      p.project(this.cam); const hide = p.z > 1 || this.ride; m.b.style.display = hide ? 'none' : ''; m.b.style.transform = `translate(${(p.x + 1) / 2 * w}px,${(1 - p.y) / 2 * h}px) translate(-50%,-100%)`;
    }
  }
  setFall(color, v) {
    if (this.fall) { this.scene.remove(this.fall); this.fall.geometry.dispose(); this.fall = null; } if (!color || this.low || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const P = new Float32Array(420 * 3); for (let i = 0; i < 420; i++) { P[i * 3] = (Math.random() - .5) * 44; P[i * 3 + 1] = Math.random() * 12; P[i * 3 + 2] = (Math.random() - .5) * 44; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); this.fall = new T.Points(g, new T.PointsMaterial({color: lin(color), size: .13})); this.fall.v = v; this.fall.frustumCulled = false; this.scene.add(this.fall);
  }

  ray(cx, cy) { const b = this.el.getBoundingClientRect(), r = new T.Raycaster(); r.setFromCamera(new T.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), this.cam); return r; }
  ground(cx, cy) { const o = this.ray(cx, cy).ray, p = new T.Vector3(); return o.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), p); }
  tile(cx, cy) { const p = this.ground(cx, cy); if (!p) return null; const x = Math.floor(p.x + this.n / 2), z = Math.floor(p.z + this.n / 2); return this.inside(x, z) ? [x, z] : null; }
  hit(cx, cy) { const h = this.ray(cx, cy).intersectObjects(this.objs.map(o => o.g), true)[0]; if (!h) return null; let g = h.object; while (g && !g.userData.obj) g = g.parent; return g && g.userData.obj; }
  setTool(tool) { // {def, rot, paint, ok(x,z), at(x,z), cost}
    this.tool = tool; this.lines.visible = !!tool; if (this.ghost) { this.scene.remove(this.ghost); this.ghost = null; } this.ghostPad.visible = false; this.el.style.cursor = tool ? 'crosshair' : 'grab';
    if (tool && tool.def) { this.ghost = makeModel(tool.def.model || tool.def.id); this.ghost.visible = false; this.scene.add(this.ghost); if (this.last) this.hover(...this.last); }
  }
  hover(cx, cy) {
    this.last = [cx, cy]; const t = this.tool; if (!t) return; const p = this.tile(cx, cy); if (!p) { this.ghostPad.visible = false; if (this.ghost) this.ghost.visible = false; return; }
    let [x, z] = p, w = 1, d = 1; if (t.def) { if (t.snap) t.snap(x, z); [w, d] = this.size(t.def, t.rot); x -= Math.floor((w - 1) / 2); z -= Math.floor((d - 1) / 2); if (t.def.edge) { const n = this.n - 1; [() => z = n, () => x = n, () => z = 0, () => x = 0][t.rot](); } }
    t.x = x; t.z = z; const [px, pz] = this.pos(x, z, w, d), ok = t.ok(x, z); this.ghostPad.visible = true; this.ghostPad.scale.set(w, d, 1); this.ghostPad.position.x = px; this.ghostPad.position.z = pz; this.ghostPad.material.color.set(ok ? 0x18c964 : 0xff3344);
    if (this.ghost) { this.ghost.visible = true; this.ghost.position.set(px, .1, pz); this.ghost.rotation.y = t.rot * Math.PI / 2; }
  }
  input() {
    const el = this.el, P = new Map(); let start, moved, mode, lastTile;
    const paint = (x, y) => { const a = this.tile(x, y); if (!a) return; if (!lastTile) lastTile = a; let [u, v] = lastTile; const done = () => this.tool && this.tool.at(u, v); if (u === a[0] && v === a[1]) done(); while (u !== a[0] || v !== a[1]) { if (Math.abs(a[0] - u) >= Math.abs(a[1] - v)) u += Math.sign(a[0] - u); else v += Math.sign(a[1] - v); done(); } lastTile = a; };
    const L = {
      pointerdown: e => { if (this.ride) return; try { el.setPointerCapture(e.pointerId); } catch (_) {} P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size > 1) { mode = 'pinch'; return; } start = [e.clientX, e.clientY]; moved = false; lastTile = null; mode = e.button === 2 || e.button === 1 ? 'turn' : this.tool && this.tool.paint ? 'paint' : 'pan'; if (mode === 'paint') { this.hover(e.clientX, e.clientY); paint(e.clientX, e.clientY); } },
      pointermove: e => {
        const o = P.get(e.pointerId); if (!o) { this.hover(e.clientX, e.clientY); return; }
        const dx = e.clientX - o[0], dy = e.clientY - o[1], v = this.view;
        if (mode === 'pinch') { const q = [...P.entries()].find(k => k[0] !== e.pointerId); if (q) { const a = Math.hypot(o[0] - q[1][0], o[1] - q[1][1]), b = Math.hypot(e.clientX - q[1][0], e.clientY - q[1][1]); if (a > 10 && b > 10) v.d *= a / b; const A = Math.atan2(o[1] - q[1][1], o[0] - q[1][0]), B = Math.atan2(e.clientY - q[1][1], e.clientX - q[1][0]); v.yaw += Math.atan2(Math.sin(B - A), Math.cos(B - A)); } }
        else {
          if (Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 7) moved = true;
          if (mode === 'turn') { v.yaw -= dx * .007; v.pitch += dy * .005; }
          else if (mode === 'paint') { this.hover(e.clientX, e.clientY); paint(e.clientX, e.clientY); }
          else if (moved) { const s = this.eye.d * .00125, c = Math.cos(v.yaw), n = Math.sin(v.yaw); v.x -= (dx * c + dy * n) * s; v.z -= (dy * c - dx * n) * s; }
        }
        P.set(e.pointerId, [e.clientX, e.clientY]);
      },
      pointerup: e => { const had = P.delete(e.pointerId); if (had && mode === 'pan' && !moved) { if (this.tool) { this.hover(e.clientX, e.clientY); const O = this.tool.def || this.tool.pads ? null : this.hit(e.clientX, e.clientY); if (O) this.tool.at(O.x, O.z); else if (this.tile(e.clientX, e.clientY)) this.tool.at(this.tool.x, this.tool.z); } else { const o = this.hit(e.clientX, e.clientY); if (this.onPick) this.onPick(o); } } if (had && mode === 'paint' && this.tool && this.tool.end) this.tool.end(); if (!P.size) mode = null; },
      pointercancel: e => { P.delete(e.pointerId); },
      wheel: e => { e.preventDefault(); this.view.d *= Math.exp(e.deltaY * .001); },
      contextmenu: e => e.preventDefault()
    };
    for (const k in L) el.addEventListener(k, L[k], {passive: false});
    const keys = e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('.modal')) return; const v = this.view, s = this.eye.d * .05, c = Math.cos(v.yaw), n = Math.sin(v.yaw), go = (a, b) => { v.x += (a * c + b * n) * s; v.z += (b * c - a * n) * s; e.preventDefault(); };
      ({ArrowLeft: () => go(-1, 0), ArrowRight: () => go(1, 0), ArrowUp: () => go(0, -1), ArrowDown: () => go(0, 1), KeyQ: () => v.yaw += .4, KeyE: () => v.yaw -= .4, KeyR: () => this.turnTool(), Escape: () => this.onEsc && this.onEsc()}[e.code] || (() => {}))(); };
    addEventListener('keydown', keys); this.off = () => removeEventListener('keydown', keys);
  }
  turnTool() { if (this.tool && this.tool.def && !this.tool.snap) { this.tool.rot = (this.tool.rot + 1) % 4; if (this.last) this.hover(...this.last); } }
}
