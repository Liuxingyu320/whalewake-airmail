'use strict';
(() => {
  const {Batch,tint,lerp,clamp,tau,random}=Wake;
  // Cross sections run from the peduncle to the rounded upper jaw.
  const sections=[[-81,7.4,2.0,2.2],[-71,5.8,3.8,3.2],[-55,2.4,7.8,6.8],[-36,1,13,12],
    [-14,1,17.2,17.7],[12,1.5,19.4,21.5],[33,.5,18.3,21.6],[51,-.3,14.8,18.8],
    [65,-.8,10.2,14.6],[74,.2,5.4,8.0],[77,1.2,.3,.4]];
  function section(x) {
    let i=1; while(i<sections.length-1 && sections[i][0]<x) i++;
    const a=sections[i-1],b=sections[i],u=clamp((x-a[0])/(b[0]-a[0]),0,1);
    const prev=sections[Math.max(0,i-2)],next=sections[Math.min(sections.length-1,i+1)];
    const h=b[0]-a[0],u2=u*u,u3=u2*u;
    const smooth=k=>(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*h*(b[k]-prev[k])/(b[0]-prev[0])+
      (-2*u3+3*u2)*b[k]+(u3-u2)*h*(next[k]-a[k])/(next[0]-a[0]);
    return [x,smooth(1),Math.max(.05,smooth(2)),Math.max(.05,smooth(3))];
  }
  function skin(x,phi,off=0) {
    const s=section(x);
    return [x,s[1]+(s[2]+off)*Math.sin(phi),(s[3]+off)*Math.cos(phi)];
  }
  function paintedHide(variant) {
    const uniforms=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{
      midnight:{value:0},diff:{value:variant*.18}
    }]);
    const material=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:true,uniforms,
      vertexShader:`
        attribute vec3 anatomy;
        varying vec3 vAnatomy; varying vec3 vSkin;
        #include <fog_pars_vertex>
        void main(){vAnatomy=anatomy;vSkin=position;vec4 mvPosition=modelViewMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*mvPosition;
          #include <fog_vertex>
        }
      `,
      fragmentShader:`
        varying vec3 vAnatomy; varying vec3 vSkin; uniform float midnight,diff;
        #include <fog_pars_fragment>
        float hash(vec2 p){return fract(sin(dot(p,vec2(41.73,85.61)))*35841.73);}
        float grain(vec2 p){vec2 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(hash(a),hash(a+vec2(1.,0.)),f.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),f.x),f.y);}
        void main(){
          float x=vAnatomy.x,v=vAnatomy.y,side=vAnatomy.z;
          vec2 q=vec2(x,vSkin.y+.64*vSkin.z);
          float marbling=grain(q*.115)*.6+grain(q*.29)*.28+grain(q*1.08)*.12;
          float divide=v+.13*sin(x*.060)+.054*sin(x*.205+.6*side)+(marbling-.5)*.16;
          vec3 back=mix(vec3(.033,.104,.125),vec3(.18,.31,.292),clamp(.27+.57*v+.52*(marbling-.3)+diff,0.,1.));
          vec3 belly=mix(vec3(.47,.37,.24),vec3(.89,.755,.49),.58+.3*marbling+.105*side);
          vec3 color=mix(belly,back,smoothstep(-.315,-.242,divide));
          float foam=1.-smoothstep(.007,.027,abs(divide+.293));
          color=mix(color,vec3(.63,.63,.456),foam*.31);
          float tiny=grain(q*vec2(.8,1.5));
          float freckles=smoothstep(.735,.92,tiny)*smoothstep(-.1,.43,v);
          color=mix(color,vec3(.61,.64,.48),freckles*.62);
          float scars=sin(q.x*.48+q.y*.91+4.*grain(q*.13));
          float scuff=smoothstep(.963,.998,scars)*smoothstep(.58,.76,grain(q*.25))*smoothstep(-.27,.03,v);
          color=mix(color,vec3(.61,.62,.49),scuff*.46);
          color*=.84+.12*max(v,0.)+.1*max(side,0.)+.09*marbling;
          color=mix(color,color*vec3(.44,.63,.78),midnight);
          color+=vec3(.18,.48,.40)*freckles*midnight;
          gl_FragColor=vec4(color,1.);
          #include <colorspace_fragment>
          #include <fog_fragment>
        }
      `});
    const xyz=[],anatomy=[],rings=[];
    for(let i=0;i<=64;i++) {
      const x=lerp(-81,77,i/64),r=[];
      for(let j=0;j<64;j++) {const phi=tau*j/64;r.push({v:skin(x,phi),a:[x,Math.sin(phi),Math.cos(phi)]});}
      rings.push(r);
    }
    for(let i=0;i<64;i++)for(let j=0;j<64;j++){
      const k=(j+1)%64,a=rings[i][j],b=rings[i+1][j],c=rings[i+1][k],d=rings[i][k];
      for(const vertex of [a,b,c,a,c,d]){xyz.push(...vertex.v);anatomy.push(...vertex.a);}
    }
    const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('anatomy',new THREE.Float32BufferAttribute(anatomy,3));return new THREE.Mesh(geometry,material);
  }
  function makeHull(variant) {
    const b=new Batch(),rng=random(418+variant);
    const dark=variant?0x345669:0x2e515d, back=variant?0x7697a0:0x719493, belly=0xe7d4a9;
    // Ventral pleats sweep continuously from the throat to the lower jaw.
    for(const side of [0,Math.PI]) for(let j=0;j<8;j++) {
      const points=[];
      for(let i=0;i<=26;i++) {
        const u=i/26,x=lerp(-12+j*1.5,74-j*.5,u);
        let phi=-.35-j*.15-.3*Math.sin(u*Math.PI);
        if(side) phi=Math.PI-phi;
        points.push(skin(x,phi,.2));
      }
      b.line(points,.17,0xac9580,5);
    }
    for(const side of [1,-1]) {
      const eye=skin(40,side>0?-.06:Math.PI+.06,.42);
      b.oval(eye[0],eye[1],eye[2],1.85,1.12,.54,0x928776,16);
      b.oval(eye[0]+.22,eye[1]-.05,eye[2]+side*.3,1.28,.93,.55,0x172f39,16);
      b.oval(eye[0]+.61,eye[1]+.26,eye[2]+side*.74,.27,.25,.16,0xffe5ac,8);
      const lips=[];
      for(let i=0;i<=20;i++) {
        const u=i/20,phi=-.23+.23*Math.pow(u,2);
        lips.push(skin(lerp(39,76,u),side>0?phi:Math.PI-phi,.3));
      }
      b.line(lips,.43,0x4c635f);
      for(let j=0;j<8;j++){
        const phi=.50+.17*Math.sin(j*.9),p=skin(42+j*4.3,side>0?phi:Math.PI-phi,.25);
        b.oval(...p,1.0-j*.05,.65,.7,tint(back,belly,.38),9);
      }
      for(let i=0;i<53;i++) {
        const x=lerp(-57,62,rng()),phi=.13+rng()*1.08;
        const spot=skin(x,side>0?phi:Math.PI-phi,.15),v=.3+rng()*.82;
        b.oval(...spot,v,v*.52,v*.43,tint(back,belly,.18+rng()*.47),6);
      }
    }
    // A canvas mail harness follows the body, with stitched brass edges.
    for(const x of [-17,-1]) {
      const strips=[[],[]];
      for(let j=0;j<=52;j++) {
        const phi=tau*j/52;
        strips[0].push(skin(x-1.3,phi,.42)); strips[1].push(skin(x+1.3,phi,.42));
      }
      for(let i=0;i<52;i++) b.quad(strips[0][i],strips[0][i+1],strips[1][i+1],strips[1][i],0x93624b);
      b.line(strips[0],.21,0xe7b675);
    }
    b.tri([-49,9,0],[-39,19,0],[-30,13,0],dark);
    b.rod([-9,18.7,0],[-9,22,0],7,0x9a7857,10);
    b.box(-8,23,0,15,3,13,0xdba565);
    b.box(-7,27,0,9,6,8,0xe5cf9c);
    b.tube(-7,31,0,1.2,7,3.6,0xb84e3c,6);
    for(const side of [-1,1]) for(let i=0;i<3;i++) b.box(-10+i*3,27.3,side*4.1,1.8,2.4,.18,0x37666b);
    b.rod([-7,32,0],[-7,42,0],.3,0xa77d53);
    b.tri([-7,41.8,0],[-16,40.3,-.5],[-7,38.7,0],0xd26347);
    for(const side of [-1,1]) {
      b.line([[-23,18,side*5],[-7,38,0],[6,19.2,side*5]],.16,0xbf9b66);
      b.box(-12,22.3,side*6.7,6,2.5,1,0xb55340);
    }
    return b.mesh();
  }
  function pectoral(sign) {
    const b=new Batch(),top=[],bottom=[];
    for(let i=0;i<=20;i++) {
      const t=i/20,z=sign*t*34,x=-t*32;
      const w=(1-t)*4.9+Math.sin(Math.PI*t)*5.4+.15;
      const y=-t*27-6*Math.sin(t*Math.PI)+3*t*t;
      top.push([x+w,y+Math.sin(Math.PI*t)*1.7,z]);
      bottom.push([x-w*(1+.11*Math.sin(i*1.9)),y-1.1,z]);
    }
    for(let i=0;i<20;i++) {
      b.quad(top[i],top[i+1],bottom[i+1],bottom[i],i<5?0x617d79:0xe0d4b5,.98);
      if(i%4===1) b.rod(bottom[i],bottom[i+1],.44,0x779390);
    }
    const mesh=b.mesh(); mesh.position.set(17,-3,sign*17); return mesh;
  }
  function flukes() {
    const b=new Batch();
    for(const s of [-1,1]) {
      const pts=[[0,0,0],[-9,1,s*11],[-19,6,s*25],[-24,14,s*33],[-12,10,s*28],[3,4,s*15],[9,1,s*5]];
      for(let i=1;i<pts.length-1;i++) {
        b.tri(pts[0],pts[i],pts[i+1],i%3===0?0x819d99:0x547b7e,.92+i*.012);
        b.rod(pts[i],pts[i+1],.36,0xa9b4a5);
      }
    }
    const g=b.mesh(); g.position.set(-76,6.6,0); return g;
  }
  class Skywhales {
    constructor(scene) {
      this.herd=Array.from({length:2},(_,i)=>{
        const group=new THREE.Group(),left=pectoral(1),right=pectoral(-1),tail=flukes(),hide=paintedHide(i),kit=makeHull(i);
        group.add(hide,kit,left,right,tail); scene.add(group);
        return {group,left,right,tail,hide,kit};
      });
      const positions=new Float32Array(44*3);
      const geom=new THREE.BufferGeometry(); geom.setAttribute('position',new THREE.BufferAttribute(positions,3));
      this.mist=new THREE.Points(geom,new THREE.PointsMaterial({size:1.3,color:0xf5e9c4,transparent:true,opacity:.68,depthWrite:false}));
      this.mist.frustumCulled=false;this.droplet=new THREE.Vector3();scene.add(this.mist);
    }
    setRoute(route) {
      this.route=route;
      for(const whale of this.herd) {
        whale.hide.material.uniforms.midnight.value=route.palette===2?1:0;
        for(const part of [whale.kit,whale.left,whale.right,whale.tail])part.material.color.setHex(route.palette===2?0xafc9d5:0xffffff);
      }
      this.update(0);
    }
    update(time) {
      this.herd.forEach((w,i)=>{
        const [x,y,z,s,yaw]=this.route.whales[i],phase=time*.111+i*2.4;
        w.group.position.set(x+Math.sin(phase*.62)*19,y+Math.sin(phase)*4.1,z+Math.sin(phase*.44)*13);
        w.group.rotation.set(.08+.055*Math.sin(phase),yaw+.12*Math.sin(phase*.47),.062+.060*Math.sin(phase*.72));
        w.group.scale.setScalar(s);
        w.left.rotation.x=.22*Math.sin(phase*.94);
        w.right.rotation.x=-.20*Math.sin(phase*.94+.13);
        w.tail.rotation.z=.22*Math.sin(phase*1.1);
        w.group.updateMatrixWorld(true);
      });
      const attr=this.mist.geometry.attributes.position;
      for(let i=0;i<attr.count;i++) {
        const t=(time*.33+i*.017)%2.7;
        const u=Math.min(1,t);
        const p=this.droplet.set(27-u*(6+i%7),16+u*29-u*u*20,((i%2)*2-1)*u*(4+i%6));
        if(t>1) p.y=0;
        p.applyMatrix4(this.herd[0].group.matrixWorld);attr.setXYZ(i,p.x,p.y,p.z);
      }
      attr.needsUpdate=true;
    }
    listeningPoint(i,out) {
      out.set(29,-14,48);
      return this.herd[i].group.localToWorld(out);
    }
  }
  Wake.Skywhales=Skywhales;
})();
