const bosses=[
  {name:'三つ首のヒュドラ',pitch:.91},
  {name:'火のカボチャ王',pitch:1.22,colors:['#7a1c30','#db4024','#ff952d','#ffec70'],rows:[
    ' s     y',' ss   yy','  ss  yl  y',' ssssyl  yl','aaabbbbyyll','cbbcccbblla',
    'ccbcccbcccba','ccbccbbcccbba','cbbckkkkbccba','bbkkkyykkkcba','bkkkyyyykkkba',
    'bkkkyyykkkbba','bbakkkkkaabba','kbbbaaaabbcba','bbbbbbccccbba','kkbbccckkkba',
    'ykkkkkkkykka','yykyykyyyka','kyyyyyykkba','bkkkkkkbaa','ccbbbbbaa','aaaaaa']},
  {name:'氷のゴーレム',pitch:.72,colors:['#263c77','#396fb7','#77d6fa','#e5fffe'],rows:[
    '   c      y',' y yc    yc',' cyyc   ycc','ccyyc  ycca','yycccbbycca','ccbbaaccbaa',
    'baabbccaaaa','cccbccbbbaa','bbccyycccbba','aaabbbcccbba','akkkaaaakaaa','akkyyyyykka',
    'bbkkkkkkbba','cbaaaaabbaa','ccbbbbcbaa','aaccbcbbaa','kkkaaaaakk','bbkkkkkka',
    'ccbbbbbaa','aaccaabaa','aabbbaa']},
  {name:'夜の大コウモリ',pitch:1.45,colors:['#3a195f','#79339f','#c663ca','#ff8b9e'],rows:[
    '           c','          cc','         cbc','        cbbc','   b   cbybc','  cbc cbbyba',
    'ccbbbcbbyyba','bbbbbbbbyba','cbbccbbbbbba','abbaccccbba','aakkabbbbba','akkkyyakkba',
    'abkkyyykkba','ccbakkkaba','ccbbbaabba','yyaacbbba','bbbaaabb','kkkkkkka','kkkwwkk',
    'yykkwka','byykkaa','aabbaa']}
];
function drawBoss(t,enemy,hit){
  if(enemy.kind===0){
    hydra(t,enemy,hit);
    return;
  }
  const {rows,colors}=bosses[enemy.kind];
  const [shade,base,light,shine]=colors;
  const ink='#110f25';
  const palette={a:shade,b:base,c:light,y:shine,k:ink,s:'#65ac63',w:'#fff7df'};
  const swipe=enemy.strike/.52;
  const wind=swipe?Math.max(0,(swipe-.7)/.3):Math.max(0,1-enemy.time/1.35);
  const strike=Math.sin(swipe*Math.PI);
  const bat=enemy.kind===3;
  const rock=enemy.kind===2;
  const drift=bat?Math.sin(t*3)*12:Math.sin(t*2)*4;
  ctx.save();
  ctx.translate(256,Math.round(96+drift+strike*17+enemy.stun*18+210*(enemy.intro/2.2)**2));
  for(const side of [-1,1]){
    ctx.save();
    ctx.scale(side,1);
    if(bat){
      for(let i=0;i<31;i++){
        const y=Math.round(37-2.6*i+Math.sin(t*6)*i*.94);
        const h=110-i*2-17*Math.abs(Math.sin(i*.34));
        box(50+i*5,y,6,h,ink);
        box(50+i*5,y,6,h-6,i%9===0?base:shade);
        box(50+i*5,y,6,6,light);
      }
    }else{
      for(let i=0;i<6;i++){
        box(0,95+i*10,105-i*7,12,ink);
        box(0,95+i*10,99-i*7,8,i%2?base:shade);
      }
    }
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        if(row[i]===' ')continue;
        box(i*6,j*6,6,6,hit && row[i]!=='k'?'#fff3c4':palette[row[i]]);
      }
    });
    const x=146+wind*27-strike*80;
    const y=94-wind*100+strike*22;
    for(let i=0;i<9;i++){
      const u=i/8;
      const px=54+(x-54)*u,py=91+(y-91)*u+22*Math.sin(u*Math.PI);
      box(px-15,py-14,33,34,ink);
      box(px-12,py-11,28,27,i%2?base:shade);
    }
    box(x-27,y-22,55,44,ink);
    box(x-23,y-18,47,35,base);
    for(let j=-1;j<=1;j++){
      const finger=x+j*16;
      box(finger-7,y-12,14,31,light);
      box(finger-7,y-12,14,7,shine);
      if(!rock)line(finger-4,y+17,finger-13,y+34,6,'#fff0ba');
      if(strike>.62)line(finger,y+15,finger+73,y-74,4,shine);
    }
    ctx.restore();
  }
  ctx.restore();
}
function collapse(t,enemy,remaining){
  const elapsed=1.65-remaining;
  ctx.save();
  ctx.translate(Math.round(Math.sin(elapsed*52)*5),Math.round(235*Math.pow(elapsed/1.65,3)));
  ctx.globalAlpha=Math.min(1,remaining*2);
  drawBoss(t,enemy,elapsed<.15);
  ctx.restore();
  ctx.save();
  ctx.textAlign='center';
  ctx.font='900 25px sans-serif';
  ctx.lineWidth=5;
  ctx.strokeStyle='#120d29';
  ctx.fillStyle='#ffdf75';
  const y=82+Math.round(4*Math.sin(elapsed*15));
  ctx.strokeText('ヤラレター！',256,y);
  ctx.fillText('ヤラレター！',256,y);
  ctx.restore();
}
