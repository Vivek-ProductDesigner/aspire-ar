// Live "inside view" panel that floats over the focused tier and shows how it works.
import * as THREE from 'three';
const W=760, H=470, G='#1A5C3A', T='#BD5630', INK='#1D1B16', MID='#8d887c', LG='#DBE9DF', P='#FBFAF6';
const cl=(v)=>Math.max(0,Math.min(1,v)), e=(t)=>{t=cl(t);return t*t*(3-2*t);};

export function makeHolo(){
  const cv=document.createElement('canvas'); cv.width=W*2; cv.height=H*2; const x=cv.getContext('2d'); x.scale(2,2);
  const tex=new THREE.CanvasTexture(cv); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=4;
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,depthTest:false,toneMapped:false}));
  const sc=.00036; sp.scale.set(W*sc,H*sc,1); sp.center.set(.5,0); sp.renderOrder=10;
  let lastKey='', acc=0;
  function frame(kicker, title, hot){
    x.clearRect(0,0,W,H); x.fillStyle='rgba(251,250,246,.97)'; x.strokeStyle=hot?T:G; x.lineWidth=3;
    x.beginPath(); x.roundRect(3,3,W-6,H-26,18); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(W/2-16,H-24); x.lineTo(W/2,H-4); x.lineTo(W/2+16,H-24); x.closePath(); x.fill(); x.stroke();
    x.fillStyle=hot?T:G; x.font='600 20px "Geist Mono",monospace'; x.textBaseline='top'; x.fillText(kicker,28,24);
    x.fillStyle=INK; x.font='600 30px "Bricolage Grotesque",sans-serif'; x.fillText(title,28,52);
  }
  const txt=(s,X,Y,f='500 19px Geist',c=INK,al='left')=>{x.font=f; x.fillStyle=c; x.textAlign=al; x.fillText(s,X,Y); x.textAlign='left';};
  const chip=(s,X,Y,bg=LG,fg=G)=>{x.font='600 17px Geist'; const w=x.measureText(s).width+24; x.fillStyle=bg; x.beginPath(); x.roundRect(X,Y,w,30,15); x.fill(); x.fillStyle=fg; x.fillText(s,X+12,Y+6); return w;};
  const card=(X,Y,w,h,s,c=G,fill='#fff')=>{x.fillStyle=fill; x.strokeStyle=c; x.lineWidth=2; x.beginPath(); x.roundRect(X,Y,w,h,10); x.fill(); x.stroke(); if(s) txt(s,X+12,Y+h/2-10,'600 17px Geist',INK);};
  const tick=(X,Y,c=G)=>{x.strokeStyle=c; x.lineWidth=4; x.beginPath(); x.moveTo(X-8,Y); x.lineTo(X-2,Y+7); x.lineTo(X+10,Y-7); x.stroke();};

  const views = {
    mine(t){ frame('TIER-3 · THE MINE','Hear the mine before the line.');
      const X0=40,Y0=150,w=W-80,h=170; x.strokeStyle='#e3dfd4'; x.lineWidth=1; for(let i=0;i<5;i++){x.beginPath();x.moveTo(X0,Y0+i*h/4);x.lineTo(X0+w,Y0+i*h/4);x.stroke();}
      txt('Tier-3 signals · output, weather, shipments',X0,Y0-30,'500 17px "Geist Mono"',MID);
      const n=Math.floor(e(t/3)*120); x.lineWidth=3.5; x.beginPath();
      for(let i=0;i<=n;i++){ const u=i/120, dip = u>.62? Math.min(1,(u-.62)*6)*.55:0; const y=Y0+h*.35+Math.sin(i*.45)*10+Math.sin(i*.13)*8+dip*h; i?x.lineTo(X0+u*w,y):x.moveTo(X0,y); }
      x.strokeStyle=n>75?T:G; x.stroke();
      if(t>3.2){ const a=e((t-3.2)*2); x.globalAlpha=a; x.fillStyle=T; x.beginPath(); x.arc(X0+.7*w,Y0+h*.75,9,0,7); x.fill(); x.globalAlpha=1;
        card(X0+.42*w,Y0+h+20,w*.58,54,'',T,'#FBEDE7'); txt('DataFlo · slip flagged before the line',X0+.42*w+16,Y0+h+36,'600 19px Geist',T); }
    },
    port(t){ frame('INBOUND · THE PORT','Imports cleared on documents.');
      const docs=['Bill of lading','Invoice','Packing list']; docs.forEach((d,i)=>{ const k=e((t-.3-i*.6)/1.2); const X=40+(1-k)*-20+k*0, Y=150+i*78;
        x.globalAlpha=cl((t-.3-i*.6)*2); card(40+k*0,Y,230,58,d,MID); x.globalAlpha=1;
        const kk=e((t-1.8-i*.4)/1); if(kk>0){ x.strokeStyle=G; x.lineWidth=3; x.setLineDash([6,6]); x.beginPath(); x.moveTo(275,Y+29); x.lineTo(275+kk*175,Y+29-(i-1)*kk*60); x.stroke(); x.setLineDash([]); } });
      const k=e((t-3)/0.8); card(470,190,240,140,'',G,k>0?'#EEF5F0':'#fff'); txt('PO · matched',490,210,'600 24px "Bricolage Grotesque"',G);
      ['Lines','Quantities','Values'].forEach((s,i)=>{ txt(s,520,250+i*26,'500 17px Geist'); if(t>3+i*.3) tick(500,258+i*26); });
      if(t>4.2) chip('DocFlo · cleared on documents',470,350);
    },
    sup(t){ frame('TIER-2 · SUPPLIERS','Every supplier connected.');
      const cx=W/2, cy=265; const N=8; for(let i=0;i<N;i++){ const a=i/N*Math.PI*2-Math.PI/2, r=150, X=cx+Math.cos(a)*r*1.5, Y=cy+Math.sin(a)*r*.7, k=e((t-i*.15)/.6);
        x.globalAlpha=k; x.strokeStyle=LG; x.lineWidth=3; x.beginPath(); x.moveTo(cx,cy); x.lineTo(X,Y); x.stroke();
        const u=((t*.6)+i/N)%1; x.fillStyle=G; x.beginPath(); x.arc(X+(cx-X)*u,Y+(cy-Y)*u,5,0,7); x.fill();
        x.fillStyle='#fff'; x.strokeStyle=G; x.lineWidth=2; x.beginPath(); x.roundRect(X-34,Y-16,68,32,8); x.fill(); x.stroke(); txt('S'+(i+1),X,Y-9,'600 16px "Geist Mono"',G,'center'); x.globalAlpha=1; }
      x.fillStyle=G; x.beginPath(); x.roundRect(cx-95,cy-28,190,56,28); x.fill(); txt('one governed record',cx,cy-11,'600 19px Geist','#fff','center');
      txt('POs · ASNs · stock · on the ⦃param⦄ datalake protocol',cx,H-58,'500 16px "Geist Mono"',MID,'center');
    },
    t1(t){ frame('TIER-1 · AUMOVIO','10 SMT lines planned daily.');
      for(let i=0;i<10;i++){ const Y=135+i*23; txt('SMT '+String(i+1).padStart(2,'0'),40,Y,'500 15px "Geist Mono"',MID);
        x.fillStyle='#F1EFE8'; x.fillRect(130,Y+1,560,15);
        const segs=[[.02,.3],[.34,.62],[.66,.95]]; segs.forEach(([a,b],j)=>{ const k=cl((t*1.1-i*.12-j*.35)); if(k<=0) return; x.fillStyle=j===1?G:'#5E8F6E'; x.fillRect(130+a*560,Y+1,(b-a)*560*k,15); }); }
      const k=e((t-3.6)/.6); if(k>0){ x.globalAlpha=k; chip('Agents draft the plan',40,375); chip('Planner approves ✓',260,375,G,'#fff'); x.globalAlpha=1; }
    },
    plant(t){ frame('THE PLANT · RESILIENCE TOWER','Know which line stops, and why.',true);
      const tiers=['Mine','Port','Suppliers','Aumovio'], lines=['Line A','Line B','Line C','Line D'];
      tiers.forEach((s,i)=>{ card(40,130+i*62,170,44,s,i===0&&t>2?T:G); });
      lines.forEach((s,i)=>{ const bad=i===2&&t>2.6; card(540,130+i*62,180,44,s,bad?T:G,bad?'#FBEDE7':'#fff'); if(bad) txt('STOPS',650,130+i*62+12,'700 15px "Geist Mono"',T); });
      const links=[[0,2],[0,1],[1,0],[2,2],[2,3],[3,1],[3,3],[1,2]]; links.forEach(([a,b],k)=>{ const red=a===0&&b===2&&t>2; const p=e((t-k*.15)/.8); if(!p) return;
        x.strokeStyle=red?T:'#B9CFC0'; x.lineWidth=red?4:2; x.beginPath(); const y1=152+a*62,y2=152+b*62; x.moveTo(212,y1); x.bezierCurveTo(380,y1,380,y2,212+p*326,y1+(y2-y1)*p); x.stroke(); });
      if(t>3.2) chip('why: a tier-3 slip on a shared part',200,395,'#FBEDE7',T);
    },
    log(t){ frame('LOGISTICS · BOSCH','The freight bill writes itself.');
      const pts=[[60,300],[180,210],[320,260],[450,170]]; x.strokeStyle=LG; x.lineWidth=8; x.lineCap='round'; x.beginPath(); pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b)); x.stroke(); x.lineCap='butt';
      pts.forEach(([a,b])=>{ x.fillStyle=G; x.beginPath(); x.arc(a,b,7,0,7); x.fill(); });
      const u=cl(t/3), seg=Math.min(2,Math.floor(u*3)), f=u*3-seg; const [ax,ay]=pts[seg],[bx,by]=pts[seg+1]; x.fillStyle=T; x.fillRect(ax+(bx-ax)*f-11,ay+(by-ay)*f-8,22,16);
      txt('Shipments tracked live',60,350,'500 17px "Geist Mono"',MID);
      card(500,135,215,235,'',G); txt('FREIGHT BILL',516,150,'600 16px "Geist Mono"',G);
      ['Delivery proof','Route · km','Rate','Total'].forEach((s,i)=>{ const k=cl((t-1.2-i*.6)*1.5); x.fillStyle='#E4E1D7'; x.fillRect(516,190+i*42,180,12); x.fillStyle=i===3?G:'#B9CFC0'; x.fillRect(516,190+i*42,180*k,12); txt(s,516,206+i*42,'500 14px Geist',MID); });
      if(t>3.8) chip('DocFlo · no re-keying',500,385);
    },
    deal(t){ frame('DEALERS · MARUTI SUZUKI','Every dealer call, a next action.');
      card(40,140,300,90,'',G); txt('Dealer call',56,152,'600 16px "Geist Mono"',G);
      for(let i=0;i<46;i++){ const h=6+Math.abs(Math.sin(i*.8+t*6))*28*(t<2.5?1:.25); x.fillStyle=G; x.fillRect(56+i*6,200-h/2,3,h); }
      const k=e((t-2)/.8); x.strokeStyle=G; x.lineWidth=3; x.beginPath(); x.moveTo(345,185); x.lineTo(345+k*95,185); x.stroke();
      if(k>0){ x.globalAlpha=k; card(450,130,270,230,'',G,'#EEF5F0'); txt('NEXT ACTION',466,146,'600 16px "Geist Mono"',G);
        ['Captured · on record','Owner assigned','Due date set'].forEach((s,i)=>{ if(t>2.8+i*.4){ tick(478,192+i*40); txt(s,500,182+i*40,'500 18px Geist'); } }); x.globalAlpha=1; }
      if(t>4.2) chip('VoiceFlo',40,260);
    },
    alert(t){ frame('WHEN A TIER SLIPS','Hear the mine before the line.',true);
      const st=['Mine','Port','Suppliers','Aumovio','Plant']; st.forEach((s,i)=>{ const X=50+i*140, red=(i===0&&t>.5)||(i===4&&t>2.4); card(X,200,118,50,s,red?T:G,red?'#FBEDE7':'#fff');
        if(i<4){ const p=cl((t-.6-i*.4)*2.5); x.strokeStyle=T; x.lineWidth=3; x.beginPath(); x.moveTo(X+120,225); x.lineTo(X+120+p*20,225); x.stroke(); } });
      if(t>2.6){ txt('Know which line stops, and why.',W/2,300,'600 24px "Bricolage Grotesque"',T,'center'); }
    },
  };
  return { sprite:sp, base:sp.scale.clone(), update(key, t, dt){ const v=views[key]; sp.visible=!!v; if(!v) return; acc+=dt; if(acc<1/30 && key===lastKey) return; acc=0; lastKey=key; v(t); tex.needsUpdate=true; } };
}
