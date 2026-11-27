'use strict';
(() => {
  const {tau,clamp}=Wake;
  const ink='#193e45',cream='#f8e8bc',brass='#d5af68';
  function path(ctx,points,fill,stroke,width=1) {
    ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function circle(c,x,y,r,fill,stroke,width=1) {
    c.beginPath();c.arc(x,y,r,0,tau);if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
  }
  function whaleInk(c,x,y,w,col) {
    c.save();c.translate(x,y);c.scale(w/100,w/100);c.fillStyle=col;
    c.beginPath();c.moveTo(-33,-1);c.bezierCurveTo(-12,-4,0,-15,24,-14);
    c.bezierCurveTo(48,-13,53,-6,48,1);c.bezierCurveTo(42,10,23,14,6,13);
    c.lineTo(-6,23);c.quadraticCurveTo(-8,17,-5,11);c.quadraticCurveTo(-17,8,-34,3);
    c.quadraticCurveTo(-48,7,-55,4);c.quadraticCurveTo(-44,-1,-42,-3);
    c.quadraticCurveTo(-49,-9,-49,-15);c.quadraticCurveTo(-40,-10,-33,-1);c.fill();c.restore();
  }
  function emblem(canvas) {
    const c=canvas.getContext('2d');c.clearRect(0,0,116,90);c.save();
    for(const s of [-1,1]) for(let i=0;i<3;i++) {
      path(c,[[58+s*20,29+i*10],[58+s*(55-i*7),22+i*11],[58+s*(48-i*8),30+i*11],[58+s*21,36+i*9]],cream);
    }
    circle(c,58,45,32,ink,cream,3);circle(c,58,45,26,null,brass,1.6);
    whaleInk(c,57,45,47,cream);
    path(c,[[54,24],[58,19],[62,24],[58,22]],brass);c.restore();
  }
  function stamp(canvas,route,delivered=false) {
    const ctx=canvas.getContext('2d'),w=196,h=176;
    ctx.clearRect(0,0,canvas.width,canvas.height);ctx.save();ctx.scale(canvas.width/w,canvas.height/h);
    const i=route.palette,strokes=['#377877','#a35742','#45627b'],shade=strokes[i];
    ctx.fillStyle=shade;ctx.fillRect(3,3,190,170);
    ctx.globalCompositeOperation='destination-out';
    for(let x=8;x<196;x+=13){circle(ctx,x,3,3.4,'#000');circle(ctx,x,173,3.4,'#000');}
    for(let y=8;y<176;y+=13){circle(ctx,3,y,3.4,'#000');circle(ctx,193,y,3.4,'#000');}
    ctx.globalCompositeOperation='source-over';ctx.strokeStyle=cream;ctx.lineWidth=2;ctx.strokeRect(11,11,174,154);
    ctx.fillStyle=cream;ctx.fillRect(17,18,162,110);
    ctx.fillStyle=['#c7ceb0','#ecc397','#8aa6a7'][i];ctx.fillRect(20,21,156,104);
    circle(ctx,132,53,22,['#fae6ae','#f6e29e','#f6e7bc'][i]);
    for(let n=0;n<6;n++) {ctx.fillStyle=n%2?'#ecddaf88':'#fff0c280';ctx.fillRect(20+(n*31)%43,31+n*10,44+(n*19)%61,1.8);}
    path(ctx,[[20,108],[38,93],[54,102],[72,83],[96,99],[123,77],[143,96],[163,86],[176,92],[176,125],[20,125]],shade);
    for(let n=0;n<5;n++){ctx.fillStyle=cream;ctx.fillRect(24+(n*11)%35,109+n*3,42+n*10,1.2);}
    if(i===1) {
      path(ctx,[[70,86],[123,83],[115,93],[79,95]],ink);
      path(ctx,[[88,81],[92,68],[104,68],[107,83]],ink);ctx.fillStyle=ink;ctx.fillRect(98,55,2,14);
      path(ctx,[[100,55],[113,58],[100,61]],shade);
    } else whaleInk(ctx,i===0?82:91,68,i===0?96:91,ink);
    ctx.fillStyle=cream;ctx.font='bold 18px sans-serif';ctx.textAlign='left';ctx.fillText('W • P',18,151);
    ctx.textAlign='right';ctx.font='bold 22px sans-serif';ctx.fillText(route.id,176,152);
    if(delivered){ctx.save();ctx.translate(128,112);ctx.rotate(-.22);circle(ctx,0,0,26,null,'#b04531',3);circle(ctx,0,0,21,null,'#b04531',1.2);path(ctx,[[-10,0],[-3,8],[11,-10]],null,'#b04531',4);ctx.restore();}
    ctx.restore();
  }
  function tick(c,cx,cy,r1,r2,a,color,width) {
    c.beginPath();c.moveTo(cx+r1*Math.cos(a),cy+r1*Math.sin(a));c.lineTo(cx+r2*Math.cos(a),cy+r2*Math.sin(a));
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function gauge(c,value,max) {
    const ctx=c.getContext('2d'),cx=90,cy=88;ctx.clearRect(0,0,180,112);
    ctx.beginPath();ctx.arc(cx,cy,77,Math.PI*1.055,Math.PI*1.945);ctx.strokeStyle='#c3af82';ctx.lineWidth=2;ctx.stroke();
    for(let i=0;i<=26;i++) {
      const a=Math.PI*(1.055+.89*i/26);
      tick(ctx,cx,cy,i%5?69:62,74,a,i<4?'#e29b72':'#e7d4a8',i%5?1.4:2.7);
    }
    const a=Math.PI*(1.055+.89*clamp(value/max,0,1));
    tick(ctx,cx,cy,47,77,a,'#f5b45e',3.9);
  }
  const cardinal=['N','NE','E','SE','S','SW','W','NW'];
  function compass(canvas,degrees) {
    const c=canvas.getContext('2d'),cx=280;
    c.clearRect(0,0,560,82);
    const grad=c.createLinearGradient(0,0,560,0);grad.addColorStop(0,'#15373b00');grad.addColorStop(.16,'#15373ba8');grad.addColorStop(.84,'#15373ba8');grad.addColorStop(1,'#15373b00');
    c.fillStyle=grad;c.fillRect(0,6,560,60);c.textAlign='center';c.fillStyle=cream;c.strokeStyle=cream;
    for(let d=Math.floor((degrees-55)/5)*5;d<degrees+55;d+=5) {
      const x=cx+(d-degrees)*5.14;const norm=(d%360+360)%360;
      const major=norm%15===0;
      c.fillRect(x,major?40:48,major?2:1.5,major?15:7);
      if(major){c.font=norm%45?'600 15px sans-serif':'bold 21px sans-serif';c.fillText(norm%45?String(norm):cardinal[(norm/45)%8],x,34);}
    }
    path(c,[[cx-6,63],[cx,54],[cx+6,63]],'#ffd58e');
  }
  function chart(canvas,flight,coast,whales) {
    const ctx=canvas.getContext('2d'),cx=128,cy=128,r=116,zoom=.206;
    const map=(x,z)=>[cx+(x-flight.x)*zoom,cy+(z-flight.z)*zoom];
    ctx.clearRect(0,0,256,256);circle(ctx,cx,cy,124,'#183b43',brass,3);
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,tau);ctx.clip();ctx.fillStyle='#e2d8ae';ctx.fillRect(6,6,244,244);
    for(let k=-5;k<=5;k++) {
      const step=170*zoom;
      const x=cx+k*step-((flight.x*zoom)%step),y=cy+k*step-((flight.z*zoom)%step);
      ctx.strokeStyle='#839b894f';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,256);ctx.moveTo(0,y);ctx.lineTo(256,y);ctx.stroke();
    }
    for(const land of coast.islands) {
      if(Math.abs(land.x-flight.x)>790||Math.abs(land.z-flight.z)>790)continue;
      path(ctx,land.shore.map(v=>map(v[0],v[2])),'#82927a','#586e62',1.3);
      path(ctx,land.top.map(v=>map(v[0],v[2])),'#b5ad84');
    }
    const quay=flight.route.stops.at(-1);
    const lane=[[quay.x-quay.width*.5,quay.z+quay.length*.5],[quay.x+quay.width*.5,quay.z+quay.length*.5],
      [quay.x+quay.width*.5,quay.z-quay.length*.5],[quay.x-quay.width*.5,quay.z-quay.length*.5]];
    path(ctx,lane.map(v=>map(...v)),'#9ab49b','#43796f',1.7);
    const [tx,ty]=map(flight.target.x,flight.target.z);
    ctx.strokeStyle='#975641';ctx.lineWidth=2.5;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(tx,ty);ctx.stroke();ctx.setLineDash([]);
    const d=Math.hypot(tx-cx,ty-cy),f=Math.min(1,93/Math.max(1,d));
    circle(ctx,cx+(tx-cx)*f,cy+(ty-cy)*f,6,'#edc980','#934733',2.7);
    for(const w of whales.herd){const p=w.group.position,pt=map(p.x,p.z);whaleInk(ctx,pt[0],pt[1],16,'#407477');}
    ctx.translate(cx,cy);ctx.rotate(flight.heading);
    path(ctx,[[0,-13],[3,-3],[12,4],[12,7],[2,4],[1,10],[4,12],[-4,12],[-1,10],[-2,4],[-12,7],[-12,4],[-3,-3]],'#b24b39','#f3ddac',1.5);
    ctx.restore();circle(ctx,cx,cy,r,null,'#edcf90',2);
    for(let i=0;i<48;i++) tick(ctx,cx,cy,119,i%4===0?111:116,i*tau/48,i%4===0?'#25454a':'#b6a273',i%4===0?2.5:1.2);
    ctx.font='bold 18px sans-serif';ctx.textAlign='center';ctx.fillStyle=ink;ctx.fillText('N',cx,35);
  }
  function brassDial(c,x,y,r) {
    circle(c,x,y+2,r+3,'#12282b');
    const bevel=c.createLinearGradient(x-r,y-r,x+r,y+r);
    bevel.addColorStop(0,'#f7dfab');bevel.addColorStop(.29,'#b08e52');
    bevel.addColorStop(.55,'#6a593f');bevel.addColorStop(.83,'#dab67a');bevel.addColorStop(1,'#816d4f');
    circle(c,x,y,r,bevel,'#122c30',1.6);circle(c,x,y,r*.91,'#183237','#ead39a',1.1);
    const face=c.createRadialGradient(x-r*.25,y-r*.4,0,x,y,r*.92);
    face.addColorStop(0,'#334e4b');face.addColorStop(.74,'#233e3d');face.addColorStop(1,'#172d30');
    circle(c,x,y,r*.865,face);
  }
  function flightDial(c,x,y,r,value,limit,label,unit) {
    brassDial(c,x,y,r);
    for(let i=0;i<=40;i++){
      const a=Math.PI*(.76+1.48*i/40),major=i%8===0;
      tick(c,x,y,r*(major?.66:.75),r*.83,a,major?'#f6e4b7':'#b8b69c',major?1.7:.85);
      if(major){
        c.fillStyle='#e9d7ad';c.textAlign='center';c.font='600 '+Math.round(r*.16)+'px sans-serif';
        c.fillText(String(Math.round(limit*i/40)),x+Math.cos(a)*r*.56,y+Math.sin(a)*r*.56+r*.055);
      }
    }
    const angle=Math.PI*(.76+1.48*Wake.clamp(value/limit,0,1));
    tick(c,x,y,-r*.13,r*.69,angle,'#f9bf72',2.5);circle(c,x,y,r*.065,'#c79953','#1c3333',1);
    c.textAlign='center';c.fillStyle='#e7d3a4';c.font='700 '+Math.max(9,r*.20)+'px Barlow, sans-serif';
    c.fillText(label,x,y+r*.36);
    c.fillStyle='#101f24';c.fillRect(x-r*.44,y+r*.43,r*.88,r*.30);
    c.fillStyle='#ffe1a2';c.font='700 '+Math.max(10,r*.25)+'px Barlow, sans-serif';
    c.fillText(Math.round(value)+' '+unit,x,y+r*.666);
  }
  function cockpit(canvas,f) {
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const dpr=Math.min(2,devicePixelRatio||1);
    if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    const c=canvas.getContext('2d'),cx=w*.5,cy=h*.701,r=Math.min(h*.267,w*.098);
    c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
    const panel=c.createLinearGradient(0,h*.26,0,h);
    panel.addColorStop(0,'#688073');panel.addColorStop(.10,'#3d5a54');panel.addColorStop(.72,'#2d4646');panel.addColorStop(1,'#21393b');
    function skin(shift,paint,edge,width) {
      c.beginPath();c.moveTo(-5,h*.06+shift);
      c.bezierCurveTo(w*.12,h*.54+shift,w*.18,h*.54+shift,w*.29,h*.43+shift);
      c.bezierCurveTo(w*.40,h*.27+shift,w*.42,h*.24+shift,cx,h*.24+shift);
      c.bezierCurveTo(w*.58,h*.24+shift,w*.60,h*.27+shift,w*.71,h*.43+shift);
      c.bezierCurveTo(w*.82,h*.54+shift,w*.88,h*.54+shift,w+5,h*.06+shift);
      c.lineTo(w+5,h+10);c.lineTo(-5,h+10);c.closePath();c.fillStyle=paint;c.fill();
      c.lineWidth=width;c.strokeStyle=edge;c.stroke();
    }
    skin(0,'#5f4739','#b79a6e',4);skin(7,panel,'#9c7954',2.4);
    const horizonX=cx,horizonY=cy,rad=r*.87;
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const x=cx+side*w*(.205+i*.064),y=h*(.43+.15*Math.sin(i*.93))+11;
      circle(c,x,y,2.5,'#c5a773','#243332',.85);tick(c,x,y,0,1.9,-.7,'#745c42',.9);
    }
    brassDial(c,horizonX,horizonY,r);
    c.save();c.beginPath();c.arc(cx,cy,rad*.91,0,tau);c.clip();c.translate(cx,cy);c.rotate(-f.bank);
    const lift=clamp(f.pitch*r*1.5,-r*.58,r*.58);
    c.fillStyle='#749d9d';c.fillRect(-r*2,-r*2,r*4,r*2+lift);
    c.fillStyle='#987053';c.fillRect(-r*2,lift,r*4,r*2);
    c.fillStyle='#f0d3a8';c.fillRect(-r*2,lift-1,r*4,2);
    for(const n of [-2,-1,1,2]){
      const len=n%2?8:14;c.fillRect(-len,lift+n*r*.19,len*2,1);
    }
    c.restore();
    c.strokeStyle='#ffdb97';c.lineWidth=2.7;c.beginPath();c.moveTo(cx-r*.59,cy);c.lineTo(cx-r*.20,cy);
    c.lineTo(cx,cy+r*.11);c.lineTo(cx+r*.20,cy);c.lineTo(cx+r*.59,cy);c.stroke();
    path(c,[[cx-4,cy-r*.81],[cx,cy-r*.68],[cx+4,cy-r*.81]],cream);
    flightDial(c,cx-r*2.23,cy,r,f.speed*1.94384,120,'AIRSPEED','KT');
    flightDial(c,cx+r*2.23,cy,r,f.y,300,'ALTITUDE','M');
    if(w>800){
      const rx=cx-r*4.4,ry=cy+r*.04,ww=r*1.55;
      c.fillStyle='#263b3b';c.fillRect(rx-ww/2,ry-r*.45,ww,r*.98);
      c.strokeStyle='#a9966a';c.lineWidth=1;c.strokeRect(rx-ww/2,ry-r*.45,ww,r*.98);
      const wax=c.createLinearGradient(0,ry-r*.24,0,ry+r*.12);
      wax.addColorStop(0,'#70563d');wax.addColorStop(.35,'#d2a96b');wax.addColorStop(.65,'#ad8350');wax.addColorStop(1,'#614d39');
      c.fillStyle=wax;c.fillRect(rx-ww*.39,ry-r*.27,ww*.78,r*.4);
      c.strokeStyle='#8d6d42';for(let j=0;j<19;j++){
        const x=rx-ww*.37+j*ww*.039;c.beginPath();c.moveTo(x+1,ry-r*.25);c.lineTo(x-1,ry+r*.09);c.stroke();
      }
      const play=f.stop.kind==='song'?f.recorded/f.stop.seconds:0;
      tick(c,rx-ww*.35+play*ww*.7,ry-r*.32,0,r*.22,1.15,'#f5dfad',2);
      c.fillStyle='#edd3a0';c.textAlign='center';c.font='700 '+Math.max(9,r*.19)+'px Barlow, sans-serif';c.fillText('WAX RECORDER',rx,ry+r*.36);
    }
  }
  Wake.art={emblem,stamp,gauge,compass,chart,cockpit,cardinal};
})();
