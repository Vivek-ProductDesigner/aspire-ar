import * as THREE from 'three';
import { TIERS, LAYERS } from './content.js?v=1796722818';

export const C = { paper:0xFBFAF6, ink:0x1D1B16, green:0x1A5C3A, lgreen:0xDBE9DF, terra:0xBD5630, grey:0xE9E6DC, mid:0x8d887c, water:0xCFE3DA, leaf:0x5E8F6E };
const L = 1.0, D = 0.30;
export const tx = X => (X/2930 - 0.5) * L;
export const ROADZ = .095;

const ink = new THREE.LineBasicMaterial({ color: C.ink, transparent:true, opacity:.7 });
const mats = {}; const mat = c => mats[c] || (mats[c] = new THREE.MeshLambertMaterial({ color:c }));
function edge(m,g,a=25){ m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g,a),ink)); m.castShadow = m.receiveShadow = true; return m; }
export function box(w,h,d,c=C.paper){ const g=new THREE.BoxGeometry(w,h,d); g.translate(0,h/2,0); return edge(new THREE.Mesh(g,mat(c)),g); }
function cyl(r,h,c=C.paper,s=14,r2=r){ const g=new THREE.CylinderGeometry(r2,r,h,s); g.translate(0,h/2,0); return edge(new THREE.Mesh(g,mat(c)),g,30); }
function cone(r,h,c=C.paper,s=7){ const g=new THREE.ConeGeometry(r,h,s); g.translate(0,h/2,0); return edge(new THREE.Mesh(g,mat(c)),g,20); }
const at=(o,x,y,z,ry=0)=>{o.position.set(x,y,z); o.rotation.y=ry; return o;};
const tree=(s=1)=>{ const g=new THREE.Group(); g.add(cyl(.0025*s,.012*s,C.mid,6)); g.add(at(cone(.011*s,.03*s,C.leaf,7),0,.01*s,0)); return g; };

export function label(lines, {w=440, accent=C.green}={}) {
  const pad=22, fs=[24,34,24], lh=[32,44,32], cv=document.createElement('canvas');
  const h = pad*2 + lines.reduce((a,_,i)=>a+lh[Math.min(i,2)],0);
  cv.width=w*2; cv.height=h*2; const x=cv.getContext('2d'); x.scale(2,2); const ac='#'+accent.toString(16).padStart(6,'0');
  x.fillStyle='rgba(251,250,246,.97)'; x.strokeStyle=ac; x.lineWidth=3; x.beginPath(); x.roundRect(2,2,w-4,h-4,14); x.fill(); x.stroke();
  let y=pad; lines.forEach((t,i)=>{ const k=Math.min(i,2);
    x.font='600 '+fs[k]+'px '+(i===0?'"Geist Mono", ui-monospace, monospace':'"Bricolage Grotesque", system-ui, sans-serif');
    x.fillStyle = i===0 ? ac : '#1D1B16'; x.textBaseline='top'; x.fillText(t,pad,y,w-pad*2); y+=lh[k]; });
  const tex=new THREE.CanvasTexture(cv); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false}));
  const sc=0.00032; s.scale.set(w*sc,h*sc,1); s.center.set(0.5,0); s.renderOrder=5; return s;
}

// ---------- stations: each returns { g, tick(now,dt) } ----------
const builders = {
  mine(){ const g=new THREE.Group(); const hill=cone(.075,.07,C.grey,9); at(hill,-.025,0,-.01); g.add(hill);
    const f=new THREE.Group(); for(const sx of [-1,1]){ const l=box(.004,.13,.004,C.ink); l.rotation.z=sx*.12; at(l,sx*.013,0,0); f.add(l);}
    const wheel=new THREE.Group(); const wr=cyl(.014,.004,C.paper,18); wr.rotation.x=Math.PI/2; wheel.add(wr); for(let k=0;k<4;k++){ const sp=new THREE.Mesh(new THREE.BoxGeometry(.026,.002,.002),mat(C.ink)); sp.rotation.z=k*Math.PI/4; wheel.add(sp);} wheel.position.y=.128; f.add(wheel); at(f,.045,0,0); g.add(f);
    g.add(at(box(.035,.028,.028),-.07,0,.045)); const rail=new THREE.Mesh(new THREE.BoxGeometry(.1,.002,.006),mat(C.ink)); rail.position.set(0,.001,.06); g.add(rail);
    const cart=box(.016,.01,.012,C.terra); cart.position.set(0,.002,.06); g.add(cart);
    g.add(at(tree(),-.1,0,-.06), at(tree(.8),-.085,0,-.08), at(tree(1.1),.08,0,-.07));
    const beacon=new THREE.Mesh(new THREE.SphereGeometry(.005,10,8),new THREE.MeshBasicMaterial({color:C.terra})); beacon.position.set(.045,.142,0); g.add(beacon);
    return { g, tick(n){ wheel.rotation.z=n*2; cart.position.x=-.04+.08*(.5+.5*Math.sin(n*.9)); beacon.material.color.setHex(Math.sin(n*4)>0?C.terra:0xF1C9B8); } }; },
  port(){ const g=new THREE.Group(); const water=new THREE.Mesh(new THREE.BoxGeometry(.15,.004,.11),mat(C.water)); water.position.set(-.01,.002,.01); water.receiveShadow=true; g.add(water);
    g.add(at(box(.05,.008,.12,C.grey),.07,0,0));
    const cr=new THREE.Group(); cr.add(at(box(.005,.15,.005),0,0,-.02), at(box(.005,.15,.005),0,0,.02), at(box(.11,.006,.008),-.03,.15,0));
    const trolley=box(.012,.006,.012,C.green); trolley.position.set(-.05,.144,0); cr.add(trolley);
    const cable=new THREE.Mesh(new THREE.BoxGeometry(.001,1,.001),mat(C.ink)); cr.add(cable); const hook=box(.026,.012,.012,C.terra); cr.add(hook); at(cr,.07,.008,0); g.add(cr);
    [[C.green,0,0],[C.paper,1,0],[C.terra,0,1],[C.lgreen,1,1]].forEach(([c,i,j])=>g.add(at(box(.026,.012,.012,c),.06+i*.0,.008+j*.012,.04-i*.014)));
    const ship=new THREE.Group(); ship.add(box(.09,.012,.03,C.paper)); [[C.terra,-.02],[C.green,0],[C.paper,.02]].forEach(([c,x])=>ship.add(at(box(.018,.012,.022,c),x,.012,0))); ship.add(at(box(.012,.02,.02,C.paper),.035,.012,0)); at(ship,-.03,.004,.02); g.add(ship);
    return { g, tick(n){ const u=.5+.5*Math.sin(n*.7); trolley.position.x=-.08+.07*u; const drop=.05+.03*Math.sin(n*1.4);
      hook.position.set(trolley.position.x,.144-drop,0); cable.scale.y=drop; cable.position.set(trolley.position.x,.144-drop/2,0);
      ship.position.y=.004+Math.sin(n*2)*.0015; ship.rotation.z=Math.sin(n*1.3)*.02; } }; },
  sup(){ const g=new THREE.Group(); const stacks=[]; [[-.04,.05,-.01],[.035,.04,-.02],[-.0,.03,.05]].forEach(([x,h,z])=>{ g.add(at(box(.05,h,.045),x,0,z)); for(let k=0;k<3;k++) g.add(at(box(.016,.012,.045),x-.016+k*.016,h,z)); const ch=cyl(.0045,.04); at(ch,x+.017,h,z-.012); g.add(ch); stacks.push(new THREE.Vector3(x+.017,h+.04,z-.012)); });
    g.add(at(tree(),.07,0,.05), at(tree(.8),-.075,0,.06));
    const puffs=[]; stacks.forEach((p,si)=>{ for(let k=0;k<4;k++){ const s=new THREE.Mesh(new THREE.SphereGeometry(.006,8,6),new THREE.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.7,depthWrite:false})); g.add(s); puffs.push({s,p,o:k/4+si*.13}); } });
    return { g, tick(n){ puffs.forEach(({s,p,o})=>{ const u=(n*.35+o)%1; s.position.set(p.x+u*.02,p.y+u*.06,p.z); s.scale.setScalar(.6+u*1.6); s.material.opacity=.65*(1-u); }); } }; },
  t1(){ const g=new THREE.Group(); g.add(at(box(.11,.075,.075),0,0,0)); g.add(at(box(.03,.022,.025,C.paper),.03,.075,0));
    const leds=[]; for(let r=0;r<5;r++){ g.add(at(box(.08,.004,.002,C.green),0,.012+r*.013,.0385)); for(let k=0;k<2;k++){ const l=new THREE.Mesh(new THREE.BoxGeometry(.004,.004,.003),new THREE.MeshBasicMaterial({color:C.lgreen})); l.position.set(-.035+k*.07,.012+r*.013,.04); g.add(l); leds.push(l);} }
    g.add(at(tree(),-.07,0,.04), at(tree(.9),.07,0,.05));
    return { g, tick(n){ leds.forEach((l,i)=>l.material.color.setHex(((n*3+i*.7)%2)<1?0x3DBE7A:C.lgreen)); } }; },
  plant(){ const g=new THREE.Group(); g.add(at(box(.17,.075,.095),0,0,-.01)); for(let k=0;k<7;k++) g.add(at(box(.024,.014,.095),-.072+k*.024,.075,-.01));
    const tw=box(.03,.17,.03,C.lgreen); at(tw,.105,0,-.03); g.add(tw); g.add(at(box(.04,.008,.04,C.terra),.105,.17,-.03));
    const beacon=new THREE.Mesh(new THREE.SphereGeometry(.007,12,8),new THREE.MeshBasicMaterial({color:C.terra})); beacon.position.set(.105,.186,-.03); g.add(beacon);
    const belt=new THREE.Mesh(new THREE.BoxGeometry(.18,.003,.012),mat(C.ink)); belt.position.set(0,.0015,.055); g.add(belt);
    const cars=[]; for(let k=0;k<5;k++){ const c=new THREE.Group(); c.add(box(.018,.006,.01,[C.paper,C.terra,C.green][k%3])); c.add(at(box(.01,.005,.009,C.paper),-.001,.006,0)); c.position.set(0,.003,.055); g.add(c); cars.push(c); }
    return { g, tower:tw, beacon, tick(n){ cars.forEach((c,k)=>{ c.position.x=-.09+(((n*.04)+k/5)%1)*.18; }); beacon.scale.setScalar(1+.3*Math.sin(n*5)); } }; },
  log(){ const g=new THREE.Group(); g.add(at(box(.12,.055,.075),0,0,-.015)); const roof=cyl(.0375,.12,C.paper,18); roof.rotation.z=Math.PI/2; at(roof,.06,.055,-.015); g.add(roof);
    for(let k=0;k<4;k++) g.add(at(box(.018,.03,.002,C.grey),-.042+k*.028,0,.023));
    g.add(at(tree(),-.075,0,.04), at(tree(1.1),.075,0,-.06));
    return { g, tick(){} }; },
  deal(){ const g=new THREE.Group(); g.add(at(box(.1,.05,.06),0,0,-.01)); g.add(at(box(.104,.004,.064,C.green),0,.05,-.01)); g.add(at(box(.06,.012,.004,C.green),0,.036,.021));
    g.add(at(box(.012,.11,.012),.065,0,-.03)); const sign=box(.03,.018,.004,C.green); at(sign,.065,.11,-.03); g.add(sign);
    const turn=new THREE.Group(); const plate=cyl(.02,.003,C.grey,20); turn.add(plate); const car=new THREE.Group(); car.add(box(.026,.008,.013,C.terra)); car.add(at(box(.014,.006,.012,C.paper),-.002,.008,0)); car.position.y=.003; turn.add(car); at(turn,-.03,0,.05); g.add(turn);
    for(const x of [.02,.045]) g.add(at(box(.022,.008,.012,[C.paper,C.green][x>.03?1:0]),x,0,.05));
    return { g, tick(n){ turn.rotation.y=n*.8; } }; },
};

function vehicle(c=C.green){ const v=new THREE.Group(); v.add(box(.026,.014,.012,C.paper)); v.add(at(box(.01,.011,.012,c),.018,0,0)); for(const x of [-.008,.016]) for(const z of [-.006,.006]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.002,10),mat(C.ink)); w.rotation.x=Math.PI/2; w.position.set(x,.002,z); v.add(w);} return v; }

export function buildDiorama() {
  const root = new THREE.Group();
  const base = box(L+.06, .016, D, C.paper); base.position.y=-.016; root.add(base);
  const band = box(L+.064, .01, D+.004, C.green); band.position.y=-.03; root.add(band);
  const grass = new THREE.Mesh(new THREE.BoxGeometry(L+.04,.001,D-.02), mat(0xF1F3EC)); grass.position.y=.0005; grass.receiveShadow=true; root.add(grass);
  const road = new THREE.Mesh(new THREE.BoxGeometry(L+.04, .002, .032), mat(0xD9D5CA)); road.position.set(0,.001,ROADZ); road.receiveShadow=true; root.add(road);
  for(let x=-L/2;x<L/2;x+=.03){ const d=new THREE.Mesh(new THREE.BoxGeometry(.012,.0025,.0018),mat(C.paper)); d.position.set(x,.002,ROADZ); root.add(d); }
  for(let x=-L/2+.03;x<L/2;x+=.09) root.add(at(tree(.9),x,0,D/2-.018));
  const ticks=[];
  const stations = TIERS.map((t,i)=>{
    const b = builders[t.id](); const holder=new THREE.Group(); holder.add(b.g); holder.position.set(tx(t.X),0,-.03); root.add(holder); ticks.push(b.tick);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.085,.095,48), new THREE.MeshBasicMaterial({color:t.hot?C.terra:C.green,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2; ring.position.y=.003; holder.add(ring);
    const lab = label([t.kicker, t.outcome], {w:460, accent:t.hot?C.terra:C.green}); lab.position.set(0,.22,0); holder.add(lab);
    const hit = new THREE.Mesh(new THREE.BoxGeometry(.14,.22,.16), new THREE.MeshBasicMaterial({visible:false})); hit.position.y=.09; hit.userData.tier=i; holder.add(hit);
    return { holder, g:b.g, b, ring, lab, hit, t };
  });
  // traffic
  const xs = TIERS.map(t=>tx(t.X));
  const traffic = [0,1,2,3,4,5].map(k=>{ const v=vehicle([C.green,C.terra,C.green][k%3]); v.position.set(0,.002,ROADZ+(k%2?.008:-.008)); if(k%2) v.rotation.y=Math.PI; root.add(v); return {v,o:k/6,dir:k%2?-1:1}; });
  // the hero part
  const part = box(.02,.02,.02,C.terra); part.position.set(xs[0],.003,ROADZ); part.visible=false; root.add(part);
  // data graph: arcs between neighbouring tiers with travelling pulses
  const arcs = xs.slice(0,-1).map((x,i)=>{ const a=new THREE.Vector3(x,.16,-.03), b=new THREE.Vector3(xs[i+1],.16,-.03), m=a.clone().lerp(b,.5).add(new THREE.Vector3(0,.07,0));
    const cv=new THREE.QuadraticBezierCurve3(a,m,b); const line=new THREE.Mesh(new THREE.TubeGeometry(cv,30,.0012,5),new THREE.MeshBasicMaterial({color:C.green,transparent:true,opacity:0}));
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.0045,10,8),new THREE.MeshBasicMaterial({color:C.green,transparent:true,opacity:0})); root.add(line,dot); return {cv,line,dot}; });
  // alert
  const rings=[0,1,2].map(()=>{ const r=new THREE.Mesh(new THREE.RingGeometry(.03,.036,40),new THREE.MeshBasicMaterial({color:C.terra,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false})); r.position.set(xs[0]+.045,.14,-.03); root.add(r); return r; });
  const p0=new THREE.Vector3(xs[0]+.045,.14,-.03), p2=new THREE.Vector3(xs[4],.15,-.03), p1=p0.clone().lerp(p2,.5).add(new THREE.Vector3(0,.2,0));
  const arc=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0,p1,p2),80,.0028,6), new THREE.MeshBasicMaterial({color:C.terra,transparent:true,opacity:0}));
  arc.geometry.setDrawRange(0,0); root.add(arc);
  const stop=new THREE.Group(); const oct=new THREE.Mesh(new THREE.CircleGeometry(.032,8),new THREE.MeshBasicMaterial({color:C.terra,side:THREE.DoubleSide})); oct.rotation.z=Math.PI/8;
  const bar=new THREE.Mesh(new THREE.PlaneGeometry(.036,.009),new THREE.MeshBasicMaterial({color:0xffffff})); bar.position.z=.001; stop.add(oct,bar);
  stop.position.set(xs[4],.25,.0); stop.scale.setScalar(.001); root.add(stop);
  const layers=[], roots=[], lift=[];
  function tick(now){
    ticks.forEach(f=>f(now));
    traffic.forEach(({v,o,dir})=>{ const u=((now*.035)+o)%1; v.position.x = dir>0 ? -L/2+u*L : L/2-u*L; });
  }
  return { root, stations, part, rings, arc, stop, layers, roots, lift, arcs, tick, xs };
}
