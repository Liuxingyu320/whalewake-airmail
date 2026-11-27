'use strict';
const Wake = (() => {
  const tau = Math.PI * 2;
  const clamp = THREE.MathUtils.clamp;
  const lerp = THREE.MathUtils.lerp;
  const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));
  const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const unitBox = new THREE.BoxGeometry();
  const spheres = new Map(), cylinders = new Map(), paints = new Map();
  const makeColor = c => new THREE.Color(c);
  function pigment(c) {
    if (!paints.has(c)) paints.set(c, makeColor(c));
    return paints.get(c);
  }
  function tint(a, b, t) { return makeColor(a).lerp(pigment(b), t).getHex(); }
  const pos = new THREE.Vector3(), normal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0), light = new THREE.Vector3(-.42, .8, .45).normalize();
  const rotation = new THREE.Quaternion(), euler = new THREE.Euler(), matrix = new THREE.Matrix4();
  const origin = new THREE.Vector3(), size = new THREE.Vector3(), normalMatrix = new THREE.Matrix3();
  function transform(x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    rotation.setFromEuler(euler.set(rx, ry, rz));
    return matrix.compose(origin.set(x,y,z), rotation, size.set(w,h,d));
  }
  function roundShape(n, ratio) {
    const key = n + '/' + ratio;
    if (!cylinders.has(key)) cylinders.set(key, new THREE.CylinderGeometry(ratio, 1, 1, n));
    return cylinders.get(key);
  }
  // Paint solids into a shared mesh. The local vertex light keeps the illustrated
  // colours legible, even on the undersides of moving wings and stone arches.
  class Batch {
    constructor() { this.xyz = []; this.rgb = []; }
    vertex(p, c, shade = 1) {
      this.xyz.push(p[0],p[1],p[2]);
      const ink = pigment(c);
      this.rgb.push(ink.r*shade,ink.g*shade,ink.b*shade);
    }
    tri(a,b,c,ink,shade=1) {
      this.vertex(a,ink,shade); this.vertex(b,ink,shade); this.vertex(c,ink,shade);
    }
    quad(a,b,c,d,ink,shade=1) { this.tri(a,b,c,ink,shade); this.tri(a,c,d,ink,shade); }
    add(geometry, m, color) {
      const p = geometry.attributes.position, n = geometry.attributes.normal, index = geometry.index;
      normalMatrix.getNormalMatrix(m);
      const ink = pigment(color), count = index ? index.count : p.count;
      for (let i=0;i<count;i++) {
        const j = index ? index.getX(i) : i;
        pos.fromBufferAttribute(p,j).applyMatrix4(m);
        normal.fromBufferAttribute(n,j).applyMatrix3(normalMatrix).normalize();
        const k = .64 + .38*Math.max(0,normal.dot(light)) + .08*normal.y;
        this.xyz.push(pos.x,pos.y,pos.z); this.rgb.push(ink.r*k,ink.g*k,ink.b*k);
      }
    }
    box(x,y,z,w,h,d,col,rx=0,ry=0,rz=0) {
      this.add(unitBox,transform(x,y,z,w,h,d,rx,ry,rz),col);
    }
    tube(x,y,z,top,bottom,h,col,n=12) {
      this.add(roundShape(n,top/bottom),transform(x,y,z,bottom,h,bottom),col);
    }
    oval(x,y,z,w,h,d,col,n=12,rx=0,ry=0,rz=0) {
      if (!spheres.has(n)) spheres.set(n,new THREE.SphereGeometry(1,n,Math.max(5,n>>1)));
      this.add(spheres.get(n),transform(x,y,z,w,h,d,rx,ry,rz),col);
    }
    rod(a,b,r,col,n=6,tip=r) {
      const dir = new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      const h = dir.length(); if(h < .0001) return;
      rotation.setFromUnitVectors(up,dir.multiplyScalar(1/h));
      matrix.compose(origin.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),rotation,size.set(r,h,r));
      this.add(roundShape(n,tip/r),matrix,col);
    }
    line(points,r,c,n=5) { for(let i=1;i<points.length;i++) this.rod(points[i-1],points[i],r,c,n); }
    mesh() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.xyz,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(this.rgb,3));
      g.computeBoundingSphere(); this.xyz = []; this.rgb = [];
      return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
    }
  }
  function surface(w,h,paint) {
    const canvas=document.createElement('canvas'); canvas.width=w; canvas.height=h;
    paint(canvas.getContext('2d'),w,h);
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace; texture.anisotropy=4;
    return texture;
  }
  function plaque(map,w,h) {
    return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({
      map, transparent:true, depthWrite:false, side:THREE.DoubleSide, polygonOffset:true, polygonOffsetFactor:-1
    }));
  }
  function safeRead(key, fallback) {
    try { const raw = localStorage.getItem('whalewake.'+key); return raw===null ? fallback : JSON.parse(raw); }
    catch { return fallback; }
  }
  function safeWrite(key, value) { try { localStorage.setItem('whalewake.'+key,JSON.stringify(value)); } catch {} }
  return { tau,clamp,lerp,damp,angle,random,pigment,tint,Batch,surface,plaque,safeRead,safeWrite };
})();
