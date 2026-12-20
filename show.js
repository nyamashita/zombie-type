const mark={
  N:'10001 11001 11001 10101 10011 10011 10001',
  Y:'10001 10001 01010 00100 00100 00100 00100',
  g:'00000 01111 10001 10001 01111 00001 01110',
  a:'00000 01110 00001 01111 10001 01111 00000',
  m:'00000 11010 10101 10101 10101 10101 00000',
  e:'00000 01110 10001 11111 10000 01111 00000',
  s:'00000 01111 10000 01110 00001 11110 00000'
};
function opening(t){
  box(0,0,512,288,'#080d21');
  for(let i=0;i<65;i++){
    const angle=i*2.4;
    const radius=(i*53+t*t*90)%320;
    box(256+Math.cos(angle)*radius,140+Math.sin(angle)*radius,2,2,i%2?'#3d5786':'#826390');
  }
  let x=94;
  for(const [i,letter] of [...'NYgames'].entries()){
    const size=i<2?10:7;
    const drop=Math.pow(Math.max(0,1-(t-i*.076)*3),2)*-170;
    const rows=mark[letter].split(' ');
    rows.forEach((row,j)=>[...row].forEach((bit,k)=>{
      if(bit==='0')return;
      const left=x+k*size-j*2;
      const top=drop+(i<2?101:117)+j*size;
      const glint=Math.abs(left-((t-.9)*420))<18;
      box(left,top+5,size+1,size,'#553778');
      box(left,top,size+1,size,glint?'white':i<2?(j<4?'#fff4ac':'#ff9859'):'#79f4eb');
    }));
    x+=6*size+(i===1?10:0);
  }
  const width=Math.min(173,Math.max(0,(t-.4)*200));
  box(256-width,187,2*width,2,'#60568c');
  if(t>2.1){
    for(let i=0;i<18;i++){
      const w=Math.max(0,Math.min(512,(t-2.1)*1000-i*7));
      ctx.drawImage(backdrop,0,i*16,w,16,0,i*16,w,16);
    }
  }
}

let musicEnabled=true,musicQuiet,musicBus,step=0,nextBeat=0,track='';
function note(pitch,at,duration,volume,type){
  const osc=audio.createOscillator();
  const amp=audio.createGain();
  osc.type=type;
  osc.frequency.value=440*2**((pitch-69)/12);
  amp.gain.setValueAtTime(.0001,at);
  amp.gain.linearRampToValueAtTime(volume,at+.009);
  amp.gain.exponentialRampToValueAtTime(.0001,at+duration);
  osc.connect(amp).connect(musicBus);
  osc.start(at);
  osc.stop(at+duration);
}
const tunes={
  title:{tempo:104,bass:[50,46,41,48],melody:[69,74,76,77,76,74,72,69,65,69,72,74,72,69,67,64]},
  road:{tempo:130,bass:[38,34,41,36],melody:[62,69,65,69,70,69,65,62,60,65,69,72,67,64,60,64]},
  hydra:{tempo:158,bass:[38,39,34,33],melody:[74,73,74,69,75,74,70,67,65,69,70,74,73,69,64,61]}
};
function scoreMusic(){
  if(!audio)return;
  if(!musicBus){
    musicBus=audio.createGain();
    musicBus.connect(output);
  }
  const now=audio.currentTime;
  const song=boss && mode==='play'?'hydra':mode==='play'?'road':'title';
  const quiet=muted||!musicEnabled||mode==='pause'||document.hidden;
  if(musicQuiet!==quiet){
    musicQuiet=quiet;
    musicBus.gain.setTargetAtTime(quiet?0:1,now,.02);
  }
  if(quiet)return;
  if(track!==song || nextBeat<now-.2){
    track=song;
    nextBeat=now+.015;
    step=0;
  }
  const {tempo,bass,melody}=tunes[song];
  const tick=15/tempo;
  while(nextBeat<now+.09){
    const root=bass[Math.floor(step/8)%4];
    if(step%2===0){
      const pitch=melody[(step/2)%16];
      note(pitch+(step>=32 && step%8===4?12:0),nextBeat,tick*3,.036,'square');
      note(root+(step%4?12:0),nextBeat,tick*3,.13,'triangle');
    }else if(song!=='title'){
      note(root+[19,24,27,24][Math.floor(step/2)%4],nextBeat,tick*1.6,.022,'square');
    }
    if(step%4===0 && song!=='title')note(step%8?54:33,nextBeat,.115,.074,'sine');
    nextBeat+=tick;
    step=(step+1)%64;
  }
}

// Half of a horned river dragon's head, mirrored about the snout.
const dragonFace=[
'           w',
'          wy',
'     l   wyg',
'    lt  wygg',
' l  ltk wygk',
' tl ltttyggk',
'  tllllttgk ',
' lllhlltttk ',
'httlltttdkk ',
'tttddkkkktll',
'ddkkfffkdtk ',
'ttkfwfkdtkk ',
'ltddkktttk  ',
'llllttttk   ',
'ttkdkttkk   ',
'ttddttkk    ',
'yyyyyyk     ',
'kwwkkwk     '
];
// Reuse pixel circles for the moving necks on lower-power devices.
const scales=new Map();
function neckScale(x,y,r,bright){
  const key=r*2+Number(bright);
  if(!scales.has(key)){
    const tile=document.createElement('canvas');
    tile.width=tile.height=68;
    const brush=tile.getContext('2d');
    for(const [dx,dy,radius,color] of [[0,0,r+3,'#100e29'],[0,0,r,'#114052'],[-3,-2,r-4,bright?'#4cd9b0':'#168481']]){
      brush.fillStyle=color;
      for(let j=-radius;j<=radius;j++){
        const w=Math.round(Math.sqrt(radius*radius-j*j));
        brush.fillRect(34+dx-w,34+dy+j,w*2+1,1);
      }
    }
    scales.set(key,tile);
  }
  ctx.drawImage(scales.get(key),x-34,y-34);
}
function monster(t,boss,hit){
  const ink='#100e29',deep='#114052',teal='#168481',light='#4cd9b0',gold='#ffbb54',cream='#fff1b3';
  const palette={k:ink,d:deep,t:teal,l:light,h:'#c3ffe2',w:cream,y:gold,g:'#b55b40',f:'#ff452b'};
  const rise=Math.max(0,1-boss.intro/2.2);
  const wind=Math.max(0,1-boss.time/1.35);
  const swipe=boss.strike/.52;
  const lift=swipe ? Math.max(0,(swipe-.69)/.31) : wind*wind;
  const thrust=swipe ? Math.sin((1-swipe)*Math.PI) : 0;
  ctx.save();
  ctx.translate(0,Math.round(210*(1-rise)**2+boss.stun*28));
  function limb(x,y,endX,endY,r){
    for(const [size,color] of [[r,ink],[r-2,deep],[r-5,teal]]){
      line(x-size,y-size,endX-size,endY-size,size*2,color);
    }
  }
  function head(index){
    const center=index===0;
    const s=center?4:3;
    const sway=Math.sin(t*2.3+index*2);
    const x=Math.round(256+index*121+sway*8);
    const y=Math.round((center?96:69)+Math.sin(t*3+index)*4-lift*9+thrust*14);
    const jaw=Math.round(2+lift*9+thrust*7+Math.sin(t*4)*2);
    for(let j=0;j<=22;j++){
      const u=j/22;
      const neckX=Math.round(256+(x-256)*u+index*45*Math.sin(u*Math.PI)+sway*6);
      const neckY=Math.round(240+(y+16*s-240)*u);
      const r=Math.round((center?29:24)-u*7);
      neckScale(neckX,neckY,r,j%3===0);
      box(neckX-10,neckY-6,19,10,j%2?gold:'#d37a42');
    }
    box(x-s*5,y+s*15,10*s,5*s+jaw,ink);
    box(x-s*4,y+s*17,8*s,2*s+jaw,'#bd3046');
    box(x-s*5,y+s*19+jaw,10*s,s,gold);
    for(const side of [-1,1]){
      box(x+side*s*3,y+18*s+jaw,s,2*s,cream);
      for(let j=0;j<dragonFace.length;j++){
        const row=dragonFace[j];
        for(let i=0;i<row.length;i++){
          const code=row[i];
          if(code===' ')continue;
          const color=hit && code!=='k'?'#fff1c9':palette[code];
          box(x+(side<0?-i-1:i)*s,y+j*s,s,s,color);
        }
      }
    }
  }
  head(-1);
  head(1);
  for(let i=0;i<9;i++){
    const width=90-Math.abs(i-3)*7;
    box(256-width,202+i*7,width*2,9,ink);
    box(261-width,202+i*7,width*2-10,6,i%2?deep:teal);
  }
  head(0);
  for(const side of [-1,1]){
    const elbowX=256+side*(105+lift*48);
    const elbowY=226-lift*37;
    const x=256+side*(150+lift*22-thrust*107);
    const y=204-lift*94+thrust*32+Math.sin(t*3)*4;
    limb(256+side*64,212,elbowX,elbowY,22);
    limb(elbowX,elbowY,x,y,17);
    disk(Math.round(x),Math.round(y),23,ink);
    disk(Math.round(x),Math.round(y),19,teal);
    for(let i=-1;i<=1;i++){
      const finger=x+i*15;
      box(finger-7,y+1,15,20,ink);
      box(finger-5,y,11,14,light);
      box(finger-5,y+12,10,9,gold);
      line(finger-3,y+19,finger-side*9,y+29,5,cream);
      if(swipe>.32 && swipe<.9)line(finger,y+28,finger+side*69,y-53,3,'#fff3ac');
    }
  }
  ctx.restore();
}
function reveal(t,boss){
  const p=1-boss.intro/2.2;
  box(0,0,512,288,'rgba(15,5,37,'+(.52*(1-p))+')');
  for(let j=0;j<35;j++){
    const x=(j*137)%512,y=277-(p*300+j*73)%280;
    box(x,y,2,5,j%2?'#ffe39c':'#64f4bf');
  }
  if(p>.18 && p<.26)box(0,0,512,288,'#fff2b96b');
  monster(t,boss,0);
  const band=Math.min(1,p*7,(1-p)*6);
  box(0,0,512,36*band,'#080c1d');
  box(0,288-36*band,512,36*band,'#080c1d');
  ctx.save();
  ctx.globalAlpha=band;
  ctx.textAlign='center';
  ctx.font='bold 17px sans-serif';
  ctx.fillStyle='#ffda86';
  ctx.fillText('三つ首のヒュドラ',256,25);
  ctx.restore();
}
