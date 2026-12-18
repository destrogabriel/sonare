const regions = {"bass": [[28.02, 0.07, 4.22], [29.038, 4.43, 3.48558], [30.094, 8.05558, 4.22], [31.088, 12.41558, 4.22], [32.029, 16.77558, 4.11506], [33.0, 21.03063, 4.06932], [34.031, 25.23995, 3.88612], [35.004, 29.26608, 3.5868], [35.959, 32.99288, 3.20295], [36.926, 36.33583, 2.92467], [37.961, 39.4005, 2.5949], [38.937, 42.1354, 4.22]], "piano": [[46.969, 0.07, 4.22], [50.972, 4.43, 4.22], [53.859, 8.79, 4.22], [56.961, 13.15, 4.22], [59.975, 17.51, 4.22], [62.958, 21.87, 4.22], [65.989, 26.23, 4.22], [69.0, 30.59, 2.97932], [72.016, 33.70932, 3.49029], [75.007, 37.33961, 3.1776], [77.983, 40.65721, 1.98667], [81.015, 42.78388, 2.85921], [83.967, 45.78308, 2.23023]], "kit": [[0.0, 0.07, 1.02], [1.0, 1.23, 1.02], [2.0, 2.39, 1.41998], [3.0, 3.94998, 1.41998], [4.0, 5.50995, 0.52], [5.0, 6.16995, 0.52], [6.0, 6.82995, 0.52], [7.0, 7.48995, 3.02], [8.0, 10.64995, 1.02]]};
const bank={}, channels=['piano','bass','kit'], mixDefaults={piano:82,bass:86,kit:75,strings:65,pad:58,room:18};
let mixer=null, mix={...mixDefaults}, loadingSamples;
try{
 const saved=JSON.parse(localStorage.sonareMixer||'{}');
 for(const k in mix)if(Number.isInteger(saved[k])&&saved[k]>=0&&saved[k]<=100)mix[k]=saved[k]
}catch{}
function soundInfo(){
 const info=document.querySelector('#soundInfo');
 if(info)info.textContent=channels.every(k=>bank[k])?'Gravações prontas · Kawai, Yamaha RBX e bateria acústica':loadingSamples?'Preparando os instrumentos…':'Som sintetizado nos canais sem gravação. Recarregue para tentar novamente.'
}
async function loadSounds(){
 const data=document.querySelector('#soundFiles')?.dataset;
 if(!data)return;
 loadingSamples=true;
 try{
  const decoder=new OfflineAudioContext(1,44100,44100);
  await Promise.allSettled(channels.map(async name=>{
   const response=await fetch(data[name]);
   if(!response.ok)throw Error(name);
   const buf=await decoder.decodeAudioData(await response.arrayBuffer());
   const [,start,len]=regions[name].at(-1);
   if(buf.duration>=start+len)bank[name]=buf
  }))
 }finally{loadingSamples=false;soundInfo()}
}
function mixUI(){
 return '<details class="mixPanel"><summary>Mixagem e ambiente</summary><small id="soundInfo"></small>'+
 Object.entries({piano:'Piano',bass:'Baixo',kit:'Bateria',strings:'Cordas',pad:'Pad',room:'Som da sala'}).map(([k,title])=>
 '<label>'+title+' <output id="vol'+k+'">'+mix[k]+'%</output><input type="range" min="0" max="100" value="'+mix[k]+'" oninput="setVolume(\''+k+'\',+this.value)"></label>').join('')+
 '<button onclick="resetMix()">Restaurar mixagem</button><p>Gravações FreePats · Piano KW e Finger Bass YR (CC0). MuldjordKit de Lars Muldjord, edição FreePats, recortado e convertido para MP3 · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</p></details>'
}
function setVolume(k,v){
 mix[k]=v;
 if(mixer&&mixer.owner===bus)mixer[k].gain.setTargetAtTime(v/100,ctx.currentTime,.025);
 $('#vol'+k).textContent=v+'%';
 try{localStorage.sonareMixer=JSON.stringify(mix)}catch{}
}
function resetMix(){
 for(const k in mixDefaults){setVolume(k,mixDefaults[k]);$('#vol'+k).nextElementSibling.value=mix[k]}
}
function setupMixer(){
 mixer={owner:bus};
 for(const k of [...channels,'strings','pad','room']){
  const g=ctx.createGain();g.gain.value=mix[k]/100;g.connect(bus);mixer[k]=g
 }
 // Short stereo reflections. Keep the low end dry for clear bass attacks.
 const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=260;
 mixer.strings.connect(hp);mixer.piano.connect(hp);mixer.kit.connect(hp);
 const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*.85),ctx.sampleRate);
 for(let c=0;c<2;c++){
  const x=ir.getChannelData(c);
  for(let i=Math.round(ctx.sampleRate*.018);i<x.length;i++)x[i]=(Math.random()*2-1)*Math.exp(-6*i/x.length)
 }
 const reverb=ctx.createConvolver();reverb.buffer=ir;hp.connect(reverb).connect(mixer.room)
}
function outputFor(group){return mixer?.owner===bus?mixer[group]:bus}
function nearest(group,n){
 return regions[group].reduce((best,x)=>Math.abs(n-x[0])<Math.abs(n-best[0])?x:best)
}
function sampleVoice(group,entry,rate,t,d,volume){
 const src=ctx.createBufferSource(),amp=ctx.createGain(),at=ctx.currentTime+Math.max(0,t);
 src.buffer=bank[group];src.playbackRate.value=rate;
 const duration=Math.min(d,entry[2]/rate),end=at+duration;
 const tail=Math.min(duration*.35,group==='piano'?.33:group==='bass'?.095:.06);
 amp.gain.setValueAtTime(volume,at);amp.gain.setValueAtTime(volume,end-tail);
 amp.gain.linearRampToValueAtTime(0,end);
 src.connect(amp).connect(outputFor(group));src.start(at,entry[1]);src.stop(end)
}
function tone(n,t=0,d=1.5,v=.15,low=n<44){
 const group=low?'bass':'piano';
 if(!bank[group])return synthetic(n,t,d,v,low);
 const entry=nearest(group,n);
 sampleVoice(group,entry,2**((n-entry[0])/12),t,d,v*(low?1.88:1.64))
}
function grooveHit(t,b,bar,total,pop,energy=1,sync=false,rhythm=0){
 const kick=rhythm===4?b===4:rhythm===3?[0,4,5].includes(b):b===0||b===4||(pop&&b===3)||(sync&&(b===3||b===7)),snare=rhythm===4?b===4:b===2||b===6;
 if(!bank.kit){if(pop||sync||rhythm===3||b%2===0)drum(t,kick,snare);return}
 const hit=(i,v,delay=0)=>sampleVoice('kit',regions.kit[i],1,t+delay,4,v*energy*(.97+.06*Math.random()));
 if(kick)hit(b===0?1:0,b===0?.66:.52);
 if(snare)hit(b===2?2:3,pop?.37:.29,.006);
 if(!bar&&!b)hit(7,.12);
 if(pop&&bar===total-1&&b===7)hit(8,.105);
 else hit(b%2?4:(b===0?6:5),b%2?(pop?.115:.065):.175,b%2?.008:0)
}
function pianoVoicing(c){
 return [0,c.s.includes('m')?3:4,7,...(c.s.includes('7')?[10]:[])].map(v=>55+((c.n+v+5)%12)).sort((a,b)=>a-b)
}
function bandStep(c,b,bar,count,t,beat,pop,parts){
 if(parts.piano){
  const notes=pianoVoicing(c);
  if(!b||pop&&b===4)notes.forEach((n,i)=>tone(n,t+i*.009,beat*(pop?1.96:3.88),[.126,.112,.135,.095][i]*(b?.73:1),false));
  if(!pop&&b===5)tone(notes[0]+12,t+.011,beat*1.38,.067,false);
  if(pop&&b===7)tone(notes.at(-1),t+.008,beat*.45,.077,false)
 }
 if(parts.bass&&(!b||b===4||pop&&b===7)){
  const root=24+c.n;
  tone(root+(b===4?7:b===7?12:0),t,beat*(b===7?.42:b===4&&pop?1.34:1.89),b===0?.245:.18,true)
 }
 if(parts.kit)grooveHit(t,b,bar,count,pop)
}
if(typeof window!=='undefined')loadSounds().catch(()=>{loadingSamples=false;soundInfo()});
