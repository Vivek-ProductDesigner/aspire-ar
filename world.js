// The living diorama: detailed models + the cargo journey from mine and ship to the dealer.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { TIERS, LAYERS } from './content.js?v=1796726873';
import { skins } from './skins.js?v=1796726873';

export const C = { paper:0xF7F5EE, white:0xFFFFFF, ink:0x1D1B16, green:0x1A5C3A, green2:0x2F7A52, lgreen:0xDBE9DF, terra:0xBD5630, sand:0xE8DFCB, earth:0xCDBB98, grey:0xBFBBB0, dark:0x3A3833, road:0x5B5A55, glass:0xA9CFC4, water:0x7FB3A6, leaf:[0x4E8A62,0x6BA17A,0x3F7553] };
const L = 1.0, D = 0.38;
export const tx = X => (X/2930 - 0.5) * L;
export const ROADZ = .115;
const YARD = .045;                       // where vehicles park inside each station lot

// ---------- materials & primitives ----------
const M = {}; const mat = (c, o={}) => { const k=c+JSON.stringify(o); return M[k] || (M[k] = new THREE.MeshStandardMaterial({ color:c, roughness:.62, metalness:.02, ...o })); };
const TM = {}; const tmat = (key, make) => TM[key] || (TM[key] = make());
const hexs = c => '#'+c.toString(16).padStart(6,'0');
const ctM = c => tmat('ct'+c, ()=>new THREE.MeshStandardMaterial({ map:skins.container(hexs(c)), roughness:.55, metalness:.15 }));
const faM = (r,c) => tmat('fa'+r+c, ()=>new THREE.MeshStandardMaterial({ map:skins.facade(r,c), roughness:.7 }));
const solarM = () => tmat('solar', ()=>new THREE.MeshStandardMaterial({ map:skins.solar(), roughness:.25, metalness:.4 }));
const earthM = () => tmat('earth', ()=>new THREE.MeshStandardMaterial({ map:skins.earth(), roughness:.95 }));
const glassM = new THREE.MeshStandardMaterial({ color:C.glass, roughness:.08, metalness:.3, transparent:true, opacity:.45 });
const lightM = c => new THREE.MeshBasicMaterial({ color:c });
function sh(m){ m.castShadow = true; m.receiveShadow = true; return m; }
function rb(w,h,d,c=C.paper,r=.0025,o){ const g=new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4)); g.translate(0,h/2,0); return sh(new THREE.Mesh(g, o||mat(c))); }
function cyl(r,h,c=C.paper,s=16,r2=r){ const g=new THREE.CylinderGeometry(r2,r,h,s); g.translate(0,h/2,0); return sh(new THREE.Mesh(g,mat(c))); }
const P = (o,x,y,z,ry=0) => { o.position.set(x,y,z); o.rotation.y = ry; return o; };
const G = (...k) => { const g=new THREE.Group(); k.forEach(o=>g.add(o)); return g; };
function wheel(r=.0032,w=.0025){ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,12),mat(C.dark,{roughness:.9})); m.rotation.x=Math.PI/2; m.castShadow=true; return m; }
function wheels(g, xs, y, z){ xs.forEach(x=>[-z,z].forEach(zz=>{ const w=wheel(); w.position.set(x,y,zz); g.add(w); })); }
function tree(s=1, k=0){ const g=new THREE.Group(); g.add(cyl(.0018*s,.012*s,0x8a7558,6));
  const c=new THREE.Mesh(new THREE.IcosahedronGeometry(.011*s,0),mat(C.leaf[((k%3)+3)%3],{roughness:.85,flatShading:true})); c.position.y=.018*s; c.scale.y=1.25; sh(c); g.add(c); return g; }
function lamp(){ const g=G(cyl(.0008,.03,C.dark,6), P(rb(.008,.0015,.002,C.dark,.0005),.003,.029,0)); const b=new THREE.Mesh(new THREE.SphereGeometry(.0015,8,6),lightM(0xFFF3C4)); b.position.set(.006,.0285,0); g.add(b); return g; }
function sawRoof(w,d,n,h,c=C.white){ const s=new THREE.Shape(); const t=w/n; s.moveTo(-w/2,0); for(let i=0;i<n;i++){ s.lineTo(-w/2+i*t, h); s.lineTo(-w/2+(i+1)*t, 0); } s.lineTo(-w/2,0);
  const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}); g.translate(0,0,-d/2); const m=sh(new THREE.Mesh(g,mat(c)));
  for(let i=0;i<n;i++){ const gl=new THREE.Mesh(new THREE.PlaneGeometry(Math.hypot(t*.0001,h)+.0001,d*.94),glassM); gl.rotation.set(0,Math.PI/2,0); gl.position.set(-w/2+i*t+.0002,h/2,0); gl.scale.set(1,1,1); m.add(gl); } return m; }
function windows(g, w, h, z, rows, cols, y0=.006){ for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(w/cols*.6, .006), glassM); m.position.set(-w/2+(c+.5)*w/cols, y0+r*(h/rows), z+.0003); g.add(m); } }

// ---------- vehicles ----------
export function car(c=C.terra){ const g=G(rb(.026,.007,.012,c,.003), P(rb(.014,.006,.011,c,.003),-.002,.006,0));
  const gl=new THREE.Mesh(new THREE.BoxGeometry(.0145,.004,.0113),glassM); gl.position.set(-.002,.0092,0); g.add(gl); wheels(g,[-.008,.008],.0028,.0058); g.children.slice(0,2).forEach(m=>m.position.y+=.0018); return g; }
function cab(c){ const g=G(P(rb(.011,.013,.013,c,.002),0,.003,0)); const ws=new THREE.Mesh(new THREE.PlaneGeometry(.011,.005),glassM); ws.rotation.y=Math.PI/2; ws.position.set(.0056,.0125,0); g.add(ws); return g; }
export function truck(kind='container', c=C.green, load=C.terra){ const g=new THREE.Group();
  g.add(P(cab(c),.019,0,0)); g.add(P(rb(.05,.003,.012,C.dark,.001),-.004,.003,0));
  let cargo=null; if(kind==='container'){ cargo=rb(.036,.013,.013,0,.0015,ctM(load)); P(cargo,-.008,.006,0); }
  else if(kind==='box'){ cargo=rb(.036,.015,.013,load,.002); P(cargo,-.008,.006,0); }
  else if(kind==='tipper'){ cargo=rb(.03,.011,.014,load,.002); P(cargo,-.006,.006,0); }
  if(cargo) g.add(cargo); wheels(g,[.019,-.012,-.02],.0032,.0066); g.userData.cargo=cargo; return g; }
export function carrier(){ const g=new THREE.Group(); g.add(P(cab(C.green),.03,0,0)); g.add(P(rb(.062,.002,.013,C.dark,.0008),-.004,.004,0));
  const up=P(rb(.056,.0015,.013,C.grey,.0005),-.006,.018,0); g.add(up); for(const x of [-.032,.02]) for(const z of [-.006,.006]) g.add(P(cyl(.0007,.016,C.grey,5),x,.004,z));
  const cars=[]; [[-.022,.006],[.006,.006],[-.022,.0195],[.006,.0195]].forEach(([x,y],i)=>{ const k=car([C.white,C.terra,C.green,C.white][i]); k.scale.setScalar(.82); k.position.set(x,y,0); g.add(k); cars.push(k); });
  wheels(g,[.03,-.012,-.026],.0032,.0066); g.userData.cars=cars; return g; }
function ship(){ const g=new THREE.Group(); const s=new THREE.Shape(); const l=.16,w=.036,b=.03; s.moveTo(-l/2,-w/2); s.lineTo(l/2-b,-w/2); s.quadraticCurveTo(l/2,-w/4,l/2,0); s.quadraticCurveTo(l/2,w/4,l/2-b,w/2); s.lineTo(-l/2,w/2); s.lineTo(-l/2,-w/2);
  const hg=new THREE.ExtrudeGeometry(s,{depth:.014,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2}); hg.rotateX(-Math.PI/2); const hull=sh(new THREE.Mesh(hg,mat(C.green))); g.add(hull);
  const deck=new THREE.Mesh(hg.clone(),mat(C.white)); deck.scale.set(.97,.12,.92); deck.position.y=.014; g.add(deck);
  g.add(P(rb(.022,.026,.03,C.white,.002),-.06,.015,0)); g.add(P(rb(.024,.003,.034,C.white,.001),-.06,.04,0)); g.add(P(cyl(.003,.012,C.terra,10),-.066,.043,0));
  const cols=[C.terra,C.green2,C.white,C.lgreen,C.sand,C.terra]; const boxes=[];
  for(let i=0;i<5;i++) for(let j=0;j<2;j++) for(let k=0;k<2;k++){ const m=rb(.018,.008,.0145,0,.001,ctM(cols[(i+j*2+k)%6])); m.position.set(-.03+i*.02,.016+k*.008,(j-.5)*.016); g.add(m); boxes.push(m); }
  return { g, boxes }; }
function tug(){ return G(rb(.03,.008,.013,C.terra,.003), P(rb(.012,.01,.01,C.white,.002),-.004,.008,0)); }

// ---------- stations ----------
const builders = {
  mine(){ const g=new THREE.Group();
    [ [.075,.012],[.06,.012],[.045,.012],[.03,.01] ].forEach(([r,h],i)=>{ const m=cyl(r,h,i%2?C.earth:C.sand,10,r*.9); m.material=earthM(); m.position.y=i*.012; m.scale.z=.8; g.add(m); }); g.position.x=0;
    const exc=new THREE.Group(); exc.add(rb(.022,.006,.016,C.dark,.002)); const body=new THREE.Group(); body.position.y=.006; exc.add(body);
    body.add(rb(.018,.008,.013,C.terra,.002)); body.add(P(rb(.008,.008,.008,C.terra,.0015),.004,.008,.002));
    const boom=new THREE.Group(); boom.position.set(.007,.007,0); body.add(boom); const b1=rb(.026,.003,.003,C.terra,.001); b1.position.x=.013; boom.add(b1);
    const stick=new THREE.Group(); stick.position.x=.026; boom.add(stick); const s1=rb(.003,.018,.003,C.terra,.001); s1.position.y=-.018; stick.add(s1); const bucket=rb(.008,.006,.008,C.dark,.0015); bucket.position.y=-.022; stick.add(bucket);
    P(exc,-.005,.046,0); g.add(exc);
    const mast=G(cyl(.0012,.1,C.dark,6), P(cyl(.006,.002,C.white,16),0,.1,0)); const beacon=new THREE.Mesh(new THREE.SphereGeometry(.003,10,8),lightM(C.terra)); beacon.position.y=.104; mast.add(beacon); P(mast,.05,0,-.04); g.add(mast);
    const dish=new THREE.Mesh(new THREE.SphereGeometry(.008,16,8,0,Math.PI*2,0,Math.PI/2.4),mat(C.white,{side:THREE.DoubleSide})); dish.rotation.x=Math.PI/1.4; dish.position.set(.05,.088,-.035); g.add(dish);
    [[-.06,-.05,1.2],[.065,.04,1],[-.07,.03,.9],[.03,-.07,1.1]].forEach(([x,z,s],i)=>g.add(P(tree(s,i),x,0,z)));
    return { g, tick(n){ body.rotation.y=Math.sin(n*.6)*.9; boom.rotation.z=.2+Math.sin(n*1.2)*.25; stick.rotation.z=-.3+Math.sin(n*1.2+1)*.35; beacon.material.color.setHex(Math.sin(n*5)>0?C.terra:0xF4D3C4); dish.rotation.z=n*.8; } }; },
  port(){ const g=new THREE.Group();
    g.add(P(rb(.13,.006,.05,0,.002,tmat('quay',()=>new THREE.MeshStandardMaterial({map:skins.concrete(),roughness:.85}))),.0,0,.02));                              // quay
    const crane=new THREE.Group(); const leg=(x,z)=>P(rb(.004,.07,.004,C.green,.001),x,.006,z);
    crane.add(leg(-.015,.04),leg(.015,.04),leg(-.015,.0),leg(.015,.0)); crane.add(P(rb(.034,.006,.046,C.green,.0015),0,.07,.02));
    const boom=P(rb(.006,.005,.12,C.green,.0015),0,.076,-.03); crane.add(boom);
    const trolley=rb(.01,.005,.008,C.dark,.001); crane.add(trolley); const cable=new THREE.Mesh(new THREE.BoxGeometry(.0008,1,.0008),mat(C.dark)); crane.add(cable);
    const spreader=rb(.019,.002,.006,C.dark,.0005); crane.add(spreader); P(crane,-.03,0,-.01); g.add(crane);
    const cols=[C.terra,C.green2,C.white,C.lgreen,C.sand]; for(let i=0;i<4;i++) for(let j=0;j<2;j++) for(let k=0;k<(i%2?2:3);k++) g.add(P(rb(.018,.0075,.0085,0,.0008,ctM(cols[(i+j+k)%5])),.022+j*.02,.006+k*.0075,.008+i*.0095));
    g.add(P(rb(.016,.012,.012,C.white,.002),.05,.006,.035));
    return { g, crane, trolley, cable, spreader, tick(){} }; },
  sup(){ const g=new THREE.Group(); const chim=[];
    [[-.03,-.01,.052,.03],[.032,.0,.044,.026]].forEach(([x,z,w,h])=>{ const f=G(rb(w,h,.045,0,.002,faM(2,4)), P(sawRoof(w,.045,4,.009),0,h,0)); P(f,x,0,z); g.add(f);
      const c=cyl(.003,.03,C.white,10); P(c,x+w/2-.006,h,z-.015); g.add(c); g.add(P(cyl(.0034,.003,C.terra,10),x+w/2-.006,h+.027,z-.015)); chim.push(new THREE.Vector3(x+w/2-.006,h+.032,z-.015)); });
    const fl=G(rb(.008,.006,.006,C.terra,.0015), P(rb(.002,.012,.006,C.dark,.0005),.005,0,0), P(rb(.008,.004,.007,C.sand,.001),.009,.002,0)); g.add(fl);
    [[.06,.05],[-.065,.045],[.0,-.05]].forEach(([x,z],i)=>g.add(P(tree(1,i),x,0,z)));
    const puffs=[]; chim.forEach((p,si)=>{ for(let k=0;k<5;k++){ const s=new THREE.Mesh(new THREE.SphereGeometry(.004,8,6),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false,roughness:1})); g.add(s); puffs.push({s,p,o:k/5+si*.1}); } });
    return { g, tick(n){ puffs.forEach(({s,p,o})=>{ const u=(n*.3+o)%1; s.position.set(p.x+u*.018,p.y+u*.05,p.z); s.scale.setScalar(.7+u*2); s.material.opacity=.55*(1-u); });
      const u=(Math.sin(n*.7)+1)/2; fl.position.set(-.01+u*.03,0,.035); fl.rotation.y=Math.cos(n*.7)>0?0:Math.PI; } }; },
  t1(){ const g=new THREE.Group(); const w=.1,h=.05,d=.06;
    g.add(P(rb(w,.006,d,C.white,.002),0,0,0)); const frame=new THREE.Group(); [[-w/2,-d/2],[w/2,-d/2],[-w/2,d/2],[w/2,d/2]].forEach(([x,z])=>frame.add(P(rb(.004,h,.004,C.white,.001),x*.96,.006,z*.93))); g.add(frame);
    const front=new THREE.Mesh(new THREE.PlaneGeometry(w*.95,h),glassM); front.position.set(0,.006+h/2,d/2*.95); g.add(front);
    const back=P(rb(w,h,.004,0,.001,faM(3,6)),0,.006,-d/2*.93); g.add(back);
    g.add(P(rb(w*1.02,.005,d*1.02,C.green,.0015),0,.006+h,0));
    for(let i=0;i<4;i++){ const p=rb(.018,.0015,.012,0,.0005,solarM()); p.rotation.x=-.3; P(p,-.035+i*.023,.06+.0035,-.008); g.add(p); }
    const boards=[]; for(let r=0;r<2;r++){ g.add(P(rb(.085,.003,.006,C.dark,.001),0,.012+r*.02,.006)); for(let k=0;k<5;k++){ const b=rb(.008,.0015,.005,0x2F8F5A,.0005); b.position.set(0,.015+r*.02,.006); g.add(b); boards.push({b,k,r}); } }
    const leds=[]; for(let r=0;r<2;r++) for(let k=0;k<4;k++){ const l=new THREE.Mesh(new THREE.SphereGeometry(.0012,8,6),lightM(0x3DBE7A)); l.position.set(-.036+k*.024,.02+r*.02,.0);
      g.add(l); leds.push(l); }
    [[.065,.04],[-.065,.035]].forEach(([x,z],i)=>g.add(P(tree(1.1,i),x,0,z)));
    return { g, tick(n){ boards.forEach(({b,k,r})=>{ b.position.x=-.04+(((n*.12*(r?1.3:1))+k/5)%1)*.08; }); leds.forEach((l,i)=>l.visible=((n*4+i)%3)>1); } }; },
  plant(){ const g=new THREE.Group(); const w=.17,h=.05,d=.085;
    const hall=G(rb(w,h,d,0,.002,faM(2,10)), P(sawRoof(w,d,7,.012),0,h,0)); P(hall,0,0,-.03); g.add(hall);
    const cut=new THREE.Mesh(new THREE.PlaneGeometry(w*.8,.026),glassM); cut.position.set(0,.017,d/2-.03+.0006); g.add(cut);
    g.add(P(rb(w*.9,.002,.012,C.dark,.0008),0,.001,.03));                          // line outside
    const robots=[]; [-.05,.0,.05].forEach((x,i)=>{ const r=new THREE.Group(); r.add(cyl(.004,.004,C.terra,12)); const j1=new THREE.Group(); j1.position.y=.004; r.add(j1);
      const a1=new THREE.Group(); j1.add(a1); const u1=rb(.003,.018,.003,C.terra,.001); a1.add(u1); const j2=new THREE.Group(); j2.position.y=.018; a1.add(j2); const u2=rb(.014,.0026,.0026,C.terra,.001); u2.position.x=.007; j2.add(u2);
      const tip=new THREE.Mesh(new THREE.SphereGeometry(.0018,8,6),lightM(0xFFE9A8)); tip.position.set(.014,0,0); j2.add(tip); P(r,x,0,.042); r.rotation.y=Math.PI; g.add(r); robots.push({j1,a1,j2,tip,o:i}); });
    const cars=[]; for(let k=0;k<4;k++){ const c=car([C.white,C.terra,C.green,C.white][k]); c.scale.setScalar(.85); c.position.set(0,.002,.03); g.add(c); cars.push(c); }
    const tw=new THREE.Group(); tw.add(rb(.026,.15,.026,C.lgreen,.003)); const cap=P(rb(.036,.02,.036,C.white,.003),0,.15,0); tw.add(cap);
    const capGlass=new THREE.Mesh(new THREE.BoxGeometry(.037,.012,.037),glassM); capGlass.position.y=.159; tw.add(capGlass); tw.add(P(rb(.04,.004,.04,C.terra,.0015),0,.17,0));
    const beacon=new THREE.Mesh(new THREE.SphereGeometry(.004,12,8),lightM(C.terra)); beacon.position.y=.178; tw.add(beacon); P(tw,.11,0,-.05); g.add(tw);
    [[-.095,.045],[.1,.045]].forEach(([x,z],i)=>g.add(P(tree(1,i+1),x,0,z)));
    return { g, tower:tw, beacon, tick(n){ robots.forEach(({j1,a1,j2,tip,o})=>{ const t=n*1.6+o*1.7; j1.rotation.y=Math.sin(t)*.9; a1.rotation.z=-.2+Math.sin(t*1.3)*.3; j2.rotation.z=-.4+Math.sin(t*1.7)*.4; tip.visible=Math.sin(t*9)>.3; });
      cars.forEach((c,k)=>{ c.position.x=-.08+(((n*.03)+k/4)%1)*.16; }); beacon.scale.setScalar(1+.35*Math.sin(n*5)); } }; },
  log(){ const g=new THREE.Group(); const w=.12,h=.04,d=.07; const wh=G(rb(w,h,d,0,.002,faM(1,6))); P(wh,0,0,-.025); g.add(wh);
    const roof=new THREE.Mesh(new THREE.CylinderGeometry(d/2,d/2,w,24,1,false,0,Math.PI),mat(C.white)); roof.rotation.set(0,0,Math.PI/2); roof.rotation.order='ZXY'; roof.rotation.x=-Math.PI/2; roof.scale.set(1,1,.35); sh(roof); roof.position.set(0,h,-.025); g.add(roof);
    g.add(P(rb(w*.98,.003,.006,C.green,.001),0,h-.006,.011));
    const doors=[]; for(let k=0;k<4;k++){ const dd=rb(.018,.022,.002,C.grey,.0006); dd.position.set(-.042+k*.028,.002,.0105); g.add(dd); doors.push(dd); }
    g.add(P(rb(w,.003,.02,C.grey,.001),0,0,.02));
    for(let k=0;k<5;k++){ const p=rb(.016,.0012,.022,0,.0004,solarM()); p.rotation.x=-.25; P(p,-.045+k*.022,h+.016,-.03); g.add(p); }
    [[-.075,-.03],[.075,.03]].forEach(([x,z],i)=>g.add(P(tree(1.1,i),x,0,z)));
    return { g, doors, tick(n){ doors.forEach((dd,k)=>dd.scale.y=.4+.6*(.5+.5*Math.sin(n*.8+k))); } }; },
  deal(){ const g=new THREE.Group(); const w=.09,h=.035,d=.05;
    g.add(P(rb(w,.004,d,C.white,.0015),0,0,-.015)); g.add(P(rb(w,h,.004,C.white,.001),0,.004,-.015-d/2+.002));
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(w*.96,h),glassM); gl.position.set(0,.004+h/2,-.015+d/2); g.add(gl);
    g.add(P(rb(w*1.08,.005,d*1.1,C.green,.0015),0,.004+h,-.015)); g.add(P(rb(.05,.008,.002,C.green,.0008),0,.03,.012));
    const inside=[]; [-.025,.025].forEach((x,i)=>{ const c=car(i?C.terra:C.white); c.position.set(x,.004,-.015); g.add(c); inside.push(c); });
    const pylon=G(rb(.012,.09,.006,C.green,.002)); const logo=P(rb(.014,.012,.007,C.white,.002),0,.07,0); pylon.add(logo); P(pylon,.06,0,-.03); g.add(pylon);
    const turn=G(cyl(.016,.002,C.grey,24)); const tc=car(C.terra); tc.position.y=.002; turn.add(tc); P(turn,-.06,0,.03); g.add(turn);
    const flags=[]; for(let k=0;k<3;k++){ const f=G(cyl(.0006,.035,C.grey,5)); const cl=new THREE.Mesh(new THREE.PlaneGeometry(.008,.005),mat([C.green,C.terra,C.green][k],{side:THREE.DoubleSide})); cl.position.set(.004,.032,0); f.add(cl); P(f,.03+k*.012,0,.035); g.add(f); flags.push(cl); }
    const lot=[]; for(let k=0;k<4;k++){ const c=car([C.white,C.green,C.terra,C.white][k]); c.position.set(-.03+k*.022,0,.04); c.rotation.y=Math.PI/2; c.visible=false; g.add(c); lot.push(c); }
    return { g, lot, tick(n){ turn.rotation.y=n*.7; flags.forEach((f,k)=>f.rotation.y=Math.sin(n*3+k)*.4); } }; },
};

// ---------- labels ----------
export function label(lines, {w=440, accent=C.green}={}) {
  const pad=22, fs=[24,34,24], lh=[32,44,32], cv=document.createElement('canvas');
  const h = pad*2 + lines.reduce((a,_,i)=>a+lh[Math.min(i,2)],0);
  cv.width=w*2; cv.height=h*2; const x=cv.getContext('2d'); x.scale(2,2); const ac='#'+accent.toString(16).padStart(6,'0');
  x.fillStyle='rgba(251,250,246,.97)'; x.strokeStyle=ac; x.lineWidth=3; x.beginPath(); x.roundRect(2,2,w-4,h-4,14); x.fill(); x.stroke();
  let y=pad; lines.forEach((t,i)=>{ const k=Math.min(i,2); x.font='600 '+fs[k]+'px '+(i===0?'"Geist Mono", ui-monospace, monospace':'"Bricolage Grotesque", system-ui, sans-serif');
    x.fillStyle = i===0 ? ac : '#1D1B16'; x.textBaseline='top'; x.fillText(t,pad,y,w-pad*2); y+=lh[k]; });
  const tex=new THREE.CanvasTexture(cv); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4;
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false})); const sc=0.00032; s.scale.set(w*sc,h*sc,1); s.center.set(0.5,0); s.renderOrder=5; return s;
}

// ---------- routes ----------
function route(xa, xb, za=YARD, zb=YARD){ const dir=Math.sign(xb-xa)||1, r=.025;
  const pts=[[xa,za],[xa,ROADZ-r],[xa+dir*r*.6,ROADZ-.004],[xa+dir*r*1.5,ROADZ],[xb-dir*r*1.5,ROADZ],[xb-dir*r*.6,ROADZ-.004],[xb,ROADZ-r],[xb,zb]];
  return new THREE.CatmullRomCurve3(pts.map(([x,z])=>new THREE.Vector3(x,.0,z)),false,'centripetal'); }
const tmp=new THREE.Vector3(), tmp2=new THREE.Vector3();
function drive(obj, curve, u){ u=Math.max(0,Math.min(1,u)); curve.getPointAt(u,tmp); obj.position.x=tmp.x; obj.position.z=tmp.z; curve.getTangentAt(Math.min(u,.999),tmp2); obj.rotation.y=Math.atan2(-tmp2.z,tmp2.x); }
const e=t=>{t=Math.max(0,Math.min(1,t)); return t*t*(3-2*t);}, seg=(u,a,b)=>e((u-a)/(b-a));

export function buildWorld(){
  const root=new THREE.Group(); const xs=TIERS.map(t=>tx(t.X));
  // plinth
  const base=rb(L+.08,.02,D,C.white,.008); base.position.y=-.02; root.add(base);
  const band=rb(L+.084,.012,D+.004,C.green,.005); band.position.y=-.034; root.add(band);
  const ground=new THREE.Mesh(new THREE.PlaneGeometry(L+.06,D-.02),new THREE.MeshStandardMaterial({map:skins.grass(),roughness:.95})); ground.rotation.x=-Math.PI/2; ground.position.y=.0004; ground.receiveShadow=true; root.add(ground);
  // sea bay behind the port
  const bx0=-L/2-.03, bx1=xs[1]+.09, bz0=-D/2+.006, bz1=-.108;
  const water=new THREE.Mesh(new THREE.PlaneGeometry(bx1-bx0, bz1-bz0, 24, 12), new THREE.MeshStandardMaterial({color:C.water,roughness:.12,metalness:.15,transparent:true,opacity:.93,normalMap:skins.waterN(),normalScale:new THREE.Vector2(.6,.6)}));
  water.rotation.x=-Math.PI/2; water.position.set((bx0+bx1)/2,.0012,(bz0+bz1)/2); water.receiveShadow=true; root.add(water);
  const bay=new THREE.Mesh(new THREE.PlaneGeometry(.11,.06),water.material); bay.rotation.x=-Math.PI/2; bay.position.set(xs[1]-.025,.0012,-.08); root.add(bay);
  const wpos=water.geometry.attributes.position, wbase=wpos.array.slice();
  // road with markings, kerbs, lamps
  root.add(P(new THREE.Mesh(new THREE.BoxGeometry(L+.06,.0016,.034),new THREE.MeshStandardMaterial({map:skins.asphalt(),roughness:.9})),0,.0008,ROADZ)); root.children.at(-1).receiveShadow=true;
  for(let x=-L/2;x<L/2;x+=.026) root.add(P(new THREE.Mesh(new THREE.BoxGeometry(.012,.0005,.0014),lightM(0xF3F0E6)),x,.0019,ROADZ));
  for(const z of [ROADZ-.018,ROADZ+.018]) root.add(P(new THREE.Mesh(new THREE.BoxGeometry(L+.06,.0026,.002),mat(C.white)),0,.0013,z));
  for(let x=-L/2+.04;x<L/2;x+=.08){ root.add(P(lamp(),x,0,ROADZ+.022,Math.PI)); }
  for(let x=-L/2+.02;x<L/2;x+=.055) root.add(P(tree(.85+((x*97)%1+1)%1*.4,Math.round(x*100)),x,0,D/2-.02));
  // stations
  const stations=TIERS.map((t,i)=>{ const b=builders[t.id](); const holder=new THREE.Group(); holder.add(b.g); holder.position.set(xs[i],0,-.04); root.add(holder);
    const ring=new THREE.Mesh(new THREE.RingGeometry(.085,.093,56),new THREE.MeshBasicMaterial({color:t.hot?C.terra:C.green,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
    ring.rotation.x=-Math.PI/2; ring.position.y=.003; holder.add(ring);
    const lab=label([t.kicker,t.outcome],{w:460,accent:t.hot?C.terra:C.green}); lab.position.set(0,.22,0); holder.add(lab);
    const hit=new THREE.Mesh(new THREE.BoxGeometry(.14,.2,.16),new THREE.MeshBasicMaterial({visible:false})); hit.position.y=.08; hit.userData.tier=i; holder.add(hit);
    return { holder, g:b.g, b, ring, lab, hit, t }; });
  // ---- hero journey actors ----
  const S=stations.map(s=>s.b), local=(i,x,z)=>new THREE.Vector3(xs[i]+x,0,-.04+z);
  const hauler=truck('tipper',C.terra,C.earth); root.add(hauler);
  const sh1=ship(); sh1.g.scale.setScalar(.9); root.add(sh1.g); const tugB=tug(); root.add(tugB);
  const portTruck=truck('none',C.green); root.add(portTruck);
  const box=rb(.018,.0075,.0085,0,.0008,ctM(C.terra)); root.add(box);                 // THE container we follow
  const partsTruck=truck('box',C.green,C.white); root.add(partsTruck);
  const elecTruck=truck('box',C.green,C.lgreen); root.add(elecTruck);
  const cc=carrier(); root.add(cc);
  const pin=new THREE.Group(); const pinHead=new THREE.Mesh(new THREE.OctahedronGeometry(.006,0),new THREE.MeshStandardMaterial({color:C.terra,emissive:C.terra,emissiveIntensity:.5})); pinHead.position.y=.03;
  const pinRing=new THREE.Mesh(new THREE.RingGeometry(.012,.015,32),new THREE.MeshBasicMaterial({color:C.terra,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false})); pinRing.rotation.x=-Math.PI/2; pinRing.position.y=.003; pin.add(pinHead,pinRing); root.add(pin);
  const R = { mine:route(xs[0]+.03, xs[1]+.05, .03, .0), sup:route(xs[1]-.03, xs[2]+.0, -.03, YARD), t1:route(xs[2]+.02, xs[3]-.01, YARD, YARD),
              plant:route(xs[3]+.01, xs[4]-.03, YARD, .05), log:route(xs[4]+.04, xs[5]+.0, .05, .055), deal:route(xs[5]+.0, xs[6]-.01, .055, .06) };
  const quay = local(1,-.03,.01);
  function journey(J, now){                           // J in [0,7]: one unit per tier
    const crane=S[1]; let follow=null;
    // 0 · mine: excavator loads the tipper, it drives to the port stockpile
    const u0=Math.max(0,Math.min(1,J)); hauler.visible=true; drive(hauler, R.mine, seg(u0,.25,1)); if(J<1) follow=hauler;
    if(J>=1.6) hauler.visible=false;
    // 1 · port: ship sails in, crane lifts our container onto the port truck
    const u1=Math.max(0,Math.min(1,J-1)); const sx=THREE.MathUtils.lerp(-L/2-.12, xs[1]-.02, seg(u1,0,.4));
    sh1.g.position.set(sx,.001+Math.sin(now*1.8)*.0008,-.14); sh1.g.rotation.z=Math.sin(now*1.2)*.012; tugB.position.set(sx+.09,.001,-.125); tugB.visible=u1<.45;
    const cr=crane, cw=new THREE.Vector3(); const p=(u1-.42)/.43;
    const tz=THREE.MathUtils.lerp(-.09,.02,e((p-.2)/.6)); const drop = p<0 ? .045 : p<.2 ? .045-.03*(p/.2) : p<.8 ? .015 : Math.min(.05,.015+.035*((p-.8)/.2));
    cr.trolley.position.set(0,.072,tz); const sy=.072-drop; cr.spreader.position.set(0,sy,tz); cr.cable.scale.y=Math.max(drop-.002,.001); cr.cable.position.set(0,sy+cr.cable.scale.y/2,tz);
    if(J<1.42){ box.position.set(sx+.004,.023,-.132); box.rotation.set(0,0,0); }
    else if(J<1.85){ cr.spreader.getWorldPosition(cw); root.worldToLocal(cw); box.position.set(cw.x,cw.y-.0085,cw.z); box.rotation.y=Math.PI/2; }
    // port truck waits under the crane, then carries the box to suppliers (2)
    const u2=Math.max(0,Math.min(1,J-2)); if(J<2){ portTruck.position.copy(quay); portTruck.rotation.y=-Math.PI/2; } else drive(portTruck, R.sup, seg(u2,.05,.85));
    if(J>=1.85){ box.position.set(portTruck.position.x - Math.cos(portTruck.rotation.y)*.008, .006, portTruck.position.z + Math.sin(portTruck.rotation.y)*.008); box.rotation.set(0,portTruck.rotation.y,0); }
    if(J>=2.9){ box.position.y=-1; }
    if(J>=1&&J<2) follow = J<1.42? sh1.g : J<1.85 ? box : portTruck; if(J>=2&&J<3) follow=portTruck;
    // 3 · tier-1: parts truck suppliers -> Aumovio
    const u3=Math.max(0,Math.min(1,J-3)); drive(partsTruck, R.t1, seg(u3,.1,.9)); partsTruck.visible=J>=2.6; if(J>=3&&J<4) follow=partsTruck;
    // 4 · plant: electronics truck Aumovio -> plant
    const u4=Math.max(0,Math.min(1,J-4)); drive(elecTruck, R.plant, seg(u4,.1,.85)); elecTruck.visible=J>=3.6; if(J>=4&&J<5) follow=elecTruck;
    // 5 · logistics: car carrier plant -> hub ; 6 · dealers: hub -> showroom, cars roll into the lot
    const u5=Math.max(0,Math.min(1,J-5)), u6=Math.max(0,Math.min(1,J-6));
    if(J<6) drive(cc, R.log, seg(u5,.15,.9)); else drive(cc, R.deal, seg(u6,.05,.6)); cc.visible=J>=4.6;
    const unload=seg(u6,.65,.95); cc.userData.cars.forEach((c,k)=>c.visible = unload < (k+1)/4 || J<6); S[6].lot.forEach((c,k)=>c.visible = J>=6 && unload >= (k+1)/4);
    if(J>=5) follow=cc;
    if(J>=6.98) follow=null;
    pin.visible=!!follow; if(follow){ pin.position.set(follow.position.x, follow===sh1.g?.04:follow===box?box.position.y+.01:.016, follow.position.z); pinHead.rotation.y=now*2; pinHead.position.y=.03+Math.sin(now*4)*.003; pinRing.scale.setScalar(1+.25*Math.sin(now*4)); }
  }
  // ambient traffic (far lane)
  const traffic=[0,1,2,3].map(k=>{ const v=k%2?car([C.white,C.green][k>>1]):truck('box',C.terra,C.white); v.position.set(0,0,ROADZ+.009); v.rotation.y=Math.PI; root.add(v); return {v,o:k/4}; });
  // graph arcs between tiers (data, above the world)
  const arcs=xs.slice(0,-1).map((x,i)=>{ const a=new THREE.Vector3(x,.17,-.04), b=new THREE.Vector3(xs[i+1],.17,-.04), m=a.clone().lerp(b,.5).add(new THREE.Vector3(0,.07,0));
    const cv=new THREE.QuadraticBezierCurve3(a,m,b); const line=new THREE.Mesh(new THREE.TubeGeometry(cv,30,.0012,5),new THREE.MeshBasicMaterial({color:C.green,transparent:true,opacity:0}));
    const dot=new THREE.Mesh(new THREE.SphereGeometry(.0045,10,8),new THREE.MeshBasicMaterial({color:C.green,transparent:true,opacity:0})); root.add(line,dot); return {cv,line,dot}; });
  // alert visuals
  const rings=[0,1,2].map(()=>{ const r=new THREE.Mesh(new THREE.RingGeometry(.03,.036,40),new THREE.MeshBasicMaterial({color:C.terra,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false})); r.position.set(xs[0]+.05,.13,-.08); root.add(r); return r; });
  const p0=new THREE.Vector3(xs[0]+.05,.13,-.08), p2=new THREE.Vector3(xs[4]+.11,.19,-.09), p1=p0.clone().lerp(p2,.5).add(new THREE.Vector3(0,.2,0));
  const arc=new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(p0,p1,p2),80,.0028,6),new THREE.MeshBasicMaterial({color:C.terra,transparent:true,opacity:0})); arc.geometry.setDrawRange(0,0); root.add(arc);
  const stop=new THREE.Group(); const oct=new THREE.Mesh(new THREE.CircleGeometry(.032,8),new THREE.MeshBasicMaterial({color:C.terra,side:THREE.DoubleSide})); oct.rotation.z=Math.PI/8;
  const bar=new THREE.Mesh(new THREE.PlaneGeometry(.036,.009),new THREE.MeshBasicMaterial({color:0xffffff})); bar.position.z=.001; stop.add(oct,bar); stop.position.set(xs[4],.25,0); stop.scale.setScalar(.001); root.add(stop);

  // people in hard hats, working the yards
  function person(vest){ const g=new THREE.Group(); const body=new THREE.Mesh(new THREE.CapsuleGeometry(.0017,.0035,3,8),mat(vest)); body.position.y=.0045; const head=new THREE.Mesh(new THREE.SphereGeometry(.0014,10,8),mat(0xC9956B)); head.position.y=.0088;
    const hat=new THREE.Mesh(new THREE.SphereGeometry(.0016,10,6,0,Math.PI*2,0,Math.PI/2),mat(0xF2C230)); hat.position.y=.0092; [body,head,hat].forEach(m=>{m.castShadow=true;}); g.add(body,head,hat); return g; }
  const workers=[]; xs.forEach((x,i)=>{ for(let k=0;k<2;k++){ const g=person(k?C.terra:C.green2); const z=-.005+k*.012; g.position.z=z; root.add(g); workers.push({g,x0:x-.04+k*.01,x1:x+.03-k*.01,s:.5+k*.25+i*.05,o:i*1.7+k}); } });
  // drifting clouds with soft shadows
  const clouds=[0,1,2].map(i=>{ const c=new THREE.Group(); for(let k=0;k<4;k++){ const p=new THREE.Mesh(new THREE.IcosahedronGeometry(.018+k%2*.008,1),new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.92,flatShading:true})); p.position.set(k*.016-.024,(k%2)*.006,(k%3-1)*.006); p.castShadow=true; c.add(p); }
    c.position.set(0,.34+i*.03,-.1+i*.08); c.userData.x0=i*.45; root.add(c); return c; });

  // ---- the four layers under the world (shown in the layers step) ----
  const LCOL=[0xF3F1E9,C.lgreen,0xF3F1E9,C.lgreen];
  const layers = LAYERS.map(([n,s],i)=>{ const g=new THREE.Group();
    const slab=rb(L+.04,.012,D-.02,0,.004,new THREE.MeshStandardMaterial({color:LCOL[i],roughness:.6,transparent:true,opacity:.96})); g.add(slab);
    const edge=new THREE.Mesh(new THREE.BoxGeometry(L+.044,.0015,.0015),lightM(C.green)); edge.position.set(0,.0125,(D-.02)/2); g.add(edge);
    const bits=[]; for(let k=0;k<16;k++){ let m;
      if(i===0) m=rb(.03,.004,.02,C.white,.0012); else if(i===1) m=rb(.012,.006,.012,C.white,.002);
      else if(i===2) m=new THREE.Mesh(new THREE.SphereGeometry(.004,10,8),mat(C.green)); else m=rb(.024,.004,.012,C.white,.0012);
      m.position.set(-L/2+.05+k*(L-.1)/15,.012,(k%2?-.06:.05)); g.add(m); bits.push(m); }
    if(i===2){ for(let k=0;k<15;k++){ const a=bits[k].position, b=bits[k+1].position; const ln=new THREE.Mesh(new THREE.CylinderGeometry(.0006,.0006,a.distanceTo(b),4),lightM(0x8DB89F)); ln.position.copy(a).add(b).multiplyScalar(.5); ln.lookAt(b); ln.rotateX(Math.PI/2); g.add(ln);} }
    const lab=label([String(i+1).padStart(2,'0')+' · LAYER', n, s],{w:660}); lab.center.set(0,.5); lab.position.set(-L/2+.03,.006,(D-.02)/2+.01); g.add(lab);
    g.userData={lab,bits}; g.visible=false; root.add(g); return g; });
  const roots=xs.map(x=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(.0012,.0012,1,6),new THREE.MeshBasicMaterial({color:C.green,transparent:true,opacity:0})); m.position.set(x,0,.16); root.add(m); return m; });
  const lifts=xs.flatMap(x=>[0,1].map(k=>{ const d=new THREE.Mesh(new THREE.SphereGeometry(.003,8,6),new THREE.MeshBasicMaterial({color:C.green,transparent:true,opacity:0})); d.position.set(x,0,.16); d.userData.o=k*.5; root.add(d); return d; }));
  function showLayers(ly, now, t){ const gap=.012+ly*.05;
    layers.forEach((g,i)=>{ g.visible=ly>.01; g.position.y=-.05-i*gap-ly*.02; g.userData.lab.material.opacity=e((t-1.4-i*.5)/.6); g.userData.lab.visible=ly>.5;
      g.userData.bits.forEach((m,k)=>{ const ph=now*1.6+k*.7+i; if(i===0) m.position.y=.012+Math.max(0,Math.sin(ph))*.005; else if(i===1) m.material=Math.sin(ph*1.3)>.55?mat(C.green):mat(C.white); else if(i===2) m.scale.setScalar(1+.45*Math.sin(ph)); else m.position.x=-L/2+.05+(((now*.04)+k/16)%1)*(L-.1); }); });
    const depth=.05+3*gap+ly*.02+.012; roots.forEach((r,i)=>{ r.scale.y=Math.max(depth,.001); r.position.y=-depth/2; r.material.opacity=ly*(.55+.35*Math.sin(now*4+i)); });
    lifts.forEach(d=>{ const u=((now*.45)+d.userData.o+d.position.x)%1; d.position.y=-depth+u*(depth+.02); d.material.opacity=ly*(1-u*.5); }); }

  function tick(now){
    stations.forEach(s=>s.b.tick(now));
    for(let i=0;i<wpos.count;i++){ const x=wbase[i*3], y=wbase[i*3+1]; wpos.setZ(i, Math.sin(x*90+now*1.5)*.0007+Math.cos(y*70+now*1.1)*.0006); } wpos.needsUpdate=true;
    water.material.normalMap.offset.set(now*.01, now*.006);
    workers.forEach(k=>{ const u=(Math.sin(now*k.s+k.o)+1)/2; k.g.position.x=k.x0+(k.x1-k.x0)*u; k.g.rotation.y=Math.cos(now*k.s+k.o)>0?-Math.PI/2:Math.PI/2; k.g.position.y=Math.abs(Math.sin(now*9+k.o))*.0008; });
    clouds.forEach(c=>{ c.position.x = ((c.userData.x0 + now*.006 + L) % (L+.4)) - L/2 - .2; });
    traffic.forEach(({v,o})=>{ const u=((now*.03)+o)%1; v.position.x=L/2-u*L; });
  }
  return { root, stations, xs, journey, tick, arcs, rings, arc, stop, showLayers };
}
