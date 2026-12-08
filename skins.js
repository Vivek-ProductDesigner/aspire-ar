// Procedural textures ("skins") drawn once on canvas: asphalt, grass, concrete, ribbed containers, facades, solar, water.
import * as THREE from 'three';
const cache = {};
function tex(key, w, h, draw, repeat=[1,1]){
  if (cache[key]) return cache[key];
  const cv=document.createElement('canvas'); cv.width=w; cv.height=h; const x=cv.getContext('2d'); draw(x,w,h);
  const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy=8; return cache[key]=t;
}
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
function noise(x,w,h,base,spread,n=6000,size=2){ x.fillStyle=base; x.fillRect(0,0,w,h); for(let i=0;i<n;i++){ const v=Math.floor((rnd()-.5)*spread); x.fillStyle=`rgba(${v>0?255:0},${v>0?255:0},${v>0?255:0},${Math.abs(v)/255})`; x.fillRect(rnd()*w,rnd()*h,size*rnd()+.5,size*rnd()+.5); } }

export const skins = {
  asphalt: () => tex('asphalt',512,64,(x,w,h)=>{ noise(x,w,h,'#55544f',70,9000,2); x.fillStyle='rgba(0,0,0,.12)'; for(let i=0;i<6;i++){ x.fillRect(rnd()*w,0,2+rnd()*30,h); } },[6,1]),
  grass: () => tex('grass',256,256,(x,w,h)=>{ noise(x,w,h,'#E7ECE0',26,7000,3); for(let i=0;i<60;i++){ x.fillStyle=`rgba(94,143,110,${.04+rnd()*.06})`; x.beginPath(); x.arc(rnd()*w,rnd()*h,6+rnd()*22,0,7); x.fill(); } },[8,3]),
  concrete: () => tex('concrete',256,256,(x,w,h)=>{ noise(x,w,h,'#C9C6BC',40,6000,2); x.strokeStyle='rgba(0,0,0,.12)'; x.lineWidth=2; for(let i=0;i<=4;i++){ x.beginPath(); x.moveTo(i*w/4,0); x.lineTo(i*w/4,h); x.stroke(); x.beginPath(); x.moveTo(0,i*h/4); x.lineTo(w,i*h/4); x.stroke(); } },[2,1]),
  container: (hex) => tex('ct'+hex,256,128,(x,w,h)=>{ x.fillStyle=hex; x.fillRect(0,0,w,h); for(let i=0;i<w;i+=8){ x.fillStyle='rgba(0,0,0,.16)'; x.fillRect(i,0,3,h); x.fillStyle='rgba(255,255,255,.14)'; x.fillRect(i+4,0,2,h); }
      x.fillStyle='rgba(0,0,0,.25)'; x.fillRect(0,0,w,5); x.fillRect(0,h-5,w,5); x.fillRect(0,0,5,h); x.fillRect(w-5,0,5,h); }),
  facade: (rows=3, cols=8) => tex('fa'+rows+'x'+cols,512,256,(x,w,h)=>{ x.fillStyle='#FBFAF6'; x.fillRect(0,0,w,h); noise(x,w,h,'rgba(0,0,0,0)',14,1500,2);
      const gw=w/cols, gh=h/rows; for(let r=0;r<rows;r++) for(let c=0;c<cols;c++){ x.fillStyle='#9FC3B8'; x.fillRect(c*gw+gw*.18,r*gh+gh*.25,gw*.64,gh*.45); x.fillStyle='rgba(255,255,255,.45)'; x.fillRect(c*gw+gw*.18,r*gh+gh*.25,gw*.64*.35,gh*.45); x.fillStyle='rgba(0,0,0,.08)'; x.fillRect(c*gw+gw*.18,r*gh+gh*.7,gw*.64,3); }
      x.fillStyle='#1A5C3A'; x.fillRect(0,h-10,w,10); }),
  solar: () => tex('solar',128,128,(x,w,h)=>{ x.fillStyle='#22385A'; x.fillRect(0,0,w,h); x.strokeStyle='rgba(180,200,230,.5)'; x.lineWidth=1.5; for(let i=0;i<=w;i+=16){ x.beginPath(); x.moveTo(i,0); x.lineTo(i,h); x.stroke(); x.beginPath(); x.moveTo(0,i); x.lineTo(w,i); x.stroke(); }
      const g=x.createLinearGradient(0,0,w,h); g.addColorStop(0,'rgba(255,255,255,.25)'); g.addColorStop(.5,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,w,h); }),
  waterN: () => { const t=tex('waterN',256,256,(x,w,h)=>{ x.fillStyle='rgb(128,128,255)'; x.fillRect(0,0,w,h); for(let i=0;i<500;i++){ const r=4+rnd()*14; const g=x.createRadialGradient(0,0,0,0,0,r); g.addColorStop(0,`rgb(${110+rnd()*40},${110+rnd()*40},255)`); g.addColorStop(1,'rgba(128,128,255,0)'); x.save(); x.translate(rnd()*w,rnd()*h); x.scale(1.8,.7); x.fillStyle=g; x.fillRect(-r,-r,2*r,2*r); x.restore(); } },[6,3]); t.colorSpace=THREE.NoColorSpace; return t; },
  roofMetal: () => tex('roofm',128,128,(x,w,h)=>{ x.fillStyle='#F2F1EC'; x.fillRect(0,0,w,h); for(let i=0;i<w;i+=6){ x.fillStyle='rgba(0,0,0,.07)'; x.fillRect(i,0,2,h); } },[3,3]),
  earth: () => tex('earth',256,256,(x,w,h)=>{ noise(x,w,h,'#D8C7A2',50,9000,3); for(let i=0;i<14;i++){ x.fillStyle='rgba(120,90,50,.10)'; x.fillRect(0,i*h/14,w,3); } },[2,2]),
};
