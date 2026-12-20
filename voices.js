// Pitch contour, breath noise and two moving vocal resonances for each call.
const calls={
  moan:{duration:.86, pitch:[85,123,75,48], throat:[390,610], mouth:[950,730], breath:.14, level:.28},
  shriek:{duration:.57, pitch:[172,410,302,128], throat:[670,1030], mouth:[1600,2040], breath:.23, level:.23},
  roar:{duration:1.87, pitch:[51,118,83,34], throat:[280,640], mouth:[1140,480], breath:.32, level:.52},
  snarl:{duration:.66, pitch:[64,150,77,42], throat:[370,740], mouth:[880,1300], breath:.29, level:.39},
  fall:{duration:1.28, pitch:[145,110,48,28], throat:[750,260], mouth:[1480,470], breath:.25, level:.4}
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
