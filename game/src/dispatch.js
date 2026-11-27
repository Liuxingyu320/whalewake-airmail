'use strict';
(() => {
  const $=id=>document.getElementById(id),art=Wake.art;
  const missions={
    bell:[['Thread the post ring','穿过邮航信标'],['Cross through the brass hoop.','从黄铜环中心穿过。']],
    song:[['Record the skywhale','采录空鲸之歌'],['Hold Space near the whale, wings level.','靠近空鲸，保持机翼平稳，按住空格。']],
    parcel:[['Drop the lightship mail','给灯船投递邮包'],['Below 72 m, press Space over the boat.','飞到船上方 72 米以下，按空格投递。']],
    land:[['Alight at the quay','在码头水面降落'],['Inside the buoys, under 62 kt, wings level.','在浮标间着水，低于 62 节，保持水平。']]
  };
  const reasons={
    fuel:['The tank ran dry before the mail reached port.','邮件进港前，燃油耗尽了。'],
    cliff:['The airframe struck the coast. Give the cliff face more room on the next approach.','飞机擦上了海岸。下次进近时，请给崖壁留出转弯空间。'],
    water:['The hull hit open water too hard. Ease the descent and aim between the harbor buoys.','机腹重击海面。减小下降率，朝码头浮标之间进近。'],
    fast:['The floats met the water above 62 knots. Reduce throttle earlier and extend the flaps with F.','着水速度超过了 62 节。提前收油门，并按 F 放下襟翼。'],
    hard:['A float caught the water. Level the wings, extend flaps and release the descent key just before contact.','单侧浮筒重击水面。放下襟翼、压平机翼，接触水面前松开下降键。'],
    across:['You crossed the buoy lane sideways. Land along its long north–south axis.','飞机横穿了着水航道。请顺着浮标南北排列的方向降落。'],
    chart:['You flew beyond the postal chart. The brass marker and compass point back to the route.','你飞出了邮航图。跟随黄铜航标和罗盘返回航线。']
  };
  class Dispatch {
    constructor(game) {
      this.game=game;const pref=Wake.safeRead('language',navigator.language.toLowerCase().startsWith('zh')?'zh':'en');
      this.lang=pref==='zh'?1:0;this.mode='desk';this.dialog=null;this.oldFocus=null;
      this.records=Wake.safeRead('records',{});if(!this.records||typeof this.records!=='object'||Array.isArray(this.records))this.records={};
      art.emblem($('emblem'));this.lastMeter=-1;
      $('prev').onclick=()=>game.select(game.index-1);$('next').onclick=()=>game.select(game.index+1);
      $('launch').onclick=()=>game.launch();$('book').onclick=()=>game.manual();
      $('listen').onclick=()=>this.replay(this.records[game.route.id]?.tracks,$('listen'));
      $('pause').onclick=()=>game.pause();$('sound').onclick=()=>{game.radio.toggle();this.labels();};
      $('language').onclick=()=>{this.lang=1-this.lang;Wake.safeWrite('language',this.lang?'zh':'en');this.labels();this.showRoute();};
      $('overlay').addEventListener('keydown',e=>{
        if(e.key!=='Tab')return;
        const buttons=[...$('dialog-actions').querySelectorAll('button')];
        if(!buttons.length)return;
        if(e.shiftKey&&document.activeElement===buttons[0]){e.preventDefault();buttons.at(-1).focus();}
        else if(!e.shiftKey&&document.activeElement===buttons.at(-1)){e.preventDefault();buttons[0].focus();}
      });
    }
    t(en,zh) { return this.lang?zh:en; }
    labels() {
      document.documentElement.lang=this.lang?'zh-CN':'en';
      $('language').textContent=this.t('中文','EN');
      $('language').ariaLabel=this.t('Switch to Chinese','Switch to English');
      const mute=this.game.radio.muted;
      for(const [id,label] of [
        ['sound',mute?this.t('Turn sound on (M)','打开声音 (M)'):this.t('Mute sound (M)','关闭声音 (M)')],
        ['book',this.t('Flight manual (?)','飞行手册 (?)')],['pause',this.t('Pause (Esc)','暂停 (Esc)')],
        ['prev',this.t('Previous route','上一条航线')],['next',this.t('Next route','下一条航线')]]) {
        $(id).title=label;$(id).setAttribute('aria-label',label);
      }
      $('sound').dataset.muted=String(mute);$('sound').setAttribute('aria-pressed',String(!mute));
      $('dispatch-label').textContent=this.t('Postal dispatch','航空邮单');
      $('launch').firstElementChild.textContent=this.t('Accept dispatch','接单起飞');
      $('desk-controls').textContent=this.t('Arrows to fly   ·   Q / E throttle   ·   ? manual','方向键驾驶  ·  Q / E 油门  ·  ? 手册');
      $('speed-label').textContent=this.t('Airspeed · kt','空速 · 节');$('alt-label').textContent=this.t('Altitude · m','高度 · 米');
      $('fuel-label').textContent=this.t('Fuel','燃油');$('hull-label').textContent=this.t('Hull','机身');
      $('heading-label').textContent=this.t('HDG','航向');$('chart-name').textContent=this.t('Pilot chart','领航图');
      this.lastMeter=-1;
    }
    showRoute() {
      const r=this.game.route;if(!r)return;
      $('route-title').textContent=r.name[this.lang];$('route-shift').textContent=r.shift[this.lang];
      $('route-brief').textContent=r.brief[this.lang];$('route-count').textContent=this.t('ROUTE ','航线 ')+r.id+' / 03';
      const best=this.records[r.id];
      const score=typeof best==='number'?best:best?.score;
      $('record').textContent=score?this.t('Best delivery · ','最佳投递 · ')+score:this.t('No postmark yet','尚无投递邮戳');
      $('listen').hidden=!Array.isArray(best?.tracks)||!best.tracks.length;
      $('listen').textContent=this.t('▷  Play your sound postcard','▷  播放声音明信片');
      art.stamp($('stamp'),r,Boolean(best));this.lastMeter=-1;
    }
    setMode(mode) {
      this.mode=mode;document.body.dataset.mode=mode;
      if(mode==='desk')this.showRoute();
    }
    toast(message) {
      $('radio-note').textContent=message;$('radio-note').classList.add('show');
      clearTimeout(this.noteTimer);this.noteTimer=setTimeout(()=>$('radio-note').classList.remove('show'),2500);
    }
    note(kind,data) {
      if(kind==='spray')this.toast(this.t('Water strike · hull −32%','水面擦碰 · 机身 −32%'));
      if(kind==='postmark'){
        const words={bell:data.detail==='center'?this.t('Dead center','正中环心'):this.t('Post ring cleared','已穿过信标'),
          song:this.t('Voice sealed in wax','鲸歌已刻入蜡筒'),parcel:this.t('Parcel away','邮包已投出')};
        this.toast(words[data.kind]+'  +'+data.points);
      }
      this.lastMeter=-1;
    }
    row(parent,label,value,keys=false) {
      const row=document.createElement('div');row.className=keys?'key-row':'dialog-stat';
      const a=document.createElement('span'),b=document.createElement(keys?'kbd':'b');
      a.textContent=label;b.textContent=value;row.append(a,b);parent.append(row);
    }
    replay(tracks,button) {
      if(!Array.isArray(tracks)||!tracks.length)return;
      if(this.game.radio.muted){this.game.radio.toggle();this.labels();}
      const duration=this.game.radio.playCylinder(tracks);
      if(duration<=0)return;
      button.disabled=true;button.classList.add('listening');
      const original=button.textContent;button.textContent=this.t('♫  Playing your cylinder…','♫  正在播放蜡筒…');
      setTimeout(()=>{button.textContent=original;button.disabled=false;button.classList.remove('listening');},duration*1000);
    }
    grooves(parent,tracks) {
      if(!tracks.length)return;
      const canvas=document.createElement('canvas');canvas.width=640;canvas.height=74;canvas.className='grooves';
      canvas.setAttribute('aria-label',this.t('Pitch trace recorded during your flight','本次飞行录制的音高曲线'));
      const c=canvas.getContext('2d');c.lineWidth=1;
      for(let x=14;x<632;x+=12){c.strokeStyle=x%24===14?'#90a89844':'#90a89824';c.beginPath();c.moveTo(x,9);c.lineTo(x,65);c.stroke();}
      tracks.forEach((track,i)=>{
        const notes=track.notes;
        c.beginPath();c.strokeStyle=i?'#e89469':'#f2d499';c.lineWidth=2.8;
        for(let x=0;x<603;x++){
          const u=x/603*notes.length,n=notes[Math.floor(u)],next=notes[Math.min(notes.length-1,Math.floor(u)+1)];
          const mid=45-(n+(next-n)*(u%1))*2.6+i*9;
          const y=mid+Math.sin(x*(.13+n*.021))*Math.sin((u%1)*Math.PI)*(5+n*.5);
          if(x)c.lineTo(18+x,y);else c.moveTo(18,y);
        }c.stroke();
      });parent.append(canvas);
    }
    openDialog(kind) {
      if(!this.dialog)this.oldFocus=document.activeElement;
      this.dialog=kind;const game=this.game,f=game.flight,r=game.route;
      const body=$('dialog-body'),acts=$('dialog-actions');body.replaceChildren();acts.replaceChildren();
      $('overlay').hidden=false;$('dialog-label').textContent=this.t('Whalewake / Flight post','鲸航邮局 / 航务室')+'  '+r.id;
      art.stamp($('dialog-stamp'),r,kind==='delivered');
      const title=text=>{$('dialog-title').textContent=text;};
      const p=text=>{const node=document.createElement('p');node.textContent=text;body.append(node);};
      const action=(label,fn,primary=false)=>{
        const b=document.createElement('button');b.type='button';b.className=primary?'primary':'secondary';b.textContent=label;
        b.onclick=fn;if(primary){const arrow=document.createElement('b');arrow.textContent='↗';arrow.ariaHidden='true';b.append(arrow);}acts.append(b);
      };
      if(kind==='manual') {
        title(this.t('Pilot’s logbook','飞行手册'));
        p(this.t('Level wings and a gentle throttle keep the mail safe. The pilot chart plots your next stop.','平稳机翼、缓调油门，护送邮件到港。领航图标有下一站。'));
        const rows=[
          [this.t('Turn / climb / descend','转向 / 爬升 / 下降'),'← → / ↑ ↓ · WASD'],
          [this.t('Mouse steering','鼠标驾驶'),this.t('Hold left + drag','按住左键拖动')],
          [this.t('Less / more throttle','减 / 加油门'),this.t('Q / E · wheel','Q / E · 滚轮')],
          [this.t('Record song / drop parcel','采录鲸歌 / 空投'),this.t('Space · right mouse','空格 · 鼠标右键')],
          [this.t('Landing flaps / change view','襟翼 / 切换视角'),'F / V'],
          [this.t('Pause / sound','暂停 / 声音'),'Esc / M']
        ];rows.forEach(([a,b])=>this.row(body,a,b,true));
        action(this.t('Close logbook','合上手册'),()=>game.closeManual(),true);
      } else if(kind==='paused'){
        title(this.t('On standby','飞行暂停'));p(r.name[this.lang]+' · '+missions[f.stop.kind][0][this.lang]);
        action(this.t('Resume flight','继续飞行'),()=>game.resume(),true);
        action(this.t('Pilot’s logbook','飞行手册'),()=>game.manual());
        action(this.t('Return to dispatch desk','返回航务室'),()=>game.desk());
      } else if(kind==='crash'){
        title(this.t('Sortie interrupted','航班中断'));p((reasons[f.endReason]||reasons.water)[this.lang]);
        action(this.t('Retry this leg','重飞本航段'),()=>game.retry(),true);
        action(this.t('Return to dispatch desk','返回航务室'),()=>game.desk());
      } else {
        title(this.t('Mail delivered','邮件已送达'));
        p(r.dock[this.lang]+this.t(' received your dispatch. Postmark earned · ','已签收本班邮件。获授邮戳 · ')+r.stamp[this.lang]);
        this.grooves(body,f.cylinder);
        this.row(body,this.t('Dispatch score','投递得分'),String(f.score));
        this.row(body,this.t('Touchdown','着水'),Math.round(f.landing.speed*1.94384)+' kt  /  '+Math.abs(f.landing.vertical).toFixed(1)+' m/s');
        this.row(body,this.t('Fuel remaining','剩余燃油'),Math.round(f.fuel)+'%');
        action(this.t('Open next dispatch','查看下一班'),()=>{game.desk();game.select(game.index+1);},true);
        if(f.cylinder.length){
          action(this.t('▷  Play your sound postcard','▷  播放声音明信片'),e=>this.replay(f.cylinder,e.currentTarget));
        }
        action(this.t('Fly this route again','再次执飞'),()=>game.launch());
      }
      $('overlay').querySelector('button').focus({preventScroll:true});
    }
    closeDialog() {
      this.dialog=null;$('overlay').hidden=true;
      if(this.oldFocus?.isConnected&&this.oldFocus.offsetParent!==null)this.oldFocus.focus({preventScroll:true});
      this.oldFocus=null;
    }
    saveScore(f) {
      const last=this.records[f.route.id],score=typeof last==='number'?last:Number(last?.score)||0;
      if(f.score>=score)this.records[f.route.id]={score:f.score,tracks:f.cylinder};
      Wake.safeWrite('records',this.records);
    }
    target(f,camera,width,height) {
      const p=f.target.clone(),s=f.stop;
      if(s.kind==='bell')p.y+=s.radius+7;
      else if(s.kind==='song')p.y+=19;
      else if(s.kind==='land')p.y+=8;
      const cam=p.clone().applyMatrix4(camera.matrixWorldInverse);p.project(camera);
      const behind=cam.z>=0||Math.abs(p.x)>.88||Math.abs(p.y)>.77;
      let x,y,text;
      const distance=f.distance>999?(f.distance/1000).toFixed(1)+' KM':Math.round(f.distance)+' M';
      if(behind){
        const dir=Math.sin(f.bearing)>=0?1:-1;
        x=dir>0?width-67:67;y=height*.53;
        text=(dir<0?'◀  ':'')+this.t('BEACON','航标')+'  '+distance+(dir>0?'  ▶':'');
      }else{
        x=Wake.clamp((p.x*.5+.5)*width,75,width-75);
        y=Wake.clamp((-.5*p.y+.5)*height-21,75,height-105);
        const labels={bell:this.t('BELL','信标'),song:this.t('VOICE','鲸歌'),parcel:this.t('MAIL','邮投'),land:this.t('QUAY','码头')};
        text=labels[s.kind]+'  '+distance;
      }
      const el=$('target');el.dataset.behind=String(behind);
      el.style.transform='translate('+x.toFixed(0)+'px,'+y.toFixed(0)+'px) translate(-50%,-100%)';$('target-label').textContent=text;
    }
    update(f,world,whales,camera,now,inside) {
      if(this.mode==='desk')return;
      this.target(f,camera,innerWidth,innerHeight);
      if(now-this.lastMeter<.075 && now>=this.lastMeter)return;
      this.lastMeter=now;const stop=f.stop,lang=this.lang,r=f.route;
      const kt=Math.round(f.speed*1.94384),alt=Math.round(f.y),degrees=(f.heading*180/Math.PI+360)%360;
      $('speed').textContent=kt;$('altitude').textContent=alt;
      $('heading').textContent=String(Math.round(degrees)%360).padStart(3,'0')+'° '+art.cardinal[Math.round(degrees/45)%8];
      $('fuel').textContent=Math.round(f.fuel)+'%';$('hull').textContent=Math.max(0,f.hull)+'%';
      $('fuel-bar').style.width=f.fuel+'%';$('hull-bar').style.width=f.hull+'%';
      $('flap-state').textContent=f.flaps?this.t('FLAPS DOWN','襟翼放下'):this.t('PWR ','油门 ')+Math.round(f.throttle*100)+'%';
      art.gauge($('speed-dial'),kt,116);art.gauge($('alt-dial'),alt,250);art.compass($('compass-face'),degrees);
      art.chart($('chart-face'),f,world,whales);if(inside)art.cockpit($('cockpit'),f);
      $('service').textContent=r.name[lang];$('leg').textContent=String(f.leg+1).padStart(2,'0')+' / '+String(r.stops.length).padStart(2,'0');
      $('objective').textContent=missions[stop.kind][0][lang];$('objective-hint').textContent=missions[stop.kind][1][lang];
      const track=$('leg-track');
      if(track.childElementCount!==r.stops.length){track.replaceChildren();r.stops.forEach(()=>track.append(document.createElement('i')));}
      [...track.children].forEach((dot,i)=>{dot.className=i===f.leg?'active':i<f.leg?'done':'';});
      const cue=$('pilot-cue'),headline=cue.querySelector('strong'),sub=cue.querySelector('span'),rec=$('recording');
      let top='',bottom='';rec.style.display='none';
      if(stop.kind==='song' && f.distance<155) {
        top=f.distance>107?this.t('Whale within earshot','已听见鲸歌'):this.t('Hold SPACE to record','按住空格采录');
        bottom=Math.abs(f.bank)>.67?this.t('Level your wings','请保持机翼平稳'):f.speed>=50?this.t('Ease off the throttle','请减小油门'):this.t('Wax cylinder · ','蜡筒录音 · ')+Math.round(f.recorded/stop.seconds*100)+'%';
        rec.style.display='block';rec.firstElementChild.style.width=(f.recorded/stop.seconds*100)+'%';
      } else if(stop.kind==='parcel' && f.distance<145) {
        top=this.t('SPACE · Release mail','空格 · 投下邮件');bottom=f.y>=72?this.t('Descend below 72 m','降至 72 米以下'):this.t('Aim for the lightship','对准灯船甲板');
      } else if(stop.kind==='land') {
        const along=Math.abs(f.z-stop.z),high=f.y>Math.max(22,along*.16+9);
        top=f.y<12?this.t('Flare · level the wings','拉平 · 保持机翼水平'):
          high?this.t('High approach · descend','进近高度偏高 · 下降'):this.t('Water approach','水面进近');
        if(along<135&&f.y>43)top=this.t('High over the quay · go around','码头上空高度偏高 · 复飞');
        bottom=(f.flaps?this.t('Flaps down','襟翼放下'):this.t('F flaps','F 放襟翼'))+'  ·  '+
          (kt>62?this.t('Q to slow','Q 减速'):this.t('Speed safe','空速合适'))+'  ·  '+f.vertical.toFixed(1)+' m/s';
      } else if(f.time<13) {
        top=this.t('↑ ↓ pitch   /   ← → bank','↑ ↓ 俯仰   /   ← → 转弯');bottom=this.t('Q / E throttle · V change view','Q / E 油门 · V 切换视角');
      }
      cue.style.visibility=top?'visible':'hidden';headline.textContent=top;sub.textContent=bottom;
    }
  }
  Wake.Dispatch=Dispatch;
})();
