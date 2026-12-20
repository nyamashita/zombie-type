'use strict';

const canvas = document.querySelector('#screen');
const ctx = canvas.getContext('2d');
const overlay = document.querySelector('#overlay');
const start = document.querySelector('#start');
const sound = document.querySelector('#sound');
const weapons = [
  { name:'M1911', color:'#b4ada0', width:32, rise:7, tone:100 },
  { name:'MP5', color:'#697874', width:42, rise:5, tone:135 },
  { name:'M870', color:'#977051', width:48, rise:12, tone:56 },
  { name:'AK-47', color:'#af774a', width:45, rise:9, tone:75 }
];
const words = 'ash fog rot dusk claw grit bone rust gate mire bite howl drift ember crypt ghoul black trace rubble hollow breach shadow graveyard blackout outpost midnight infection survivors barricade'.split(' ');
let gun = 0, muted = false, audio, best = 0;
try { best = Number(localStorage.getItem('dead-letter-best')) || 0; } catch {}
const record = document.querySelector('#record');
function showRecord() { record.textContent = '最高スコア ' + best; }
showRecord();

function selectGun(index) {
  gun = index;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === gun)));
}
const buttons = weapons.map((weapon, i) => {
  const button = document.createElement('button');
  button.textContent = (i + 1) + ' ' + weapon.name;
  button.onclick = () => selectGun(i);
  document.querySelector('#arms').append(button);
  return button;
});
selectGun(0);

sound.onclick = () => {
  muted = !muted;
  sound.setAttribute('aria-pressed', String(muted));
  sound.textContent = muted ? '音を出す' : '消音';
};

function shot() {
  if (muted || !audio || audio.state !== 'running') return;
  const now = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(weapons[gun].tone, now);
  osc.frequency.exponentialRampToValueAtTime(32, now + .09);
  gain.gain.setValueAtTime(.13, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + .12);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + .12);
}
let mode = 'ready', enemies = [], target = null, score = 0, kills = 0, hp = 5;
let elapsed = 0, spawnIn = .3, flash = 0, hurt = 0, last = 0;
let lane = 0;
const wave = () => 1 + Math.floor(kills / 8);

function begin() {
  if (mode === 'play') return;
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch {}
  if (mode !== 'pause') {
    enemies = []; target = null; score = 0; kills = 0; hp = 5;
    elapsed = 0; spawnIn = .3; flash = 0; hurt = 0; lane = 0;
  }
  mode = 'play';
  overlay.hidden = true;
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}
start.onclick = begin;

function menu(next, title, message, label) {
  mode = next;
  overlay.hidden = false;
  document.querySelector('#title').textContent = title;
  document.querySelector('#message').textContent = message;
  start.textContent = label;
  start.focus({preventScroll:true});
}
function pause() {
  if (mode === 'play') menu('pause', '一時停止', 'Enterでゲームに戻る', '再開 ［Enter］');
}
window.addEventListener('blur', pause);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

window.addEventListener('keydown', event => {
  if (event.isComposing || event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
  if (event.key === 'Enter' && mode !== 'play' && !(event.target instanceof HTMLButtonElement && event.target !== start)) {
    event.preventDefault(); begin(); return;
  }
  if (event.key === 'Escape') { pause(); return; }
  if (/^[1-4]$/.test(event.key)) selectGun(Number(event.key) - 1);
  if (mode !== 'play' || !/^[a-z]$/i.test(event.key)) return;
  const key = event.key.toLowerCase();
  if (!target) {
    target = enemies.filter(e => e.word[0] === key).sort((a,b) => b.depth - a.depth)[0] || null;
  }
  if (!target || key !== target.word[target.typed]) return;
  target.typed++;
  target.hit = .12;
  flash = .10;
  shot();
  score += 10;
  if (target.typed === target.word.length) {
    enemies = enemies.filter(e => e !== target);
    target = null;
    kills++;
    score += 30;
  }
  if (score > best) {
    best = score;
    showRecord();
    try { localStorage.setItem('dead-letter-best', String(best)); } catch {}
  }
});

function spawn() {
  const candidates = words.slice(Math.min(12, (wave()-1)*3), Math.min(words.length, 14 + wave()*3))
    .filter(word => !enemies.some(e => e.word[0] === word[0]));
  if (!candidates.length) return;
  const word = candidates[Math.floor(Math.random()*candidates.length)];
  const lanes = [0, -1, 1, -2, 2];
  while (enemies.some(e => e.lane === lanes[lane % lanes.length])) lane++;
  const freeLane = lanes[lane++ % lanes.length];
  enemies.push({ word, typed:0, depth:0, lane:freeLane, hit:0 });
}

function update(dt) {
  elapsed += dt;
  flash = Math.max(0, flash-dt);
  hurt = Math.max(0, hurt-dt);
  spawnIn -= dt;
  if (spawnIn <= 0 && enemies.length < 5) {
    spawn();
    spawnIn = Math.max(.8, 2.8 - wave()*.19);
  }
  for (const e of enemies) {
    e.depth += dt * Math.min(.22, .082 + wave()*.008);
    e.hit = Math.max(0, e.hit-dt);
    if (e.depth < 1) continue;
    hp--;
    hurt = .3;
    if (target === e) target = null;
  }
  enemies = enemies.filter(e => e.depth < 1);
  if (hp <= 0) menu('over', 'GAME OVER', 'スコア ' + score + ' ／ 撃破 ' + kills + ' ／ WAVE ' + wave(), 'もう一度 ［Enter］');
}

function rect(x,y,w,h,color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
}
function poly(color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.fill();
}
function label(value,x,y,color,size=12,align='left') {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.font = 'bold ' + size + 'px monospace';
  ctx.fillText(value,x,y);
}
function background() {
  rect(0,0,480,270,'#222d34');
  rect(310,32,29,29,'#b8a477');
  rect(315,27,19,40,'#b8a477');
  for (let i=0;i<26;i++) {
    const x=i*19, h=12+(i*i*11)%43;
    rect(x,128-h,17,h,'#192326');
    if(i%3===0) rect(x+4,132-h,3,4,'#766445');
  }
  rect(0,128,480,142,'#303831');
  poly('#42463b',[[218,128],[262,128],[451,270],[29,270]]);
  poly('#565345',[[239,133],[242,133],[249,270],[231,270]]);
  for (let side of [-1,1]) {
    for(let i=0;i<5;i++) {
      const x=240+side*(42+i*i*10), y=133+i*i*6;
      rect(x-2-i,y-17-i*8,4+i*2,17+i*8,'#171e1c');
      rect(x-8-i*2,y-18-i*8,16+i*4,4+i,'#232b27');
    }
  }
}

const sprite = [
  '....ssss....','...ssssss...','...dssdds...','...srsrrs...','...ssddss...','....ssss....',
  '..jjjjjjjj..','.ssjjjjjjss.','ss.jjjjjj.ss','s..jkbkjj..s','...jjjjjj...',
  '...pppppp...','...pp.ppp...','...pp..pp...','..ddd..ddd..'
];
function zombie(e,index) {
  const s=1.15+e.depth*4.6;
  const x=240+e.lane*(53+e.depth*39);
  const y=135+e.depth*83-Math.abs(Math.sin(elapsed*8+e.lane))*s;
  rect(x-6*s,y-2,12*s,4,'#292e27');
  const palette={s:'#91a16b',d:'#465638',r:'#ff755d',j:['#6e5249','#536775','#66714e'][index%3],k:'#302c28',b:'#986248',p:'#343b40'};
  sprite.forEach((row,i) => [...row].forEach((pixel,j) => {
    if (palette[pixel]) rect(x+(j-6)*s,y+(i-15)*s,Math.ceil(s),Math.ceil(s),e.hit ? '#ef9c78' : palette[pixel]);
  }));
  const nameY=y-15*s-6, width=e.word.length*7.3;
  const center = 240 + e.lane * 92;
  if (Math.abs(x-center) > 6) {
    poly('#afa890', [[center-1,nameY+3],[center+1,nameY+3],[x,y-15*s]]);
  }
  rect(center-width/2-4,nameY-11,width+8,15,target===e ? '#604d29' : '#141d1c');
  label(e.word,center-width/2,nameY,'#f7f2df',12);
  if(e.typed) label(e.word.slice(0,e.typed),center-width/2,nameY,'#ffd275',12);
}

function weaponView() {
  const w = weapons[gun];
  const x=288, y=224+flash*w.rise*8;
  poly('#292923',[[x-10,y+9],[x+13,y+1],[x+w.width+47,270],[x-11,270]]);
  poly(w.color,[[x-8,y],[x+12,y-4],[x+w.width,256],[x+18,258]]);
  poly('#4a4e47',[[x-8,y],[x+18,258],[x+18,270],[x-9,y+13]]);
  rect(x-4,y-4,7,5,'#171b1a');
  if(gun===2 || gun===3) poly('#805c41',[[x+7,y+10],[x+24,y+14],[x+w.width+8,266],[x+22,263]]);
  if(flash) {
    poly('#e99b4c',[[x,y+5],[x-24,y-8],[x-10,y-10],[x-20,y-30],[x,y-16],[x+12,y-23],[x+8,y-8],[x+21,y-6]]);
    poly('#ffebaa',[[x,y+1],[x-10,y-13],[x,y-9],[x+9,y-13]]);
  }
}

function frame(time) {
  const dt=Math.min(.05,(time-last)/1000);
  last=time;
  if(mode==='play') update(dt);
  background();
  [...enemies].sort((a,b)=>a.depth-b.depth).forEach(zombie);
  weaponView();
  if(hurt) {
    rect(0,0,480,5,'#bb513d'); rect(0,265,480,5,'#bb513d');
  }
  rect(0,0,480,23,'#141c1c');
  label('HP '+Math.max(0,hp)+'/5',10,16,'#ff9b7f');
  label('WAVE '+wave(),240,16,'#ffd275',12,'center');
  label('SCORE '+score,470,16,'#f1e9d3',12,'right');
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
