// Pitch contour, breath noise and two moving vocal resonances for each call.
const calls={
  pain:{duration:.45,pitch:[195,146,87,60],throat:[730,400],mouth:[1260,778],breath:.26,level:.62},
  moan:{duration:.86, pitch:[85,123,75,48], throat:[390,610], mouth:[950,730], breath:.14, level:.28},
  shriek:{duration:.57, pitch:[172,410,302,128], throat:[670,1030], mouth:[1600,2040], breath:.23, level:.23},
  roar:{duration:1.87, pitch:[51,118,83,34], throat:[280,640], mouth:[1140,480], breath:.32, level:.52},
  snarl:{duration:.66, pitch:[64,150,77,42], throat:[370,740], mouth:[880,1300], breath:.29, level:.39},
};
const voiceBuffers=new Map();
const playingCalls=new Set();
function makeCall(profile){
  const {duration,pitch,breath}=profile;
  const buffer=audio.createBuffer(1,Math.ceil(duration*audio.sampleRate),audio.sampleRate);
  const samples=buffer.getChannelData(0);
  let phase=0,rough=0;
  for(let i=0;i<samples.length;i++){
    const t=i/audio.sampleRate;
    const p=i/samples.length;
    const segment=Math.floor(p*3);
    const f=pitch[segment]+(pitch[segment+1]-pitch[segment])*(p*3-segment);
    const air=Math.random()*2-1;
    rough+=.035*(air-rough);
    phase+=f*(1+.05*Math.sin(t*39)+rough*.43)/audio.sampleRate;
    const rasp=2*(phase%1)-1+.5*Math.sin(phase*3.05)+.31*Math.sin(phase*8.7);
    const envelope=Math.min(1,p*11,(1-p)*4)*(.83+.17*Math.sin(t*112));
    samples[i]=(rasp+air*breath)*envelope;
  }
  return buffer;
}
function silenceCalls(){
  for(const source of playingCalls)source.stop();
  playingCalls.clear();
}
function cry(name){
  if(!audio||muted)return;
  const profile=calls[name];
  if(!voiceBuffers.has(name))voiceBuffers.set(name,makeCall(profile));
  const source=audio.createBufferSource();
  source.buffer=voiceBuffers.get(name);
  source.playbackRate.value=.93+Math.random()*.14;
  const gain=audio.createGain();
  gain.gain.value=profile.level;
  gain.connect(output);
  const now=audio.currentTime;
  for(const [from,to] of [profile.throat,profile.mouth]){
    const filter=audio.createBiquadFilter();
    filter.type='bandpass';
    filter.Q.value=3;
    filter.frequency.setValueAtTime(from,now);
    filter.frequency.exponentialRampToValueAtTime(to,now+profile.duration*.82);
    source.connect(filter).connect(gain);
  }
  playingCalls.add(source);
  source.onended=()=>playingCalls.delete(source);
  source.start();
}

function damageSound(){
  if(!audio||muted)return;
  const now=audio.currentTime;
  const noise=audio.createBufferSource();
  noise.buffer=shots[2];
  noise.playbackRate.value=.68;
  const filter=audio.createBiquadFilter();
  filter.type='lowpass';
  filter.frequency.setValueAtTime(3000,now);
  filter.frequency.exponentialRampToValueAtTime(135,now+.2);
  noise.connect(filter).connect(output);
  noise.start(now,0,.32);
  impact(246,31,.45);
  cry('pain');
  for(const delay of [.16,.32]){
    const pulse=audio.createOscillator();
    const volume=audio.createGain();
    pulse.frequency.value=92;
    volume.gain.setValueAtTime(.38,now+delay);
    volume.gain.exponentialRampToValueAtTime(.001,now+delay+.16);
    pulse.connect(volume).connect(output);
    pulse.start(now+delay);
    pulse.stop(now+delay+.16);
  }
}

// Shape a pitched buzz with moving vowel resonances and a short unvoiced T.
function defeatVoice(pitch){
  if(!audio||muted)return;
  const now=audio.currentTime+.08;
  const source=audio.createOscillator();
  source.type='sawtooth';
  for(const [time,hz] of [[0,190],[.21,265],[.28,205],[.43,245],[.51,205],[.65,265],[.74,305],[1.12,163],[1.43,74]]){
    source.frequency.linearRampToValueAtTime(hz*pitch,now+time);
  }
  const amp=audio.createGain();
  for(const [time,level] of [[0,0],[.06,.42],[.22,.45],[.25,.02],[.29,.44],[.43,.37],[.46,.02],[.50,.48],[.63,.44],[.66,0],[.72,0],[.74,.6],[1.18,.49],[1.45,0]]){
    amp.gain.linearRampToValueAtTime(level,now+time);
  }
  amp.connect(output);
  const vowels=[[0,290,2260],[.11,780,1190],[.22,770,1220],[.26,400,1500],[.3,790,1220],[.43,780,1200],[.48,440,1700],[.53,510,2040],[.65,535,2030],[.73,795,1220],[1.44,660,1110]];
  for(const index of [1,2]){
    const filter=audio.createBiquadFilter();
    filter.type='bandpass';
    filter.Q.value=4;
    for(const vowel of vowels)filter.frequency.linearRampToValueAtTime(vowel[index]*Math.sqrt(pitch),now+vowel[0]);
    source.connect(filter).connect(amp);
  }
  const consonant=audio.createBufferSource();
  consonant.buffer=shots[1];
  const level=audio.createGain();
  level.gain.value=.24;
  consonant.connect(level).connect(output);
  consonant.start(now+.69,0,.035);
  playingCalls.add(source);
  source.onended=()=>playingCalls.delete(source);
  source.start(now);
  source.stop(now+1.46);
}

function attackSound(kind){
  if(!audio || muted)return;
  const now=audio.currentTime;
  const repeats=[1,5,4,7][kind];
  for(let i=0;i<repeats;i++){
    const at=now+i*.11;
    const duration=[.92,.24,.38,.16][kind];
    const source=kind===0?audio.createBufferSource():audio.createOscillator();
    const gain=audio.createGain();
    if(kind===0){
      source.buffer=voiceBuffers.get('roar') || makeCall(calls.roar);
      source.playbackRate.value=1.8;
    }else{
      source.type=kind===2?'sine':'triangle';
      const start=[0,620,1540,940][kind]+i*80;
      source.frequency.setValueAtTime(start,at);
      source.frequency.exponentialRampToValueAtTime([0,94,520,1420][kind],at+duration);
    }
    gain.gain.setValueAtTime(.001,at);
    gain.gain.linearRampToValueAtTime(kind===0 ? .12 : .085,at+duration*.22);
    gain.gain.exponentialRampToValueAtTime(.001,at+duration);
    source.connect(gain).connect(output);
    playingCalls.add(source);
    source.onended=()=>playingCalls.delete(source);
    source.start(at);
    source.stop(at+duration);
  }
}
