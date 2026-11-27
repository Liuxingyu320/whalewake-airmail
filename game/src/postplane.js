'use strict';
(() => {
  const {Batch,lerp,tint,tau,surface,plaque}=Wake;
  const red=0xcf4935,scarlet=0xea6541,cream=0xf5dfaa,ivory=0xfae9c6,navy=0x294b50,brass=0xc99150;
  function hull(b) {
    // The postplane is a flying boat: a hard chine breaks the painted belly
    // below the rivet line, ahead of the step in the keel.
    const sections=[[-4.95,.08,.12,.18],[-4.66,.48,.42,.15],[-4.12,.84,.69,.12],[-3.2,1.06,.86,.10],
      [-1.8,1.14,.95,.08],[0,1.12,.97,.08],[1.5,.94,.84,.14],[3.4,.66,.60,.27],[5.2,.39,.43,.43],[6.5,.14,.25,.56]];
    const rings=sections.map(([z,w,h,y])=>Array.from({length:30},(_,i)=>{
      const a=tau*i/30,s=Math.sin(a),c=Math.cos(a);
      return [w*c*(s<-.25?.98:1),y+h*s-(s<-.75?.14:0),z];
    }));
    for(let j=0;j<rings.length-1;j++) for(let i=0;i<30;i++) {
      const k=(i+1)%30,s=Math.sin(tau*(i+.5)/30);
      const coat=s<-.62?navy:s<-.33?cream:s<-.14?brass:s<.69?red:scarlet;
      b.quad(rings[j][i],rings[j+1][i],rings[j+1][k],rings[j][k],coat,.79+.2*Math.max(0,s)+.13*Math.max(0,Math.cos(tau*i/30)));
    }
    for(const side of [-1,1]) {
      const rail=sections.slice(1,-1).map(([z,w,h,y])=>[side*w*.995,y-.02*h,z]);
      b.line(rail,.035,cream);
      for(let j=0;j<7;j++) {
        const z=-2.7+j*.72,w=z<0?1.13:1.11-.13*z;
        b.oval(side*w,.31,z,.025,.047,.047,brass,7);
      }
    }
    const fin=[[-.10,.46,3.98],[-.10,2.06,4.96],[-.10,2.78,5.47],[-.10,2.85,6.04],[-.10,2.5,6.3],[-.10,.52,6.49]];
    for(const side of [-1,1]) {
      const f=fin.map(p=>[.10*side,p[1],p[2]]);
      for(let j=1;j<f.length-1;j++) b.tri(f[0],f[j],f[j+1],red);
      b.quad([side*.104,1.43,4.62],[side*.104,1.69,4.74],[side*.104,1.69,6.38],[side*.104,1.43,6.4],cream);
      b.quad([side*.106,1.82,4.85],[side*.106,1.99,4.94],[side*.106,1.99,6.34],[side*.106,1.82,6.36],navy);
      b.line(f.slice(1,5),.048,brass);
    }
    b.rod([-.11,.54,6.48],[.11,.54,6.48],.08,red);
  }
  function wing(b,side,tail=false) {
    const length=tail?3.48:8.4;
    function point(t,q,lower=false) {
      const x=side*(.35+t*length);
      const leading=tail?3.87+t*1.43:-2.22+1.28*t+.36*t*t;
      const chord=tail?1.58-.65*t:3.22-.89*t-1.22*Math.pow(t,6);
      const base=tail?.68+.19*t:.51+.37*Math.sin(Math.min(1,t*2.8)*Math.PI/2)+.17*t*t;
      const camber=(tail?.17:.32)*(1-.5*t)*Math.sin(Math.PI*(q*.86+.07));
      return [x,base+(lower?-.19*camber:camber),leading+q*chord];
    }
    const bands=tail?[0,.57,.71,.86,1]:[0,.21,.43,.58,.64,.69,.78,.84,.91,.97,1];
    function paint(t) {
      if(tail) return t>.6&&t<.83?cream:red;
      if(t>.975) return navy;
      if(t>.62 && t<.91) return (t>.684&&t<.79)?red:cream;
      return t<.22?red:scarlet;
    }
    for(let i=0;i<bands.length-1;i++) {
      const a=bands[i],d=bands[i+1],color=paint((a+d)/2);
      for(let j=0;j<6;j++) {
        const q=j/6,r=(j+1)/6;
        b.quad(point(a,q),point(d,q),point(d,r),point(a,r),color,.95+.075*Math.cos(q*2));
        b.quad(point(a,q,true),point(d,q,true),point(d,r,true),point(a,r,true),tint(color,navy,.25),.83);
      }
      b.rod(point(a,.008),point(d,.008),tail?.036:.055,tail?cream:brass,6);
      if(a>=.21) b.rod(point(a,.79),point(d,.79),.016,0x824a39,5);
    }
    if(!tail) {
      for(let j=1;j<=19;j++) {
        const t=j/20;
        const path=Array.from({length:8},(_,k)=>{const v=point(t,k/7);v[1]+=.009;return v;});
        b.line(path,.011,tint(paint(t),navy,.23),4);
      }
      const tip=point(.997,.2);
      b.oval(...tip,.13,.095,.18,side<0?0xfe7554:0x99f5cf,8);
      b.rod([side*.87,-.45,.18],point(.5,.27,true),.063,brass,7);
      b.rod([side*.87,-.4,1.12],point(.5,.72,true),.058,navy,7);
    }
  }
  function float(b,s) {
    const x=s*5.58;
    b.oval(x,-1.05,.27,.41,.38,2.18,cream,16,-.035);
    b.oval(x,-1.21,.39,.398,.26,2.05,red,16,-.035);
    b.rod([x,-.77,-.6],[x-s*.42,.85,-.22],.076,navy,7);
    b.rod([x,-.76,1.18],[x-s*.56,.87,.59],.065,navy,7);
    b.rod([x,-.72,-.3],[x-s*1.43,.82,.4],.042,brass,6);
  }
  function greenhouse() {
    const b=new Batch(),stations=[[-2.7,.58,.91],[-2.25,.86,1.48],[-1.37,.94,1.77],[-.46,.88,1.64],[.43,.68,1.15],[.79,.38,.94]];
    const arcs=stations.map(([z,w,h])=>Array.from({length:13},(_,j)=>{
      const a=j*Math.PI/12;
      return [Math.cos(a)*w,.72+Math.sin(a)*(h-.72),z];
    }));
    for(let j=0;j<arcs.length-1;j++) for(let k=0;k<12;k++) {
      const gleam=Math.sin(k*Math.PI/12)*.2+(k<6?.14:0);
      b.quad(arcs[j][k],arcs[j+1][k],arcs[j+1][k+1],arcs[j][k+1],tint(0x234850,0x9ec5b7,gleam+(j===1||j===3?.08:0)));
    }
    for(const arc of arcs) b.line(arc,.040,brass,6);
    for(const k of [0,3,8,12]) b.line(arcs.map(row=>row[k]),.033,k===0||k===12?red:cream,6);
    return b.mesh();
  }
  function wingMark(b,side) {
    const x=side*4.54,y=1.18,z=-.05;
    b.tube(x,y,z,.59,.59,.027,cream,32);
    b.tube(x,y+.017,z,.44,.44,.02,navy,32);
    const s=.34;
    b.quad([x-s,y+.034,z-.19],[x+s,y+.034,z-.19],[x+s,y+.034,z+.19],[x-s,y+.034,z+.19],ivory);
    b.line([[x-s,y+.044,z-.17],[x,y+.052,z+.04],[x+s,y+.044,z-.17]],.025,red,5);
  }
  function propeller() {
    const blades=new Batch();
    for(let i=0;i<3;i++) {
      const a=i*tau/3;
      const p=(r,w,z)=>[r*Math.cos(a)-w*Math.sin(a),r*Math.sin(a)+w*Math.cos(a),z];
      blades.quad(p(.12,-.07,0),p(.99,-.115,.04),p(1.17,.035,.025),p(.28,.12,0),navy);
      blades.quad(p(.98,-.114,.038),p(1.15,-.07,.032),p(1.17,.035,.025),p(.98,.06,.026),cream);
    }
    blades.oval(0,0,-.07,.17,.17,.24,brass,14);
    return blades.mesh();
  }
  function listeningHorn(b,side) {
    const mount=[side*.66,.87,1.18],throat=[side*.85,1.05,1.39],rim=[side*1.02,1.30,1.92];
    b.rod(mount,throat,.11,navy,12,.12);b.rod(throat,rim,.11,brass,22,.37);
    const axis=new THREE.Vector3(rim[0]-throat[0],rim[1]-throat[1],rim[2]-throat[2]).normalize();
    const u=new THREE.Vector3().crossVectors(axis,new THREE.Vector3(0,1,0)).normalize();
    const v=new THREE.Vector3().crossVectors(axis,u).normalize(),loops=[];
    for(const [radius,lift] of [[.39,.004],[.326,.014],[.235,.017],[.095,.020]]){
      const circle=[];
      for(let i=0;i<=24;i++){
        const a=i*tau/24;
        circle.push(rim.map((o,j)=>o+radius*(u.getComponent(j)*Math.cos(a)+v.getComponent(j)*Math.sin(a))+axis.getComponent(j)*lift));
      }
      loops.push(circle);
    }
    for(let i=0;i<24;i++){
      for(let j=0;j<3;j++)b.quad(loops[j][i],loops[j][i+1],loops[j+1][i+1],loops[j+1][i],[cream,brass,0x765337][j]);
      b.tri(loops[3][i],loops[3][i+1],rim.map((o,j)=>o+axis.getComponent(j)*.025),navy);
    }
    b.rod([side*1.03,.45,1.65],[side*1.03,1.18,1.75],.033,navy,6);
  }
  class Postplane {
    constructor(scene) {
      this.root=new THREE.Group(); const b=new Batch();
      hull(b); this.props=[];
      for(const side of [-1,1]) {
        wing(b,side); wing(b,side,true); float(b,side); wingMark(b,side);listeningHorn(b,side);
        const x=side*3.1;
        b.oval(x,.92,-1.27,.59,.59,1.40,red,18);
        b.oval(x,.98,-2.23,.60,.60,.38,brass,18);
        b.oval(x,.98,-2.48,.49,.49,.21,navy,18);
        for(let j=0;j<10;j++) {
          const a=tau*j/10;
          b.rod([x+.22*Math.cos(a),.98+.22*Math.sin(a),-2.61],[x+.43*Math.cos(a),.98+.43*Math.sin(a),-2.56],.064,brass,6);
        }
        const prop=propeller();prop.position.set(x,.98,-2.72);
        this.props.push(prop);this.root.add(prop);
      }
      b.rod([0,1.05,.93],[0,2.02,1.18],.040,brass);
      b.rod([0,2.02,1.18],[0,2.58,5.41],.013,navy,4);
      this.shell=b.mesh();this.canopy=greenhouse();this.root.add(this.shell,this.canopy);
      const frame=new Batch();
      for(const side of [-1,1]) {
        const a=[side*1.01,.82,-2.75],d=[side*.86,2.62,-2.55];
        frame.rod(a,d,.039,navy,8);
        frame.rod([a[0]+.018,a[1],a[2]+.02],[d[0]+.018,d[1],d[2]+.02],.013,brass,6);
      }
      frame.rod([-.86,2.62,-2.55],[.86,2.62,-2.55],.041,navy,8);
      this.windshield=frame.mesh();this.windshield.visible=false;this.root.add(this.windshield);
      const glimmer=surface(64,64,c=>{
        const g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ffffff');g.addColorStop(.15,'#ffffffde');g.addColorStop(.42,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64);
      });
      this.navLights=[-1,1].map(side=>{
        const lamp=new THREE.Sprite(new THREE.SpriteMaterial({map:glimmer,color:side<0?0xff7a4f:0x93ffd0,transparent:true,depthWrite:false}));
        lamp.position.set(side*8.69,1.15,-.42);this.root.add(lamp);return lamp;
      });
      const lettering=surface(256,96,(ctx)=>{
        ctx.fillStyle='#ffeac1';ctx.textAlign='center';ctx.font='bold 68px sans-serif';
        ctx.translate(128,72);ctx.scale(.86,1);ctx.fillText('WP–07',0,0);
      });
      const serial=plaque(lettering,1.83,.73);
      serial.rotation.x=-Math.PI/2;serial.position.set(-2.02,1.15,.19);this.root.add(serial);
      this.root.rotation.order='YXZ';scene.add(this.root);
    }
    setRoute(route) {
      const night=route.palette===2,dusk=route.palette===1;
      for(const mesh of [this.shell,this.canopy,...this.props])mesh.material.color.setHex(night?0xb9cdda:dusk?0xffe5d1:0xffffff);
      this.navLights.forEach(l=>{l.scale.setScalar(night?.95:.41);l.material.opacity=night?.83:.58;});
    }
    update(flight,dt,inside) {
      this.root.position.set(flight.x,flight.y,flight.z);
      this.root.rotation.set(flight.pitch,-flight.heading,flight.bank,'YXZ');
      this.canopy.visible=!inside;this.windshield.visible=inside;
      for(const p of this.props) p.rotation.z+=dt*(25+flight.throttle*95);
    }
  }
  Wake.Postplane=Postplane;
})();
