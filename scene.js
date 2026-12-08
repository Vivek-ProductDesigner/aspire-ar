import * as THREE from 'three';
import { TIERS, LAYERS } from './content.js?v=1796722290';

export const C = { paper:0xFBFAF6, ink:0x1D1B16, green:0x1A5C3A, lgreen:0xDBE9DF, terra:0xBD5630, grey:0xE9E6DC, mid:0x8d887c };
const L = 1.0, D = 0.26;                       // diorama length / depth (m)
export const tx = X => (X/2930 - 0.5) * L;     // banner x -> diorama x

const ink = new THREE.LineBasicMaterial({ color: C.ink, transparent:true, opacity:.85 });
const mat = (c, o={}) => new THREE.MeshLambertMaterial({ color:c, ...o });
function box(w,h,d,c=C.paper){ const g=new THREE.BoxGeometry(w,h,d); g.translate(0,h/2,0);
  const m=new THREE.Mesh(g,mat(c)); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g),ink)); return m; }
function cyl(r,h,c=C.paper,s=12){ const g=new THREE.CylinderGeometry(r,r,h,s); g.translate(0,h/2,0);
  const m=new THREE.Mesh(g,mat(c)); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,30),ink)); return m; }
function cone(r,h,c=C.paper,s=7){ const g=new THREE.ConeGeometry(r,h,s); g.translate(0,h/2,0);
  const m=new THREE.Mesh(g,mat(c)); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,20),ink)); return m; }
const at=(o,x,y,z)=>{o.position.set(x,y,z);return o;};

export function label(lines, {w=420, accent=C.green, bg='#FBFAF6'}={}) {
  const pad=22, fs=[26,34,26], lh=[34,44,34], cv=document.createElement('canvas');
  const h = pad*2 + lines.reduce((a,_,i)=>a+lh[Math.min(i,2)],0);
  cv.width=w*2; cv.height=h*2; const x=cv.getContext('2d'); x.scale(2,2);
  x.fillStyle=bg; x.strokeStyle='#'+accent.toString(16).padStart(6,'0'); x.lineWidth=3;
  x.beginPath(); x.roundRect(2,2,w-4,h-4,12); x.fill(); x.stroke();
  let y=pad; lines.forEach((t,i)=>{ const k=Math.min(i,2);
    x.font = (i===0?'600 ':'600 ')+fs[k]+'px '+(i===0?'"Geist Mono", ui-monospace, monospace':'"Bricolage Grotesque", system-ui, sans-serif');
    x.fillStyle = i===0 ? '#'+accent.toString(16).padStart(6,'0') : '#1D1B16'; x.textBaseline='top'; x.fillText(t,pad,y,w-pad*2); y+=lh[k]; });
  const tex=new THREE.CanvasTexture(cv); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
  const sc=0.00034; s.scale.set(w*sc,h*sc,1); s.center.set(0.5,0); return s;
}

const builders = {
  mine(){ const g=new THREE.Group(); g.add(at(cone(.07,.06,C.grey,9),-.02,0,0));
    const f=new THREE.Group(); for(const sx of [-1,1]){ const l=box(.004,.12,.004,C.ink); l.rotation.z=sx*.12; at(l,.04+sx*.012,0,0); f.add(l);} f.add(at(cyl(.012,.004,C.paper,16),.04,.115,0)); g.add(f);
    g.add(at(box(.03,.025,.025),-.06,0,.04)); return g; },
  port(){ const g=new THREE.Group(); g.add(at(box(.12,.006,.09,C.lgreen),0,0,0));
    const cr=new THREE.Group(); cr.add(at(box(.006,.14,.006),0,0,0), at(box(.006,.14,.006),.03,0,0), at(box(.09,.006,.01),.03,.14,0)); at(cr,-.03,0,-.02); g.add(cr);
    [[C.terra,0],[C.green,1],[C.paper,2]].forEach(([c,i])=>g.add(at(box(.035,.018,.018,c),.01,.006+i*.018,.03)));
    g.add(at(box(.07,.012,.025,C.paper),-.02,0,.075)); return g; },
  sup(){ const g=new THREE.Group(); [[-.035,.05],[.03,.04]].forEach(([x,h])=>{ g.add(at(box(.05,h,.05),x,0,0)); for(let k=0;k<3;k++) g.add(at(box(.016,.012,.05),x-.016+k*.016,h,0)); g.add(at(cyl(.005,.04),x+.015,h,-.015)); }); return g; },
  t1(){ const g=new THREE.Group(); g.add(at(box(.1,.07,.07),0,0,0)); for(let r=0;r<3;r++) g.add(at(box(.07,.006,.003,C.green),0,.015+r*.018,.036)); g.add(at(box(.02,.02,.02,C.paper),.03,.07,0)); return g; },
  plant(){ const g=new THREE.Group(); g.add(at(box(.16,.07,.09),0,0,0)); for(let k=0;k<6;k++) g.add(at(box(.026,.014,.09),-.065+k*.026,.07,0));
    const tw=at(box(.03,.15,.03,C.lgreen),.095,0,-.02); g.add(tw); g.add(at(box(.038,.006,.038,C.terra),.095,.15,-.02));
    for(let k=0;k<4;k++) g.add(at(box(.018,.01,.01,C.grey),-.05+k*.03,0,.06)); g.userData.tower=tw; return g; },
  log(){ const g=new THREE.Group(); g.add(at(box(.11,.055,.07),0,0,-.01)); g.add(at(cyl(.035,.11,C.paper,16),0,.055,-.01)).rotation.z=Math.PI/2;
    for(const x of [-.03,.035]){ g.add(at(box(.04,.022,.02,C.paper),x,0,.05)); g.add(at(box(.014,.016,.02,C.green),x+.027,0,.05)); } return g; },
  deal(){ const g=new THREE.Group(); g.add(at(box(.1,.05,.06),0,0,0)); g.add(at(box(.06,.012,.004,C.green),0,.05,.03)); g.add(at(box(.104,.004,.064,C.green),0,.05,0));
    for(const x of [-.03,.03]) g.add(at(box(.03,.012,.016,C.grey),x,0,.055)); g.add(at(box(.012,.1,.012),.065,0,-.02)); return g; },
};

export function buildDiorama() {
  const root = new THREE.Group();
  // ground plate
  const base = box(L+.06, .014, D, C.paper); base.position.y=-.014; root.add(base);
  const road = new THREE.Mesh(new THREE.BoxGeometry(L, .0015, .018), mat(C.grey)); road.position.set(0,.001,.085); root.add(road);
  for(let x=-L/2+.02;x<L/2;x+=.04){ const d=new THREE.Mesh(new THREE.BoxGeometry(.016,.002,.002),mat(C.ink)); d.position.set(x,.002,.085); root.add(d); }
  // stations
  const stations = TIERS.map((t,i)=>{
    const g = builders[t.id](); const holder=new THREE.Group(); holder.add(g); holder.position.set(tx(t.X),0,-.02); root.add(holder);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.075,.085,40), new THREE.MeshBasicMaterial({color:t.hot?C.terra:C.green,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2; ring.position.y=.003; holder.add(ring);
    const lab = label([t.kicker, t.outcome], {w:440, accent:t.hot?C.terra:C.green}); lab.position.set(0,.2,0); holder.add(lab);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(.13,.2,.14), new THREE.MeshBasicMaterial({visible:false})); hit.position.y=.08; hit.userData.tier=i; holder.add(hit);
    return { holder, g, ring, lab, hit, t };
  });
  // the moving part + trail
  const part = box(.018,.018,.018,C.terra); part.position.set(tx(260),.003,.085); part.visible=false; root.add(part);
  // alert: radar rings at mine, arc to plant, STOP sign
  const rings=[0,1,2].map(()=>{ const r=new THREE.Mesh(new THREE.RingGeometry(.03,.036,40),new THREE.MeshBasicMaterial({color:C.terra,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false})); r.position.set(tx(260)+.04,.12,-.02); root.add(r); return r; });
  const p0=new THREE.Vector3(tx(260)+.04,.12,-.02), p2=new THREE.Vector3(tx(1900),.13,-.02), p1=p0.clone().lerp(p2,.5).add(new THREE.Vector3(0,.16,0));
  const curve=new THREE.QuadraticBezierCurve3(p0,p1,p2);
  const arc=new THREE.Mesh(new THREE.TubeGeometry(curve,60,.0025,6), new THREE.MeshBasicMaterial({color:C.terra,transparent:true,opacity:0}));
  arc.geometry.setDrawRange(0,0); root.add(arc);
  const stop=new THREE.Group(); const oct=new THREE.Mesh(new THREE.CircleGeometry(.03,8),new THREE.MeshBasicMaterial({color:C.terra,side:THREE.DoubleSide})); oct.rotation.z=Math.PI/8;
  const bar=new THREE.Mesh(new THREE.PlaneGeometry(.034,.008),new THREE.MeshBasicMaterial({color:0xffffff})); bar.position.z=.001; stop.add(oct,bar);
  stop.position.set(tx(1900),.2,.03); stop.scale.setScalar(.001); root.add(stop);
  // the four layers under the plate
  const layers = LAYERS.map(([n,s],i)=>{
    const g=new THREE.Group(); const slab=new THREE.Mesh(new THREE.BoxGeometry(L, .012, D), mat(i%2?C.lgreen:0xF3F1E9,{transparent:true,opacity:.95}));
    slab.add(new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry),ink)); g.add(slab);
    const lab=label([String(i+1).padStart(2,'0')+' · LAYER', n, s],{w:620, accent:C.green}); lab.position.set(-L/2+.07, .01, D/2); lab.center.set(0,0); lab.visible=false; g.add(lab);
    g.userData.lab=lab; g.position.y=-.026-i*.013; root.add(g); return g; });
  // roots linking stations into layers
  const roots = TIERS.map(t=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(.003,1,.003),new THREE.MeshBasicMaterial({color:C.green,transparent:true,opacity:0})); m.position.set(tx(t.X),0,.11); root.add(m); return m; });
  return { root, stations, part, rings, arc, stop, layers, roots, curve };
}
