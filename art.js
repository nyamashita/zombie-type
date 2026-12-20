const canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;
function box(x,y,w,h,color){
  ctx.fillStyle=color;
  ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function line(x,y,x2,y2,size,color){
  const steps=Math.max(Math.abs(x2-x),Math.abs(y2-y),1);
  for(let i=0;i<=steps;i++) box(x+(x2-x)*i/steps,y+(y2-y)*i/steps,size,size,color);
}
function disk(x,y,r,color){
  for(let j=-r;j<=r;j++){
    const w=Math.round(Math.sqrt(r*r-j*j));
    box(x-w,y+j,w*2+1,1,color);
  }
}
let seed=902;
function random(n){
  seed=seed*16807%2147483647;
  return Math.floor(seed/2147483647*n);
}
function tower(x,y,w,h){
  box(x-w,y,w*2,h,'#222143');
  box(x-w,y,w*.65,h,'#48436a');
  for(let i=0;i<w*3;i++){
    const half=Math.floor(i*.41);
    box(x-half,y-w*3+i,half*2,1,'#151834');
    box(x-half,y-w*3+i,half*.65,1,'#36355a');
  }
  box(x-w-2,y,w*2+4,3,'#121631');
  for(let j=y+7;j<y+h-5;j+=13){
    for(let k=-w+3;k<w-1;k+=6)box(x+k,j,2,5,random(3)?'#121830':'#ffb760');
  }
}
function tree(x,y,dir){
  function branch(a,b,len,dx,width){
    const end=a+dx;
    line(a,b,end,b-len,width,'#10162b');
    if(width<=1)return;
    branch(end,b-len,len*.7,random(20)-10,Math.floor(width*.65));
    branch(end,b-len,len*.5,random(36)-18,Math.floor(width*.48));
  }
  branch(x,y,53,dir*11,10);
  branch(x+dir*7,y-39,22,dir*30,6);
}
function grave(x,y,s){
  const shade='#171b35',rock='#444661';
  box(x-8*s,y-3*s,17*s,4*s,shade);
  box(x-4*s,y-20*s,8*s,18*s,shade);
  box(x-7*s,y-16*s,14*s,5*s,shade);
  box(x-4*s,y-20*s,6*s,17*s,rock);
  box(x-7*s,y-16*s,12*s,3*s,rock);
  box(x-4*s,y-20*s,6*s,s,'#737799');
  box(x-7*s,y-16*s,4*s,s,'#737799');
}
function landscape(){
  const sky=['#101634','#181f4a','#25295d','#383274','#513e85','#734d92','#a65b96','#da788c','#ffac85'];
  sky.forEach((c,i)=>box(0,i*18,512,18,c));
  for(let i=0;i<135;i++)box(random(512),random(110),random(2)+1,1,'#fff3d4');
  for(const [r,c] of [[54,'#958ede16'],[43,'#b5bcff26'],[35,'#bfceff42'],[30,'#ffeac0'],[27,'#fff6d7']])disk(377,52,r,c);
  for(let i=0;i<14;i++)disk(361+random(29),38+random(28),random(4)+1,'#ffebc5');
  for(let i=0;i<38;i++){
    const x=random(512),y=42+random(91);
    for(let j=0;j<5;j++)box(x+random(36),y+random(7),random(58),random(4)+1,'#24265670');
  }
  for(let x=0;x<512;x++){
    const y=116+Math.sin(x/37)*12+Math.sin(x/12)*5+random(4);
    box(x,y,1,65,'#494375');
  }
  for(const [x,y,w] of [[213,101,10],[249,68,13],[268,94,12],[283,75,8],[232,99,11],[305,110,9],[194,115,8]])tower(x,y,w,163-y);
  for(let x=0;x<512;x+=3){
    const h=9+random(18)+Math.abs(x-256)*.16;
    for(let j=0;j<h;j+=3)box(x-j/7,159-h+j,j/3+1,4,'#212641');
  }
  box(0,154,512,134,'#172638');
  for(let y=154;y<288;y++){
    const w=15+(y-154)*1.56;
    box(256-w,y,w*2,1,'#373755');
    for(let i=0;i<16;i++){
      const x=random(512);
      const path=Math.abs(x-256)<w;
      box(x,y,random(10)+2,random(2)+1,path?['#585270','#272c48','#484464'][random(3)]:['#23505a','#193b46','#0d1c31'][random(3)]);
    }
  }
  for(const dir of [-1,1]){
    const edge=dir<0?0:512;
    tree(edge-dir*77,168,-dir);
    tree(edge-dir*12,188,-dir);
    for(let i=0;i<12;i++)grave(256+dir*(54+i*17),165+i*3+random(8),i<6?1:2);
    grave(edge-dir*35,259,4);
    for(let i=0;i<160;i++){
      const x=edge-dir*random(125), y=210+random(82);
      if(Math.abs(x-256)<(y-154)*1.6)continue;
      line(x,y,x+random(7)-3,y-random(9),2,['#0c182b','#1b4950','#337068'][random(3)]);
    }
  }
}
landscape();
const backdrop=document.createElement('canvas');
backdrop.width=512;backdrop.height=288;
backdrop.getContext('2d').drawImage(canvas,0,0);
const glyphs={
 Z:'11111 00001 00010 00100 01000 10000 11111',
 O:'01110 11011 10001 10001 10001 11011 01110',
 M:'10001 11011 11111 10101 10001 10001 10001',
 B:'11110 10001 10001 11110 10001 10001 11110',
 I:'111 010 010 010 010 010 111',
 E:'11111 10000 10000 11110 10000 10000 11111',
 T:'11111 00100 00100 00100 00100 00100 00100',
 Y:'10001 10001 01010 00100 00100 00100 00100',
 P:'11110 10001 10001 11110 10000 10000 10000'
};
function logo(){
  for(const pad of [4,2,0]){
    let x=55;
    for(const char of 'ZOMBIE TYPE'){
      if(char===' '){x+=12;continue;}
      const rows=glyphs[char].split(' ');
      rows.forEach((row,j)=>[...row].forEach((v,i)=>{
        if(v==='0')return;
        const color=['#fffcdb','#fff4b9','#ffe997','#ffcc65','#ffa750','#ff8147','#e25445'][j];
        if(pad===4)box(x+i*7,49+j*9,8,12,'#311831');
        box(x+i*7-pad,43+j*9-pad,8+2*pad,9+2*pad,pad===4?'#0c1024':pad?'#713347':color);
      }));
      x+=(rows[0].length+1)*7;
    }
  }
}
const undead=[
'       kkkkkkk      ',
'     kkgggggggkk    ',
'    kgllllgggdddk   ',
'   kglgggggddkgdk   ',
'   klggggggggggdk   ',
'   kggkkkkggkkkgk   ',
'  dkgkkrwkdkkrwkkd  ',
'  gkgdkkkggdkkkdkd  ',
'   kggggdkkdgggdk   ',
'    kdgkkkkkkkdk    ',
'     kdkwwkwkdk     ',
'  kkkbbdddddabkkk   ',
' kbbbaabbbbaaaabbk  ',
'kbbaakabbbaaaakaabk ',
'kddgdkkaaaabakkgddk ',
'kglggkkbaakaakglggk ',
'kgkgkkaaabbbaakgkgk ',
' k k kppphpppk k k  ',
'     kpppkkppk      ',
'     kppk  kppk     ',
'    kdddk  kddk     ',
'   kkkkkk  kkkkkk   '];
function zombie(x,y,size,t,hit=0,variant=0){
  const palette={k:'#0d1325',g:'#82bd83',l:'#cced9c',d:'#407665',w:'#ffe6ac',r:'#ff393f',p:'#31334b',h:'#e09b56',a:['#64447c','#873750','#235771'][variant],b:['#9d649b','#da6053','#4c91a9'][variant]};
  const stride=Math.sin(t*6+x);
  const s=size/22;
  box(x-size*.39,y-2,size*.78,4,'#101224');
  undead.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const color=palette[row[i]];
      if(!color)continue;
      const step=j>17?(i<10?stride:-stride):Math.abs(stride)*.55;
      box(x+(i-10)*s,y+(j-22-step)*s,Math.ceil(s),Math.ceil(s),hit?'#ffdad0':color);
    }
  });
}
function scene(t){
  ctx.drawImage(backdrop,0,0);
  for(let i=0;i<5;i++){
    const x=322+i*17+5*Math.sin(t+i),y=42+i*6+4*Math.cos(t+i);
    const flap=3*Math.sin(7*t+i);
    line(x-5,y+flap,x,y,2,'#17152c');line(x,y,x+5,y+flap,2,'#17152c');
  }
  for(let i=0;i<32;i++)box((i*157+t*4)%512,171+Math.sin(t+i)*8+(i*67)%100,2,1,'#ffcd73');
}
// Draw successive cross sections from muzzle to receiver in screen space.
function gunView(id,t,kick,aim){
  const pistol=id===0, shotgun=id===2, ak=id===3;
  const ink='#080e1a', dark='#222939',steel='#515c70',silver='#a2acba';
  const mx=256+aim*42, my=(pistol?222:199)+Math.sin(t*2)-kick*10;
  const slope=.84-aim*.35;
  const axis=d=>mx+slope*d;
  function part(start,end,width,colors){
    for(let d=start;d<end;d++){
      const w=Math.round(width*(1+d*.012));
      let left=axis(d)-w;
      for(const [portion,color] of colors){
        box(left,my+d,w*portion+1,1,color);
        left+=w*portion;
      }
    }
  }
  const metal=[[.12,ink],[.34,dark],[.15,silver],[.59,steel],[.23,dark],[.57,ink]];
  const wood=[[.12,ink],[.38,'#743728'],[.14,'#ffb45e'],[.55,'#b8592d'],[.53,'#733624'],[.28,ink]];
  if(kick>.5){
    for(let i=0;i<13;i++){
      const a=i*2.4;
      line(mx,my,mx+Math.cos(a)*(12+i*2),my-15+Math.sin(a)*24,4,'#ff892c');
    }
    disk(Math.round(mx),Math.round(my-6),12,'#ffde61');
    disk(Math.round(mx),Math.round(my-5),7,'#fffde5');
  }
  if(!pistol){
    part(0,56,shotgun?8:6,metal);
    part(0,4,shotgun?9:8,metal);
    if(shotgun){
      box(mx-1,my-3,3,4,'#ff552c');
      part(24,55,15,wood);
      for(let d=26;d<54;d+=4)part(d,d+1,15,[[2,'#47202a']]);
      part(5,66,7,metal);
    }else{
      part(12,18,10,metal);
      if(ak){
        part(20,54,13,wood);
        part(22,49,8,wood);
        for(const d of [26,32,38])box(axis(d)-14,my+d,6,3,ink);
      }else{
        part(19,55,13,metal);
        for(let d=22;d<49;d+=4)part(d,d+2,13,[[.4,ink],[.7,steel],[.9,dark]]);
      }
      const x=axis(11);
      line(x-7,my+11,x-7,my-4,3,ink);
      line(x+6,my+11,x+6,my-4,3,ink);
      if(!ak)box(x-5,my-6,13,3,ink);
      box(x,my-2,2,12,ink);
      box(x,my-2,2,2,'#fda148');
    }
    line(axis(40)-18,my+48,227,288,29,'#182134');
    line(axis(40)-18,my+46,228,288,9,'#415365');
    for(let i=0;i<4;i++)line(axis(35+i*5)-22,my+41+i*5,axis(35+i*5)-10,my+35+i*5,5,i%2?dark:steel);
  }
  const start=pistol?0:52;
  part(start,110,pistol?14:15,metal);
  part(start+3,110,pistol?9:10,[[.12,ink],[.16,silver],[1.46,steel],[.26,dark]]);
  if(pistol){
    box(mx-2,my-4,5,6,ink);
    box(mx-1,my-3,2,2,'#ffddb1');
    for(let d=23;d<41;d+=3)line(axis(d)-19,my+d,axis(d)-12,my+d-4,2,ink);
    part(39,55,15,metal);
    box(axis(44)-17,my+44,35,22,ink);
    box(axis(44)-14,my+46,29,15,dark);
    box(axis(44)-5,my+48,11,18,steel);
  }
  if(!shotgun){
    const d=pistol?33:62;
    const x=axis(d);
    box(x-17,my+d,35,7,ink);
    for(const sign of [-1,1]){
      box(x+sign*10-6,my+d-7,13,10,ink);
      box(x+sign*10-5,my+d-6,11,2,steel);
      box(x+sign*10-1,my+d-3,3,2,'#e7ddad');
    }
    if(ak)line(x+21,my+d+12,x+45,my+d+6,6,ink);
    if(id===1){
      box(x-8,my+d-11,17,17,ink);
      disk(Math.round(x),Math.round(my+d-5),4,steel);
      disk(Math.round(x),Math.round(my+d-5),2,ink);
    }
  }
}
