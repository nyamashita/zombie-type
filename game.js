'use strict';
const el=id=>document.getElementById(id);
const weapons=['M1911','MP5','M870','AK-47'];
const profiles=[
  {pitch:142,body:.068,crack:.025,echo:.21},
  {pitch:170,body:.055,crack:.019,echo:.17},
  {pitch:83,body:.15,crack:.067,echo:.41},
  {pitch:105,body:.10,crack:.046,echo:.32}
];
let audio,output,muted=false;
const shots=[];
function prepareSound(){
  if(muted)return;
  if(audio){audio.resume();return;}
  if(!window.AudioContext)return;
  audio=new AudioContext();
  output=audio.createDynamicsCompressor();
  output.connect(audio.destination);
  for(const p of profiles){
    const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.85),audio.sampleRate);
    const samples=buffer.getChannelData(0);
    let low=0,mid=0;
    for(let i=0;i<samples.length;i++){
      const t=i/audio.sampleRate;
      const noise=Math.random()*2-1;
      low+=(noise-low)*.045;
      mid+=(noise-mid)*.36;
      const snap=(noise-mid)*Math.exp(-t/p.crack);
      const thump=Math.sin(Math.PI*2*p.pitch*(.52*t+.011*(1-Math.exp(-t/.018))));
      const body=(low*3+thump*.47)*Math.exp(-t/p.body);
      const tail=low*Math.exp(-t/p.echo);
      const click=t>.071 && t<.086 ? (noise-mid)*.16 : 0;
      samples[i]=Math.tanh(1.6*snap+body+tail+click)*.53;
    }
    for(const delay of [.058,.123,.209]){
      const offset=Math.floor(delay*audio.sampleRate);
      for(let i=offset;i<samples.length;i++) samples[i]+=samples[i-offset]*.13;
    }
    shots.push(buffer);
  }
}
function fire(){
  if(!audio||muted)return;
  const source=audio.createBufferSource();
  source.buffer=shots[gun];
  source.playbackRate.value=.96+Math.random()*.08;
  source.connect(output);
  source.start();
}

let mode='title',gun=0,length=4,score=0,kills=0,hp=5,streak=0;
let timer=0,spawnIn=0,kick=0,hurt=0,aim=0,last=0;
let enemies=[],target=null,particles=[],recent=[];
const wave=()=>1+Math.floor(kills/8);
const pools=new Map();
for(const word of dictionary){
  if(!pools.has(word.length))pools.set(word.length,[]);
  pools.get(word.length).push({word,remaining:romanize(word)});
}
function options(id,labels,choose){
  labels.forEach((label,i)=>{
    const button=document.createElement('button');
    button.textContent=label;
    button.onclick=()=>{choose(i);button.blur();};
    el(id).append(button);
  });
}
function select(id,index){
  [...el(id).children].forEach((button,i)=>button.setAttribute('aria-pressed',i===index));
}
function arm(i){
  gun=i;
  select('arms',i);
}
function record(){
  const key='zombie-type-best-'+length;
  let best=score;
  try{
    best=Math.max(score,Number(localStorage.getItem(key))||0);
    if(score) localStorage.setItem(key,best);
  }catch{}
  el('best').textContent=length+'文字　最高 '+best;
}
function chooseLength(i){
  length=i+2;
  select('lengths',i);
  record();
}
options('arms',weapons.map((name,i)=>i+1+' '+name),arm);
options('lengths',[2,3,4,5,6,7].map(n=>n+'字'),chooseLength);
arm(0);
chooseLength(2);
el('sound').onclick=()=>{
  muted=!muted;
  el('sound').textContent=muted?'音 OFF':'音 ON';
  el('sound').blur();
  prepareSound();
};
function hud(){
  el('life').textContent='♥'.repeat(hp)+'♡'.repeat(5-hp);
  el('wave').textContent='WAVE '+wave()+'　撃破 '+kills;
  el('score').textContent=streak+' COMBO　'+String(score).padStart(6,'0');
}
function begin(){
  if(mode==='play')return;
  if(mode!=='pause'){
    score=kills=streak=timer=kick=hurt=aim=0;
    hp=5;
    recent=[];
    enemies=[];
    particles=[];
    target=null;
    el('targets').replaceChildren();
    spawn();
  }
  mode='play';
  el('menu').hidden=true;
  el('targets').hidden=el('hud').hidden=false;
  hud();
  prepareSound();
}
el('start').onclick=begin;
function menu(next){
  mode=next;
  const paused=next==='pause';
  el('menu').hidden=false;
  el('hud').hidden=el('targets').hidden=true;
  el('lengths').hidden=paused;
  el('heading').textContent=paused?'一時停止':'撃破 '+kills+' 体　スコア '+score;
  el('hint').textContent=paused?'Enter で再開':'読み仮名の文字数を選んで再挑戦';
  el('start').textContent=paused?'▶　再開　Enter':'▶　もう一度　Enter';
  el('start').focus({preventScroll:true});
  if(!paused){record();score=0;}
}
function pause(){if(mode==='play')menu('pause');}
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function spawn(){
  const lanes=[0,-1,1].filter(lane=>!enemies.some(e=>e.lane===lane));
  if(!lanes.length)return;
  const pool=pools.get(length);
  const unique=pool.filter(item=>!enemies.some(e=>e.word===item.word));
  const distinct=unique.filter(item=>!enemies.some(e=>
    e.remaining(item.remaining('')[0])!==null || item.remaining(e.remaining('')[0])!==null
  ));
  const available=distinct.length?distinct:unique;
  const fresh=available.filter(item=>!recent.includes(item.word));
  const list=fresh.length?fresh:available;
  const item=list[Math.floor(Math.random()*list.length)];
  recent.push(item.word);
  if(recent.length>6)recent.shift();
  const label=document.createElement('div');
  label.className='word';
  const name=document.createElement('div');
  name.textContent=item.word;
  const typed=document.createElement('span');
  const rest=document.createTextNode(item.remaining(''));
  label.append(name,typed,rest);
  el('targets').append(label);
  const lane=enemies.length?lanes[Math.floor(Math.random()*lanes.length)]:0;
  label.style.left=(50+lane*31)+'%';
  enemies.push({...item,lane,label,typed,rest,input:'',depth:0,hit:0,miss:0});
  spawnIn=Math.max(1.1,(1.7+length*.36)/(1+wave()*.09));
}
function remove(e){
  e.label.remove();
  enemies.splice(enemies.indexOf(e),1);
  if(target===e)target=null;
}
function position(e){
  const size=49+e.depth*107;
  return {x:256+e.lane*(126+e.depth*46),y:171+e.depth*108,size};
}
function typeKey(key){
  if(!enemies.length)return;
  if(!target)target=enemies.find(e=>e.remaining(key)!==null);
  const e=target||enemies[0];
  const rest=e.remaining(e.input+key);
  if(rest===null){
    streak=0;
    e.miss=.16;
    e.label.classList.add('miss');
    hud();
    return;
  }
  e.input+=key;
  e.typed.textContent=e.input;
  e.rest.data=rest;
  e.label.style.fontSize=Math.min(1.95,40/(e.input.length+rest.length))+'cqw';
  e.label.classList.add('active');
  e.label.classList.remove('miss');
  e.hit=.065;
  kick=1;
  aim=e.lane;
  fire();
  streak++;
  score+=10+Math.min(10,Math.floor(streak/10));
  const {x,y,size}=position(e);
  for(let i=0;i<(rest?5:24);i++){
    particles.push({x,y:y-size*.63,vx:Math.random()*150-75,vy:-Math.random()*110,life:.15+Math.random()*.32});
  }
  if(!rest){
    kills++;
    score+=50;
    remove(e);
    if(!enemies.length)spawnIn=.25;
    record();
  }
  hud();
}
window.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.repeat||event.isComposing)return;
  const key=event.key;
  if(key==='Enter' && mode!=='play'){
    if(event.target instanceof HTMLButtonElement && event.target!==el('start'))return;
    event.preventDefault();
    begin();
  }else if(key==='Escape')pause();
  else if(/^[1-4]$/.test(key))arm(Number(key)-1);
  else if(mode==='play' && /^[a-z'-]$/i.test(key))typeKey(key.toLowerCase());
});
function update(dt){
  timer+=dt;
  kick=Math.max(0,kick-dt*7);
  hurt=Math.max(0,hurt-dt*3);
  if(!target&&!kick)aim*=Math.exp(-dt*7);
  spawnIn-=dt;
  if(spawnIn<=0)spawn();
  for(const e of [...enemies]){
    e.depth+=dt*Math.min(2.4,1+wave()*.075)/(6+length*1.04);
    e.hit=Math.max(0,e.hit-dt);
    if(e.miss>0){
      e.miss-=dt;
      if(e.miss<=0)e.label.classList.remove('miss');
    }
    if(e.depth>=1){
      remove(e);
      hp--;
      streak=0;
      hurt=1;
      hud();
      if(!hp){menu('over');return;}
    }
  }
  for(const p of particles){
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    p.vy+=330*dt;
    p.life-=dt;
  }
  particles=particles.filter(p=>p.life>0);
}
function frame(time){
  const dt=Math.min(.06,(time-last)/1000);
  last=time;
  if(mode==='play')update(dt);
  if(mode==='play'){
    scene(timer);
    for(const e of enemies){
      const {x,y,size}=position(e);
      zombie(x,y,size,timer,e.hit,e.lane+1);
      e.label.style.top=(y-size-6)/2.88+'%';
    }
    for(const p of particles)box(p.x,p.y,3,3,p.life>.2?'#ffea89':'#f77c43');
    gunView(gun,timer,kick,aim);
    if(hurt)box(0,0,512,288,'rgba(249,48,45,'+hurt*.29+')');
  }else{
    scene(time/1000);
    zombie(66,254,123,time/1000,0,0);
    zombie(448,254,123,time/1000,0,1);
    logo();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
