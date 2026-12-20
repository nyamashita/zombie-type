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
function zombie(x,y,size,t,hit=0,variant=0,damage=0){
  const palette={k:'#0d1325',g:'#82bd83',l:'#cced9c',d:'#407665',w:'#ffe6ac',r:'#ff393f',p:'#31334b',h:'#e09b56',a:['#64447c','#873750','#235771'][variant],b:['#9d649b','#da6053','#4c91a9'][variant]};
  const stride=Math.sin(t*6+x);
  const s=size/22;
  box(x-size*.39,y-2,size*.78,4,'#101224');
  undead.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const color=palette[row[i]];
      if(!color)continue;
      const edge=Math.abs(i-9.5);
      const breakPoint=(j>=11 ? 1.06-edge*.112 : 1.33-edge*.105)+(i*17+j*13)%7*.031;
      if(damage>breakPoint)continue;
      const chipped=damage>0 && breakPoint-damage<.065;
      const step=j>17?(i<10?stride:-stride):Math.abs(stride)*.55;
      box(x+(i-10)*s,y+(j-22-step)*s,Math.ceil(s),Math.ceil(s),chipped?'#9bffbf':hit && row[i]!=='k'?'#ffe7ae':color);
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
