'use strict';
(() => {
  const {surface}=Wake;
  function waterPrint(texture,opacity) {
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
      map:texture,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
    }));
    mesh.rotation.x=-Math.PI/2;mesh.renderOrder=1;return mesh;
  }
  class TideMarks {
    constructor(scene) {
      this.scene=scene;this.shore=new THREE.Group();scene.add(this.shore);
      this.cascades=new THREE.Group();scene.add(this.cascades);
      this.waterfallPaint=new THREE.ShaderMaterial({side:THREE.DoubleSide,transparent:true,depthWrite:false,
        uniforms:{time:{value:0},shade:{value:0}},
        vertexShader:'varying vec2 strand; void main(){strand=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:`
          varying vec2 strand;uniform float time,shade;
          void main(){
            vec2 q=strand;float filaments=.5+.5*sin(q.x*57.+.72*sin(q.y*15.-time*2.8)+sin(q.x*17.));
            float ripple=.5+.5*sin(q.y*45.-time*5.+q.x*8.);
            float edge=smoothstep(0.,.12,q.x)*(1.-smoothstep(.87,1.,q.x));
            vec3 water=mix(vec3(.28,.53,.52),vec3(.91,.88,.69),.32+.50*filaments+.14*ripple);
            gl_FragColor=vec4(water*mix(1.,.47,shade),edge*(.63+.29*filaments));
            #include <colorspace_fragment>
          }
        `});
      this.pool=surface(96,96,c=>{
        const g=c.createRadialGradient(48,48,7,48,48,47);
        g.addColorStop(0,'rgba(14,48,58,.98)');g.addColorStop(.56,'rgba(14,48,58,.75)');g.addColorStop(1,'rgba(14,48,58,0)');
        c.fillStyle=g;c.fillRect(0,0,96,96);
      });
      const whale=surface(256,128,c=>{
        c.fillStyle='#173e51';c.filter='blur(3px)';
        c.beginPath();c.moveTo(45,60);c.bezierCurveTo(81,55,118,24,171,33);c.bezierCurveTo(229,35,248,55,231,71);
        c.bezierCurveTo(216,92,164,93,135,83);c.lineTo(93,110);c.quadraticCurveTo(97,95,112,79);
        c.quadraticCurveTo(72,67,46,68);c.quadraticCurveTo(29,83,10,88);c.quadraticCurveTo(14,76,34,63);
        c.quadraticCurveTo(24,51,13,37);c.quadraticCurveTo(30,39,45,60);c.fill();
      });
      this.whales=[waterPrint(whale,.33),waterPrint(whale,.23)];this.whales.forEach(w=>scene.add(w));
      const plane=surface(160,160,c=>{
        c.fillStyle='#143844';c.filter='blur(2px)';c.beginPath();
        const q=[[80,27],[87,37],[89,58],[139,68],[147,72],[144,79],[90,80],[85,104],[110,116],[109,121],[82,117],[80,128],[77,116],[51,121],[49,117],[75,104],[71,80],[16,79],[13,71],[22,67],[71,58],[73,38]];
        q.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();
      });
      this.plane=waterPrint(plane,.38);scene.add(this.plane);
      const froth=surface(160,240,c=>{
        for(let j=0;j<21;j++) {
          const u=j/20;
          for(const side of [-1,1]){
            const x=80+side*(3+u*52),y=10+j*10;
            c.strokeStyle='rgba(231,233,187,'+(.75*(1-u))+')';c.lineWidth=2+2*u;
            c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+side*3,y+4,x+side*(5+u*5),y+6);c.stroke();
          }
        }
      });
      this.wake=waterPrint(froth,.8);scene.add(this.wake);
      this.sprayGeom=new THREE.BufferGeometry();
      this.sprayGeom.setAttribute('position',new THREE.BufferAttribute(new Float32Array(62*3),3));
      this.splash=new THREE.Points(this.sprayGeom,new THREE.PointsMaterial({size:.25,color:0xffead0,transparent:true,depthWrite:false}));
      this.splash.frustumCulled=false;this.splash.visible=false;scene.add(this.splash);
      this.beams=[];this.beamAngles=[0,2.5];
      const cone=new THREE.ConeGeometry(11,175,18,1,true);cone.translate(0,-87.5,0);cone.rotateZ(Math.PI/2);
      for(let i=0;i<2;i++){
        const beam=new THREE.Mesh(cone,new THREE.MeshBasicMaterial({color:0xffe0a3,transparent:true,opacity:.065,side:THREE.DoubleSide,depthWrite:false}));
        scene.add(beam);this.beams.push(beam);
      }
    }
    setRoute(route,coast) {
      this.splash.visible=false;
      for(const m of [...this.shore.children]){this.shore.remove(m);m.geometry.dispose();m.material.dispose();}
      for(const m of [...this.cascades.children]){this.cascades.remove(m);m.geometry.dispose();}
      this.waterfallPaint.uniforms.shade.value=route.palette===2?1:0;
      for(const fall of coast.falls) {
        const xyz=[],uv=[],rows=[],path=fall.points,side=[-fall.normal[1],fall.normal[0]];
        for(let j=0;j<path.length;j++){
          const p=path[j],v=1-p[1]/path[0][1],spread=fall.width*(.62+.43*v+.1*Math.sin(v*7));
          rows.push([-1,1].map(s=>[p[0]+side[0]*s*spread,p[1]+.32,p[2]+side[1]*s*spread]));
        }
        for(let j=0;j<rows.length-1;j++)for(const [k,i] of [[j,0],[j,1],[j+1,0],[j,1],[j+1,1],[j+1,0]]){
          xyz.push(...rows[k][i]);uv.push(i,1-path[k][1]/path[0][1]);
        }
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
        const sheet=new THREE.Mesh(g,this.waterfallPaint);sheet.renderOrder=2;this.cascades.add(sheet);
      }
      for(const island of coast.islands) {
        const m=waterPrint(this.pool,.52);
        m.position.set(island.x-island.height*.35,.08,island.z+island.height*.38);
        m.scale.set(island.rx*2.65,island.rz*2.76,1);this.shore.add(m);
      }
      this.beams.forEach((b,i)=>{b.visible=route.palette===2;b.position.set(...coast.lamps[i]);});
    }
    impact(f,time) {
      this.splash.visible=true;this.splash.position.set(f.x,Math.max(.4,f.y-.8),f.z);
      this.impactTime=time;this.impactYaw=f.heading;
    }
    update(f,herd,time,mode) {
      this.waterfallPaint.uniforms.time.value=time;
      if(this.splash.visible){
        const age=time-this.impactTime,attr=this.sprayGeom.attributes.position;
        if(age>1.3||age<0)this.splash.visible=false;
        else {
          for(let j=0;j<attr.count;j++){
            const a=j*2.39996,r=age*(3.8+j%8);
            attr.setXYZ(j,r*Math.cos(a)+Math.sin(this.impactYaw)*age*3,
              Math.max(-.7,age*(3+(j*7)%11)-age*age*7),r*Math.sin(a)-Math.cos(this.impactYaw)*age*3);
          }
          attr.needsUpdate=true;this.splash.material.opacity=Math.max(0,1-age/1.32);
        }
      }
      for(let i=0;i<2;i++) {
        const animal=herd[i].group,m=this.whales[i],s=animal.scale.x;
        m.position.set(animal.position.x-animal.position.y*.3,.13,animal.position.z+animal.position.y*.35);
        m.scale.set(181*s,75*s,1);m.rotation.set(-Math.PI/2,0,animal.rotation.y);
        this.beams[i].rotation.y=this.beamAngles[i]+time*.29;
      }
      this.plane.position.set(f.x-f.y*.26,.17,f.z+f.y*.29);this.plane.scale.set(21+f.y*.025,21+f.y*.025,1);
      this.plane.rotation.set(-Math.PI/2,0,-f.heading);this.plane.material.opacity=.44-.27*Wake.clamp(f.y/120,0,1);
      this.wake.visible=f.y<6 && mode!=='desk';
      if(this.wake.visible){
        this.wake.position.set(f.x-Math.sin(f.heading)*10,.22,f.z+Math.cos(f.heading)*10);
        this.wake.scale.set(18,29,1);this.wake.rotation.set(-Math.PI/2,0,-f.heading);
        this.wake.material.opacity=Wake.clamp((6-f.y)/4.5,0,1);
      }
    }
  }
  Wake.TideMarks=TideMarks;
})();
