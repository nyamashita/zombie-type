const demonRows=[
'                   y',
'                  yl',
'                 ylg',
'                ylgk',
'          r    yylgk',
'         ror  yyllgk',
'    a   ryor  yllgk ',
'   abba roor yylggk ',
'  abccbarrrbyylggk  ',
' abcdcbbaaayyllgk   ',
'abccbbbbbbayllgk    ',
'bccbadccbbbaagk     ',
'ccbaabbddccbbak     ',
'cbkkkaabbbbaak      ',
'baorrrkkkkaabk      ',
'barwyyrrokrabk      ',
'cbarrrraakkbbak     ',
'dcbbaaaayllcbak     ',
'cdbbayyllggbaak     ',
'kccaklllggbbak      ',
'kkkaylygkabak       ',
'rrkkylgkbaaak       ',
'roorkgkkbbbk        ',
'rrrkkkkcbbak        ',
'kkkkyyccbak         ',
'yyyyyllbak          ',
'lllllggak           ',
'gggggak             '
];
function monster(t,boss,hit){
  const danger=boss.time<1.4;
  const attack=boss.strike>0;
  const colors={k:'#110d23',a:'#32193f',b:'#682965',c:'#b54d89',d:'#ff9688',
    y:'#fff5b4',l:'#e9ad64',g:'#9e5141',r:'#cd164c',o:'#ff6728',w:'#fff'};
  const cx=256+Math.round(boss.stun*8*Math.sin(t*70));
  const y=100+Math.round(Math.sin(t*3)*3+boss.stun*12);
  const scale=attack?6:5;
  box(142,244,228,10,'#0b0d20');
  for(const sign of [-1,1]){
    function block(x,top,w,h,color){
      box(cx+(sign<0?-x-w:x),top,w,h,color);
    }
    for(let i=0;i<11;i++){
      const tip=y+26+i*4+Math.round(Math.sin(t*4)*6);
      const distance=56+i*11;
      block(distance,tip,12,98-i*6,colors.k);
      block(distance,tip+5,10,79-i*5,colors.b);
      block(distance,tip+8,10,52-i*4,colors.a);
      block(distance,tip,11,4,colors.c);
    }
    for(let i=0;i<26;i++){
      const w=110-Math.floor(i*i/10);
      block(0,162+i*4,w,5,colors.k);
      block(0,162+i*4,w-7,5,colors.a);
      if(i%6<3)block(8,162+i*4,w-20,4,colors.b);
    }
    for(let j=0;j<demonRows.length;j++){
      const row=demonRows[j];
      for(let i=0;i<row.length;i++){
        const code=row[i];
        if(code===' ')continue;
        const flame=code==='r' && danger;
        block(i*scale,y+j*scale,scale,scale,hit && code!=='k'?'#ffd199':flame?'#fff697':colors[code]);
      }
    }
    const handY=attack?205:danger?133:191+Math.sin(t*4+sign)*5;
    const reach=attack?64:99;
    block(reach-10,handY+4,64,42,colors.k);
    block(reach-6,handY,56,34,colors.b);
    for(let i=0;i<4;i++){
      const x=reach+i*14;
      const top=handY+Math.abs(i-1)*6;
      block(x-2,top,16,39,colors.k);
      block(x,top,12,25,colors.c);
      block(x,top,12,6,colors.d);
      block(x,top+24,12,9,colors.l);
      block(x,top+24,6,15,colors.y);
      block(x-4,top+36,7,7,colors.y);
    }
    if(attack)for(let i=0;i<3;i++)line(cx+sign*(170+i*15),120,cx+sign*(20+i*20),262,4,'#fffbdc');
  }
}

function burst(x,y,size,finish,large){
  const count=finish?(large?98:42):10;
  const shades=large?['#ffb43b','#ce4e92','#923371','#fffa9f']:['#8cfac0','#418c80','#a084de','#dbffa8'];
  for(let i=0;i<count;i++){
    const angle=Math.random()*Math.PI*2;
    const speed=(finish?60:30)+Math.random()*(large?190:108);
    const spark=i%3===0;
    particles.push({
      x:x+(Math.random()-.5)*size*(finish ? .7 : .16),
      y:y-size*(finish ? .12+Math.random()*.74 : .57),
      vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-54,
      life:(finish ? .38 : .14)+Math.random()*.24,
      color:spark?'#fff4ad':shades[i%4],width:spark?2:3+Math.random()*(finish?6:3),spark
    });
  }
}
function effects(){
  for(const p of particles){
    if(p.spark)line(p.x,p.y,p.x-p.vx*.053,p.y-p.vy*.053,2,p.color);
    else{
      const w=Math.ceil(p.width*Math.min(1,p.life*6));
      box(p.x-1,p.y-1,w+2,w+2,'#231831');
      box(p.x,p.y,w,w,p.color);
      box(p.x,p.y,w,1,'#fff1bb');
    }
  }
}

// Pixel-stepped silhouettes in local coordinates, anchored at the muzzle.
function gunView(id,t,kick,aim){
  const pistol=id===0,mp5=id===1,pump=id===2,ak=id===3;
  const ink='#080d1b',black='#161c2b',dark='#30394a',metal='#566579',edge='#91a2b1',shine='#d8e0df';
  const walnut='#622b22',wood='#ac4c24',gold='#f29042',glove='#383c3e';
  ctx.save();
  ctx.translate(Math.round(266+aim*67+kick*8),Math.round((pistol?196:175)+Math.sin(t*2)*1.6-kick*[9,6,15,10][id]));
  function shape(color,...points){
    ctx.beginPath();
    for(let i=0;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
    ctx.closePath();
    ctx.fillStyle=color;
    ctx.fill();
  }
  function stripe(x,y,w,h,color){
    line(x,y,x+w,y+h,2,color);
  }
  if(kick>.56){
    for(let i=0;i<13;i++){
      const a=i*2.4;
      const r=12+(i*17)%26;
      shape('#ff852d',-8,-2,Math.cos(a)*r,-10+Math.sin(a)*r,8,3);
    }
    disk(0,-6,12,'#ffdb64');
    disk(-2,-8,7,'#fffde2');
  }
  // Wrist, cuff and fingers wrapping the fore-end.
  if(!pistol){
    shape(ink,-79,125,-37,78,-16,68,4,40,33,38,76,86,56,131);
    shape('#354353',-69,122,-32,82,6,83,26,123);
    shape('#566676',-64,121,-30,86,-15,85,-36,100);
    shape(black,-40,83,-17,70,26,85,37,122,11,116);
    stripe(-37,84,50,28,metal);
    shape(glove,-15,69,4,43,38,42,50,91,17,101);
    for(let i=0;i<4;i++){
      const x=-12+i*7,y=61-i*6;
      box(x,y,14,14,ink);box(x+2,y+1,11,10,'#635848');box(x+2,y+1,10,3,'#a18b6a');
    }
  }
  if(pistol){
    shape(ink,12,123,16,68,30,48,68,41,103,73,128,115);
    shape(glove,19,111,20,69,33,55,68,64,73,100);
    for(let i=0;i<3;i++){
      box(20+i*4,66+i*10,33,10,black);
      box(22+i*4,66+i*10,26,7,'#72614c');
    }
    const slide=Math.round(kick*12);
    ctx.translate(slide,slide*.6);
    shape(ink,-9,1,-4,-5,14,-5,84,37,94,49,94,82,56,90,-8,24);
    shape(metal,-6,1,12,-2,83,41,53,44);
    shape(edge,-4,0,10,-2,78,39,59,39);
    shape(dark,-6,4,51,46,52,72,-5,21);
    stripe(-5,3,56,42,shine);
    stripe(-3,18,55,49,metal);
    shape(black,13,8,26,7,47,20,32,21);
    stripe(18,9,15,10,edge);
    for(let i=0;i<7;i++)stripe(28+i*3,32+i*2,0,17,ink);
    box(52,43,40,32,ink);box(55,46,34,24,dark);
    box(57,48,29,15,metal);box(60,50,23,13,black);
    disk(72,56,6,ink);disk(72,56,3,edge);
    box(65,64,14,15,ink);box(68,66,8,10,metal);
    box(0,-10,5,10,ink);box(1,-9,3,4,'#fff5b4');
    box(49,33,45,12,ink);box(65,33,11,6,edge);
    for(const x of [52,80]){box(x,34,10,2,metal);box(x+3,38,4,3,'#fff5b4');}
  }else{
    // Barrel and front sight.
    shape(ink,-7,-1,6,-4,88,43,47,66,-7,12);
    shape(metal,-5,0,4,-2,72,40,54,47);
    stripe(-5,1,61,47,edge);
    shape(black,-6,6,45,48,43,56,-6,11);
    if(pump){
      shape(ink,1,22,19,16,103,79,62,99,2,40);
      shape(walnut,4,23,18,20,92,74,55,88,4,37);
      shape(wood,5,24,19,23,68,59,41,65);
      for(let i=0;i<8;i++)stripe(8+i*5,29+i*4,0,12,walnut);
      shape(ink,-8,-3,6,-6,128,64,78,82,-8,12);
      shape(dark,-6,-1,5,-4,117,65,84,74);
      stripe(-5,0,90,71,edge);
      stripe(1,-3,109,65,metal);
      shape(black,-1,-5,4,-6,111,56,99,61);
      box(-1,-9,4,5,'#ff7245');
    }else{
      const h=ak?14:10;
      box(8,-h,4,h+13,ink);box(24,-h,4,h+13,ink);
      box(11,6,16,8,ink);box(17,-7,3,16,ink);
      box(17,-7,3,2,'#ffab5a');
      if(mp5){box(10,-14,16,4,ink);box(13,-15,10,2,metal);}
      shape(ink,10,22,32,12,106,60,74,89,10,44);
      shape(ak?walnut:dark,13,25,31,16,95,60,66,80,13,43);
      shape(ak?wood:metal,14,27,30,17,88,55,56,67);
      stripe(15,26,47,40,ak?gold:edge);
      if(ak){
        stripe(17,33,40,35,walnut);
        stripe(18,39,37,32,wood);
        for(let i=0;i<3;i++)stripe(23+i*11,31+i*8,6,4,ink);
        shape(ink,19,9,28,7,82,41,62,48,19,22);
        shape(wood,23,11,28,10,76,40,63,44,23,21);
        stripe(25,12,39,26,gold);
      }else{
        for(let i=0;i<7;i++)stripe(18+i*6,26+i*4,-1,13,black);
        stripe(25,14,57,36,ink);
        box(22,10,11,6,ink);
      }
    }
    // Receiver cover, bevels, pins and sight assembly.
    shape(ink,49,61,57,45,79,37,103,39,238,115,107,136,48,83);
    shape(dark,52,62,65,48,144,114,103,123,52,82);
    shape(black,54,71,107,110,99,117,54,82);
    stripe(56,63,68,49,metal);
    for(const [x,y] of [[60,78],[74,90],[95,103]]){
      disk(x,y,4,ink);disk(x,y,2,metal);box(x-1,y-2,2,1,edge);
    }
    shape(metal,54,57,77,41,99,41,227,112,141,116);
    shape(edge,56,57,69,47,163,115,135,115);
    shape(black,86,43,99,42,221,112,196,115);
    stripe(55,58,79,56,shine);
    if(ak){
      for(let i=0;i<4;i++)stripe(84+i*14,73+i*10,31,-14,dark);
      shape(ink,50,52,61,38,87,36,101,45,90,58,61,59);
      box(56,37,36,10,dark);box(58,32,13,11,ink);box(78,32,13,11,ink);
      stripe(59,32,10,0,metal);stripe(79,32,10,0,metal);
      stripe(155,79,38,-6,ink);box(184,69,14,8,ink);
    }else if(mp5){
      box(83,60,52,15,ink);box(87,60,44,6,metal);
      disk(108,48,20,ink);disk(108,48,16,dark);disk(108,48,12,black);
      disk(108,48,6,edge);disk(108,48,4,ink);
      for(let i=0;i<5;i++)box(89+i*8,66,3,6,dark);
    }else{
      shape(black,72,46,90,44,141,71,110,76);
      shape(edge,80,48,89,47,134,70,115,72);
      stripe(87,49,33,21,shine);
      stripe(113,84,48,29,dark);
    }
  }
  ctx.restore();
}
