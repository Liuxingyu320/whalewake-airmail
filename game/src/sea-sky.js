'use strict';
(() => {
  const noise = `
    float hash21(vec2 p) {
      vec3 p3=fract(vec3(p.xyx)*.1031);
      p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z);
    }
    float noise2(vec2 p) {
      vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
      return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
        mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x),f.y);
    }
  `;
  const skyFragment = noise + `
    varying vec3 sight;
    uniform vec3 top,mid,horizon,cloud,shade,sun;
    uniform float night,dusk,clock;
    void main() {
      vec3 d=normalize(sight);
      float h=d.y, az=atan(d.x,-d.z);
      vec3 c=mix(horizon,mid,smoothstep(-.025,.27,h));
      c=mix(c,top,smoothstep(.095,.52,h));
      vec3 solar=normalize(mix(vec3(.43,.187,-1.),vec3(.34,.115,-1.),dusk));
      float sd=length(d-solar);
      c=mix(c,sun,.17*exp(-6.*sd));
      // Fine, long cloud banks give the strait its lithographic sky.
      vec2 q=vec2(az*3.9+clock*.0008,h*30.);
      float strata=noise2(q)*.57+noise2(q*2.4+7.)*.28+noise2(q*5.)*.15;
      float cloudBand=smoothstep(.49,.62,strata)*smoothstep(.018,.09,h)*(1.-smoothstep(.38,.8,h));
      c=mix(c,mix(shade,cloud,smoothstep(.48,.69,strata)),cloudBand*.7);
      // Shelves of cloud climb above a flat, wind-sheared base. The little
      // lit rims are visible on both sides of the strait as the pilot turns.
      float shelf=.126+.036*sin(az*5.6+1.3)+.018*sin(az*11.2);
      float tuft=noise2(vec2(az*24.+clock*.003,h*31.))*.038+
        noise2(vec2(az*61.,h*89.))*.017;
      float stack=shelf+tuft-h;
      float bankMask=smoothstep(.047,.063,h)*(1.-smoothstep(.075,.13,stack))*
        smoothstep(.001,.004,stack)*smoothstep(.37,.61,noise2(vec2(az*3.9,3.3)));
      vec3 belly=mix(shade,cloud,.39+.24*noise2(vec2(az*48.,h*117.)));
      c=mix(c,mix(cloud,belly,smoothstep(.003,.030,stack)),bankMask*.79);
      if(night>.5) {
        float wave=.27+.055*sin(az*4.+clock*.045)+.033*sin(az*9.-clock*.028);
        float beam=exp(-abs(h-wave)*16.)*smoothstep(wave-.07,wave,h);
        float shafts=.3+.7*noise2(vec2(az*102.,clock*.045));
        c+=vec3(.021,.27,.155)*beam*shafts;
        float ribbon=.34+.075*sin(az*3.5+1.9)+.035*sin(az*7.6-clock*.031);
        float curtain=exp(-abs(h-ribbon)*17.)*smoothstep(ribbon-.045,ribbon+.008,h);
        vec3 silk=mix(vec3(.035,.20,.15),vec3(.14,.08,.19),.5+.5*sin(az*4.2));
        c+=silk*curtain*(.28+.72*noise2(vec2(az*84.+12.,clock*.033)));
        vec2 sq=vec2(az*160.,h*160.); vec2 st=floor(sq);
        float star=hash21(st);
        float dotSize=length(fract(sq)-vec2(hash21(st+7.),hash21(st-7.))*.64-.18);
        c+=vec3(.78,.87,.84)*step(.953,star)*(1.-smoothstep(.035,.14,dotSize))*smoothstep(.035,.19,h);
      }
      float radius=mix(.074,.069,night);
      float disc=1.-smoothstep(radius-.0008,radius+.0008,sd);
      vec3 face=sun;
      if(night>.5) {
        float pits=noise2(d.xy*155.)*.6+noise2(d.xy*43.)*.4;
        face=mix(sun,mid,smoothstep(.48,.7,pits)*.27);
      } else {
        face=mix(sun,cloud,smoothstep(.62,.72,strata)*.25);
      }
      c=mix(c,face,disc);
      float halo=1.-smoothstep(.00035,.00095,abs(sd-radius-.013));
      c=mix(c,sun,halo*.36);
      c*=.993+.014*hash21(floor(gl_FragCoord.xy));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }
  `;
  const seaFragment=noise+`
    varying vec3 point;
    uniform vec3 nearWater,water,waterLight,haze,glint;
    uniform float clock,night;
    void main() {
      vec2 p=point.xz;
      float dist=distance(cameraPosition.xz,p);
      vec3 c=mix(nearWater,water,smoothstep(5.,2100.,dist)*.77);
      float banks=noise2(p*.0021)*.62+noise2(p*.007)*.38;
      c=mix(c,waterLight,smoothstep(.46,.86,banks)*.22);
      float t=clock;
      float swell=sin(p.y*.079+p.x*.021+t*.8+2.7*sin(p.x*.018+p.y*.007))+
        .54*sin(p.y*.17-p.x*.033-t*.77)+.3*sin(p.y*.24+p.x*.044+t*.44);
      float fine=sin(p.y*.43+p.x*.061+1.8*sin(p.x*.12+t*.34)+t*.92);
      float edge=max(.06,fwidth(swell)*1.2);
      float crest=smoothstep(1.02-edge,1.02+edge,swell)*smoothstep(.32,.67,noise2(vec2(p.x*.045,p.y*.13+t*.13)));
      float farFade=1.-smoothstep(700.,2300.,dist);
      c=mix(c,waterLight,crest*(.25+.25*farFade));
      float scratch=smoothstep(.89,1.,fine)*smoothstep(.48,.7,noise2(p*vec2(.08,.21)+t*.05))*farFade;
      c=mix(c,waterLight,scratch*.3);
      float lace=noise2(vec2(p.x*.17+t*.12,p.y*.56));
      float breaker=smoothstep(1.25+edge,1.60+edge,swell)*smoothstep(.60,.78,lace)*farFade;
      c=mix(c,mix(waterLight,glint,.37),breaker*.68);
      vec3 ray=normalize(point-cameraPosition);
      float across=abs(ray.x*.919+ray.z*.395);
      float road=exp(-across*across/(.0016+max(0.,-ray.y)*.11))*smoothstep(.25,.92,-ray.z);
      float flash=smoothstep(.86-edge,1.25+edge,swell+.55*fine);
      c=mix(c,glint,road*(.13+.75*flash)*mix(1.,.66,night));
      c=mix(c,haze,smoothstep(1000.,8200.,dist)*.9);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }
  `;
  class SeaSky {
    constructor(scene) {
      const skyUniform={}, waterUniform={};
      for(const key of ['top','mid','horizon','cloud','shade','sun']) skyUniform[key]={value:new THREE.Color()};
      for(const key of ['nearWater','water','waterLight','haze','glint']) waterUniform[key]={value:new THREE.Color()};
      this.clock={value:0}; this.night={value:0};
      Object.assign(skyUniform,{clock:this.clock,night:this.night,dusk:{value:0}});
      Object.assign(waterUniform,{clock:this.clock,night:this.night});
      this.skyUniform=skyUniform; this.waterUniform=waterUniform;
      this.sky=new THREE.Mesh(new THREE.SphereGeometry(9000,42,24),new THREE.ShaderMaterial({
        uniforms:skyUniform,side:THREE.BackSide,depthWrite:false,
        vertexShader:'varying vec3 sight; void main(){sight=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:skyFragment
      }));
      this.sky.renderOrder=-100;
      const geometry=new THREE.PlaneGeometry(17800,17800); geometry.rotateX(-Math.PI/2);
      this.sea=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
        uniforms:waterUniform,extensions:{derivatives:true},
        vertexShader:'varying vec3 point; void main(){point=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}',
        fragmentShader:seaFragment
      }));
      this.scene=scene; scene.add(this.sky,this.sea);
      scene.fog=new THREE.FogExp2(0xf1c7ab,.00054);
    }
    setRoute(route) {
      const p=Wake.skies[route.palette];
      for(const key of ['top','mid','horizon','cloud','shade','sun']) this.skyUniform[key].value.setHex(p[key]);
      for(const [a,b] of [['nearWater','near'],['water','water'],['waterLight','waterLight'],['haze','fog'],['glint','light']]) {
        this.waterUniform[a].value.setHex(p[b]);
      }
      this.scene.fog.color.setHex(p.fog);
      this.night.value=route.palette===2?1:0;
      this.skyUniform.dusk.value=route.palette===1?1:0;
    }
    update(camera,time) {
      this.clock.value=time; this.sky.position.copy(camera.position);
      this.sea.position.set(camera.position.x,0,camera.position.z);
    }
  }
  Wake.SeaSky=SeaSky;
})();
