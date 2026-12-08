import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildDiorama, tx, C } from './scene.js?v=1796722818';
import { TIERS, LAYERS, AGENTS, CHAPTERS } from './content.js?v=1796722818';
import { makeHolo } from './holo.js?v=1796722818';

const $ = id => document.getElementById(id);
const DUR = ch => ({intro:6, flow:9, tier:8, alert:8, layers:9, agents:7, cta:9})[ch.kind];
const ease = t => t<0?0:t>1?1:t*t*(3-2*t);
const win = (t,a,b) => ease((t-a)/(b-a));

// ---------- three setup ----------
const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.01, 50);
scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d2c2, 2.2));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(.5,1.2,.7); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-.7,right:.7,top:.5,bottom:-.5,near:.1,far:3}); sun.shadow.bias=-.0005; sun.shadow.radius=3;
const world = new THREE.Group(); scene.add(world);           // placed in AR
await Promise.all(['600 34px "Bricolage Grotesque"','600 26px "Geist Mono"'].map(f=>document.fonts.load(f).catch(()=>{})));
const D = buildDiorama(); world.add(D.root); world.add(sun); world.add(sun.target);
const holo = makeHolo(); D.root.add(holo.sprite);
let userScale = 1; const baseScale = { desktop:1, gyro:.45, xr:.5 };
let mode = 'desktop';
addEventListener('resize', ()=>{ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });

// ---------- story player ----------
let ci = 0, tc = 0, playing = true, last = performance.now();
function go(i){ ci = (i+CHAPTERS.length)%CHAPTERS.length; tc = 0; renderCard(); }
function renderCard(){
  const ch = CHAPTERS[ci]; const c = $('card'); let h = '';
  if (ch.kind==='tier'){ const t = TIERS[ch.tier];
    h = `<div class="k ${t.hot?'hot':''}">${String(ch.tier+1).padStart(2,'0')} / 07 · ${t.kicker}</div><h2>${t.outcome}</h2>
      <ul>${t.how.map(x=>`<li>${x}</li>`).join('')}</ul><div class="chips"><span class="chip">${t.agent}</span></div>${t.proof?`<div class="proof">${t.proof}</div>`:''}`;
  } else if (ch.kind==='layers'){ h = `<div class="k">UNDER EVERY USE CASE</div><h2>${ch.title}</h2><ol>${LAYERS.map(([n,s])=>`<li><b>${n}</b> ${s}</li>`).join('')}</ol>`;
  } else if (ch.kind==='agents'){ h = `<div class="k">IN PRODUCTION</div><h2>${ch.title}</h2><div class="chips">${AGENTS.map(([n,s])=>`<span class="chip">${n} · ${s}</span>`).join('')}</div><p>${ch.body}</p>`;
  } else if (ch.kind==='cta'){ h = `<div class="k">START · YOUR WORKFLOW</div><h2>${ch.title}</h2><p class="dom">${ch.body}</p><div class="proof">${ch.proof.join(' · ')}</div>`;
  } else h = `<div class="k">${ch.kind==='alert'?'WHEN A TIER SLIPS':'⦃param⦄ network · ai/studio · floforward.ai'}</div><h2>${ch.title}</h2><p>${ch.body}</p>`;
  c.innerHTML = h; c.classList.remove('in'); void c.offsetWidth; c.classList.add('in');
  $('dots').innerHTML = CHAPTERS.map((_,i)=>`<i class="${i===ci?'on':''}"></i>`).join('');
}

const tmpV = new THREE.Vector3();
let zoom = 1;
function animate(dt){
  if (playing){ tc += dt; if (tc > DUR(CHAPTERS[ci])) go(ci+1); }
  const ch = CHAPTERS[ci], t = tc, now = performance.now()/1000;
  const focus = ch.kind==='tier' ? ch.tier : -1, A = ch.kind==='alert', xs = D.xs;
  D.tick(now);
  // stations: build-up, highlight
  D.stations.forEach((s,i)=>{
    const built = ch.kind==='intro' ? win(t, .3+i*.45, .9+i*.45) : 1;
    const isF = i===focus || (A && (i===0||i===4));
    s.g.scale.setScalar(Math.max(built,.001));
    s.g.position.y = ch.kind==='intro' ? (1-built)*.08 : 0;
    s.ring.material.opacity = isF ? .55+.35*Math.sin(now*5) : (ch.kind==='cta' ? .25 : 0);
    s.ring.material.color.set((A&&i===4)||(s.t.hot&&isF) ? C.terra : C.green);
    const showLab = ch.kind==='intro' ? built>.95 : (ch.kind==='flow'||ch.kind==='cta'||ch.kind==='agents');
    s.lab.material.opacity += ((showLab?1:0) - s.lab.material.opacity)*.15; s.lab.visible = s.lab.material.opacity>.02;
  });
  // data graph arcs between tiers
  const graphOn = ch.kind==='flow'||ch.kind==='agents'||ch.kind==='cta' ? 1 : 0;
  D.arcs.forEach((a,i)=>{ const on = ch.kind==='flow' ? win(t, i*.9, i*.9+.8) : graphOn;
    a.line.material.opacity += (on*.7 - a.line.material.opacity)*.1; a.dot.material.opacity = a.line.material.opacity*1.3;
    a.cv.getPoint(((now*.5)+i*.17)%1, a.dot.position); });
  // hero part along the road
  let px = null;
  if (ch.kind==='flow'){ const u=(t/(DUR(ch)-.5))*(xs.length-1), k=Math.min(Math.floor(u),xs.length-2), f=ease(Math.min((u-k)*1.6,1)); px = xs[k]+(xs[k+1]-xs[k])*f; }
  else if (focus>=0){ const from = xs[Math.max(focus-1,0)], to = xs[focus]; px = from+(to-from)*win(t,0,1.4); }
  D.part.visible = px!==null; if (px!==null){ D.part.position.x = px; D.part.position.y = .003+Math.abs(Math.sin(now*9))*.006; D.part.rotation.y = now; }
  // alert
  D.rings.forEach((r,i)=>{ const ph=((now*.8)+i/3)%1; r.scale.setScalar(A?1+ph*2.2:1); r.material.opacity=A?(1-ph)*.8:0; r.quaternion.copy(camera.quaternion); });
  const ag = A ? win(t,1.2,3.2) : 0; D.arc.material.opacity = A?1:0; D.arc.geometry.setDrawRange(0, Math.floor(ag*D.arc.geometry.index.count/3)*3);
  const ss = A ? win(t,3,3.6) : 0; D.stop.scale.setScalar(Math.max(ss*(1+.08*Math.sin(now*6)),.001)); D.stop.quaternion.copy(camera.quaternion);
  // layers explode, data rises through the roots
  const ly = ch.kind==='layers' ? win(t,.3,2) : 0;
  D.layers.forEach((g,i)=>{ g.position.y = -.03 - i*(.013 + ly*.08) - ly*.03; g.userData.lab.visible = ly>.6; g.userData.lab.material.opacity = win(t,1.6+i*.5,2.2+i*.5); });
  const depth = .03+3*(.013+ly*.08)+ly*.03+.012;
  D.roots.forEach((r,i)=>{ r.scale.y=Math.max(depth,.001); r.position.y=-depth/2; r.material.opacity=ly*(.5+.4*Math.sin(now*4+i)); });
  D.lift.forEach((d,i)=>{ const u=((now*.5)+i*.13)%1; d.position.y=-depth+u*depth; d.material.opacity=ly; });
  // camera-free zoom & pan: move the model so the focus sits centre stage
  const zT = focus>=0 ? 1.75 : A ? 1.15 : ch.kind==='layers' ? 1.05 : 1;
  zoom += (zT-zoom)*.04;
  const cx = focus>=0 ? xs[focus] : A ? (xs[0]+xs[4])/2 : 0;
  D.root.scale.setScalar(zoom);
  D.root.position.x += ((-cx*zoom) - D.root.position.x)*.05;
  D.root.position.y += (((ch.kind==='layers'? .17 : 0) - (focus>=0? .1 : A ? .07 : 0)) - D.root.position.y)*.05;
  if (mode==='desktop' && ch.kind==='agents') D.root.rotation.y = Math.sin(t*.6)*.25; else D.root.rotation.y *= .95;
  // live panel over the focus
  const hk = focus>=0 ? TIERS[focus].id : A ? 'alert' : null;
  holo.update(hk, t, dt);
  if (hk){ holo.sprite.position.set(focus>=0? xs[focus] : (xs[0]+xs[4])/2, focus>=0? .19 : .22, .02); holo.sprite.scale.copy(holo.base).multiplyScalar(1/zoom*(focus>=0?1.05:1)); holo.sprite.material.opacity = win(t,.6,1.3); }
  $('bar').style.width = (100*Math.min(tc/DUR(ch),1))+'%';
}

// ---------- tap a station ----------
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function pick(origin, dir){ ray.set(origin, dir); const h = ray.intersectObjects(D.stations.map(s=>s.hit))[0];
  if (h){ go(2 + h.object.userData.tier); playing = true; setPlay(); return true; } return false; }
function pickScreen(x,y){ ndc.set(x/innerWidth*2-1, -(y/innerHeight)*2+1); ray.setFromCamera(ndc, camera); return pick(ray.ray.origin, ray.ray.direction); }

// ---------- modes ----------
let controls = null;
function startDesktop(){
  mode='desktop'; document.body.classList.add('m-desktop');
  const k=Math.min(2.6,Math.max(1,1.7/camera.aspect)); camera.position.set(0,.34*k,.72*k); controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0,.02,0); controls.enableDamping = true; controls.minDistance=.35; controls.maxDistance=3; controls.update();
  renderer.domElement.addEventListener('click', e=>pickScreen(e.clientX,e.clientY));
  applyScale(); run();
}

// camera passthrough + gyroscope: works on any phone, any surface
let devQ = null; const q1 = new THREE.Quaternion(-Math.sqrt(.5),0,0,Math.sqrt(.5)), zee = new THREE.Vector3(0,0,1), eul = new THREE.Euler(), q0 = new THREE.Quaternion();
function onOri(e){ if (e.alpha==null) return; const o = (screen.orientation?.angle||window.orientation||0)*Math.PI/180;
  eul.set(e.beta*Math.PI/180, e.alpha*Math.PI/180, -e.gamma*Math.PI/180, 'YXZ');
  devQ = (devQ||new THREE.Quaternion()).setFromEuler(eul).multiply(q1).multiply(q0.setFromAxisAngle(zee,-o)); }
function recenter(){ camera.getWorldDirection(tmpV); tmpV.y=0; if (tmpV.lengthSq()<1e-4) tmpV.set(0,0,-1); tmpV.normalize();
  const d = mode==='xr'?0:.85; world.position.copy(camera.position).addScaledVector(tmpV,d); world.position.y = camera.position.y - .32;
  world.rotation.set(0, Math.atan2(-tmpV.x,-tmpV.z), 0); }
async function startGyro(){
  mode='gyro'; document.body.classList.add('m-gyro');
  try { const s = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:{ideal:'environment'}, width:{ideal:1920}, height:{ideal:1080} }, audio:false });
    $('cam').srcObject = s; await $('cam').play(); } catch(e){ toast('Camera blocked: allow camera access and reload'); }
  addEventListener('deviceorientation', onOri);
  camera.position.set(0,0,0);
  setTimeout(()=>{ recenter(); }, 500);
  // drag to rotate, pinch to resize
  let m0={x:0,y:0}, w0=new THREE.Vector3(); let p = new Map(), d0 = 0, s0 = 1, x0 = 0, r0 = 0, moved=false;
  const el = renderer.domElement;
  el.addEventListener('pointerdown', e=>{ p.set(e.pointerId,e); moved=false; if (p.size===2){ const [a,b]=[...p.values()]; d0=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY); s0=userScale; m0={x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2}; w0=world.position.clone(); } else { x0=e.clientX; r0=world.rotation.y; } });
  el.addEventListener('pointermove', e=>{ if(!p.has(e.pointerId)) return; p.set(e.pointerId,e);
    if (p.size===2){ const [a,b]=[...p.values()]; userScale = Math.min(4,Math.max(.3, s0*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/d0)); applyScale(); moved=true;
      const mx=(a.clientX+b.clientX)/2-m0.x, my=(a.clientY+b.clientY)/2-m0.y; const r=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion), u=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);
      world.position.copy(w0).addScaledVector(r, mx*.0012).addScaledVector(u, -my*.0012); }
    else if (Math.abs(e.clientX-x0)>6){ world.rotation.y = r0 + (e.clientX-x0)*.01; moved=true; } });
  const up = e=>{ if (p.size===1 && !moved) pickScreen(e.clientX,e.clientY); p.delete(e.pointerId); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', e=>p.delete(e.pointerId));
  applyScale(); run();
}

// WebXR: true surface tracking (Android Chrome)
let hitSrc = null, placed = false; const reticle = new THREE.Mesh(new THREE.RingGeometry(.06,.075,40).rotateX(-Math.PI/2), new THREE.MeshBasicMaterial({color:C.green}));
reticle.matrixAutoUpdate = false; reticle.visible = false; scene.add(reticle);
async function startXR(){
  mode='xr'; document.body.classList.add('m-xr');
  renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local');
  const session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures:['hit-test'], optionalFeatures:['dom-overlay','light-estimation'], domOverlay:{ root:$('ui') } });
  await renderer.xr.setSession(session);
  const viewer = await session.requestReferenceSpace('viewer'); hitSrc = await session.requestHitTestSource({ space:viewer });
  world.visible = false; $('hint').textContent = 'Move your phone slowly over a table or the floor, then tap to place';
  document.querySelectorAll('#ui button, #card').forEach(b=>b.addEventListener('beforexrselect', e=>e.preventDefault()));
  const ctrl = renderer.xr.getController(0); scene.add(ctrl);
  ctrl.addEventListener('select', ()=>{
    if (!placed && reticle.visible){ world.position.setFromMatrixPosition(reticle.matrix);
      camera.getWorldPosition(tmpV); world.rotation.set(0, Math.atan2(tmpV.x-world.position.x, tmpV.z-world.position.z), 0);
      world.visible = true; placed = true; reticle.visible = false; $('hint').textContent=''; go(0); playing=true; setPlay(); return; }
    if (placed){ const o = new THREE.Vector3().setFromMatrixPosition(ctrl.matrixWorld), d = new THREE.Vector3(0,0,-1).applyQuaternion(new THREE.Quaternion().setFromRotationMatrix(ctrl.matrixWorld)); pick(o,d); }
  });
  session.addEventListener('end', ()=>location.reload());
  applyScale(); run(true);
}

function applyScale(){ world.scale.setScalar(baseScale[mode]*userScale); }
function run(xr){
  renderer.setAnimationLoop((ts, frame)=>{
    const now = performance.now(), dt = Math.min((now-last)/1000,.1); last = now;
    if (mode==='gyro' && devQ) camera.quaternion.slerp(devQ, .5);
    if (frame && hitSrc && !placed){ const ref = renderer.xr.getReferenceSpace(); const hits = frame.getHitTestResults(hitSrc);
      if (hits.length){ reticle.visible = true; reticle.matrix.fromArray(hits[0].getPose(ref).transform.matrix); } else reticle.visible = false; }
    if (!xr || placed) animate(dt); else if (!placed) tc = 0;
    controls?.update(); renderer.render(scene, camera);
  });
}

// ---------- UI ----------
function toast(m){ $('hint').textContent = m; }
function setPlay(){ $('play').textContent = playing ? '❚❚' : '▶'; }
$('prev').onclick = ()=>{ go(ci-1); }; $('next').onclick = ()=>{ go(ci+1); };
$('play').onclick = ()=>{ playing=!playing; setPlay(); };
$('bigger').onclick = ()=>{ userScale=Math.min(3,userScale*1.25); applyScale(); };
$('smaller').onclick = ()=>{ userScale=Math.max(.3,userScale/1.25); applyScale(); };
$('center').onclick = ()=>{ if (mode==='xr'){ placed=false; world.visible=false; $('hint').textContent='Tap a surface to place again'; } else if (mode==='gyro') recenter(); else { controls.reset(); } };

const params = new URLSearchParams(location.search);
async function chooseStart(){
  $('start').classList.add('gone'); $('ui').classList.remove('gone'); renderCard();
  const wantDesk = params.has('3d');
  if (!wantDesk && navigator.xr && await navigator.xr.isSessionSupported('immersive-ar').catch(()=>false)){
    try { await startXR(); return; } catch(e){ console.warn('XR failed', e); }
  }
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints>1 && /Mac/.test(navigator.userAgent));
  if (!wantDesk && mobile && navigator.mediaDevices?.getUserMedia){
    if (typeof DeviceOrientationEvent!=='undefined' && DeviceOrientationEvent.requestPermission){ try{ await DeviceOrientationEvent.requestPermission(); }catch(e){} }
    return startGyro();
  }
  startDesktop();
}
$('go').onclick = chooseStart;
$('desk').onclick = ()=>{ params.set('3d',''); chooseStart(); };
if (params.has('auto')) chooseStart();
