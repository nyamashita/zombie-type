// The scenery is painted once per location, then animated weather is overlaid.
const scenery=[backdrop];
function frozenPeak(cx,top,width){
  for(let y=top;y<158;y++){
    const w=Math.round((y-top)*width);
    const ridge=Math.round(w*.25*Math.cos(y/14));
    const snow=y<top+30+Math.sin(y*.33)*6;
    box(cx-w,y,w+ridge,1,snow?'#dafcff':'#668fb8');
    box(cx+ridge,y,w-ridge,1,snow?'#85bddd':'#344d87');
  }
}
function pine(x,y,h){
  box(x-2,y-h,5,h,'#132646');
  for(let j=0;j<4;j++){
    for(let k=0;k<h*.32;k++){
      const w=Math.floor(k*(.44+j*.12));
      box(x-w,y-h+j*h*.19+k,w*2+1,1,k<h*.18?'#a8e6f6':'#143759');
    }
  }
}
function pumpkin(x,y,s){
  box(x-s,y-5*s,s*2,3*s,'#686539');
  for(const i of [-1,1,0]){
    disk(x+i*s*2,y,s*3,'#35172a');
    disk(x+i*s*2,y,s*3-1,i?'#bb3722':'#ef6b1c');
  }
  for(const sign of [-1,1])box(x+sign*s*2-s,y-s,s*2,s,'#fff074');
  box(x-s*2,y+s,s*4,s,'#711326');
}
function cavernSpike(x,y,h,sign){
  for(let j=0;j<h;j++){
    const w=Math.floor((h-j)*.24);
    box(x-w,y+sign*j,w*2+1,1,'#110f2b');
    box(x+w*.4,y+sign*j,w*.6+1,1,'#46205c');
  }
}
function paintStage(kind){
  const frost=kind===2,cave=kind===3;
  const sky=frost?['#111d4a','#20406a','#286e93','#64c1c9','#aeeae9']:
    cave?['#140f30','#302059','#622f85','#ae559d','#f4929b']:
    ['#341331','#701c35','#b93937','#ee652b','#ffba53'];
  sky.forEach((color,i)=>box(0,32*i,512,32,color));
  for(let i=0;i<100;i++)box(random(512),random(138),1,1,'#ffffc5');
  if(frost){
    for(let x=0;x<512;x+=2){
      const y=42+19*Math.sin(x*.025)+13*Math.sin(x*.056);
      box(x,y,2,random(27)+21,'#52edba73');
      box(x,y+19,2,17,'#b5fff336');
    }
    for(const [x,y] of [[45,55],[428,45],[342,72],[160,64],[210,88]])frozenPeak(x,y,1.05);
    for(let x=0;x<512;x+=9)pine(x,159,random(38)+19);
  }else if(cave){
    for(const r of [46,39,32])disk(253,94,r,r===32?'#ffb99d':'#ff808233');
    for(let x=0;x<512;x+=18)cavernSpike(x,0,random(45)+19+Math.floor(Math.abs(x-256)*.26),1);
    for(let x=0;x<512;x+=12)cavernSpike(x,164,random(38)+10,-1);
    for(const x of [10,58,455,494]){
      cavernSpike(x,0,208,1);
      cavernSpike(x,189,160,-1);
    }
  }else{
    disk(132,83,42,'#ffb339');
    disk(132,83,36,'#ffe998');
    for(let x=0;x<512;x+=2){
      const y=115+Math.sin(x*.025)*16+Math.sin(x*.08)*5;
      box(x,y,2,65,'#631d32');
    }
    for(let i=0;i<12;i++)tree(random(512),166,i%2?1:-1);
    for(let x=0;x<512;x+=16)box(x,133+random(10),5,35,'#331420');
    box(0,149,512,5,'#311326');
  }
  const ground=frost?'#638eae':cave?'#13102c':'#311623';
  const road=frost?'#b0d9e1':cave?'#463361':'#80352a';
  for(let y=157;y<288;y++){
    const distance=y-157;
    const w=17+distance*1.45;
    box(0,y,512,1,ground);
    box(256-w,y,w*2,1,road);
    for(let i=0;i<14;i++)box(random(512),y,random(15)+2,1,i%2?'#15152d38':'#ffefd52b');
  }
  for(const sign of [-1,1]){
    for(let j=0;j<10;j++){
      const x=256+sign*(44+22*j),y=162+j*j+random(9);
      if(frost)pine(x,y,30+j*10);
      else if(cave)cavernSpike(x,y,random(42)+j*9,-1);
      else pumpkin(x,y,2+Math.floor(j*.6));
    }
  }
  const layer=document.createElement('canvas');
  layer.width=512;
  layer.height=288;
  layer.getContext('2d').drawImage(canvas,0,0);
  return layer;
}
function battlefield(t,waveNumber){
  const kind=(waveNumber-1)%bosses.length;
  if(kind===0){scene(t);return;}
  if(!scenery[kind])scenery[kind]=paintStage(kind);
  ctx.drawImage(scenery[kind],0,0);
  if(kind===3){
    for(let i=0;i<10;i++)batSprite((t*27+91*i)%560-24,69+Math.sin(t+i)*17+i*6,1,t+i);
    return;
  }
  for(let i=0;i<65;i++){
    const snow=kind===2;
    const x=(i*83+t*16+Math.sin(t+i)*9+12)%512;
    const y=(i*71+t*(22+i%4*8))%288;
    box(x,snow?y:288-y,2,i%3+1,snow?'#f5ffff':'#ffb238');
  }
}

function batSprite(x,y,s,t){
  const wing=Math.sin(t*13)*5;
  for(const sign of [-1,1]){
    for(let i=1;i<10;i++){
      const top=y+s*wing*i/9;
      box(x+sign*i*s,top,s+1,s*(5-i*.48+Math.sin(i*2)),'#100b24');
    }
    box(x+sign*s,y-2*s,s,6*s,'#201132');
    box(x+sign*s,y,s,s,'#ff586e');
  }
}
function flame(x,y,r){
  disk(x,y,r,'#ff381aba');
  disk(x,y,r*.73,'#ff9723');
  disk(x,y,r*.42,'#fff8ae');
}
function shard(x,y,r){
  for(let i=-r;i<=r;i++){
    const width=Math.round((r-Math.abs(i))*.52);
    box(x-width,y+i,width+1,1,'#cdffff');
    box(x,y+i,width+1,1,'#55baff');
    box(x+width,y+i,2,1,'#4169cb');
  }
  box(x-1,y-r,2,r*2,'white');
}
function breath(t,p){
  for(const index of [-1,0,1]){
    const x=256+index*121+Math.sin(t*2.3+index*2)*8;
    const y=(index?123:170)+Math.sin(t*3+index)*4;
    for(let i=0;i<19;i++){
      const u=i/18;
      if(u>p)break;
      const offset=Math.sin(3*i+t*22)*u*17;
      flame(x-index*85*u+offset,y+u*104,Math.round(5+u*35+Math.sin(t*26+i)*3));
    }
  }
}
function fireRain(t,p){
  for(let i=0;i<7;i++){
    const u=Math.max(0,p*1.27-(i*3%7)*.045);
    const x=52+i*68+Math.sin(i)*26*(1-u);
    const y=45+219*u*u;
    const radius=6+Math.round(u*21);
    for(let k=3;k>0;k--)flame(x+Math.sin(k+t*14)*5,y-k*radius*.8,radius*(1-k*.22));
    flame(x,y,radius);
    for(const side of [-1,1])box(x+side*radius*.45-2,y-2,4,5,'#8a1a1a');
  }
}
function iceVolley(t,p){
  for(const sign of [-1,1]){
    for(let i=0;i<4;i++){
      const u=Math.max(0,p*1.25-.08*i);
      const x=256+sign*(153-23*i+(i*40-113)*u);
      const y=114+Math.sin(t*5+i)*5+(75+i*20)*u*u;
      const r=Math.round(12+u*u*29);
      line(x,y,x+sign*16*u,y-55*u,3,'#89f3ff98');
      shard(x,y,r);
    }
  }
}
function swarm(t,p){
  for(let i=0;i<16;i++){
    const angle=i*2.4+t*(1-p);
    const x=256+Math.sin(angle)*(118+p*88);
    const y=117+Math.cos(angle)*49+p*p*126;
    batSprite(x,y,1+p*(2+i%3),t+i);
  }
}
const attacks=[breath,fireRain,iceVolley,swarm];
function cast(t,enemy){
  const remaining=enemy.time;
  if(!enemy.strike && remaining>1.25)return;
  const progress=enemy.strike?1:Math.max(0,1-remaining/.92);
  ctx.save();
  ctx.globalAlpha=enemy.strike?enemy.strike/.52:Math.min(1,(1.25-remaining)*4);
  attacks[enemy.kind](t,progress);
  ctx.restore();
}
