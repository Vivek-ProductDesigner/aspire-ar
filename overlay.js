import * as THREE from 'three';
// Artwork coordinate helpers (S1 back wall, HTML units 2930 x 2440; target width = 1)
export const H = 2440/2880;
export const P = (x, y, z=0) => new THREE.Vector3(x/2930 - 0.5, (0.5 - y/2440)*H, z);
const G = '#1a5c3a', G2 = '#2f8f5a', INK = '#1d1b16', TER = '#c8582e', PAPER = '#fbfaf6';
const FONT = '"Geist", "Helvetica Neue", Arial, sans-serif';
const MONO = '"Geist Mono", ui-monospace, Menlo, monospace';

function card(lines, opt={}) {
  const pad = 36, s = 2;               // canvas px per mm-ish
  const c = document.createElement('canvas'), x = c.getContext('2d');
  const sizes = lines.map(l => l.size||40);
  x.font = `600 40px ${FONT}`;
  let w = 0;
  lines.forEach(l => { x.font = `${l.weight||600} ${l.size||40}px ${l.mono?MONO:FONT}`; w = Math.max(w, x.measureText(l.text).width); });
  const h = sizes.reduce((a,b)=>a+b*1.25,0);
  c.width = (w + pad*2)*s; c.height = (h + pad*1.6)*s; x.scale(s,s);
  const W = w + pad*2, Hh = h + pad*1.6, r = 22;
  x.fillStyle = opt.bg || 'rgba(255,255,255,0.96)';
  x.beginPath(); x.roundRect(0,0,W,Hh,r); x.fill();
  if (opt.stroke) { x.lineWidth = 4; x.strokeStyle = opt.stroke; x.stroke(); }
  if (opt.accent) { x.fillStyle = opt.accent; x.beginPath(); x.roundRect(0,0,10,Hh,[r,0,0,r]); x.fill(); }
  let y = pad*0.8;
  lines.forEach(l => { const sz = l.size||40; y += sz; x.font = `${l.weight||600} ${sz}px ${l.mono?MONO:FONT}`; x.fillStyle = l.color||INK; x.fillText(l.text, pad, y); y += sz*0.25; });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const worldW = opt.width || 0.11;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(worldW, worldW*Hh/W), new THREE.MeshBasicMaterial({map:tex, transparent:true, depthWrite:false}));
  m.renderOrder = 10; return m;
}
function stopSign() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.translate(128,128); x.fillStyle = TER; x.strokeStyle = '#fff'; x.lineWidth = 12; x.beginPath();
  for (let k=0;k<8;k++){ const a=Math.PI/8+k*Math.PI/4; x.lineTo(110*Math.cos(a),110*Math.sin(a)); }
  x.closePath(); x.fill(); x.stroke(); x.fillStyle='#fff'; x.fillRect(-60,-14,120,28);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.05,0.05), new THREE.MeshBasicMaterial({map:t, transparent:true, depthWrite:false}));
}
const ease = t => t<0?0:t>1?1:1-Math.pow(1-t,3);
const win = (t,a,b) => ease((t-a)/(b-a));

export const STATIONS = [
  [260,  'TIER-3 · THE MINE',            'Hear the mine','before the line.'],
  [670,  'INBOUND · THE PORT',           'Imports cleared','on documents.'],
  [1050, 'TIER-2 · SUPPLIERS',           'Every supplier','connected.'],
  [1410, 'TIER-1 · AUMOVIO',             '10 SMT lines','planned daily.'],
  [1900, 'THE PLANT · RESILIENCE TOWER', 'Know which line','stops, and why.'],
  [2365, 'LOGISTICS · BOSCH',            'The freight bill','writes itself.'],
  [2750, 'DEALERS · MARUTI SUZUKI',      'Every dealer call,','a next action.'],
];
const LAYERS = [
  ['floforward.ai','compiles requirements into the running app','#ffffff'],
  ['ai/studio','governed agents, bounded reasoning, sources on every answer','#e6f1ea'],
  ['Beyond ontology','a knowledge graph discovered from your systems','#f2eee4'],
  ['⦃param⦄ datalake protocol','one governed record across enterprises','#d7ebde'],
];
export const STEPS = [
  [0,  'See every tier. Act before the line stops.'],
  [2,  'One record, from your partners to your plant floor.'],
  [7,  'Every tier of the car, one graph.'],
  [13, 'Hear the mine before the line. Know which line stops, and why.'],
  [18, 'Under every use case: four layers we built.'],
];
export const LOOP = 26;

export function buildOverlay(group) {
  const root = new THREE.Group(); group.add(root);
  const GROUND = 1222;
  // scan sweep
  const sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.012, H), new THREE.MeshBasicMaterial({color:0x2f8f5a, transparent:true, opacity:0.55, depthWrite:false}));
  sweep.position.z = 0.004; root.add(sweep);
  // headline
  const head = card([{text:'See every tier.',size:64,color:INK},{text:'Act before the line stops.',size:64,color:G}],{width:0.36,accent:G});
  head.position.copy(P(1465, 330, 0.05)); head.visible=false;
  // stations: pin + spotlight frame on the printed label
  const LX=[76,476,906,1246,1646,2206,2566], LW=[330,330,320,300,500,300,340];
  const pins = STATIONS.map(([x,k,a,b],i) => {
    const g = new THREE.Group();
    const geo = new THREE.CylinderGeometry(0.0025,0.0025,1,12); geo.rotateX(Math.PI/2); geo.translate(0,0,0.5);
    const stem = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color:0x1a5c3a}));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.008,16,12), new THREE.MeshStandardMaterial({color: i===4?0xc8582e:0x1a5c3a, roughness:.35}));
    g.add(stem,dot); g.position.copy(P(x, 960, 0)); root.add(g);
    const fw=LW[i]/2930, fh=150/2440*H;
    const fill = new THREE.Mesh(new THREE.PlaneGeometry(fw,fh), new THREE.MeshBasicMaterial({color: i===4?0xc8582e:0x2f8f5a, transparent:true, opacity:0, depthWrite:false}));
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(fw,fh)), new THREE.LineBasicMaterial({color: i===4?0xc8582e:0x1a5c3a, transparent:true}));
    const fg = new THREE.Group(); fg.add(fill,frame); fg.position.copy(P(LX[i]+LW[i]/2-10, 690, 0.004)); root.add(fg);
    return {g,stem,dot,fg,fill,frame};
  });
  // flowing part
  const part = new THREE.Mesh(new THREE.BoxGeometry(0.016,0.016,0.016), new THREE.MeshStandardMaterial({color:0xc8582e, roughness:0.4}));
  root.add(part);
  const trail = new THREE.Mesh(new THREE.PlaneGeometry(1,0.004), new THREE.MeshBasicMaterial({color:0xc8582e, transparent:true, opacity:0.8, depthWrite:false}));
  root.add(trail);
  // risk rings at the mine radar
  const rings = [0,1,2].map(()=>{ const r = new THREE.Mesh(new THREE.RingGeometry(0.010,0.013,48), new THREE.MeshBasicMaterial({color:0xc8582e, transparent:true, depthWrite:false})); r.position.copy(P(335, 925, 0.006)); root.add(r); return r; });
  const alertLine = new THREE.Mesh(new THREE.PlaneGeometry(1,0.006), new THREE.MeshBasicMaterial({color:0xc8582e, transparent:true, depthWrite:false})); root.add(alertLine);
  const stop = stopSign(); stop.position.copy(P(1900, 1080, 0.045)); root.add(stop);
  // layers lifting out of the strata bands
  const bands = LAYERS.map(([n,d,col],i) => {
    const y0 = 1250 + i*184, hh = 172;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.96, hh/2440*H), new THREE.MeshBasicMaterial({color:col, transparent:true, opacity:0.92, depthWrite:false}));
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(pl.geometry), new THREE.LineBasicMaterial({color:0x1a5c3a, transparent:true}));
    const lab = card([{text:n,size:46,color:INK},{text:d,size:28,weight:400,color:'#57534a'}],{width:0.2,accent:G});
    lab.position.set(-0.36, 0, 0.004);
    const g = new THREE.Group(); g.add(pl,edge,lab); g.position.copy(P(1465, y0+hh/2, 0)); root.add(g);
    return {g,pl,edge,lab,i};
  });
  const roots = STATIONS.map(([x])=>{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.003, (1986-1222)/2440*H), new THREE.MeshBasicMaterial({color:0x2f8f5a, transparent:true, depthWrite:false})); m.position.copy(P(x,(1222+1986)/2,0.003)); root.add(m); return m; });
  const light = new THREE.DirectionalLight(0xffffff, 2.2); light.position.set(0.3,0.5,1); group.add(light, new THREE.AmbientLight(0xffffff, 1.2));

  return function update(T) {
    const t = T % LOOP;
    const fadeOut = 1 - win(t, LOOP-1.2, LOOP);
    // sweep 0-2s
    sweep.visible = t < 2.2; sweep.position.x = -0.5 + win(t,0,2);
    // headline

    // stations pop 2.0 + i*0.55
    pins.forEach(({g,stem,dot,fg,fill,frame},i) => {
      const k = win(t, 2+i*0.55, 2.6+i*0.55) * fadeOut;
      const zz = 0.045*k; stem.scale.set(1,1,Math.max(zz,0.0001)); dot.position.z = zz; g.visible = k>0.01;
      const pulse = (t>13 && t<17.5 && i===4) ? 0.5+0.5*Math.sin(t*8) : 0;
      const on = win(t, 2+i*0.55, 2.4+i*0.55)*(1-win(t, 3.2+i*0.55, 4.5+i*0.55)) ;
      fill.material.opacity = Math.max(on*0.18, pulse*0.22)*fadeOut; frame.material.opacity = Math.max(on, pulse, k*0.25)*fadeOut;
      fg.visible = (fill.material.opacity+frame.material.opacity)>0.01; fg.position.z = 0.004 + 0.01*Math.max(on,pulse);
    });
    // part 7-12.5s along ground, hop between stations
    const pk = win(t,7,12.5); const xs = STATIONS.map(s=>s[0]);
    const xx = xs[0] + (xs[6]-xs[0])*pk; let hop = 0;
    for (let i=0;i<6;i++){ if (xx>=xs[i] && xx<=xs[i+1]) { const f=(xx-xs[i])/(xs[i+1]-xs[i]); hop = Math.sin(f*Math.PI)*0.03; } }
    const pv = (t>6.8 && t<17) ? 1 : 0;
    part.visible = pv>0 && fadeOut>0.05; part.position.copy(P(xx, 1222, 0.012+hop)); part.rotation.set(t*2,t*3,0);
    const a = P(xs[0],1222,0.008), b = P(xx,1222,0.008);
    trail.visible = part.visible; trail.scale.x = Math.max(b.x-a.x,0.0001); trail.position.set((a.x+b.x)/2, a.y, 0.008);
    // risk 13-17
    rings.forEach((r,j)=>{ const ph = ((t-13)-j*0.4); const on = t>13 && t<16.5 && ph>0; const s = 1 + (ph%1.2)*3.2; r.visible = on; r.scale.setScalar(s); r.material.opacity = on ? Math.max(0,1-(ph%1.2)/1.2) : 0; });
    const ak = win(t,14,15.5); const a1 = P(335,925,0.01), a2 = P(1900,1080,0.01);
    alertLine.visible = t>14 && t<17.5 && fadeOut>0.05; const ax = a1.x+(a2.x-a1.x)*ak, ay = a1.y+(a2.y-a1.y)*ak;
    const len = Math.hypot(ax-a1.x, ay-a1.y); alertLine.scale.x = Math.max(len,0.0001); alertLine.position.set((a1.x+ax)/2,(a1.y+ay)/2,0.01); alertLine.rotation.z = Math.atan2(ay-a1.y, ax-a1.x);
    const sk = win(t,15.3,15.9)*(1-win(t,17.2,17.8)); stop.visible = sk>0.01; stop.scale.setScalar(0.3+0.7*sk); stop.material.opacity = sk; stop.rotation.z = Math.sin(t*3)*0.05;
    // layers 18-22 rise forward one by one
    bands.forEach(({g,pl,edge,lab,i}) => {
      const k = win(t, 18+i*0.6, 19+i*0.6) * fadeOut;
      g.visible = k>0.01; g.position.z = k*(0.012 + (3-i)*0.012);
      pl.material.opacity = 0.92*k; edge.material.opacity = k; lab.material.opacity = k; lab.position.z = 0.004+0.02*k;
    });
    roots.forEach((m,i)=>{ const k = win(t,20.5+i*0.12,21.2+i*0.12)*fadeOut; m.visible = k>0.01; m.material.opacity = 0.9*k; m.position.z = 0.003 + 0.06*k; });
  };
}
