'use strict';
(() => {
  const {Batch,random,tau,tint,lerp,clamp}=Wake;
  const ochre=0xcf9b63, ivory=0xf3dfac, vermilion=0xa94434, slate=0x334c50;
  function cottage(b,x,y,z,s,roof=vermilion) {
    b.box(x,y+2.4*s,z,8*s,4.8*s,5.8*s,ivory);
    const e=4.7*s,d=3.6*s,top=y+7.4*s,edge=y+4.5*s;
    for(const side of [-1,1]) {
      b.quad([x-e,edge,z+side*d],[x+e,edge,z+side*d],[x+e,top,z],[x-e,top,z],roof,side>0?1:.76);
      b.tri([x+side*e,edge,z-d],[x+side*e,edge,z+d],[x+side*e,top,z],ivory);
    }
    b.box(x+2.6*s,y+6.6*s,z-.8*s,.95*s,3.3*s,1.1*s,slate);
    for(const f of [-1,1]) b.box(x+f*2.4*s,y+2.5*s,z+2.94*s,1.15*s,1.6*s,.13*s,slate);
    b.box(x,y+1.5*s,z+2.96*s,1.3*s,3*s,.14*s,0x57665c);
  }
  function pine(b,x,y,z,h,c,rng) {
    const lean=(rng()-.5)*h*.13;
    b.rod([x,y-.3,z],[x+lean,y+h*.88,z],h*.052,0x65544a,5,h*.025);
    for(let j=0;j<3;j++) {
      const v=j*.2;
      b.tube(x+lean*(v+.4),y+h*(.37+v),z,.05,h*(.22-j*.034),h*(.6-j*.075),tint(c,0xb7b48a,j*.035+rng()*.038),6);
    }
  }
  function beaconTower(b,x,y,z,s,night) {
    const base=6*s, H=41*s;
    b.tube(x,y+1.2*s,z,base*1.32,base*1.5,2.4*s,slate,20);
    for(let j=0;j<7;j++) {
      const r=base*(1-j*.058),rt=base*(1-(j+1)*.058);
      b.tube(x,y+(j+.5)*H/7+2*s,z,rt,r,H/7,j===2||j===5?vermilion:ivory,20);
      if(j===1||j===3||j===5) b.box(x,y+(j+.5)*H/7+2*s,z+r,.95*s,2.5*s,.36*s,slate);
    }
    const deck=y+H+2*s;
    b.tube(x,deck,z,base*.98,base*.78,2.5*s,slate,20);
    b.tube(x,deck+3.05*s,z,base*.68,base*.68,5.3*s,night?0xffdb84:0xf7cf80,14);
    for(let j=0;j<10;j++) {
      const a=tau*j/10;
      b.rod([x+Math.cos(a)*base*.7,deck+.6*s,z+Math.sin(a)*base*.7],[x+Math.cos(a)*base*.7,deck+5.7*s,z+Math.sin(a)*base*.7],.17*s,slate,5);
    }
    b.tube(x,deck+7.8*s,z,.24*s,base*.96,4.4*s,vermilion,16);
    b.rod([x,deck+9*s,z],[x,deck+13*s,z],.21*s,ochre);
    return [x,deck+3.6*s,z];
  }
  function lightship(b,x,z,s) {
    b.oval(x,2*s,z,5.6*s,3.7*s,18*s,0x8e3d31,14);
    b.oval(x,3.1*s,z,5.8*s,1.7*s,17.6*s,ivory,14);
    b.box(x,5.8*s,z+2*s,6.7*s,4.7*s,11*s,ivory);
    b.box(x,8.4*s,z+2*s,7.8*s,.8*s,12.3*s,vermilion);
    for(let i=-1;i<=1;i++) b.box(x+i*1.9*s,6.8*s,z+7.54*s,1.1*s,1.5*s,.12*s,slate);
    b.rod([x,5*s,z-7*s],[x,21*s,z-7*s],.42*s,ochre);
    b.line([[x,4*s,z-15*s],[x,20*s,z-7*s],[x,8.7*s,z+6*s]],.11*s,slate);
    b.tri([x,20*s,z-7*s],[x+5*s,18.6*s,z-7*s],[x,17.7*s,z-7*s],vermilion);
    b.oval(x,.22,z+11*s,9*s,.08,26*s,0xa7ccaf,14);
  }
  function lugger(b,x,z,s) {
    b.oval(x,1.25*s,z,2.1*s,1.7*s,8.4*s,0x5e443e,12);
    b.oval(x,1.85*s,z,2.2*s,.52*s,8.1*s,ivory,12);
    b.rod([x,2*s,z],[x,19*s,z],.21*s,ochre);
    const sail=(y1,y2,width,col)=>{
      const foot=[x+.4*s,y1*s,z+.4*s],tip=[x+.4*s,y2*s,z+.4*s],clew=[x+width*s,y1*s,z+width*.65*s];
      const belly=[x+(width*.51+1)*s,(y1+(y2-y1)*.35)*s,z+width*.2*s];
      b.tri(foot,tip,belly,col);b.tri(tip,clew,belly,col,.91);b.tri(clew,foot,belly,col,.95);
    };
    sail(4.2,17,7.4,ivory);sail(4.3,13.6,-5.7,0xcb805b);
    b.line([[x,2.3*s,z-7*s],[x,18*s,z],[x,2*s,z+7*s]],.075*s,slate,4);
  }
  function rockFace(b,bottomLeft,bottomRight,topRight,topLeft,x,z,p,rng,shade,layer) {
    const at=(u,v,lift=.24)=>{
      const ax=lerp(bottomLeft[0],bottomRight[0],u),az=lerp(bottomLeft[2],bottomRight[2],u);
      const px=lerp(ax,lerp(topLeft[0],topRight[0],u),v),pz=lerp(az,lerp(topLeft[2],topRight[2],u),v);
      const inv=lift/Math.max(.1,Math.hypot(px-x,pz-z));
      const py=lerp(lerp(bottomLeft[1],bottomRight[1],u),lerp(topLeft[1],topRight[1],u),v);
      return [px+(px-x)*inv,py,pz+(pz-z)*inv];
    };
    const fracture=rng()*.48+.24;
    const deep=tint(p.rock,0x434958,.48),pale=tint(p.stone,0xe4c39a,.3);
    b.quad(at(fracture,.02),at(fracture+.07,.13),at(fracture-.04,.93),at(fracture-.09,1),
      deep,.56+shade*.40);
    if(layer!==0) {
      const low=.12+rng()*.25;
      b.tri(at(fracture+.11,1),at(fracture+.26,1),at(fracture+.09,low),pale,shade*.95);
    }
    const band=.23+rng()*.34, start=rng()*.37;
    b.quad(at(start,band),at(.96,band+.085),at(.93,band+.12),at(start+.04,band+.025),
      layer===0?deep:pale,shade*.89);
    for(let j=0;j<3;j++) {
      const u=.05+rng()*.84,v=.17+rng()*.65,len=.09+rng()*.18;
      b.tri(at(u,v),at(u+.012+rng()*.022,v+.028),at(u-.018,Math.min(.99,v+len)),j===1?pale:deep,shade*.91);
    }
  }
  class Archipelago {
    constructor(scene) { this.scene=scene; this.group=new THREE.Group(); scene.add(this.group); }
    setRoute(route) {
      for(const part of [...this.group.children]) { this.group.remove(part); part.geometry.dispose(); part.material.dispose(); }
      const p=Wake.skies[route.palette], b=new Batch(), rng=random(80234);
      this.islands=[]; this.towers=[]; this.mapArches=[]; this.lamps=[];this.falls=[];
      // The near terraces form a navigable strait. The shore and flight collision
      // queries share the same irregular outlines that are drawn on the chart.
      const islands=[
        [212,-250,87,75,78,'light'],[-299,-197,75,93,73,'village'],
        [-337,-500,127,105,114,'wood'],[326,-646,112,104,118,'village'],
        [-286,-925,118,83,71,'wood'],[230,-1120,93,92,67,'light'],
        [-191,-1390,88,69,49,'village'],[423,105,114,102,92,'wood'],
        [-436,190,122,108,103,'wood'],[534,-1114,101,140,107,'wood'],
        [560,-77,72,80,106,'wood'],[-604,-711,88,92,122,'wood'],
        [-356,-1660,165,101,122,'village'],[372,-1723,113,157,163,'wood'],
        [92,-2030,159,142,102,'wood'],[-576,-1178,111,96,96,'wood']
      ];
      for(const [x,z,rx,rz,h,feature] of islands) this.island(b,rng,p,x,z,rx,rz,h,feature,route.palette===2);
      this.arch(b,p,-219,-225,76,80,24);
      this.arch(b,p,327,-787,96,107,35);
      this.viaduct(b,-368,-322,-306,-453,70,p);
      for(const [x,z,s] of [[100,-516,.65],[-120,-1110,.64],[155,-830,.46]]) lightship(b,x,z,s);
      for(const [x,z,s] of [[92,-265,1.1],[-113,-505,.88],[135,-932,.85],[-87,-1047,.54]])lugger(b,x,z,s);
      for(const stop of route.stops) if(stop.kind==='parcel') lightship(b,stop.x,stop.z,1.02);
      this.quay(b,route.stops.at(-1),p);
      this.distantRidges(b,p,rng);
      this.group.add(b.mesh());
    }
    island(b,rng,p,x,z,rx,rz,height,feature,night) {
      const count=37,phase=rng()*tau,outline=[],levels=[0,.17,.43,.72,.95,1],rings=[];
      for(let i=0;i<count;i++) {
        const a=tau*i/count;
        outline.push(1+.105*Math.sin(3*a+phase)+.078*Math.cos(5*a-phase)+.042*Math.sin(9*a+phase));
      }
      for(let j=0;j<levels.length;j++) {
        const t=levels[j], ring=[];
        for(let i=0;i<count;i++) {
          const a=tau*i/count,scale=(1-t*.29)*outline[i]+Math.sin(i*3+j*2)*.014;
          const h=height*t*(.97+.067*Math.sin(a*3+phase)+.032*Math.cos(a*6-phase));
          ring.push([x+Math.cos(a)*rx*scale,h,z+Math.sin(a)*rz*scale]);
        } rings.push(ring);
      }
      this.islands.push({x,z,rx,rz,height,outline,top:rings.at(-1),shore:rings[0]});
      if(x===212||x===-299||x===-286){
        const idx=x===212?14:x===-299?3:6,edge=rings[0][idx];
        const a=tau*idx/count,normal=[Math.cos(a),Math.sin(a)];
        this.falls.push({points:rings.slice().reverse().map(r=>[r[idx][0]+normal[0]*2.8,r[idx][1],r[idx][2]+normal[1]*2.8]),
          width:x===212?6.7:9.3,normal});
        b.oval(edge[0]+normal[0]*5,.45,edge[2]+normal[1]*5,11,.26,10,tint(p.waterLight,ivory,.27),16);
      }
      for(let i=0;i<count;i++) {
        const k=(i+1)%count,a=tau*i/count;
        const face=.56+.41*(.5+.5*Math.cos(a-1.9+Math.sin(i*.91+phase)*1.15));
        for(let j=0;j<rings.length-1;j++) {
          const rock=tint(p.rock,p.stone,.14+j*.115+rng()*.19);
          b.tri(rings[j][i],rings[j][k],rings[j+1][k],rock,face);
          b.tri(rings[j][i],rings[j+1][k],rings[j+1][i],rock,face*(.91+rng()*.13));
          if(j<4)rockFace(b,rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i],x,z,p,rng,face,j);
          if(j===1||j===3) {
            const a1=rings[j][i],a2=rings[j][k];
            b.quad(a1,a2,[a2[0],a2[1]+height*.019,a2[2]],[a1[0],a1[1]+height*.025,a1[2]],p.stone,face*1.05);
          }
        }
        b.tri([x,height*1.015,z],rings.at(-1)[i],rings.at(-1)[k],tint(p.grass,p.stone,rng()*.16),.96+rng()*.06);
        // Pale wash and broken breakers sit just outside the foot of each cliff.
        const a0=rings[0][i],a1=rings[0][k];
        const ext=(o,f,y)=>[x+(o[0]-x)*f,y,z+(o[2]-z)*f];
        b.quad(ext(a0,1,.12),ext(a1,1,.12),ext(a1,1.15,.12),ext(a0,1.16,.12),tint(p.water,p.waterLight,.46));
        if(i%5!==1) b.quad(ext(a0,1.035,.32),ext(a1,1.035,.32),ext(a1,1.049,.32),ext(a0,1.061,.32),tint(p.waterLight,ivory,.43));
        if(i%2===0) {
          const u=1.03+rng()*.06,xx=x+(a0[0]-x)*u,zz=z+(a0[2]-z)*u;
          b.oval(xx,1,zz,3+rng()*6,3+rng()*8,3+rng()*6,p.rock,7);
          b.oval(xx,.35,zz,9,.17,8,tint(p.waterLight,ivory,.18),9);
        }
        if(i%3===1) {
          const q=rings.at(-1)[i];
          b.oval(q[0],q[1]-.15,q[2],3.8+rng()*3,1.4+rng()*2.2,4,tint(p.grass,p.tree,.22),7);
        }
      }
      for(let j=0;j<24;j++) {
        const a=rng()*tau,r=Math.sqrt(rng())*.60;
        if(feature!=='wood' && r<.34) continue;
        pine(b,x+Math.cos(a)*rx*r,height*.995,z+Math.sin(a)*rz*r,7+rng()*10,p.tree,rng);
      }
      if(feature==='light') {
        const s=height>70?1.12:.86;
        this.lamps.push(beaconTower(b,x,height,z,s,night));
        this.towers.push([x,z,8*s,height+56*s]);
        cottage(b,x+14,height,z+7,1.05); cottage(b,x-12,height,z-4,.83);
        b.box(x+10,height+.7,z+1,26,1.4,6,ochre);
        // The keeper's stair switchbacks along the face to the landing below.
        const idx=Math.round(count*.25),head=rings.at(-1)[idx],foot=rings[0][idx];
        for(let j=0;j<47;j++) {
          const u=j/46,fold=(1-Math.abs((u*4)%2-1))*19;
          const sx=lerp(foot[0],head[0],u)+fold-7,sy=lerp(1.6,head[1],u),sz=lerp(foot[2],head[2],u)+2;
          b.box(sx,sy,sz,3.4,1.2,2.2,tint(p.stone,ivory,.27));
          if(j%7===0)b.rod([sx,sy,sz+.9],[sx,sy+2.4,sz+.9],.12,slate);
        }
        const harbor=rings[0][Math.floor(count*.31)],px=harbor[0],pz=harbor[2]+9;
        b.box(px+1,3.3,pz,37,1.7,8.5,0x94775f);
        for(let i=-3;i<=3;i++)for(const side of [-1,1])b.tube(px+i*5,1.8,pz+side*3.4,.42,.5,5.5,slate,6);
        cottage(b,px-8,4.2,pz,1.02);cottage(b,px+2,4.2,pz,.74,0x66877a);
        b.rod([px+12,4,pz],[px+12,17,pz],.5,slate);
        b.rod([px+12,13,pz],[px+19,18,pz+3],.38,ochre);
        b.rod([px+19,18,pz+3],[px+19,7,pz+3],.09,slate);
      }
      if(feature==='village') {
        for(let j=0;j<7;j++) {
          const tx=x+(j%3-1)*12+(rng()-.5)*4,tz=z+(Math.floor(j/3)-1)*14;
          cottage(b,tx,height,tz,.62+rng()*.53,j%3===0?0x647c70:vermilion);
        }
      }
    }
    arch(b,p,x,z,span,height,depth) {
      const n=35, arch=[],rng=random(Math.round(span*72));
      for(let i=0;i<=n;i++) {
        const a=i*Math.PI/n,ca=Math.cos(a),sa=Math.sin(a);
        const outerX=x+ca*(span+2.8*Math.sin(i*2)),outerY=height*sa*(1+.043*Math.sin(i*2.72));
        const innerX=x+ca*span*.64,innerY=height*.71*Math.pow(sa,.76);
        arch.push([[outerX,outerY,z+depth],[innerX,innerY,z+depth],[outerX,outerY,z-depth],[innerX,innerY,z-depth]]);
      }
      for(let i=0;i<n;i++) {
        const a=arch[i],d=arch[i+1],c=tint(p.rock,p.stone,.36+.23*Math.sin(i*1.2));
        b.quad(a[0],d[0],d[1],a[1],c,.98); b.quad(a[2],d[2],d[3],a[3],c,.70);
        rockFace(b,a[1],d[1],d[0],a[0],x,z,p,rng,.91,2);
        b.quad(a[0],d[0],d[2],a[2],i>6&&i<17?p.grass:p.stone,.94);
        b.quad(a[1],d[1],d[3],a[3],p.rock,.58);
      }
      this.mapArches.push({x,z,span,height,depth});
    }
    viaduct(b,x1,z1,x2,z2,h,p) {
      const n=8;
      b.rod([x1,h,z1],[x2,h,z2],2.1,p.stone,4);
      for(let j=0;j<=n;j++) {
        const x=lerp(x1,x2,j/n),z=lerp(z1,z2,j/n);
        b.tube(x,h*.49,z,1.65,3.3,h*.99,p.rock,8);
        if(j===n) break;
        const ex=lerp(x1,x2,(j+1)/n),ez=lerp(z1,z2,(j+1)/n);
        for(let i=0;i<6;i++) {
          const a=i/6,e=(i+1)/6;
          b.rod([lerp(x,ex,a),h-13+11*Math.sin(Math.PI*a),lerp(z,ez,a)],
            [lerp(x,ex,e),h-13+11*Math.sin(Math.PI*e),lerp(z,ez,e)],1.4,p.stone,6);
        }
      }
    }
    quay(b,stop,p) {
      const x=stop.x+66,z=stop.z-36;
      b.box(x,3.1,z,24,2,98,0x9c7857);
      for(let j=0;j<9;j++) {
        for(const s of [-1,1]) b.tube(x+s*10,1.4,z-42+j*10,.72,.85,6.3,slate,7);
        b.box(x,4.17,z-44+j*11,23.8,.18,.2,ochre);
      }
      cottage(b,x,4.2,z-19,1.7); cottage(b,x+2,4.2,z+12,1.1,0x426866);
      beaconTower(b,x+1,4.3,z-37,.34,false);
      for(let j=0;j<10;j++) for(const s of [-1,1]) {
        const bx=stop.x+s*stop.width*.5,bz=stop.z+stop.length/2-j*stop.length/9;
        b.tube(bx,1.2,bz,.78,1.7,2.5,s<0?0x539b81:vermilion,10);
        b.oval(bx,3,bz,.72,.86,.72,0xffdfa0,8);
        b.oval(bx,.16,bz,2.9,.08,3.6,p.waterLight,8);
        if(j===0||j===9) {
          b.rod([bx,2,bz],[bx,11,bz],.26,ivory);
          b.tri([bx,10.8,bz],[bx+4.3,9.8,bz],[bx,8.7,bz],s<0?0xe9ce80:vermilion);
        }
      }
    }
    distantRidges(b,p,rng) {
      for(let layer=0;layer<2;layer++) {
        const N=165,R=layer?2460:1440;
        const points=[];
        for(let i=0;i<N;i++) {
          const a=tau*i/N,rad=R+120*Math.sin(a*7+layer);
          const peak=80+(layer?160:110)*(Math.sin(a*7+layer*4)*.5+.5)+
            Math.pow(Math.abs(Math.sin(a*11+.7)),4)*(60+80*rng());
          points.push([Math.sin(a)*rad,peak,Math.cos(a)*rad-680]);
        }
        for(let i=0;i<N;i++) {
          const q=points[i],s=points[(i+1)%N],c=tint(p.far,p.stone,.05+rng()*.11);
          const low=[(q[0]+s[0])*.47,18,(q[2]+s[2])*.47];
          b.tri(q,s,low,c,.82+rng()*.16);
          b.tri([q[0],-8,q[2]],q,low,c,.82); b.tri(low,s,[s[0],-8,s[2]],c,.70);
          b.tri([q[0],-8,q[2]],[s[0],-8,s[2]],low,c,.76);
          if(q[1]>(layer?254:228)) {
            const cross=(a,b,u)=>a.map((v,j)=>lerp(v,b[j],u));
            const a=cross(q,low,.13+rng()*.14),e=cross(q,s,.55+rng()*.18);
            const snow=tint(p.far,0xf5d8ba,layer?.45:.29);
            b.tri(q,a,e,snow);b.tri(a,cross(a,e,.47),cross(q,low,.32+rng()*.12),snow,.92);
          }
        }
      }
    }
    collision(x,y,z) {
      for(const [tx,tz,r,h] of this.towers) if(y<h && (x-tx)**2+(z-tz)**2<r*r) return true;
      for(const a of this.mapArches) {
        if(Math.abs(z-a.z)>a.depth || Math.abs(x-a.x)>a.span) continue;
        const t=(x-a.x)/a.span, outer=a.height*Math.sqrt(Math.max(0,1-t*t));
        const inner=Math.abs(t)<.64?a.height*.71*Math.pow(Math.sqrt(1-(t/.64)**2),.76):0;
        if(y<=outer+1 && y>=inner-1) return true;
      }
      for(const island of this.islands) {
        if(y>island.height*1.04+1) continue;
        const dx=(x-island.x)/island.rx,dz=(z-island.z)/island.rz;
        if(Math.abs(dx)>1.3||Math.abs(dz)>1.3) continue;
        const phase=(Math.atan2(dz,dx)/tau+1)%1*island.outline.length;
        const i=Math.floor(phase),r=lerp(island.outline[i],island.outline[(i+1)%island.outline.length],phase-i);
        if(Math.hypot(dx,dz)<r*(1-clamp(y/island.height,0,1)*.29)) return true;
      }
      return false;
    }
  }
  Wake.Archipelago=Archipelago;
})();
