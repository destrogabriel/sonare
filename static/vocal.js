// Pitch-class evidence from a solo melody. Scores rank keys, not probabilities.
const vocal=(()=>{
 const major=[0,2,4,5,7,9,11],minor=[0,2,3,5,7,8,10];
 const keyName=k=>N[k%12]+(k>=12?' menor':' maior');
 function analyseNotes(frames,live=false){
  // Ignore isolated pitch glitches and limit the influence of long held notes.
  const clean=frames.map((n,i)=>n===frames[i-1]||n===frames[i+1]?n:null);
  const notes=clean.filter(n=>n!==null);
  if(notes.length<36||new Set(notes).size<4)return [];
  const counts=Array(12).fill(0);
  const endings=Array(12).fill(0);
  for(let i=0;i<clean.length;){
   const n=clean[i];let end=i+1;
   while(end<clean.length&&clean[end]===n)end++;
   if(n!==null){
    counts[n]+=Math.min(10,end-i);
    if(end-i>=4&&clean.slice(end,end+4).length===4&&clean.slice(end,end+4).every(x=>x===null))endings[n]++
   }
   i=end
  }
  if(counts.filter(x=>x>=3).length<4)return [];
  const weights=counts.map(Math.sqrt),sum=weights.reduce((a,b)=>a+b);
  const ranks=Array.from({length:24},(_,k)=>{
   const degrees=k<12?major:minor,root=k%12;
   let fit=0,score=0;
   weights.forEach((w,n)=>{
    const i=degrees.indexOf((n+12-root)%12);
    if(i>=0){
     fit+=w/sum;
     score+=w/sum*[1.55,1,1.17,1.04,1.27,1,.94][i]
    }
   });
   const cadences=endings.reduce((a,b)=>a+b);
   if(cadences)score+=.085*endings[root]/cadences;
   if(live&&notes[0]===root)score+=.04;
   if(!live&&notes.at(-1)===root)score+=.14;
   if(!live&&notes[0]===root)score+=.045;
   return {k,score,fit}
  }).sort((a,b)=>b.score-a.score);
  if(ranks[0].fit<.78)return [];
  if(live)return ranks.slice(0,2);
  const trimmed=clean.slice(clean.findIndex(n=>n!==null),clean.findLastIndex(n=>n!==null)+1);
  return ranks.slice(0,2).map(x=>({...x,chords:harmonize(trimmed,x.k)}))
 }
 // Find the highest-scoring path through diatonic triads in four equal time slices.
 function triadsFor(k){
  const scale=k<12?major:minor;
  return scale.map((_,i)=>{
   const ns=[0,2,4].map(j=>(k+scale[(i+j)%7])%12);
   const third=(ns[1]+12-ns[0])%12;
   return {i,ns,name:N[ns[0]]+(third===3?'m':'')}
  }).filter(c=>(c.ns[2]+12-c.ns[0])%12===7);
 }
 function harmonize(frames,k){
  const triads=triadsFor(k);
  let paths=[{last:-1,score:0,chords:[]}];
  for(let j=0;j<4;j++){
   const segment=frames.slice(Math.floor(j*frames.length/4),Math.floor((j+1)*frames.length/4)).filter(n=>n!==null);
   paths=triads.map(c=>{
    const fit=segment.reduce((s,n)=>s+(c.ns.includes(n)?1:0)+(c.ns[0]===n?.12:0),0)/(segment.length||1);
    return paths.map(p=>{
     let bonus=p.last===c.i?-.23:0;
     if(c.i===0&&(j===0||j===3))bonus+=.24;
     if((p.last===4&&c.i===0)||(p.last===3&&c.i===4))bonus+=.13;
     if(j===3&&c.ns.includes(frames.at(-1)))bonus+=.19;
     return {last:c.i,score:p.score+fit+bonus,chords:[...p.chords,c.name]}
    }).sort((a,b)=>b.score-a.score)[0]
   })
  }
  return paths.sort((a,b)=>b.score-a.score)[0].chords
 }
 const ui=()=>`<button onclick="vocal.open()">Analisar voz solo</button>
 <dialog id="vocal" aria-labelledby="voiceTitle" onclose="vocal.cancel()">
 <div class="row"><div class="label">ESTÚDIO · VOZ</div><button onclick="document.getElementById('vocal').close()">Fechar</button></div>
 <h2 id="voiceTitle">Cantar e descobrir</h2>
 <p>Cante um refrão sem instrumentos por 10 a 20 segundos. Mantenha o pulso e termine na nota de repouso. Use uma só voz.</p>
 <div id="voicenote">—</div><progress id="voiceTime" value="0" max="25" aria-label="Tempo de escuta em segundos"></progress>
 <p id="voiceStatus" role="status">O som fica neste aparelho. Nenhuma gravação é salva.</p>
 <div class="row"><button class="primary" id="voiceStart" onclick="vocal.start()">Iniciar escuta</button><button id="voiceEnd" hidden onclick="vocal.finish()">Ver resultado</button></div>
 <div id="voiceResults"></div></dialog>`;
 let active=false,frames=[],results=[],deadline;
 function open(){
  halt();analysisId++;$('#video').replaceChildren();$('#vocal').showModal()
 }
 function cleanup(){
  if(!active)return;
  active=false;clearTimeout(deadline);
  $('#voiceStart').hidden=false;$('#voiceEnd').hidden=true;
  $('#voiceStatus').textContent='Escuta interrompida. Você pode cantar outra vez.';
  frames=[]
 }
 function cancel(){stop()}
 async function microphone(token,out,room=false){
   const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
   if(token!==session||!out.isConnected){input.getTracks().forEach(t=>t.stop());return}
   stream=input;
   const analyser=ctx.createAnalyser();
   analyser.fftSize=ctx.sampleRate>60000?8192:4096;
   const source=ctx.createMediaStreamSource(input);source.connect(analyser);
   let spectrum;
   if(room){
    const fft=ctx.createAnalyser();fft.fftSize=ctx.sampleRate>60000?16384:8192;
    fft.smoothingTimeConstant=.05;source.connect(fft);
    const db=new Float32Array(fft.frequencyBinCount);
    spectrum=()=>{fft.getFloatFrequencyData(db);return roomMusic.spectrum(db,ctx.sampleRate/fft.fftSize)}
   }
   const data=new Float32Array(analyser.fftSize);
   let previous=null;
   stream.getAudioTracks()[0].onended=()=>{if(token===session){stop();out.textContent='Microfone desconectado.'}};
   return ()=>{
    analyser.getFloatTimeDomainData(data);
    const f=measuredPitch(data,ctx.sampleRate);
    const n=f>=70&&f<=1050?Math.round(69+12*Math.log2(f/440)):null;
    const stable=n!==null&&n===previous?n:null;
    previous=n;return room?{stable,frame:spectrum()}:stable
   }
 }
 async function start(){
  audio();active=true;frames=[];results=[];
  const token=session,out=$('#voiceStatus');
  $('#voiceResults').replaceChildren();$('#voicenote').textContent='—';$('#voiceTime').value=0;
  $('#voiceStart').hidden=true;$('#voiceEnd').hidden=false;$('#voiceEnd').disabled=true;
  out.textContent='Aguardando o microfone…';
  try{
   const readPitch=await microphone(token,out);
   if(!readPitch)return;
   const begin=performance.now();

   $('#voiceEnd').disabled=false;out.textContent='Ouvindo… cante a melodia.';
   function read(){
    if(token!==session)return;
    const stable=readPitch();
    frames.push(stable===null?null:stable%12);

    $('#voiceTime').value=(performance.now()-begin)/1000;
    if(frames.length%16===0){
     $('#voicenote').textContent='Analisando…';
     out.textContent=Math.floor($('#voiceTime').value)+' s · '+'Cante notas variadas e sustentadas.'
    }
   }
   timer=setInterval(read,80);deadline=setTimeout(finish,25000)
  }catch{
   if(token!==session)return;
   stop();out.textContent='Não consegui acessar o microfone. Confira a permissão do navegador e tente novamente.'
  }
 }
 function finish(){
  if(!active)return;
  results=analyseNotes(frames);stop();
  const out=$('#voiceStatus');
  $('#voiceStart').textContent='Cantar novamente';$('#voicenote').textContent='—';
  if(!results.length){out.textContent='Tom indefinido. Cante uma frase mais longa com pelo menos quatro notas diferentes, sem acompanhamento.';return}
  out.textContent=(results[0].score-results[1].score<.09?'Tons próximos. Compare as duas opções. ':'Tom provável e alternativa. ')+'Os acordes são sugestões para quatro partes iguais da frase. O andamento segue o Estúdio.';
  $('#voiceResults').innerHTML=results.map((r,i)=>`<section><small>${i?'Alternativa':'Primeira opção'}</small><h2>${keyName(r.k)}</h2><p>${r.chords.join(' → ')}</p>
   <div class="row">${btn('Ouvir','vocal.preview('+i+')')}${btn('Usar na base','vocal.apply('+i+')','primary')}</div></section>`).join('')+
   btn('Parar áudio','stop()')+'<p>Usar na base substitui o tom e as cifras em edição. A música só é gravada ao salvar.</p>'
 }
 function preview(i){
  audio();const beat=240/(Math.min(200,Math.max(40,+$('#speedB').value||76)));
  results[i].chords.forEach((s,j)=>performChord(parseChord(s),beat*j,beat*.96))
 }
 function apply(i){
  const r=results[i];halt();currentKey=r.k;$('#tonal').value=r.k;$('#chart').value=r.chords.join(' ');
  $('#estimate').textContent='Sugestão pela voz · '+keyName(r.k);$('#vocal').close();
  studioTab('play')
 }
 return {ui,open,start,finish,cleanup,cancel,apply,preview,analyseNotes,harmonize,triadsFor,keyName,microphone}
})();
