'use strict';
(() => {
  const bell = (x,y,z) => ({ kind:'bell', x,y,z, radius:29 });
  const song = (whale,seconds) => ({ kind:'song', whale, seconds });
  const parcel = (x,z) => ({ kind:'parcel', x,y:36,z, radius:84 });
  const harbor = (x,z,heading=0) => ({ kind:'land', x,y:1.5,z, heading, length:300, width:84 });
  Wake.routes = [
    {
      id:'01', name:['Saltglass Sound','盐晶海峡'], shift:['First light','晨光班次'], stamp:['FIRST VOICE','初啼'],
      brief:['Carry a calf’s first song to the keeper at Lantern Quay.','为灯塔守护人捎去幼鲸的第一声长歌。'],
      start:[0,84,225], yaw:0, wind:[.6,0], palette:0,
      whales:[[-135,145,-375,1.08,-.17],[390,170,-1230,.57,-.33]],
      stops:[bell(5,84,-48),song(0,1.65),bell(-24,67,-695),harbor(8,-1150)],
      dock:['Lantern Quay','灯笼码头'], ink:'#bb503a'
    },
    {
      id:'02', name:['Cinder Narrows','余烬水道'], shift:['Last dispatch','日落急邮'], stamp:['SEA COURIER','海上信使'],
      brief:['Two lightships need their evening mail. Fly low and release a parcel over each deck.','两艘灯船正等着晚邮。低空掠过甲板，将邮包送到船上。'],
      start:[40,75,275], yaw:-.07, wind:[3.1,.6], palette:1,
      whales:[[-230,136,-365,.94,-.18],[190,165,-1050,.65,.32]],
      stops:[bell(15,64,3),parcel(-78,-326),parcel(54,-720),harbor(18,-1190)],
      dock:['Cinder Roads','余烬锚地'], ink:'#bb5833'
    },
    {
      id:'03', name:['The Blue Nocturne','蓝夜序曲'], shift:['Moon service','月下夜航'], stamp:['NIGHT CHOIR','夜航合唱'],
      brief:['Collect two voices beneath the aurora and bring their duet home before the tank runs dry.','在极光下采集两头空鲸的声音，趁油箱见底前把二重唱带回港口。'],
      start:[-12,96,260], yaw:.065, wind:[-2.6,1.1], palette:2,
      whales:[[110,129,-140,.86,2.86],[-114,151,-780,1.02,.03]],
      stops:[song(0,2.05),bell(16,110,-475),song(1,2.05),harbor(-14,-1390)],
      dock:['North Star Pier','北辰码头'], ink:'#27727c'
    }
  ];
  Wake.skies=[
    {top:0x448d9e,mid:0xb4c7b3,horizon:0xffcba0,cloud:0xffe6bc,shade:0xd29e8a,
     sun:0xffeebc,light:0xffdf99,water:0x347f86,near:0x155c69,waterLight:0x8acbbd,
     rock:0x816461,stone:0xcf9c76,grass:0x87936b,tree:0x375e53,far:0x817a8e,fog:0xf1c5a7},
    {top:0x777da8,mid:0xf0aa86,horizon:0xffbc78,cloud:0xffdab0,shade:0xb67982,
     sun:0xffde83,light:0xf9b778,water:0x426a7c,near:0x224859,waterLight:0x9eaaa4,
     rock:0x92635f,stone:0xbd8066,grass:0x898166,tree:0x505d55,far:0x947683,fog:0xe9ad96},
    {top:0x102444,mid:0x304b75,horizon:0x7988a0,cloud:0x777e96,shade:0x414f70,
     sun:0xffedc0,light:0xb6d4cf,water:0x224c64,near:0x10374d,waterLight:0x588a95,
     rock:0x455875,stone:0x707686,grass:0x546d74,tree:0x294c59,far:0x5e6a85,fog:0x75839a}
  ];
})();
