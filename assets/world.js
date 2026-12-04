/* world.js: one fixed WebGL canvas behind the page, driven by section states.
   <canvas id="world" aria-hidden="true"></canvas>, plus sections with data-world="hero|manifesto|origin|flow|converge|calm|dawn".
   The page must look finished without this file (CSS backdrop is the fallback). See references/05-world-canvas.md.
   Template content: a dotted sphere with a spectral rim, arcs between hubs, and a particle swarm that morphs
   stars -> flow (a pipeline through stations) -> converge (many attempts collapsing into one bright answer).
   Replace the content with the brand's signature idea; keep the state machine.
   Colours come from CSS custom properties: --scene-1..4 (gradient stops) and --bg. */
import * as THREE from 'three';

const canvas = document.getElementById('world');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width: 820px)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const css = getComputedStyle(document.documentElement);
const cv = (n, d) => new THREE.Color((css.getPropertyValue(n) || '').trim() || d);
const PAL = [cv('--scene-1', '#ffc56e'), cv('--scene-2', '#ff4f7b'), cv('--scene-3', '#d948c9'), cv('--scene-4', '#7a5cff')];
const BG = cv('--bg', '#080706');
const glsl = c => `vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`;
const SPEC = `vec3 spec(float t){ t=clamp(t,0.,1.); vec3 a=${glsl(PAL[0])}, b=${glsl(PAL[1])}, c=${glsl(PAL[2])}, d=${glsl(PAL[3])};
  return t<.33 ? mix(a,b,t/.33) : t<.66 ? mix(b,c,(t-.33)/.33) : mix(c,d,(t-.66)/.34); }`;

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: true, powerPreference: 'high-performance' }); } catch (e) { canvas?.remove(); }
if (renderer) init();

function init() {
  document.documentElement.classList.add('has-world');
  const DPR = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  renderer.setPixelRatio(DPR); renderer.setClearColor(BG, 1);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, innerWidth / innerHeight, 0.05, 100);
  camera.position.set(0, 0, 6);

  /* ---------- sphere ---------- */
  const globe = new THREE.Group(), body = new THREE.Group(); scene.add(globe); globe.add(body);
  const occluder = new THREE.Mesh(new THREE.SphereGeometry(0.992, 96, 64), new THREE.ShaderMaterial({
    uniforms: { uOpacity: { value: 1 } }, transparent: true,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uOpacity; varying vec3 vN; varying vec3 vV; void main(){ float f=pow(1.-max(dot(vN,vV),0.),3.); gl_FragColor=vec4(mix(${glsl(BG)}*1.6, ${glsl(PAL[2])}*.12, f), uOpacity); }`,
  }));
  occluder.renderOrder = 1; globe.add(occluder);

  const ll2v = (lat, lon, r = 1) => { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); };
  // Points: Fibonacci sphere. For a real globe, load Int16 lat/lon*100 pairs from /assets/data/land.bin instead (build with world-atlas + topojson-client).
  const NP = small ? 9000 : 16000, pos = new Float32Array(NP * 3), rnd = new Float32Array(NP);
  for (let i = 0; i < NP; i++) { const y = 1 - (i / (NP - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i; pos.set([Math.cos(th) * r * 1.003, y * 1.003, Math.sin(th) * r * 1.003], i * 3); rnd[i] = Math.random(); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
  const dotMat = new THREE.ShaderMaterial({
    uniforms: { uSize: { value: 1.6 * DPR }, uOpacity: { value: 1 }, uTime: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uSize; attribute float aRnd; varying float vFace; varying float vRnd;
      void main(){ vec4 wp=modelMatrix*vec4(position,1.); vec3 n=normalize((modelMatrix*vec4(position,0.)).xyz); vFace=dot(n,normalize(cameraPosition-wp.xyz)); vRnd=aRnd;
        vec4 mv=viewMatrix*wp; gl_Position=projectionMatrix*mv; gl_PointSize=uSize*(3.2/-mv.z); }`,
    fragmentShader: `uniform float uOpacity; uniform float uTime; varying float vFace; varying float vRnd;
      void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; float a=smoothstep(.5,.15,d)*smoothstep(-.05,.35,vFace);
        float tw=.75+.25*sin(uTime*1.3+vRnd*40.); gl_FragColor=vec4(mix(${glsl(PAL[0])},vec3(.96,.92,.86),smoothstep(.1,.9,vFace)), a*uOpacity*(.3+.45*tw*vFace)); }`,
  });
  const dots = new THREE.Points(pg, dotMat); dots.renderOrder = 2; body.add(dots);

  const rim = (side, f) => new THREE.ShaderMaterial({
    uniforms: { uI: { value: 1 }, uTime: { value: 0 } }, side, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float uI; uniform float uTime; varying vec3 vN; varying vec3 vV; ${SPEC}
      void main(){ float ndv=dot(vN,vV); float a=abs(ndv); float g=${f}; vec3 col=spec(vN.x*.55+.5+sin(uTime*.15)*.05);
        gl_FragColor=vec4(col*g*uI*(0.55+1.1*smoothstep(-.6,.7,vN.y)),1.); }`,
  });
  const atmo = new THREE.Mesh(new THREE.SphereGeometry(1.28, 96, 64), rim(THREE.BackSide, 'pow(smoothstep(0.,.62,a),2.6)*(1.-smoothstep(.62,.75,a)*.6)'));
  const inner = new THREE.Mesh(new THREE.SphereGeometry(1.004, 96, 64), rim(THREE.FrontSide, 'pow(clamp(1.-ndv,0.,1.),3.2)*.55'));
  inner.renderOrder = 3; globe.add(atmo, inner);

  /* ---------- arcs between hubs: window.__WORLD_HUBS = [[lat,lon], ...] (first = home) ---------- */
  const HUBS = window.__WORLD_HUBS || [[40.71, -74.0], [51.5, -0.12], [1.35, 103.82], [35.68, 139.69], [-33.87, 151.21]];
  const arcs = HUBS.slice(1).map((b, i) => {
    const va = ll2v(...HUBS[0], 1.004), vb = ll2v(...b, 1.004), pts = [];
    for (let k = 0; k <= 64; k++) { const t = k / 64; pts.push(va.clone().lerp(vb, t).normalize().multiplyScalar(1.004 + Math.sin(Math.PI * t) * (0.18 + (i % 3) * 0.08))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.004, 8, false), new THREE.ShaderMaterial({
      uniforms: { uP: { value: 0 }, uTime: { value: 0 }, uO: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `uniform float uP; uniform float uTime; uniform float uO; varying vec2 vUv; ${SPEC}
        void main(){ float u=vUv.x; if(u>uP) discard; float head=smoothstep(uP-.12,uP,u); float pulse=smoothstep(.06,0.,abs(fract(u-uTime*.25)-.5)-.44);
          gl_FragColor=vec4(spec(u)*(0.75+head*1.8+pulse*.8),(.55+head*.45)*uO); }`,
    }));
    m.renderOrder = 4; body.add(m); return m;
  });

  /* ---------- swarm ---------- */
  const N = reduce ? 2500 : small ? 3800 : 8000, seed = new Float32Array(N * 4), star = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    seed.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
    const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, r = 7 + Math.random() * 14, s = Math.sqrt(1 - u * u);
    star.set([r * s * Math.cos(th), r * u * 0.7, r * s * Math.sin(th) - 6], i * 3);
  }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(star, 3)); sg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
  const swarmMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uMorph: { value: 0 }, uConv: { value: 0 }, uSize: { value: 2.4 * DPR }, uO: { value: 1 }, uAspect: { value: 1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uTime; uniform float uMorph; uniform float uConv; uniform float uSize; uniform float uAspect; attribute vec4 aSeed; varying vec3 vCol; varying float vA; ${SPEC}
      void main(){
        vec3 pS=position; float g=uTime*.01; pS.xz=mat2(cos(g),-sin(g),sin(g),cos(g))*pS.xz;
        float W=5.2*max(uAspect,.75); float u=fract(aSeed.x+uTime*(.018+aSeed.y*.02)); float x=mix(-W,W,u);
        float st=abs(fract(u*5.)-.5)*2.; float pinch=mix(.18,1.,smoothstep(0.,.7,st));
        vec3 pF=vec3(x, sin(x*.55+uTime*.2)*.35+(aSeed.z-.5)*.8*pinch, (aSeed.w-.5)*1.4*pinch-1.);
        float rad=mix(.12,3.6,pow(aSeed.z,.7))*(1.-uConv*.93)+.02; float th=aSeed.x*6.2831+uTime*(.12+aSeed.y*.5)*(1.+uConv*2.);
        float tilt=(aSeed.w-.5)*mix(2.4,.35,uConv);
        vec3 pE=vec3(cos(th)*rad, sin(th)*rad*tilt*.55+(aSeed.y-.5)*.4*(1.-uConv)-1.3, sin(th)*rad*.6-1.);
        float m1=smoothstep(aSeed.y*.45,aSeed.y*.45+.55,clamp(uMorph,0.,1.)), m2=smoothstep(aSeed.y*.45,aSeed.y*.45+.55,clamp(uMorph-1.,0.,1.));
        vec3 p=mix(mix(pS,pF,m1),pE,m2);
        vCol=mix(mix(vec3(.85,.78,.7),spec(u),m1), mix(spec(.35+aSeed.w*.5),vec3(1.,.95,.88),uConv*(1.-aSeed.z)), m2);
        float glow=(1.-smoothstep(0.,.25,st))*m1*(1.-m2);
        vA=mix(mix(.35+.4*aSeed.w,.75+.25*glow,m1), .5+.5*uConv, m2);
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
        gl_PointSize=uSize*mix(mix(.6+aSeed.w*.9,1.35+glow*1.6+aSeed.w*.6,m1), 1.+uConv*(1.-aSeed.z)*1.5, m2)*(5./-mv.z); }`,
    fragmentShader: `uniform float uO; varying vec3 vCol; varying float vA; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; float a=smoothstep(.5,0.,d); gl_FragColor=vec4(vCol,a*a*vA*uO); }`,
  });
  const swarm = new THREE.Points(sg, swarmMat); swarm.frustumCulled = false; scene.add(swarm);
  const flareMat = new THREE.ShaderMaterial({
    uniforms: { uI: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uI; varying vec2 vUv; void main(){ vec2 p=vUv-.5; float d=length(p); float core=exp(-d*d*120.), halo=exp(-d*9.)*.55;
      float rays=pow(max(0.,1.-abs(p.y)*90.),2.)*exp(-abs(p.x)*9.)*.6+pow(max(0.,1.-abs(p.x)*90.),2.)*exp(-abs(p.y)*9.)*.35;
      gl_FragColor=vec4(mix(${glsl(PAL[0])},vec3(1.,.97,.92),core)*(core*2.+halo+rays*.8)*uI,1.); }`,
  });
  const flare = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), flareMat); flare.position.set(0, -1.3, -1); scene.add(flare);

  /* ---------- states: gx/gy/gs = sphere position & scale; lon/lat = facing; the rest are 0..1 intensities ---------- */
  const STATES = {
    hero:      { gx: 0,    gy: -3.55, gs: 2.45, lon: 100, lat: 18, dots: .55, atmo: 1.05, arc: 0, morph: 0, conv: 0, swarm: .75, flare: 0, pd: 0 },
    manifesto: { gx: 2.05, gy: -.3,   gs: 1.15, lon: 30,  lat: 16, dots: .45, atmo: .5,   arc: 0, morph: 0, conv: 0, swarm: .5,  flare: 0, pd: 0 },
    origin:    { gx: .95,  gy: .02,   gs: 1.12, lon: -40, lat: 28, dots: 1,   atmo: 1,    arc: 1, morph: 0, conv: 0, swarm: .45, flare: 0, pd: 0 },
    flow:      { gx: 0,    gy: -3.6,  gs: 1.6,  lon: 140, lat: 10, dots: .2,  atmo: .55,  arc: 1, morph: 1, conv: 0, swarm: 1,   flare: 0, pd: 0 },
    converge:  { gx: 0,    gy: -3.9,  gs: 1.6,  lon: 160, lat: 10, dots: 0,   atmo: .25,  arc: 1, morph: 2, conv: 1, swarm: 1,   flare: 1, pd: 0, scrub: 'conv' },
    page:      { gx: 2.15, gy: .25,   gs: 1.05, lon: 60,  lat: 14, dots: .45, atmo: .6,   arc: 1, morph: 0, conv: 0, swarm: .35, flare: 0, pd: 1 },
    calm:      { gx: 0,    gy: -4.2,  gs: 1.6,  lon: 180, lat: 10, dots: 0,   atmo: .15,  arc: 1, morph: 0, conv: 0, swarm: .32, flare: 0, pd: 0 },
    dawn:      { gx: 0,    gy: -2.85, gs: 2.2,  lon: 106, lat: 14, dots: .6,  atmo: 1.5,  arc: 1, morph: 0, conv: 0, swarm: .7,  flare: 0, pd: 0 },
  };
  const KEYS = Object.keys(STATES.hero), cur = { ...STATES.hero }, tgt = { ...STATES.hero };
  let sections = [];
  const collect = () => { sections = Array.from(document.querySelectorAll('[data-world]')).map(el => ({ el, s: STATES[el.dataset.world] || STATES.calm })); };
  collect(); addEventListener('load', collect);
  const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const lerp = (a, b, t) => a + (b - a) * t;

  function computeTarget() {
    if (!sections.length) return;
    const vh = innerHeight; let i = 0;
    for (let k = 0; k < sections.length; k++) if (sections[k].el.getBoundingClientRect().top < vh * 0.55) i = k;
    const a = sections[i], b = sections[Math.min(i + 1, sections.length - 1)], ra = a.el.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (vh * 0.55 - ra.top) / Math.max(1, ra.height)));
    const win = Math.min(vh * 0.85, Math.max(vh * 0.35, ra.height * 0.5));
    const t = a === b ? 0 : smooth(1 - (b.el.getBoundingClientRect().top - vh * 0.55) / win);
    for (const k of KEYS) tgt[k] = lerp(a.s[k], b.s[k], t);
    // per-section scrubs: add your own here
    if (a.el.dataset.world === 'origin') { tgt.lon = lerp(-20, -120, smooth(p * 1.15)); tgt.arc = smooth(p * 1.6); }
    if (a.s.scrub === 'conv') tgt.conv = smooth(p * 1.35);
    if (a.el.dataset.world === 'hero') { tgt.gy = STATES.hero.gy - Math.max(0, p - 0.55) * 0.6; tgt.lon = 100 + p * 12; }
  }

  const ptr = { x: 0, y: 0, sx: 0, sy: 0 };
  if (!coarse) addEventListener('pointermove', e => { ptr.x = e.clientX / innerWidth - .5; ptr.y = e.clientY / innerHeight - .5; }, { passive: true });
  const portrait = () => innerWidth / innerHeight < 0.8;
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight;
    camera.position.z = camera.aspect < 0.8 ? 8.6 : camera.aspect < 1.2 ? 7 : 6; camera.updateProjectionMatrix();
    swarmMat.uniforms.uAspect.value = Math.min(camera.aspect, 1.9);
  }
  resize(); addEventListener('resize', resize);

  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;
    computeTarget();
    const k = reduce ? 1 : 1 - Math.pow(0.0025, dt);
    for (const key of KEYS) if (typeof tgt[key] === 'number') cur[key] = lerp(cur[key], tgt[key], k);
    ptr.sx = lerp(ptr.sx, ptr.x, 1 - Math.pow(0.02, dt)); ptr.sy = lerp(ptr.sy, ptr.y, 1 - Math.pow(0.02, dt));
    const P = portrait();
    const gy = (P ? (Math.abs(cur.gx) > .3 ? cur.gy - 0.55 : cur.gy < -2 ? cur.gy - 1.05 : cur.gy) : cur.gy) - (P ? 2.1 * cur.pd : 0);
    globe.position.set((P ? cur.gx * 0.15 : cur.gx) * (camera.position.z / 6) * 1.5, gy, 0);
    globe.scale.setScalar(cur.gs);
    body.rotation.y = -(cur.lon + 90) * Math.PI / 180 + time * 0.004;
    globe.rotation.x = cur.lat * Math.PI / 180 + ptr.sy * 0.06; globe.rotation.y = ptr.sx * 0.12;
    dotMat.uniforms.uOpacity.value = cur.dots; dotMat.uniforms.uTime.value = time;
    occluder.material.uniforms.uOpacity.value = Math.min(1, cur.dots * 1.5 + cur.atmo * .5);
    for (const m of [atmo, inner]) { m.material.uniforms.uI.value = cur.atmo; m.material.uniforms.uTime.value = time; }
    arcs.forEach((a, i) => { const u = a.material.uniforms; u.uP.value = Math.min(1, Math.max(0, cur.arc * 1.4 - i * 0.08)); u.uTime.value = time + i; u.uO.value = Math.min(1, cur.dots * 1.2); });
    globe.visible = cur.dots + cur.atmo > 0.02;
    const su = swarmMat.uniforms; su.uTime.value = time; su.uMorph.value = cur.morph; su.uConv.value = cur.conv; su.uO.value = cur.swarm;
    swarm.rotation.y = ptr.sx * 0.15; swarm.rotation.x = ptr.sy * 0.08;
    flareMat.uniforms.uI.value = cur.flare * Math.pow(cur.conv, 2.5) * (0.9 + 0.1 * Math.sin(time * 3)); flare.visible = flareMat.uniforms.uI.value > 0.003;
    renderer.render(scene, camera);
  }
  let raf = 0, visible = true;
  const loop = () => { cancelAnimationFrame(raf); const tick = () => { if (!visible) return; frame(); raf = requestAnimationFrame(tick); }; tick(); };
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible && !reduce) loop(); });
  if (reduce) { frame(); addEventListener('scroll', () => requestAnimationFrame(frame), { passive: true }); addEventListener('resize', () => requestAnimationFrame(frame)); }
  else loop();
}
