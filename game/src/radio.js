'use strict';
(() => {
  class Radio {
    constructor() { this.muted=Wake.safeRead('muted',false)===true;this.level=0; }
    open() {
      if(!this.ctx) {
        const AC=window.AudioContext||window.webkitAudioContext;
        if(!AC) return;
        try {
          this.ctx=new AC();this.bus=this.ctx.createGain();this.bus.gain.value=this.muted?0:.37;
          this.bus.connect(this.ctx.destination);
          this.engine=this.ctx.createOscillator();this.engine.type='sawtooth';
          this.motor=this.ctx.createGain();this.motor.gain.value=0;
          const filter=this.ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=240;
          this.engine.connect(filter).connect(this.motor).connect(this.bus);this.engine.start();
          this.voice=this.ctx.createOscillator();this.voice.type='sine';
          this.choir=this.ctx.createGain();this.choir.gain.value=0;
          this.voice.connect(this.choir).connect(this.bus);this.voice.start();
        } catch { this.ctx=null;return; }
      }
      if(this.ctx.state==='suspended') this.ctx.resume().catch(()=>{});
    }
    toggle() {
      this.muted=!this.muted;Wake.safeWrite('muted',this.muted);this.open();
      if(this.ctx)this.bus.gain.setTargetAtTime(this.muted?0:.37,this.ctx.currentTime,.06);
    }
    tone(hz,duration,gain,delay=0,type='sine',end=hz) {
      if(!this.ctx||this.muted)return;
      const t=this.ctx.currentTime+delay,osc=this.ctx.createOscillator(),amp=this.ctx.createGain();
      osc.type=type;osc.frequency.setValueAtTime(hz,t);osc.frequency.exponentialRampToValueAtTime(Math.max(5,end),t+duration);
      amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(gain,t+.035);
      amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
      osc.connect(amp).connect(this.bus);osc.start(t);osc.stop(t+duration+.04);
      osc.onended=()=>{osc.disconnect();amp.disconnect();};
    }
    postmark(kind) {
      const song=kind==='song'?[196,246.94,329.63,392]:kind==='parcel'?[293.66,440]:[392,587.33];
      song.forEach((n,i)=>this.tone(n,kind==='song'?1.15:.65,.13,i*.11));
    }
    playCylinder(tracks) {
      this.open();if(!this.ctx||this.muted)return 0;
      const scale=[146.83,174.61,196,220,261.63,293.66,349.23,392],beat=.29;
      let duration=0;
      tracks.forEach((track,i)=>{
        const offset=i*.46,ship=track.voice===2;
        track.notes.forEach((n,k)=>{
          const fundamental=scale[n]*(track.voice===1?.75:1);
          const at=offset+k*beat,length=ship?.36:.62;
          this.tone(fundamental,length,.13,at,ship?'triangle':'sine',fundamental*1.012);
          this.tone(fundamental*2,length*.86,.034,at+.027,'sine',fundamental*2.025);
          duration=Math.max(duration,at+length);
        });
      });
      return duration;
    }
    finish() { [196,246.94,293.66,392,493.88,587.33].forEach((n,i)=>this.tone(n,1.4,.13,i*.155)); }
    distress() { this.tone(83,.65,.24,0,'triangle',35); }
    update(f,playing,call) {
      if(!this.ctx)return;
      const t=this.ctx.currentTime,near=f.stop.kind==='song'&&f.distance<200;
      this.engine.frequency.setTargetAtTime(25+f.throttle*34+Math.sin(f.time*7)*.65,t,.09);
      this.motor.gain.setTargetAtTime(playing?.044+f.throttle*.042:0,t,.14);
      this.voice.frequency.setTargetAtTime(near?155+12*Math.sin(f.time*1.8)+f.recorded*15:126,t,.28);
      this.choir.gain.setTargetAtTime(playing&&near?(call?.16:.038):0,t,.19);
    }
  }
  Wake.Radio=Radio;
})();
