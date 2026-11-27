'use strict';
class PilotControls {
  constructor(canvas,station) {
    this.keys=new Set();this.canvas=canvas;this.pointer=null;this.drag=null;this.mouseTurn=0;this.mouseClimb=0;this.right=false;
    const flyKeys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','KeyQ','KeyE','Space'];
    window.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return;
      const flying=station.mode==='flying',manual=station.ui.dialog==='manual';
      if(e.code==='Escape'){
        e.preventDefault();if(e.repeat)return;
        if(manual)station.closeManual();else if(flying||station.mode==='paused')station.pause();return;
      }
      if(!e.repeat && (e.key==='?' || e.code==='F1')){e.preventDefault();if(!manual)station.manual();else station.closeManual();return;}
      if(!e.repeat&&e.code==='KeyM'){station.radio.toggle();station.ui.labels();return;}
      if(station.ui.dialog)return;
      if(station.mode==='desk'&&e.code==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();station.launch();return;}
      if(!flying)return;
      if(flyKeys.includes(e.code)){e.preventDefault();this.keys.add(e.code);}
      if(e.repeat)return;
      if(e.code==='KeyF'){e.preventDefault();station.flaps();}
      if(e.code==='KeyV'){e.preventDefault();station.view();}
      if(e.code==='KeyP'){e.preventDefault();station.pause();}
    });
    window.addEventListener('keyup',e=>{this.keys.delete(e.code);});
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('pointerdown',e=>{
      if(station.mode!=='flying')return;
      if(e.button===0){this.drag={x:e.clientX,y:e.clientY};this.pointer=e.pointerId;canvas.setPointerCapture(e.pointerId);}
      if(e.button===2)this.right=true;
    });
    canvas.addEventListener('pointermove',e=>{
      if(!this.drag)return;
      const length=Math.max(85,Math.min(innerHeight,innerWidth)*.19);
      this.mouseTurn=Wake.clamp((e.clientX-this.drag.x)/length,-1,1);
      this.mouseClimb=Wake.clamp((this.drag.y-e.clientY)/length,-1,1);
    });
    const release=e=>{
      if(e.type==='pointercancel'||e.button===0){this.pointer=null;this.drag=null;this.mouseTurn=0;this.mouseClimb=0;}
      if(e.type==='pointercancel'||e.button===2)this.right=false;
    };
    window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
    canvas.addEventListener('wheel',e=>{
      if(station.mode!=='flying')return;e.preventDefault();
      station.flight.throttle=Wake.clamp(station.flight.throttle-Math.sign(e.deltaY)*.045,0,1);
    },{passive:false});
    window.addEventListener('blur',()=>{this.clear();if(station.mode==='flying')station.pause();});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&station.mode==='flying')station.pause();});
  }
  clear() {
    this.keys.clear();
    if(this.pointer!==null&&this.canvas.hasPointerCapture(this.pointer))this.canvas.releasePointerCapture(this.pointer);
    this.pointer=null;this.drag=null;this.right=false;this.mouseTurn=0;this.mouseClimb=0;
  }
  read() {
    const at=(a,b)=>this.keys.has(a)||this.keys.has(b)?1:0;
    return {turn:Wake.clamp(at('KeyD','ArrowRight')-at('KeyA','ArrowLeft')+this.mouseTurn,-1,1),
      climb:Wake.clamp(at('KeyW','ArrowUp')-at('KeyS','ArrowDown')+this.mouseClimb,-1,1),
      thrust:at('KeyE')-at('KeyQ'),call:this.keys.has('Space')||this.right};
  }
}
class AirMailStation {
  constructor() {
    const canvas=document.getElementById('world');
    this.renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',alpha:false});
    this.renderer.outputColorSpace=THREE.SRGBColorSpace;
    this.scene=new THREE.Scene();this.camera=new THREE.PerspectiveCamera(48,1,.12,11200);
    this.sea=new Wake.SeaSky(this.scene);this.coast=new Wake.Archipelago(this.scene);
    this.whales=new Wake.Skywhales(this.scene);this.plane=new Wake.Postplane(this.scene);
    this.marks=new Wake.Waymarks(this.scene);this.tides=new Wake.TideMarks(this.scene);this.radio=new Wake.Radio();
    this.flight=new Wake.MailFlight((kind,data)=>this.event(kind,data));
    this.ui=new Wake.Dispatch(this);this.controls=new PilotControls(canvas,this);
    this.clock=0;this.accum=0;this.lastFrame=0;this.mode='desk';this.inside=false;
    this.quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.viewHeading=0;this.perch=new THREE.Vector3();this.aim=new THREE.Vector3();
    this.resize=()=>{
      const w=canvas.clientWidth,h=canvas.clientHeight;
      this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,2100/Math.max(1,w)));
      this.renderer.setSize(w,h,false);this.camera.aspect=w/Math.max(1,h);this.camera.updateProjectionMatrix();
    };
    this.resize();window.addEventListener('resize',this.resize);
    this.ui.labels();this.select(0);this.loop=this.loop.bind(this);requestAnimationFrame(this.loop);
  }
  select(index) {
    this.index=(index+Wake.routes.length)%Wake.routes.length;this.route=Wake.routes[this.index];
    this.sea.setRoute(this.route);this.coast.setRoute(this.route);this.whales.setRoute(this.route);this.plane.setRoute(this.route);
    this.marks.setRoute(this.route,this.coast);this.tides.setRoute(this.route,this.coast);this.flight.dispatch(this.route);this.flight.locate(this.whales);
    this.clock=0;this.cameraSnap=true;this.ui.showRoute();this.ui.setMode('desk');
  }
  setMode(mode) {this.mode=mode;this.ui.setMode(mode);}
  desk() {
    this.settle=0;
    this.ui.closeDialog();this.controls.clear();this.inside=false;document.body.classList.remove('inside');
    this.setMode('desk');this.select(this.index);
  }
  launch() {
    this.ui.closeDialog();this.controls.clear();this.radio.open();
    this.inside=false;document.body.classList.remove('inside');
    this.flight.dispatch(this.route);this.clock=0;this.whales.update(0);this.flight.locate(this.whales);
    this.marks.lastTrail=-1;this.marks.package.visible=false;this.tides.splash.visible=false;this.cameraSnap=true;this.accum=0;this.settle=0;
    this.setMode('flying');this.radio.tone(293.66,.65,.09);this.radio.tone(440,.85,.07,.14);
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  pause() {
    if(this.ui.dialog==='manual')return;
    if(this.mode==='paused'){this.resume();return;}
    if(this.mode!=='flying')return;
    this.controls.clear();this.setMode('paused');this.ui.openDialog('paused');
  }
  resume() {
    this.ui.closeDialog();this.controls.clear();this.accum=0;this.setMode('flying');
    if(document.activeElement instanceof HTMLElement)document.activeElement.blur();
  }
  manual() {
    if(!['desk','flying','paused'].includes(this.mode))return;
    this.returnMode=this.mode;
    if(this.mode==='flying'){this.controls.clear();this.setMode('paused');}
    this.ui.openDialog('manual');
  }
  closeManual() {
    if(this.returnMode==='paused'){this.ui.openDialog('paused');return;}
    if(this.returnMode==='flying') this.resume();else this.ui.closeDialog();
  }
  view() {
    this.inside=!this.inside;document.body.classList.toggle('inside',this.inside);this.cameraSnap=true;
    this.ui.lastMeter=-1;
  }
  flaps() {
    this.flight.flaps=!this.flight.flaps;
    this.ui.toast(this.flight.flaps?this.ui.t('Landing flaps extended','降落襟翼已放下'):this.ui.t('Landing flaps retracted','降落襟翼已收起'));
  }
  retry() {
    this.settle=0;this.tides.splash.visible=false;
    this.flight.rescue();this.clock=this.flight.time;this.whales.update(this.clock);
    this.flight.locate(this.whales);this.marks.lastTrail=-1;this.marks.package.visible=false;this.cameraSnap=true;this.resume();
  }
  event(kind,data) {
    if(kind==='postmark'){
      this.ui.note(kind,data);this.radio.postmark(data.kind);
      if(data.kind==='parcel')this.marks.drop(this.flight,data.stop,this.clock);
    } else if(kind==='spray'){this.ui.note(kind);this.radio.distress();this.tides.impact(this.flight,this.clock);}
    else if(kind==='crash'||kind==='delivered') {
      this.setMode(kind);this.controls.clear();
      if(kind==='delivered'){
        this.ui.saveScore(this.flight);this.radio.finish();this.ui.toast(this.ui.t('Touchdown · mail received','平稳着水 · 邮件已签收'));
      }else this.radio.distress();
      this.tides.impact(this.flight,this.clock);this.settle=kind==='delivered'?1.25:.63;
    }
  }
  preview() {
    const f=this.flight,r=this.route,t=this.clock;
    f.x=r.start[0]+Math.sin(t*.08)*3;f.y=r.start[1]+Math.sin(t*.26)*1.2;
    f.z=r.start[2]-74+Math.sin(t*.07)*7;f.heading=r.yaw-.092;
    f.bank=-.12+Math.sin(t*.13)*.042;f.pitch=.025;f.locate(this.whales);
  }
  placeCamera(dt) {
    const f=this.flight,desk=this.mode==='desk',instant=this.cameraSnap;
    this.viewHeading=instant?f.heading:Wake.angle(this.viewHeading+Wake.angle(f.heading-this.viewHeading)*(1-Math.exp(-4.6*dt)));
    const hd=this.viewHeading,s=Math.sin(hd),c=Math.cos(hd);
    if(this.inside&&!desk) {
      this.perch.set(0,1.88,-1.25);this.plane.root.localToWorld(this.perch);
      this.camera.position.copy(this.perch);
      this.camera.rotation.set(f.pitch-.038,-f.heading,f.bank,'YXZ');this.camera.fov=66;
    } else {
      const distance=desk?22.4:20.4, side=desk?-5.3:-2.35;
      this.perch.set(f.x-s*distance+c*side,f.y+(desk?6.55:5.55)-Math.sin(f.pitch)*distance*.68,f.z+c*distance+s*side);
      if(instant)this.camera.position.copy(this.perch);
      else this.camera.position.lerp(this.perch,1-Math.exp(-9*dt));
      const lead=desk?35:62;
      this.aim.set(f.x+s*lead+(desk?-4:0),f.y+lead*(f.pitch*.70+.035),f.z-c*lead);
      this.camera.lookAt(this.aim);this.camera.rotateZ(f.bank*(this.quiet?.05:.12));
      this.camera.fov=desk?46:48;
    }
    this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();this.cameraSnap=false;
  }
  loop(ms) {
    const dt=this.lastFrame?Math.min(.15,(ms-this.lastFrame)*.001):1/60;
    this.lastFrame=ms;const input=this.controls.read(),playing=this.mode==='flying';
    if(playing){
      this.accum+=dt;
      while(this.accum>=1/60 && this.mode==='flying'){
        this.clock+=1/60;this.whales.update(this.clock);
        this.flight.step(1/60,input,this.coast,this.whales);this.accum-=1/60;
      }
    } else if(this.mode==='desk'&&!this.ui.dialog) {
      this.clock+=this.quiet?0:dt*.78;this.whales.update(this.clock);this.preview();
    } else if(this.settle>0) {
      this.clock+=dt;this.whales.update(this.clock);this.settle-=dt;
      if(this.mode==='delivered'){
        const f=this.flight;f.speed*=Math.exp(-1.65*dt);
        f.x+=Math.sin(f.heading)*f.speed*dt;f.z-=Math.cos(f.heading)*f.speed*dt;
      }
      if(this.settle<=0)this.ui.openDialog(this.mode);
    }
    const anim=this.mode==='flying'||(this.mode==='desk'&&!this.ui.dialog&&!this.quiet);
    this.plane.update(this.flight,anim?dt:0,this.inside);this.plane.root.updateMatrixWorld();
    this.placeCamera(dt);this.sea.update(this.camera,this.clock);
    this.marks.update(this.flight.stop,this.flight.target,this.clock,this.flight,this.plane,this.camera,dt);
    this.tides.update(this.flight,this.whales.herd,this.clock,this.mode);
    this.ui.update(this.flight,this.coast,this.whales,this.camera,ms*.001,this.inside);
    this.radio.update(this.flight,this.mode==='flying',input.call);
    this.renderer.render(this.scene,this.camera);requestAnimationFrame(this.loop);
  }
}
let airMail;
try {airMail=new AirMailStation();}
catch(error){document.getElementById('dispatch').hidden=true;document.getElementById('startup-error').hidden=false;console.error(error);}
