'use strict';
(() => {
  const {Batch,tau,random,tint,surface,plaque}=Wake;
  const brass=0xd89c55,cream=0xffe4aa,red=0xb94738,ink=0x30535b;
  const polar=(r,a,z=0)=>[Math.cos(a)*r,Math.sin(a)*r,z];
  function arc(b,r,start,end,width,color,z=0,count=40) {
    for(let i=0;i<count;i++) {
      const a=start+(end-start)*i/count,d=start+(end-start)*(i+1)/count;
      b.quad(polar(r-width,a,z),polar(r+width,a,z),polar(r+width,d,z),polar(r-width,d,z),color);
    }
  }
  function tuningGate(radius) {
    const b=new Batch();
    arc(b,radius,0,tau,1.06,ink,-.12,90);
    arc(b,radius,0,tau,.68,brass,0,90);
    arc(b,radius-1.7,.04,tau-.04,.20,cream,.15,88);
    for(let j=0;j<24;j++) {
      const a=j*tau/24;
      arc(b,radius+.05,a+.015,a+.109,.70,j%3===0?red:cream,.28,4);
      if(j%3===0) b.rod(polar(radius-.2,a),polar(radius+2.5,a),.34,ink,6);
    }
    for(const s of [-1,1]) {
      b.rod([s*(radius-3),-radius*.46,0],[s*(radius+3),-radius*1.92,0],.23,brass);
      b.tri([s*(radius-1),-radius*.63,.1],[s*(radius+3),-radius*.54,.1],[s*(radius-.25),-radius*.72,.1],red);
      b.oval(s*(radius+1.3),0,.3,1.6,1.15,1.35,0xffcd78,8);
    }
    b.box(0,radius+1.1,.15,11.5,4,.65,ink);b.box(0,radius+3.1,.14,11.5,.42,.7,brass);
    const group=new THREE.Group();group.add(b.mesh());
    const tex=surface(160,64,(c)=>{c.fillStyle='#ffe5aa';c.font='bold 46px sans-serif';c.textAlign='center';c.fillText('POST',80,49);});
    const label=plaque(tex,9.8,3.5);label.position.set(0,radius+1.1,.53);group.add(label);
    return group;
  }
  function pulseGeometry(color) {
    const g=new THREE.BufferGeometry().setFromPoints(Array.from({length:96},(_,i)=>{
      const a=tau*i/96;return new THREE.Vector3(Math.cos(a),Math.sin(a),0);
    }));
    return new THREE.LineLoop(g,new THREE.LineBasicMaterial({color,transparent:true,opacity:.6,depthWrite:false}));
  }
  class Waymarks {
    constructor(scene) {
      this.scene=scene;this.gate=tuningGate(29);scene.add(this.gate);
      this.ripples=Array.from({length:3},()=>pulseGeometry(0xffe1a0));this.ripples.forEach(r=>scene.add(r));
      this.dockGlow=surface(64,64,(ctx)=>{
        const g=ctx.createRadialGradient(32,32,0,32,32,32);
        g.addColorStop(0,'rgba(255,244,185,1)');g.addColorStop(.16,'rgba(255,225,152,.9)');
        g.addColorStop(.38,'rgba(255,204,120,.34)');g.addColorStop(1,'rgba(255,210,120,0)');
        ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
      });
      this.lamps=Array.from({length:24},()=>{
        const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:this.dockGlow,transparent:true,depthWrite:false}));
        scene.add(lamp); return lamp;
      });
      const b=new Batch();
      b.tri([0,0,0],[-1.3,.42,-.21],[-2.5,.11,.3],0xf0d8a9);
      b.tri([0,0,0],[1.3,.42,-.21],[2.5,.11,.3],0xf0d8a9);
      const bird=b.mesh();this.birds=new THREE.InstancedMesh(bird.geometry,bird.material,34);
      this.birds.frustumCulled=false;scene.add(this.birds);
      this.birdPose=new THREE.Object3D();
      this.trails=Array.from({length:2},()=>{
        const a=new Float32Array(28*3),g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.BufferAttribute(a,3).setUsage(THREE.DynamicDrawUsage));
        const line=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffdfb6,transparent:true,opacity:.3,depthWrite:false}));
        line.frustumCulled=false;scene.add(line);return line;
      });
      const pack=new Batch();
      pack.box(0,0,0,1.2,.8,1.6,cream);pack.box(0,.01,0,.19,.82,1.62,red);
      for(const s of [-1,1]) pack.rod([s*.5,.4,0],[s*1.38,2.3,0],.045,cream,5);
      pack.oval(0,2.45,0,1.65,.68,1.24,red,12);
      this.package=pack.mesh();this.package.visible=false;scene.add(this.package);
      this.lastTrail=-1;
    }
    setRoute(route,coast) {
      this.lastTrail=-1;this.package.visible=false;this.route=route;
      const end=route.stops.at(-1);let k=0;
      for(const vec of coast.lamps) { const l=this.lamps[k++];l.position.set(...vec);l.scale.setScalar(20); }
      for(let j=0;j<10;j++) for(const s of [-1,1]) {
        const l=this.lamps[k++];l.position.set(end.x+s*end.width*.5,3.4,end.z+end.length*(.5-j/9));l.scale.setScalar(route.palette===2?11:7);
      }
      this.lamps.forEach((l,i)=>{l.visible=i<k;});
    }
    drop(flight,stop,time) {
      this.package.visible=true;this.dropTime=time;this.from=new THREE.Vector3(flight.x,flight.y,flight.z);
      this.to=new THREE.Vector3(stop.x,6,stop.z);
    }
    update(stop,target,time,flight,plane,camera,dt) {
      this.gate.visible=stop.kind==='bell';
      if(this.gate.visible) this.gate.position.copy(target);
      this.ripples.forEach((r,i)=>{
        r.visible=stop.kind==='song'||stop.kind==='parcel';
        if(!r.visible)return;
        const u=(time*.33+i/3)%1;
        r.position.copy(target);
        if(stop.kind==='song') {
          r.quaternion.copy(camera.quaternion);
          r.scale.setScalar(6+u*36);
        } else {
          r.position.y=4+u*.2; r.rotation.set(-Math.PI/2,0,0);r.scale.setScalar(12+u*28);
        }
        r.material.opacity=.8*(1-u);
      });
      if(this.package.visible) {
        const u=Math.min(1,(time-this.dropTime)/2.8);
        this.package.position.lerpVectors(this.from,this.to,u);
        this.package.position.y+=Math.sin(u*Math.PI)*4;
        this.package.rotation.y=u*.8;if(u===1)this.package.visible=false;
      }
      const o=this.birdPose;
      for(let i=0;i<34;i++) {
        const flock=i<14?0:i<24?1:2,j=i%12,t=time*.13+j*.27;
        o.position.set([-90,127,-36][flock]+Math.sin(t*.48)*33+j*2.1,
          [79,49,115][flock]+Math.sin(t)*3.2+j*.62,[-176,-556,-920][flock]+Math.cos(t*.48)*25+Math.abs(j-6)*2.5);
        o.rotation.set(0,t*.48+.7,Math.sin(t)*.16);o.scale.set(1,.65+.44*Math.sin(time*3+j),1);
        o.updateMatrix();this.birds.setMatrixAt(i,o.matrix);
      }
      this.birds.instanceMatrix.needsUpdate=true;
      if(this.lastTrail<0||time-this.lastTrail>.047) {
        this.trails.forEach((line,i)=>{
          const a=line.geometry.attributes.position,v=new THREE.Vector3((i?1:-1)*8.55,1.08,.07);
          plane.root.localToWorld(v);
          if(this.lastTrail<0) for(let k=0;k<a.count;k++) a.setXYZ(k,v.x,v.y,v.z);
          else { a.array.copyWithin(3,0,a.array.length-3);a.setXYZ(0,v.x,v.y,v.z); }
          a.needsUpdate=true;
          line.material.opacity=.09+Math.min(.26,Math.abs(flight.bank)*.36);
        });
        this.lastTrail=time;
      }
    }
  }
  Wake.Waymarks=Waymarks;
})();
