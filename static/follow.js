// The next harmony is a musical suggestion based on the path so far.
const followVoice=(()=>{
 const templates=[
  [[0,4,5,3],[0,3,4,0],[0,5,3,4],[1,4,0,3],[2,5,1,4]],
  [[0,5,2,6],[0,3,4,0],[0,6,5,4],[2,6,0,5]]
 ];
 function predict(k,path){
  const triads=vocal.triadsFor(k);
  const routes=templates[+(k>=12)];
  for(let length=Math.min(4,path.length);length>0;length--){
   for(const route of routes){
    for(let i=0;i<route.length;i++){
     if(!path.slice(-length).every((d,j)=>d===route[(i+j)%route.length]))continue;
     const next=route[(i+length)%route.length];
     if(next!==path.at(-1))return triads.find(c=>c.i===next)
    }
   }
  }
  return triads.find(c=>c.i!==path.at(-1))
 }
 function tracker(fixed=null,phrase=null){
  let key=fixed,window=[],current=null,path=[],quiet=0,candidate=null,votes=0,held=0,previous=null;
  // Each sample covers about 80 ms. Commit only after a stable phrase.
  let count=0,proposals=[],chords=null,alternative=null,uncertain=false;
  function arrange(){
   chords=vocal.harmonize(phrase,key);
   if(new Set(chords).size<2)chords=standard(key)
  }
  if(phrase&&key!==null)arrange();
  return note=>{
   window.push(note);if(window.length>170)window.shift();
   quiet=note===null?quiet+1:0;
   if(quiet>=2){current=null;votes=held=0;previous=candidate=null}
   if(quiet===50&&!chords){window=[];proposals=[];count=0}
   if(!chords&&window.some(n=>n!==null))count++;
   if(!chords&&count>=60&&count%8===0){
    const ranks=vocal.analyseNotes(window,true);
    proposals.push(ranks[0]?.k??null);
    if(proposals.length>4)proposals.shift();
    const agreed=ranks.length&&proposals.filter(n=>n===ranks[0].k).length>=3;
    const margin=ranks.length?ranks[0].score-ranks[1].score:0;
    const ready=agreed&&ranks[0].fit>=.86&&(margin>=.035||count>=144);
    if(count>=88&&(fixed!==null?window.filter(n=>n!==null).length>=36:ready)){
     key=fixed??ranks[0].k;
     uncertain=fixed===null&&margin<.045;
     alternative=fixed===null?ranks[1].k:null;
     phrase=window.slice(window.findIndex(n=>n!==null),window.findLastIndex(n=>n!==null)+1);
     arrange()
    }
   }
   if(key!==null&&note!==null){
    // The key needs a phrase. A live suggestion must match the current note.
    held=previous===note?held+1:1;previous=note;
    if(current&&!current.ns.includes(note))current=null;
    const recent=window.slice(-6).filter(n=>n!==null);
    const expected=path.length?predict(key,path).i:0;
    const phraseNotes=new Set(window.slice(-15).filter(n=>n!==null));
    const choices=vocal.triadsFor(key).filter(c=>c.ns.includes(note));
    const best=choices.map(c=>{
     const fit=recent.reduce((sum,n,j)=>sum+(c.ns.includes(n)?2**j:0),0)/(2**recent.length-1);
     const bonus=(c.i===current?.i ? .12 : 0)+(c.i===expected ? .08 : 0)
       +(c.i===0 ? .04 : 0)+(c.ns[0]===note ? (held>=3 ? .30 : .08) : 0);
     const arpeggio=phraseNotes.size===3&&c.ns.every(n=>phraseNotes.has(n));
     return {...c,score:fit+bonus+(arpeggio ? .6 : 0)}
    }).sort((a,b)=>b.score-a.score)[0];
    if(!best){current=null;candidate=null;votes=0}
    else{
     if(best.i!==candidate){votes=0;candidate=best.i}
     if(++votes>=2&&best.i!==current?.i){
      current=best;
      if(path.at(-1)!==best.i)path.push(best.i);
      if(path.length>8)path.shift()
     }
    }
   }
   return {key,chords,phrase,alternative,count,current,next:current?predict(key,path):null,uncertain,quiet,path:path.slice()}
  }
 }
 function standard(k){
  const triads=vocal.triadsFor(k);
  return templates[+(k>=12)][0].map(i=>triads.find(c=>c.i===i).name)
 }
 const ui=()=>`<section id="follow">
 <div class="listenTop"><span id="phase">MICROFONE</span><span id="liveFlag">Desligado</span></div>
 <div id="following">
 <div id="wave" aria-hidden="true">${[12,24,14,42,28,62,38,22,47,29,16,28,12].map(v=>'<i style="height:'+v+'px"></i>').join('')}</div>
 <h2 id="tonic">Qual é o tom?</h2>
 <progress id="phraseTime" max="88" value="0" aria-label="Análise inicial" hidden></progress>
 <div id="phrase" hidden><small>PROGRESSÃO SUGERIDA</small><div id="sequence"></div></div>
 <div id="liveRead" hidden><div><small id="noteLabel">Nota detectada</small><b id="liveNote">—</b></div><div><small id="chordLabel">Acorde sugerido</small><b id="liveChord">—</b></div></div>
 <div id="fingering"></div></div>
 <p id="followStatus" role="status">Aponte o celular para a caixa ou para quem canta. Escute de 7 a 12 segundos.</p>
 <div class="listenControls"><button id="followToggle" class="primary" onclick="followVoice.toggle()">Iniciar escuta</button><button id="againLive" hidden onclick="followVoice.restart()">Reanalisar</button></div>
 <button class="primary" id="usePhrase" hidden onclick="followVoice.apply()">Ensaiar esta sequência</button>
 <details id="followOptions"><summary>Ajustes da escuta</summary>
 <label>Tom<select id="followKey" onchange="followVoice.reset()"><option value="">Automático</option>${Array.from({length:24},(_,i)=>'<option value="'+i+'">'+vocal.keyName(i)+'</option>').join('')}</select></label>
 <label class="padChoice"><input type="checkbox" id="followPad" onchange="followVoice.sound()">Acompanhar com pad</label>
 <small>Use fones com o pad. O áudio é analisado no aparelho.</small></details>
 </section>`;
 let running=false,advance,state,playing=null,roomTrack,mixedLock=null,source=null,note=null,mixed=false,position=-1;
 function init(){
  running=false;state=null;advance=null;roomTrack=null;mixedLock=source=note=null;mixed=false;position=-1
 }
 function release(){
  if(!playing)return;
  const time=ctx.currentTime;
  playing.gain.gain.setTargetAtTime(0,time,.045);
  playing.oscs.forEach(o=>o.stop(time+.25));playing=null
 }
 function sound(){
  const c=state?.current;
  if(!running||!c||!$('#followPad').checked){release();return}
  if(playing?.name===c.name)return;
  release();const gain=ctx.createGain(),t=ctx.currentTime;
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.034,t+.18);gain.connect(bus);
  const oscs=c.ns.flatMap(n=>[-4,4].map(detune=>{
   const o=ctx.createOscillator();o.type='triangle';o.detune.value=detune;
   o.frequency.value=440*2**((55+(n+5)%12-69)/12);o.connect(gain);o.start();return o
  }));
  playing={name:c.name,gain,oscs}
 }
 function updateText(id,value){
  const el=$(id);if(el.textContent!==value)el.textContent=value
 }
 function render(){
  const {key,current,chords,alternative,uncertain,count,quiet}=state;
  const ready=!!chords;
  updateText('#phase',ready?'TOM FIXADO':mixed?'SOM AMBIENTE':'ANÁLISE');
  updateText('#tonic',key===null?'Ouvindo…':vocal.keyName(key));
  $('#wave').hidden=true;
  $('#liveRead').hidden=!running&&!ready;
  $('#phraseTime').hidden=ready;$('#phraseTime').value=count;
  $('#phrase').hidden=$('#usePhrase').hidden=!ready;
  updateText('#noteLabel',mixed?'Nota predominante':'Nota detectada');
  updateText('#chordLabel',mixed?'Acorde provável':'Acorde sugerido');
  const majorKey=key===null?null:key<12?key:(key+3)%12;
  const pitchName=n=>majorKey===null?N[n]:keys[majorKey][scale.indexOf((n-majorKey+12)%12)]||N[n];
  updateText('#liveNote',note===null?'—':pitchName(note%12)+(Math.floor(note/12)-1));
  updateText('#liveChord',current?.name||'—');
  if(ready){
   const symbols=chords.join(' '),seq=$('#sequence');
   if(seq.dataset.value!==symbols){
    seq.dataset.value=symbols;seq.innerHTML=chords.map(s=>'<b>'+s+'</b>').join('');position=-1
   }
   if(current&&chords[position]!==current.name){
    const idx=chords.findIndex((s,i)=>i>position&&s===current.name);
    position=idx<0?chords.indexOf(current.name):idx
   }
   Array.from(seq.children).forEach((el,i)=>el.classList.toggle('active',!!current&&i===position));
   updateText('#fingering',current?(bass?'Baixo · '+pitchName(current.ns[0])+'  /  quinta '+pitchName(current.ns[2]):'Teclado · '+current.ns.map(pitchName).join(' + ')):'');
  }
  const message=quiet>=12?(ready?'Sem som. Tom e sequência mantidos.':'Aguardando som…'):
    ready&&uncertain?'Tom incerto. Compare com '+vocal.keyName(alternative)+'.':
    count>=88&&!ready?'Ainda há dúvida. Continue ou escolha o tom nos ajustes.':
    mixed?'A nota pode vir da voz ou de um instrumento.':ready?'Uma mesma nota pode combinar com vários acordes.':'Ouvindo a frase musical…';
  if(running)updateText('#followStatus',message);
  sound()
 }
 function reset(){
  const value=$('#followKey').value,manual=value===''?null:+value;
  position=-1;note=null;
  if(manual!==null&&source){
   mixedLock={key:manual,source,chords:roomMusic.progression(source,manual)||standard(manual),uncertain:false};
  }else{
   mixedLock=null;source=null;roomTrack=roomMusic.listener();mixed=false
  }
  advance=tracker(manual,manual===null?null:state?.phrase);
  state={...advance(null),...mixedLock};render();
  if(!running)$('#followStatus').textContent=state.chords?'Progressão atualizada. Microfone desligado.':'Inicie a escuta para analisar a frase.'
 }
 function restart(){
  $('#followKey').value='';reset();if(!running)toggle()
 }
 function apply(){
  if(!state?.chords)return;
  const {key,chords}=state;halt();currentKey=key;$('#tonal').value=key;
  $('#chart').value=chords.join(' ');$('#estimate').textContent='';
  studioTab('play')
 }
 function cleanup(){
  if(!running)return;
  running=false;release();state.current=null;note=null;render();
  $('#followToggle').textContent='Retomar escuta';$('#followStatus').textContent='Microfone desligado.';
  $('#liveFlag').textContent='Desligado';$('#follow').classList.remove('listening')
 }
 function accept({stable,frame}){
  const fixed=$('#followKey').value;
  const room=roomTrack(frame,state.key??(fixed===''?null:+fixed));
  if(!mixedLock&&!state.chords&&room.locked){
   mixedLock=room.locked;source=mixedLock.source
  }
  mixed=!!mixedLock||room.mixed;
  if(mixedLock){
   state={...mixedLock,current:room.current,count:room.count,quiet:room.quiet}
  }else if(!mixed||state.chords){
   state=advance(stable===null?null:stable%12);
   if(mixed&&state.chords){
    const c=room.current;
    state.current=c;state.quiet=room.quiet
   }
  }else state={...state,count:room.count,quiet:room.quiet,current:null};
  // Use the fundamental for a clearly isolated voice, even after the band drops out.
  const isolated=stable!==null&&(!frame||frame.x[stable%12]>.68);
  note=mixed&&!isolated?frame?.prominent??null:stable;
  if(isolated&&state.current&&!state.current.ns.includes(stable%12))state.current=null;
  render()
 }
 async function toggle(){
  if(running){stop();return}
  audio();analysisId++;$('#video').replaceChildren();running=true;
  if(!advance)reset();
  $('#againLive').hidden=false;$('#liveFlag').textContent='Conectando…';
  const token=session,out=$('#followStatus');
  $('#followToggle').textContent='Parar escuta';out.textContent='Aguardando permissão…';
  try{
   const read=await vocal.microphone(token,out,true);
   if(!read)return;
   $('#liveFlag').textContent='Ao vivo';$('#follow').classList.add('listening');
   timer=setInterval(()=>{
    if(token!==session)return;
    accept(read())
   },80)
  }catch{
   if(token!==session)return;
   stop();out.textContent='Confira a permissão do microfone no navegador e tente novamente.'
  }
 }
 return {ui,init,reset,toggle,cleanup,sound,restart,apply,tracker,predict}
})();
