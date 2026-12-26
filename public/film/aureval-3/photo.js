// The film is photographed, not drawn: path-traced frames of this same model stand along the whole film.
// Between two of them the browser moves the real shapes and puts the photographs back on their surfaces,
// so every moment has the light, the metal and the leather of a photograph, at any speed of scrolling.
import * as THREE from './lib/three.module.min.js';

export const SHAPE = { land: 1.6, port: 0.5 }; // width / height of the photographs
export function frameFor(vw, vh) { const a = vw / vh, port = a < 0.8, r = SHAPE[port ? 'port' : 'land']; return { port, ok: true, r, kv: Math.min(1, r / a), kx: Math.max(1, r / a), ky: Math.max(1, a / r) }; }
export const KEYFIT = (port) => ({ port, ok: true, r: SHAPE[port ? 'port' : 'land'], kv: 1, kx: 1, ky: 1 });
// scroll position -> film position, with a short rest at every stop
export const rest = (p, w = 0.09) => { const k = Math.round(p), d = p - k, a = Math.abs(d); return a <= w ? k : k + Math.sign(d) * (a - w) / (0.5 - w) * 0.5; };
// where the photographs stand: so many to a chapter
const COUNT = { 0: 40, 9: 16, 11: 16, 12: 18, 13: 16, 14: 18, 15: 8, 16: 8, 17: 8 };
export const KEYS = (() => { const k = []; for (let i = 0; i < 18; i++) { const n = COUNT[i] || 12; for (let j = 0; j < n; j++) k.push(+(i + j / n).toFixed(4)); } k.push(18);
  const dense = [[3.13, 3.43, 16], [9, 9.37, 16]]; for (const [a, b, n] of dense) { for (let i = k.length - 1; i >= 0; i--) if (k[i] > a && k[i] < b) k.splice(i, 1); for (let j = 0; j <= n; j++) { const v = +(a + (b - a) * j / n).toFixed(4); if (!k.includes(v)) k.push(v); } }
  k.push(4.5278, 4.5556, 4.625, 5.5278, 5.5556, 5.625, 5.7083, 7.7083, 7.7917, 7.875, 7.9583); // where parts cross the picture fast
  return k.sort((a, b) => a - b); })();
export const fileOf = (w) => String(Math.round(w * 10000)).padStart(6, '0');
export const OVER = 1.06; // the photographs are a little wider than the picture, so the camera can breathe
// a living part keeps its own shading; this puts it on the same scale as the photographs
export const develop = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '{vec3 c=gl_FragColor.rgb*.75;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);gl_FragColor.rgb=pow(clamp(c,0.,1.),vec3(.4545));}'); }; m.customProgramCacheKey = () => 'dev'; return m; };

const VS = `uniform mat4 uA,uB,uMA,uMB;varying vec4 pa,pb;
void main(){vec4 p=vec4(position,1.);
#ifdef USE_INSTANCING
p=instanceMatrix*p;
#endif
pa=uA*(uMA*p);pb=uB*(uMB*p);gl_Position=projectionMatrix*(viewMatrix*(modelMatrix*p));}`;
const FS = `precision highp float;varying vec4 pa,pb;uniform sampler2D tA,tB,dA,dB,tA2;uniform float uF,uS,uHasB;uniform vec2 uNF,uPx;uniform float uWide,uW,uK;uniform vec2 uRes;uniform sampler2D tP,tW;uniform float uBias,uDay,uBen;
float lin(float z){z=z*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
float hid(sampler2D d,vec2 u,float w,float e){return smoothstep(e*1.5,e*4.,w-lin(textureLod(d,u,0.).x));}
// can this photograph see the point? near something that stood in front of it the answer fades, so no edge shows
float see(sampler2D d,vec4 p,vec2 u,float s){
  if(p.w<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 0.;
  float e=p.w*.0065+s*1.3,w=p.w,z=lin(textureLod(d,u,0.).x),v=1.-smoothstep(e,e*2.2,w-z);if(v<=0.)return 0.;
  vec2 q=uPx*1.6;float n=max(max(hid(d,u+vec2(q.x,0.),w,e),hid(d,u-vec2(q.x,0.),w,e)),max(hid(d,u+vec2(0.,q.y),w,e),hid(d,u-vec2(0.,q.y),w,e))),m=0.;
  for(int i=0;i<NT;i++){float a=float(i)*2.39996+.6;m+=hid(d,u+vec2(cos(a),sin(a))*uPx*uWide*(.3+.8*float(i)/float(NT)),w,e+w*.006);}
  vec2 b=min(u,1.-u);return v*mix(1.,.03,n)*pow(1.-m/float(NT),3.)*smoothstep(0.,.05,min(b.x,b.y))+1e-4*v;}
// a place no photograph saw takes the look of the same surface next to it, never of the part that stood in front
vec4 fill(sampler2D t,sampler2D d,vec4 p,vec2 u){vec4 s=vec4(0.);if(p.w<=0.)return s;for(int i=1;i<27;i++){float r=.012+.0105*float(i),a=float(i)*2.39996;vec2 q=u+vec2(cos(a),sin(a)*uRes.x/uRes.y)*r;if(q.x<.01||q.y<.01||q.x>.99||q.y>.99)continue;float z=lin(textureLod(d,q,0.).x),k=smoothstep(p.w*.14,p.w*.05,abs(z-p.w))/(r*r);s+=vec4(textureLod(t,q,3.).rgb,1.)*k;}return s;}
// the product picture: the same watch in plain daylight, on the same leather, now light
vec3 day(vec3 c){vec3 l=pow(c,vec3(2.2));float y=dot(l,vec3(.2126,.7152,.0722));
  if(uBen>.5){float g=.95*y/(y+.085);return pow(g*vec3(1.,.972,.935),vec3(.4545));}
  l=mix(l,vec3(y),.6*clamp((l.b-l.r)/(y+.02),0.,1.)*smoothstep(.03,.14,y));l*=1.3*vec3(.96,1.,1.05);l=l*1.13/(1.+.3*l);return pow(clamp(l,0.,1.),vec3(.4545));}
void main(){vec2 a=pa.xy/pa.w*.5+.5,b=pb.xy/pb.w*.5+.5;float sa=min(fwidth(pa.w)*1.6,.6),sb=min(fwidth(pb.w)*1.6,.6);
  float va=see(dA,pa,a,sa)*(1.-uF),vb=uHasB>0.&&uF>.002?see(dB,pb,b,sb)*uF:0.,s=va+vb;
  vec3 ca=texture2D(tA,a,uBias).rgb,cb=texture2D(tB,b,uBias).rgb;if(uS>0.)ca=mix(ca,texture2D(tA2,a,uBias).rgb,uS);
  vec3 c=(ca*va+cb*vb)/max(s,1e-7);
  if(s<9e-5){vec2 ka=clamp(a,.002,.998),kb=clamp(b,.002,.998);vec3 f=mix(textureLod(tA,ka,4.).rgb,textureLod(tB,kb,4.).rgb,uHasB>0.?uF:0.)*.8;vec4 g=fill(tA,dA,pa,a)*(1.-uF);if(uHasB>0.)g+=fill(tB,dB,pb,b)*uF;f=mix(f,g.rgb/max(g.a,1e-4),clamp(g.a*.02,0.,1.));c=mix(f,c,smoothstep(2e-5,9e-5,s));}
  // the last frame turns softly into the final picture
  if(uW>0.)c=mix(c,mix(texture2D(tP,a,uBias).rgb,texture2D(tW,a,uBias).rgb,uK),uW);
  if(uDay>0.)c=mix(c,day(c),uDay);
  gl_FragColor=vec4(c,1.);}`;

export function picture(renderer, scene, camera, opt) {
  const N = opt.taps, U = { tC: { value: null }, tD: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uNF: { value: new THREE.Vector2(camera.near, camera.far) }, uFocus: { value: 10 }, uAp: { value: 0 }, uMax: { value: 14 }, uFade: { value: 0 }, uVig: { value: opt.vig }, uCrisp: { value: 0 }, uPhoto: { value: 0 }, uTexel: { value: 1 } };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D tC,tD;uniform vec2 uRes,uNF;uniform float uFocus,uAp,uMax,uFade,uVig,uCrisp,uTexel,uPhoto;
    float lin(vec2 p){float z=textureLod(tD,p,0.).x*2.-1.;return 2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));}
    // everything of the watch stays sharp, only the bench well behind it goes soft; while it comes apart the lens is open wider
    float coc(float z){float d=max(0.,abs(z-uFocus)-uFocus*.05),e=max(0.,z-uFocus-5.5);return min(uMax*mix(1.,.6,uCrisp),uAp*uRes.y*mix(.05*d,.035*e,uCrisp)/z);}
    vec3 crisp(vec2 p){vec3 c=texture2D(tC,p).rgb;if(uCrisp<=0.)return c;vec2 q=uTexel/uRes;vec3 a=textureLod(tC,p+vec2(q.x,0.),0.).rgb,b=textureLod(tC,p-vec2(q.x,0.),0.).rgb,d=textureLod(tC,p+vec2(0.,q.y),0.).rgb,e=textureLod(tC,p-vec2(0.,q.y),0.).rgb,m=min(c,min(min(a,b),min(d,e))),n=max(c,max(max(a,b),max(d,e)));float k=-.15*uCrisp*sqrt(clamp(min(min(m.r,min(m.g,m.b)),1.-max(n.r,max(n.g,n.b)))/max(.02,max(n.r,max(n.g,n.b))),0.,1.));return clamp((c+(a+b+d+e)*k)/(1.+4.*k),m,n);}
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    vec3 L(vec3 c){c=c*c;return c/(1.15-min(c,1.));}
    void main(){vec2 q=u-.5;float vg=1.-uVig*(1.-.5*uPhoto)*smoothstep(.35,.95,length(q*vec2(1.05,1.)));vec3 c=crisp(u);
      if(uAp>0.){float z0=lin(u),r0=coc(z0);vec3 s=L(c);float w=1.;
        for(int i=1;i<TAPS;i++){float f=sqrt(float(i)/float(TAPS)),a=float(i)*2.39996,R=uMax*f;vec2 p=u+vec2(cos(a),sin(a))*R/uRes;float z=lin(p),r=coc(z);if(z>z0)r=min(r,r0*1.5);float k=smoothstep(R-1.5,R+1.5,r)*smoothstep(.3,1.3,r);
          if(k>0.){s+=L(textureLod(tC,p,clamp(log2(r*1.7/sqrt(float(TAPS))),0.,3.)).rgb)*k;w+=k;}}
        s/=w;c=sqrt(1.15*s/(1.+s));}
      c*=vg;if(uPhoto>0.)c+=(h(floor(gl_FragCoord.xy/max(1.,uRes.y/1500.)))-.5)*.05*uPhoto*(1.-.6*c.g);
      gl_FragColor=vec4(c*(1.-uFade)+(h(gl_FragCoord.xy)-.5)*.004,1.);}`, defines: { TAPS: N }, depthTest: false, depthWrite: false });
  const tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), mat), post = new THREE.Scene(), pcam = new THREE.Camera(); tri.frustumCulled = false; post.add(tri);
  let rt = null, W = 1, H = 1;

  /* the photographs lie one to a file; the next ones are fetched ahead, a few at a time */
  const got = new Map(), blobs = new Map(); let busy = 0;
  const grab = (u) => { let p = blobs.get(u); if (p) { blobs.delete(u); blobs.set(u, p); return p; }
    busy++; p = fetch(`shots/${u}.webp`).then((r) => { if (!r.ok) throw r.status; return r.blob(); }).catch(() => { setTimeout(() => blobs.delete(u), 4000); return null; }).finally(() => { busy--; });
    blobs.set(u, p); if (blobs.size > 60) blobs.delete(blobs.keys().next().value); return p; };
  const upload = (im, flip) => { const t = new THREE.Texture(im); t.flipY = flip; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; renderer.initTexture(t); return t; };
  const tex = (u) => { let e = got.get(u); if (e) return e.t; got.set(u, e = { t: null });
    if (u.includes('/')) { new THREE.ImageLoader().load(u, (im) => { if (got.get(u) === e) e.t = upload(im, true); }, undefined, () => {}); return null; }
    grab(u).then(async (b) => { if (got.get(u) !== e) return; if (!b) { got.delete(u); return; }
      const im = await createImageBitmap(b, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (got.get(u) !== e) { im.close(); return; } wait.push([u, e, im]); }).catch(() => {});
    return null; };
  const tex2 = (u) => { const e = got.get(u); return e && e.t; };
  const wait = [], ahead = (l) => { for (const u of l) { if (busy > 3) return; if (!u.includes('/') && !blobs.has(u)) grab(u); } };
  // pictures go to the graphics chip one to a frame, the nearest first
  const near = (list, room = 1) => { for (const u of list) tex(u); if (wait.length > 1) wait.sort((x, y) => list.indexOf(x[0]) - list.indexOf(y[0])); while (wait.length && room > 0) { const [u, e, im] = wait.shift(); if (got.get(u) !== e || !list.includes(u)) { im.close(); if (got.get(u) === e) got.delete(u); continue; } e.t = upload(im, false); e.im = im; room--; } for (const [u, e] of got) if (!list.includes(u)) { e.t && e.t.dispose(); e.im && e.im.close(); got.delete(u); } };
  /* what the camera of a photograph saw: its view, where everything stood, and how deep */
  const R = { tA: { value: null }, tB: { value: null }, tA2: { value: null }, dA: { value: null }, dB: { value: null }, uA: { value: new THREE.Matrix4() }, uB: { value: new THREE.Matrix4() }, uMA: { value: new THREE.Matrix4() }, uMB: { value: new THREE.Matrix4() }, uF: { value: 0 }, uS: { value: 0 }, uW: { value: 0 }, uK: { value: 0 }, uBias: { value: 0 }, uDay: U.uPhoto, uBen: { value: 0 }, uRes: U.uRes, tP: { value: null }, tW: { value: null }, uHasB: { value: 0 }, uNF: U.uNF, uPx: { value: new THREE.Vector2() }, uWide: { value: 34 } };
  const onto = new THREE.ShaderMaterial({ uniforms: R, vertexShader: VS, fragmentShader: FS, defines: { NT: N > 20 ? 8 : 5 }, side: THREE.DoubleSide }), deep = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false });
  const meshes = opt.meshes; let KA = null, KB = null, quick = 0, even = 0; // detail goes over from one photograph to the next quickly, the light on polished steel evenly all the way
  meshes.forEach((o, i) => { o.onBeforeRender = (r, s, c, g, m) => { if (m !== onto) return; R.uBen.value = o.userData.bench ? 1 : 0; if (KB) R.uF.value = o.userData.shine ? even : quick; R.uMA.value = KA.m[i]; R.uMB.value = (KB || KA).m[i]; onto.uniformsNeedUpdate = true; }; });
  const keys = new Map(), pool = [];
  function look(id, set) { // set() puts the scene and the camera into the pose of photograph id
    let k = keys.get(id); if (k) { keys.delete(id); keys.set(id, k); return k; }
    if (keys.size > 7) { const [a, o] = keys.entries().next().value; keys.delete(a); pool.push(o); }
    k = pool.pop() || { vp: new THREE.Matrix4(), m: meshes.map(() => new THREE.Matrix4()), rt: null };
    const cam = set(); scene.updateMatrixWorld(true); const dw = cam.aspect > 1 ? 1024 : 512, dh = Math.round(dw / cam.aspect);
    if (k.rt && k.rt.height !== dh) { k.rt.depthTexture.dispose(); k.rt.dispose(); k.rt = null; }
    if (!k.rt) k.rt = new THREE.WebGLRenderTarget(dw, dh, { depthTexture: new THREE.DepthTexture(dw, dh, THREE.UnsignedIntType) });
    meshes.forEach((o, i) => k.m[i].copy(o.matrixWorld)); k.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); k.px = [1 / dw, 1 / dh];
    scene.overrideMaterial = deep; cam.layers.set(0); cam.layers.enable(2); renderer.setRenderTarget(k.rt); renderer.clear(); renderer.render(scene, cam); scene.overrideMaterial = null; keys.set(id, k); return k;
  }
  return { U, R, near, ahead, sharp(v) { if (rt && rt.texture.generateMipmaps === v) { rt.texture.generateMipmaps = !v; rt.texture.minFilter = v ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; rt.dispose(); } }, tex, tex2, look, stat: null, forget: () => { for (const [, o] of keys) pool.push(o); keys.clear(); },
    size(vw, vh, ratio) {
      if (rt) { rt.depthTexture.dispose(); rt.dispose(); } W = Math.round(vw * ratio); H = Math.round(vh * ratio);
      rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) });
      renderer.setPixelRatio(ratio); renderer.setSize(vw, vh, false); U.tC.value = rt.texture; U.tD.value = rt.depthTexture; U.uRes.value.set(W, H); U.uMax.value = H * 0.013;
    },
    // a, b: {key, tex}; f: how far from a to b
    // tex2, s2: another strap over a; fin: {mix, from, to, k}: the final picture, laid softly over the film's own
    render(a, b, f, tex2, s2, fin) {
      const cr = U.uCrisp.value; R.uBias.value = -0.7 * cr; { const im = a.tex.image, pw = im ? im.height : H; U.uTexel.value = Math.min(1.8, Math.max(0.8, H * 1.06 / pw)); }
      R.uW.value = fin ? fin.mix : 0; if (fin) { R.tP.value = fin.from; R.tW.value = fin.to; R.uK.value = fin.k; } else { R.tP.value = R.tW.value = a.tex; }
      KA = a.key; KB = b && b.key; R.tA.value = a.tex; R.dA.value = KA.rt.depthTexture; R.uWide.value = KA.rt.width * 0.034; R.uA.value = KA.vp; R.uPx.value.set(...KA.px); R.uHasB.value = KB ? 1 : 0; R.tB.value = KB ? b.tex : a.tex; R.dB.value = (KB || KA).rt.depthTexture; R.uB.value = (KB || KA).vp; even = Math.min(0.9999, Math.max(0.0001, f)); if (KB && f > 0.0005) { const h = Math.min(1, Math.max(0, (f - 0.5) / (1 - 0.45 * cr) + 0.5)); f += (Math.min(0.997, Math.max(0.003, h * h * (3 - 2 * h))) - f) * cr; } quick = Math.min(0.9999, Math.max(0.0001, f)); R.uF.value = KB ? quick : 0; R.tA2.value = tex2 || a.tex; R.uS.value = tex2 ? s2 : 0;
      scene.overrideMaterial = onto; camera.layers.set(0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, camera); scene.overrideMaterial = null; this.stat = [renderer.info.render.calls, renderer.info.render.triangles];
      camera.layers.set(1); renderer.render(scene, camera); this.stat[0] += renderer.info.render.calls; camera.layers.set(0);
      renderer.setRenderTarget(null); renderer.render(post, pcam);
    } };
}
