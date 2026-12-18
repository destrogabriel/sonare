// Normalized autocorrelation. Average neighbouring samples to limit CPU on mobile.
function measuredPitch(input,rate){
 const skip=Math.max(1,Math.floor(rate/15000)),sr=rate/skip;
 const count=Math.floor(input.length/skip),x=new Float32Array(count);
 let avg=0,energy=0;
 for(let i=0;i<count;i++){
  let v=0;for(let j=0;j<skip;j++)v+=input[i*skip+j];
  avg+=(x[i]=v/skip)
 }
 avg/=count;
 for(let i=0;i<count;i++){x[i]-=avg;energy+=x[i]*x[i]}
 if(energy/count<.000006)return 0;
 const maxLag=Math.min(Math.floor(count/2),Math.ceil(sr/27));
 const r=new Float32Array(maxLag+1),size=count-maxLag;
 let peak=0;
 for(let lag=1;lag<=maxLag;lag++){
  let dot=0,power=0;
  for(let i=0;i<size;i++){
   const a=x[i],b=x[i+lag];dot+=a*b;power+=a*a+b*b
  }
  r[lag]=2*dot/(power||1)
 }
 const peaks=[];
 for(let i=Math.floor(sr/1110);i<maxLag;i++){
  if(r[i]>.78&&r[i]>r[i-1]&&r[i]>=r[i+1]){
   peaks.push(i);peak=Math.max(peak,r[i])
  }
 }
 const i=peaks.find(k=>r[k]>=peak*.94);
 if(!i)return 0;
 const adjust=(r[i-1]-r[i+1])/(2*(r[i-1]-2*r[i]+r[i+1]));
 return sr/(i+adjust)
}
function noteGate(){
 let prev=null,count=0,held=null,quiet=0;
 return f=>{
  const pitch=69+12*Math.log2(f/440),note=Math.round(pitch);
  if(!f||note<22||note>84||Math.abs(note-pitch)>.42){
   if(++quiet>=2)held=null;
   prev=null;count=0;return null
  }
  quiet=0;
  count=prev===note?count+1:1;prev=note;
  if(count<3||held===note)return null;
  held=note;return note
 }
}
let earActive=false;
function stopEar(){
 if(!earActive)return;
 earActive=false;
 if($('#earSwitch'))$('#earSwitch').textContent='Usar microfone';
 if($('#listening'))$('#listening').textContent=''
}
async function toggleEar(){
 if(earActive){stop();return}
 if(exercise.complete)lesson(exercise.i);
 const out=$('#listening');
 if(!navigator.mediaDevices?.getUserMedia){out.textContent='Use HTTPS ou localhost e permita o microfone. Você pode praticar na tela.';return}
 try{
  audio();earActive=true;
  const token=session,gate=noteGate();
  $('#earSwitch').textContent='Desligar microfone';
  out.textContent='Aguardando permissão…';
  const capture=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  if(session!==token){capture.getTracks().forEach(t=>t.stop());return}
  stream=capture;
  const analyser=ctx.createAnalyser();
  analyser.fftSize=ctx.sampleRate>60000?16384:8192;
  const source=ctx.createMediaStreamSource(stream);source.connect(analyser);
  const data=new Float32Array(analyser.fftSize);
  stream.getAudioTracks()[0].onended=()=>{if(session===token){stop();out.textContent='O microfone foi desconectado.'}};
  function readNote(){
   if(session!==token)return;
   analyser.getFloatTimeDomainData(data);
   const f=measuredPitch(data,ctx.sampleRate),n=gate(f);
   out.textContent=f?'Microfone ativo · '+oct(Math.round(69+12*Math.log2(f/440)))+' · '+f.toFixed(1)+' Hz':'Microfone ativo · sustente uma nota por meio segundo.';
   if(n!==null)schoolNote(n,true);
   if(session===token)timer=setTimeout(readNote,75)
  }
  readNote()
 }catch(e){
  if(!out.isConnected||!earActive)return;
  stop();out.textContent='Microfone indisponível. Confira a permissão do navegador ou pratique na tela.'
 }
}
if(typeof window!=='undefined')window.addEventListener('pagehide',stop);
