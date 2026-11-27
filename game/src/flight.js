'use strict';
(() => {
  const {clamp,damp,angle,lerp}=Wake;
  class MailFlight {
    constructor(events) { this.emit=events; this.target=new THREE.Vector3(); }
    dispatch(route) {
      this.route=route;[this.x,this.y,this.z]=route.start;
      this.heading=route.yaw;this.bank=0;this.pitch=0;this.speed=39;this.throttle=.59;
      this.fuel=100;this.hull=100;this.score=0;this.leg=0;this.recorded=0;
      this.time=0;this.vertical=0;this.flaps=false;this.sprayCooldown=0;
      this.cylinder=[];this.take=[];
      this.state='flying';this.endReason='';this.landing=null;this.saveLeg();
    }
    get stop() { return this.route.stops[this.leg]; }
    saveLeg() {
      this.checkpoint={};
      for(const key of ['x','y','z','heading','speed','pitch','throttle','bank','fuel','hull','score','leg','time','flaps']) this.checkpoint[key]=this[key];
      this.checkpoint.cylinder=this.cylinder.slice();
    }
    rescue() {
      Object.assign(this,this.checkpoint);this.score=Math.max(0,this.score-40);
      this.fuel=Math.max(34,this.fuel);this.hull=Math.max(65,this.hull);
      this.cylinder=this.checkpoint.cylinder.slice();this.take=[];
      this.recorded=0;this.sprayCooldown=0;this.vertical=0;this.state='flying';this.endReason='';
    }
    locate(whales) {
      const s=this.stop;
      if(s.kind==='song') whales.listeningPoint(s.whale,this.target);
      else this.target.set(s.x,s.y,s.z);
      this.distance=Math.hypot(this.x-this.target.x,this.y-this.target.y,this.z-this.target.z);
      this.bearing=angle(Math.atan2(this.target.x-this.x,this.z-this.target.z)-this.heading);
    }
    advance(points,detail) {
      const before=this.stop; this.score+=points; this.leg++; this.recorded=0;
      if(before.kind==='song')this.cylinder.push({voice:before.whale,notes:this.take.slice()});
      if(before.kind==='parcel'){
        const note=clamp(Math.round(this.y/16),0,5);
        this.cylinder.push({voice:2,notes:[note,Math.min(7,note+2),Math.max(0,note-1),note]});
      }
      this.take=[];
      this.saveLeg();this.emit('postmark',{kind:before.kind,points,detail,stop:before});
    }
    end(reason) {
      if(this.state!=='flying') return;
      this.state='crash';this.endReason=reason;this.emit('crash',reason);
    }
    water() {
      const s=this.stop,bank=Math.abs(this.bank),vertical=this.vertical;
      if(s.kind==='land' && Math.abs(this.x-s.x)<s.width*.5 && Math.abs(this.z-s.z)<s.length*.5) {
        const runwayAngle=Math.abs(angle(this.heading-s.heading));
        const aligned=Math.min(runwayAngle,Math.PI-runwayAngle)<.52;
        if(this.speed>32) return this.end('fast');
        if(vertical < -5.1 || bank>.34) return this.end('hard');
        if(!aligned) return this.end('across');
        const quality=clamp(1-Math.abs(vertical+1.4)/5-bank*.7,0,1);
        const landingPoints=250+Math.round(150*quality);
        this.score+=landingPoints+Math.round(this.fuel*2);
        this.landing={vertical,speed:this.speed,quality,points:landingPoints};
        this.state='delivered';this.y=1.55;this.bank=0;this.pitch=0;
        this.emit('delivered',this.landing);return;
      }
      if(vertical< -8.5 || bank>.68 || this.hull<=33) return this.end('water');
      if(this.sprayCooldown>0) return;
      this.hull-=32;this.y=3.2;this.pitch=.20;this.vertical=6;
      this.sprayCooldown=2.3;this.emit('spray');
    }
    step(dt,controls,world,whales) {
      if(this.state!=='flying') return;
      const fromX=this.x,fromY=this.y,fromZ=this.z;
      this.time+=dt;this.sprayCooldown=Math.max(0,this.sprayCooldown-dt);
      this.throttle=clamp(this.throttle+controls.thrust*dt*.43,0,1);
      const desired=18.2+this.throttle*35.8-(this.flaps?5.2:0)-Math.sin(this.pitch)*7;
      this.speed=damp(this.speed,Math.max(14,desired),.61,dt);
      const stall=clamp((18.5-this.speed)/3.5,0,1);
      const response=clamp(this.speed/32,.60,1.22);
      this.bank=damp(this.bank,-controls.turn*(this.flaps?.57:.87),2.65*response,dt);
      this.heading=angle(this.heading-Math.sin(this.bank)*(.76*35/Math.max(22,this.speed))*dt);
      const flareLimit=this.flaps&&this.y<16?.174:.40;
      const climb=controls.climb>=0?controls.climb*.35:controls.climb*flareLimit;
      this.pitch=damp(this.pitch,climb-.13*stall-.03*Math.abs(this.bank)+(this.sprayCooldown>1.1?.22:0),2.35,dt);
      this.vertical=this.speed*Math.sin(this.pitch)-stall*1.7;
      const cruise=this.speed*Math.cos(this.pitch)*dt;
      const breeze=this.route.wind, gust=1+.20*Math.sin(this.time*.29);
      this.x+=Math.sin(this.heading)*cruise+breeze[0]*gust*dt;
      this.z-=Math.cos(this.heading)*cruise-breeze[1]*gust*dt;
      this.y=clamp(this.y+this.vertical*dt,1.45,400);
      this.fuel=Math.max(0,this.fuel-(.25+.50*this.throttle*this.throttle+(this.flaps?.04:0))*dt);
      if(!this.fuel) return this.end('fuel');
      if(world.collision(this.x,this.y,this.z)) return this.end('cliff');
      if(Math.abs(this.x)>1650 || this.z>1550 || this.z< -2700) return this.end('chart');
      if(this.y<=1.85) this.water();
      if(this.state!=='flying') return;
      this.locate(whales);
      const s=this.stop;
      if(s.kind==='bell' && (fromZ-s.z)*(this.z-s.z)<=0 && fromZ!==this.z) {
        const u=(s.z-fromZ)/(this.z-fromZ);
        const d=Math.hypot(lerp(fromX,this.x,u)-s.x,lerp(fromY,this.y,u)-s.y);
        if(d<s.radius-1.15) this.advance(140+Math.round((1-d/s.radius)*85),d<10?'center':'clear');
      } else if(s.kind==='parcel' && controls.call && Math.hypot(this.x-s.x,this.z-s.z)<s.radius && this.y<72) {
        this.advance(210+Math.round(65*(1-Math.abs(this.y-29)/72)),'sent');
      } else if(s.kind==='song') {
        const tuned=this.distance<107 && Math.abs(this.bank)<.67 && this.speed<50;
        if(tuned && controls.call) this.recorded=Math.min(s.seconds,this.recorded+dt);
        else this.recorded=Math.max(0,this.recorded-dt*.27);
        // Each eighth of a cylinder records a pitched impression of this pass.
        // Altitude and bank bend the whale's call within the route's own scale.
        const grooves=Math.min(8,Math.ceil(this.recorded/s.seconds*8));
        this.take.length=Math.min(this.take.length,grooves);
        while(this.take.length<grooves){
          const syllable=this.take.length,arch=Math.sin(syllable*.66+s.whale*.9);
          const pitch=2.8+arch*1.9+(this.y-this.target.y)*.037+this.bank*2.2;
          this.take.push(clamp(Math.round(pitch),0,7));
        }
        if(this.recorded>=s.seconds) this.advance(290+Math.round(90*(1-clamp(this.distance/107,0,1))),'voiced');
      }
      this.locate(whales);
    }
  }
  Wake.MailFlight=MailFlight;
})();
