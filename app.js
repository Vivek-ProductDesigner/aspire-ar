import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildWorld, tx, C } from './world.js?v=1796726873';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TIERS, LAYERS, AGENTS, CHAPTERS } from './content.js?v=1796726873';
import { makeHolo } from './holo.js?v=1796726873';

const $ = id => document.getElementById(id);
const DUR = ch => ({intro:6, flow:16, tier:8, alert:8, layers:10, agents:7, cta:9})[ch.kind];
const ease = t => t<0?0:t>1?1:t*t*(3-2*t);
const win = (t,a,b) => ease((t-a)/(b-a));

// ---------- three setup ----------
const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, /Android|iPhone|iPad/i.test(navigator.userAgent) ? 1.5 : 2)); renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, 0.01, 50);
scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8b6, 1.1));
{ const pm=new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), .04).texture; scene.userData.envI = .35; }
const sun = new THREE.DirectionalLight(0xfff6e8, 2.2); sun.position.set(.5,1.2,.7); sun.castShadow = true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-.7,right:.7,top:.5,bottom:-.5,near:.1,far:3}); sun.shadow.bias=-.0005; sun.shadow.radius=3;
const world = new THREE.Group(); scene.add(world);           // placed in AR
await Promise.all(['600 34px "Bricolage Grotesque"','600 26px "Geist Mono"'].map(f=>document.fonts.load(f).catch(()=>{})));
const D = buildWorld(); world.add(D.root); D.root.traverse(o=>{ if(o.material && o.material.isMeshStandardMaterial) o.material.envMapIntensity = .35; }); world.add(sun); world.add(sun.target);
const holo = makeHolo(); D.root.add(holo.sprite);
const packets = Array.from({length:12},()=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(.006,.0075,.0012),new THREE.MeshBasicMaterial({color:0x2F9E62,transparent:true,opacity:0,depthWrite:false})); m.visible=false; D.root.add(m); return {m,t0:-9,a:new THREE.Vector3(),b:new THREE.Vector3()}; });
let lastEmit=0, userCam=false; const camGoal=new THREE.Vector3(), tgtGoal=new THREE.Vector3();
let userScale = 1; const baseScale = { desktop:1, gyro:.6, xr:.62 };
let mode = 'desktop';
addEventListener('resize', ()=>{ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });

// ---------- story player ----------
let ci = 0, tc = 0, playing = true, last = performance.now();
let recT = 0;
function go(i){ ci = (i+CHAPTERS.length)%CHAPTERS.length; tc = 0; userCam = false; recT = 1.2; renderCard(); }
function renderCard(){
  const ch = CHAPTERS[ci]; const c = $('card'); let h = '';
  if (ch.kind==='tier'){ const t = TIERS[ch.tier];
    h = `<div class="k ${t.hot?'hot':''}">${String(ch.tier+1).padStart(2,'0')} / 07 · ${t.kicker}</div><h2>${t.outcome}</h2>
      <ul>${t.how.map(x=>`<li>${x}</li>`).join('')}</ul><div class="chips"><span class="chip">${t.agent}</span></div>${t.proof?`<div class="proof">${t.proof}</div>`:''}`;
  } else if (ch.kind==='layers'){ h = `<div class="k">UNDER EVERY USE CASE</div><h2>${ch.title}</h2><ol>${LAYERS.map(([n,s])=>`<li><b>${n}</b> ${s}</li>`).join('')}</ol>`;
  } else if (ch.kind==='agents'){ h = `<div class="k">IN PRODUCTION</div><h2>${ch.title}</h2><div class="chips">${AGENTS.map(([n,s])=>`<span class="chip">${n} · ${s}</span>`).join('')}</div><p>${ch.body}</p>`;
  } else if (ch.kind==='cta'){ h = `<div class="k">START · YOUR WORKFLOW</div><h2>${ch.title}</h2><p class="dom">${ch.body}</p><div class="proof">${ch.proof.join(' · ')}</div>`;
  } else h = `<div class="k">${ch.kind==='alert'?'WHEN A TIER SLIPS':'⦃param⦄ network · ai/studio · floforward.ai'}</div><h2>${ch.title}</h2><p>${ch.body}</p>`;
  c.innerHTML = h + (/<ul|<ol|proof|chips/.test(h) ? '<button id="more" class="more">'+(document.body.classList.contains('open')?'Less':'Details')+'</button>' : ''); const mb=$('more'); if(mb) mb.onclick=(e)=>{ e.stopPropagation(); document.body.classList.toggle('open'); mb.textContent=document.body.classList.contains('open')?'Less':'Details'; };
  c.classList.remove('in'); void c.offsetWidth; c.classList.add('in');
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
    const showLab = mode==='desktop' ? (ch.kind==='intro' ? built>.95 : (ch.kind==='flow'||ch.kind==='cta'||ch.kind==='agents')) : (ch.kind==='cta' || (ch.kind==='intro' && built>.95));
    s.lab.material.opacity += ((showLab?1:0) - s.lab.material.opacity)*.15; s.lab.visible = s.lab.material.opacity>.02;
  });
  // data graph arcs between tiers
  const graphOn = ch.kind==='flow'||ch.kind==='agents'||ch.kind==='cta' ? 1 : 0;
  D.arcs.forEach((a,i)=>{ const on = ch.kind==='flow' ? win(t, i*.9, i*.9+.8) : graphOn;
    a.line.material.opacity += (on*.7 - a.line.material.opacity)*.1; a.dot.material.opacity = a.line.material.opacity*1.3;
    a.cv.getPoint(((now*.5)+i*.17)%1, a.dot.position); });
  // the cargo journey: one unit of J per tier
  let J;
  if (ch.kind==='intro') J = 0;
  else if (ch.kind==='flow') J = Math.min(6.999, t/(DUR(ch)-.4)*7);
  else if (focus>=0) J = focus + Math.min(.999, t/(DUR(ch)-.6));
  else J = (now*.25)%7;
  D.journey(J, now);
  // alert
  D.rings.forEach((r,i)=>{ const ph=((now*.8)+i/3)%1; r.scale.setScalar(A?1+ph*2.2:1); r.material.opacity=A?(1-ph)*.8:0; r.quaternion.copy(camera.quaternion); });
  const ag = A ? win(t,1.2,3.2) : 0; D.arc.material.opacity = A?1:0; D.arc.geometry.setDrawRange(0, Math.floor(ag*D.arc.geometry.index.count/3)*3);
  const ss = A ? win(t,3,3.6) : 0; D.stop.scale.setScalar(Math.max(ss*(1+.08*Math.sin(now*6)),.001)); D.stop.quaternion.copy(camera.quaternion);
  const ly = ch.kind==='layers' ? win(t,.3,2) : 0; D.showLayers(ly, now, t);
  // ---- zoom into what is being explained ----
  if (mode==='desktop'){
    D.root.scale.setScalar(1); D.root.position.set(0,0,0);
    if (!userCam){ const k=Math.min(2.6,Math.max(1,1.7/camera.aspect)); let tx_=0, ty=.03, tz=0, px, py, pz;
      if (focus>=0){ tx_=xs[focus]; ty=.095; tz=-.04; const a=-.35+t*.05; px=tx_+Math.sin(a)*.42*k*.7; py=.21+.04*k; pz=tz+Math.cos(a)*.42*k*.7; }
      else if (ch.kind==='flow'){ const jx = xs[Math.min(6,Math.floor(Math.min(6.99,t/(DUR(ch)-.4)*7)))]; tx_=jx; ty=.04; px=jx+.05; py=.2*k*.8; pz=.42*k*.8; }
      else if (A){ tx_=(xs[0]+xs[4])/2; ty=.1; tz=-.04; px=tx_; py=.32*k*.8; pz=.62*k*.8; }
      else if (ch.kind==='layers'){ tx_=-.12; ty=-.1; px=-.02; py=.08*k; pz=.74*k; }
      else if (ch.kind==='intro'){ const a=-.25+t*.04; px=Math.sin(a)*.55*k; py=.26*k; pz=Math.cos(a)*.55*k; }
      else { const a=Math.sin(now*.08)*.25; px=Math.sin(a)*.72*k; py=.34*k; pz=Math.cos(a)*.72*k; }
      tgtGoal.set(tx_,ty,tz); camGoal.set(px,py,pz);
      controls.target.lerp(tgtGoal,.035); camera.position.lerp(camGoal,.035); }
  } else {
    const jx = ch.kind==='flow' ? xs[Math.min(6,Math.floor(Math.min(6.99,t/(DUR(ch)-.4)*7)))] : 0;
    const zT = focus>=0 ? 2.2 : A ? 1.15 : ch.kind==='layers' ? .85 : ch.kind==='flow' ? 1.6 : ch.kind==='intro' ? 1.25 : 1; zoom += (zT-zoom)*.04;
    const cx = focus>=0 ? xs[focus] : A ? (xs[0]+xs[4])/2 : ch.kind==='flow' ? jx : 0;
    D.root.scale.setScalar(zoom); D.root.position.x += ((-cx*zoom) - D.root.position.x)*.05;
    D.root.position.y += (((focus>=0? -.06 : A ? -.05 : ch.kind==='layers' ? .12 : 0)) - D.root.position.y)*.05;
  }
  // ---- the physical event becomes a record: packets rise from the tier into the panel ----
  if (focus>=0 && t>1 && now-lastEmit>.45){ lastEmit=now; const p=packets.find(p=>now-p.t0>1.4); if(p){ p.t0=now; p.a.set(xs[focus]+(Math.random()-.5)*.08,.02,-.04+(Math.random()-.5)*.05); p.b.set(xs[focus],.2,-.04); } }
  packets.forEach(p=>{ const u=(now-p.t0)/1.3; p.m.visible=u>=0&&u<=1; if(!p.m.visible) return; const k=ease(u);
    p.m.position.lerpVectors(p.a,p.b,k); p.m.position.y += Math.sin(u*Math.PI)*.03; p.m.material.opacity=Math.min(1,u*4)*(1-u*.6); p.m.quaternion.copy(camera.quaternion); p.m.scale.setScalar(1.2-u*.5); });
  // live panel over the focus
  const hk = focus>=0 ? TIERS[focus].id : A ? 'alert' : null;
  holo.update(hk, t, dt);
  if (hk){ holo.sprite.position.set(focus>=0? xs[focus] : (xs[0]+xs[4])/2, focus>=0? (mode==='desktop'?.14:.2) : .22, -.04); holo.sprite.scale.copy(holo.base).multiplyScalar(mode==='desktop' ? (focus>=0?.5:1) : 1/zoom*(focus>=0?1.05:1)); holo.sprite.material.opacity = win(t,.6,1.3); }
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
  mode='desktop'; const vo=()=>camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.13,innerWidth,innerHeight); vo(); addEventListener('resize',vo); document.body.classList.add('m-desktop');
  const k=Math.min(2.6,Math.max(1,1.7/camera.aspect)); camera.position.set(0,.34*k,.72*k); controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0,.02,0); controls.enableDamping = true; controls.addEventListener('start', ()=>{ userCam = true; }); controls.minDistance=.12; controls.maxDistance=3; controls.update();
  renderer.domElement.addEventListener('click', e=>pickScreen(e.clientX,e.clientY));
  applyScale(); run();
}

// camera passthrough + gyroscope: works on any phone, any surface
let devQ = null; const q1 = new THREE.Quaternion(-Math.sqrt(.5),0,0,Math.sqrt(.5)), zee = new THREE.Vector3(0,0,1), eul = new THREE.Euler(), q0 = new THREE.Quaternion();
function onOri(e){ if (e.alpha==null) return; const o = (screen.orientation?.angle||window.orientation||0)*Math.PI/180;
  eul.set(e.beta*Math.PI/180, e.alpha*Math.PI/180, -e.gamma*Math.PI/180, 'YXZ');
  devQ = (devQ||new THREE.Quaternion()).setFromEuler(eul).multiply(q1).multiply(q0.setFromAxisAngle(zee,-o)); }
function gyroGoal(out){ const f=new THREE.Vector3(); camera.getWorldDirection(f); const up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);
  out.copy(camera.position).addScaledVector(f,.75).addScaledVector(up,.01); const h=new THREE.Vector3(f.x,0,f.z); if(h.lengthSq()<1e-4) h.set(0,0,-1); h.normalize(); return Math.atan2(-h.x,-h.z); }
function recenter(){ const ry=gyroGoal(world.position); world.rotation.set(0,ry,0); }
async function startGyro(){
  mode='gyro'; document.body.classList.add('m-gyro');
  try { const s = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:{ideal:'environment'}, width:{ideal:1920}, height:{ideal:1080} }, audio:false });
    $('cam').srcObject = s; await $('cam').play(); fitCam(); addEventListener('resize', fitCam); $('cam').addEventListener('loadedmetadata', fitCam); } catch(e){ toast('Camera blocked: allow camera access and reload'); }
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

function fitCam(){ const v=$('cam'), vw=v.videoWidth||1080, vh=v.videoHeight||1920, s=Math.max(innerWidth/vw, innerHeight/vh);
  Object.assign(v.style,{width:vw*s+'px',height:vh*s+'px',left:(innerWidth-vw*s)/2+'px',top:(innerHeight-vh*s)/2+'px',right:'auto',bottom:'auto',objectFit:'fill'}); }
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
    if (mode==='gyro' && recT>0){ recT-=dt; const goal=new THREE.Vector3(); const ry=gyroGoal(goal); world.position.lerp(goal,.08); let dr=ry-world.rotation.y; dr=Math.atan2(Math.sin(dr),Math.cos(dr)); world.rotation.y += dr*.08; }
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
  $('start').classList.add('gone'); $('ui').classList.remove('gone'); document.body.classList.add('open'); renderCard();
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
