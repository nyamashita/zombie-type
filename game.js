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

let mode='opening',gun=0,length=4,score=0,kills=0,hp=5,streak=0;
let timer=0,spawnIn=0,kick=0,hurt=0,aim=0,last=0;
let enemies=[],target=null,particles=[],recent=[];
const quota=6;
let round=1,cleared=0,boss=null,shake=0;
let arrivals=0,fallen=null,level=2;
// The level is also the maximum number of zombies on screen.
const presets=[
  {approach:1.55,spacing:1.6,attack:1.75,runners:false},
  {approach:1.22,spacing:1.35,attack:1.3,runners:true},
  {approach:1,spacing:1,attack:1,runners:true},
  {approach:.94,spacing:.68,attack:.85,runners:true},
  {approach:.88,spacing:.48,attack:.72,runners:true}
];
function difficulty(wave=round){
  const settings=presets[level-1];
  const pace=.40+.60*Math.pow(.81,wave-1);
  return {
    approach:(6+length*1.04)*pace/1.075*settings.approach,
    spacing:(1.7+length*.36)*(.33+.59*Math.pow(.84,wave-1))*settings.spacing,
    attack:Math.max(1.6,(3.4+length*.73)*pace*settings.attack)
  };
}
function bossHud(){
  el('hud').hidden=mode!=='play' || !!boss?.intro;
  el('boss').hidden=!boss || boss.intro>0 || mode!=='play';
  if(!boss)return;
  el('health').textContent=boss.hp+' / '+boss.max;
  el('bar').firstElementChild.style.width=100*boss.hp/boss.max+'%';
  const seconds=Math.ceil(boss.time*10)/10;
  el('countdown').textContent='こうげきまで '+seconds.toFixed(1)+' 秒';
  el('countdown').classList.toggle('danger',seconds<=2);
}
function beginBoss(){
  const max=Math.min(8,3+round);
  const interval=Number(difficulty().attack.toFixed(1));
  const kind=(round-1)%bosses.length;
  el('boss').querySelector('strong').textContent=bosses[kind].name;
  boss={kind,max,hp:max,interval,time:interval,strike:0,stun:0,intro:2.2};
  silenceCalls();
  cry('roar');
  impact(158,35,1.3);
  hud();
}
function takeHit(){
  hp--;
  streak=0;
  hurt=1;
  shake=.44;
  damageSound();
  hud();
  if(!hp){
    mode='defeat';
    bossHud();
    el('targets').hidden=true;
    record();
  }
}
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
  const baseKey='zombie-type-best-'+length;
  const key=baseKey+'-level-'+level;
  let best=score;
  let previous=0;
  try{
    previous=Math.max(Number(localStorage.getItem(baseKey))||0,
      Number(localStorage.getItem(baseKey+'-count-'+level))||0);
    best=Math.max(score,Number(localStorage.getItem(key))||0);
    if(score) localStorage.setItem(key,best);
  }catch{}
  el('best').textContent=length+'文字　レベル'+level+'　最高 '+best+(previous?'　前の記録 '+previous:'');
}
function describeLevel(){
  const first=difficulty(1);
  const crowd=level===1?'1体ずつ':'最大'+level+'体・'+first.spacing.toFixed(1)+'秒ごと';
  el('summary').textContent='WAVE 1　'+crowd+'　ボスのこうげきまで '+first.attack.toFixed(1)+'秒';
  record();
}
function chooseLength(i){
  length=i+2;
  select('lengths',i);
  describeLevel();
}
options('arms',weapons.map((name,i)=>i+1+' '+name),arm);
options('lengths',[2,3,4,5,6,7].map(n=>n+'字'),chooseLength);
function chooseLevel(i){
  level=i+1;
  select('counts',i);
  describeLevel();
}
options('counts',['1','2','3','4','5'],chooseLevel);
chooseLevel(1);
arm(0);
chooseLength(2);
let introTime=0;
function skipOpening(){
  if(mode!=='opening')return;
  mode='title';
  document.querySelector('main').classList.remove('opening');
  el('skip').hidden=true;
  el('menu').hidden=false;
}
el('skip').onclick=skipOpening;
document.addEventListener('pointerdown',prepareSound,{once:true});
document.addEventListener('keydown',prepareSound,{once:true});
el('music').onclick=()=>{
  musicEnabled=!musicEnabled;
  el('music').textContent=musicEnabled?'BGM ON':'BGM OFF';
  el('music').blur();
  prepareSound();
  scoreMusic();
};
el('sound').onclick=()=>{
  muted=!muted;
  if(muted)silenceCalls();
  el('sound').textContent=muted?'音 OFF':'音 ON';
  el('sound').blur();
  prepareSound();
};
function impact(start,end,duration){
  if(!audio || muted)return;
  const now=audio.currentTime;
  const tone=audio.createOscillator();
  const volume=audio.createGain();
  tone.type='triangle';
  tone.frequency.setValueAtTime(start,now);
  tone.frequency.exponentialRampToValueAtTime(end,now+duration);
  volume.gain.setValueAtTime(.28,now);
  volume.gain.exponentialRampToValueAtTime(.001,now+duration);
  tone.connect(volume).connect(output);
  tone.start(now);
  tone.stop(now+duration);
}
function hud(){
  el('life').textContent='♥'.repeat(hp)+'♡'.repeat(5-hp);
  el('wave').textContent=fallen?'WAVE '+(round-1)+' CLEAR!':'WAVE '+round+(boss?'　BOSS':'　ボスまで '+(quota-cleared)+'体');
  bossHud();
  el('score').textContent=streak+' COMBO　'+String(score).padStart(6,'0');
}
function begin(){
  if(mode==='play')return;
  if(mode!=='pause'){
    score=kills=streak=timer=kick=hurt=aim=0;
    hp=5;
    round=1;
    arrivals=cleared=shake=0;
    fallen=null;
    boss=null;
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
function showResult(){
  mode='over';
  el('stats').textContent='WAVE '+round+'　／　たおした数 '+kills+' 体';
  el('points').textContent='スコア '+score;
  el('result').hidden=false;
  el('home').focus({preventScroll:true});
  impact(300,53,1.25);
}
function showMenu(paused){
  mode=paused?'pause':'title';
  bossHud();
  el('menu').hidden=false;
  el('hud').hidden=el('targets').hidden=true;
  el('lengths').hidden=paused;
  el('level').hidden=paused;
  el('heading').textContent=paused?'ひと休み':'ひらがなの文字数';
  el('hint').textContent=paused?'Enter でつづける':'半角英字で入力　し → shi / si　ち → chi / ti';
  el('start').textContent=paused?'▶　つづける　Enter':'▶　ゲーム開始　Enter';
  el('start').focus({preventScroll:true});
}
el('home').onclick=()=>{
  el('result').hidden=true;
  score=0;
  boss=null;
  el('targets').replaceChildren();
  showMenu(false);
};
function pause(){
  if(mode!=='play')return;
  silenceCalls();
  showMenu(true);
}
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause();
  scoreMusic();
});
function fitWord(e,letters){
  const width=e.crowded ? 77/5 : 24;
  e.label.style.fontSize=Math.min(1.95,width/(letters*.61))+'cqw';
}
function spawn(){
  if(!boss && enemies.length+cleared>=quota)return;
  const count=boss?1:level;
  if(enemies.length>=count)return;
  const lane=[0,-1,1,-2,2].find(slot=>!enemies.some(e=>e.lane===slot));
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
  const speed=difficulty();
  const runnerCount=Math.min(3,Math.floor(round/2));
  const slot=boss ? 0 : arrivals++%quota;
  const runner=presets[level-1].runners && slot%2===1 && slot<runnerCount*2;
  const travel=runner ? speed.approach/2.35 : speed.approach;
  label.className=runner ? 'word runner' : 'word';
  if(!boss)cry(runner?'shriek':'moan');
  const name=document.createElement('div');
  name.textContent=item.word;
  const typed=document.createElement('span');
  const rest=document.createTextNode(item.remaining(''));
  label.append(name,typed,rest);
  el('targets').append(label);
  const offset=lane*(count>3 ? .2 : .31);
  const crowded=count>3;
  if(crowded)label.classList.add('crowded');
  label.style.left=(50+offset*100)+'%';
  const enemy={...item,runner,travel,lane,offset,crowded,label,typed,rest,input:'',damage:0,depth:0,hit:0,miss:0};
  fitWord(enemy,rest.data.length);
  enemies.push(enemy);
  spawnIn=speed.spacing;
}
function remove(e){
  e.label.remove();
  enemies.splice(enemies.indexOf(e),1);
  if(target===e)target=null;
  if(!boss && !enemies.length)spawnIn=.25;
}
function position(e){
  const size=49+e.depth*(e.crowded?320/5:107);
  return {x:256+e.offset*(464+48*e.depth),y:122+size+e.depth*e.depth*(157-size),size};
}
function typeKey(key){
  if(!enemies.length)return;
  if(!target){
    target=enemies.filter(e=>e.remaining(key)!==null)
      .sort((a,b)=>(1-a.depth)*a.travel-(1-b.depth)*b.travel)[0];
  }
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
  fitWord(e,e.input.length+rest.length);
  e.label.classList.add('active');
  e.label.classList.remove('miss');
  e.hit=.065;
  kick=1;
  aim=e.offset*3;
  fire();
  streak++;
  score+=10+Math.min(10,Math.floor(streak/10));
  const {x,y,size}=boss?{x:256,y:245,size:138}:position(e);
  e.damage=Math.max(e.damage,e.input.length/(e.input.length+rest.length));
  shake=rest ? .054 : .15;
  burst(x,y,size,!rest && !boss,!!boss);
  if(!rest){
    remove(e);
    score+=50;
    impact(115,38,.27);
    impact(570,1180,.135);
    if(boss){
      silenceCalls();
      boss.hp--;
      boss.time=boss.interval;
      boss.stun=.28;
      boss.strike=0;
      if(boss.hp){
        spawn();
      }else{
        kills++;
        score+=500;
        shake=.32;
        impact(186,30,.85);
        burst(x,y,210,true,true);
        fallen=boss;
        defeatVoice(bosses[boss.kind].pitch);
        boss=null;
        round++;
        arrivals=0;
        cleared=0;
        spawnIn=1.65;
      }
    }else{
      kills++;
      cleared++;
      if(cleared===quota)beginBoss();

    }
    record();
  }
  hud();
}
window.addEventListener('keydown',event=>{
  if(event.ctrlKey||event.metaKey||event.altKey||event.repeat||event.isComposing)return;
  const key=event.key;
  if(mode==='defeat')return;
  if(mode==='over'){
    if(key==='Enter'){
      event.preventDefault();
      el('home').click();
    }
    return;
  }
  if(mode==='opening'){
    if(['Enter','Escape',' '].includes(key)){
      event.preventDefault();
      skipOpening();
    }
    return;
  }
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
  for(const p of particles){
    p.x+=p.vx*dt;
    p.y+=p.vy*dt;
    p.vy+=330*dt;
    p.life-=dt;
  }
  particles=particles.filter(p=>p.life>0);
  kick=Math.max(0,kick-dt*7);
  hurt=Math.max(0,hurt-dt*1.65);
  if(!target&&!kick)aim*=Math.exp(-dt*7);
  shake=Math.max(0,shake-dt);
  if(boss){
    if(boss.intro>0){
      boss.intro=Math.max(0,boss.intro-dt);
      if(!boss.intro){
        spawn();
        hud();
      }
      return;
    }
    const seconds=Math.ceil(boss.time*10)/10;
    const before=boss.time;
    boss.time-=dt;
    if(before>1.25 && boss.time<=1.25)cry('snarl');
    if(before>.92 && boss.time<=.92)attackSound(boss.kind);
    boss.strike=Math.max(0,boss.strike-dt);
    boss.stun=Math.max(0,boss.stun-dt);
    if(boss.time<=0){
      boss.strike=.52;
      boss.time=boss.interval;
      takeHit();
      if(!hp)return;
    }
    if(seconds!==Math.ceil(boss.time*10)/10)bossHud();
  }else{
    // A full screen pauses the reinforcement clock, so clearing a slot
    // never brings in another enemy immediately.
    if(enemies.length<level)spawnIn-=dt;
    if(spawnIn<=0 && enemies.length+cleared<quota){
      if(fallen){
        fallen=null;
        hud();
      }
      spawn();
    }
  }
  for(const e of [...enemies]){
    if(!boss)e.depth+=dt/e.travel;
    e.hit=Math.max(0,e.hit-dt);
    if(e.miss>0){
      e.miss-=dt;
      if(e.miss<=0)e.label.classList.remove('miss');
    }
    if(e.depth>=1){
      remove(e);
      takeHit();
      if(!hp)return;
    }
  }

}
function frame(time){
  const dt=Math.min(.06,(time-last)/1000);
  last=time;
  scoreMusic();
  if(mode==='opening'){
    introTime+=dt;
    opening(introTime);
    if(introTime>=7.65)skipOpening();
    requestAnimationFrame(frame);
    return;
  }
  if(mode==='play')update(dt);
  if(mode==='defeat'){
    timer+=dt;
    hurt=Math.max(0,hurt-dt*1.65);
    shake=Math.max(0,shake-dt);
    if(boss)boss.strike=Math.max(0,boss.strike-dt);
    if(!hurt)showResult();
  }
  if(mode==='play'||mode==='defeat'){
    ctx.save();
    ctx.translate(Math.round(shake*16*Math.sin(timer*94)),Math.round(shake*12*Math.cos(timer*121)));
    battlefield(timer,fallen ? round-1 : round);
    if(fallen)collapse(timer,fallen,spawnIn);
    if(boss?.intro){
      reveal(timer,boss);
      effects();
      ctx.restore();
      requestAnimationFrame(frame);
      return;
    }
    for(const e of enemies){
      const {x,y,size}=position(e);
      if(boss){
        drawBoss(timer,boss,e.hit);
        e.label.style.top='33%';
        continue;
      }
      zombie(x+e.hit*40,y-e.hit*42,size,timer,e.hit,(e.lane+3)%3,e.damage,e.runner);
      e.label.style.top=(y-size-6)/2.88+'%';
    }
    effects();
    ctx.restore();
    ctx.save();
    if(boss)ctx.translate(47,13);
    gunView(gun,timer,kick,aim);
    ctx.restore();
    if(boss)cast(timer,boss);
    if(hurt)injury(hurt,boss?.kind);
  }else{
    scene(time/1000);
    zombie(66,254,123,time/1000,0,0);
    zombie(448,254,123,time/1000,0,1);

  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
