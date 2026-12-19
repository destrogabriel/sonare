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
  let key=fixed,window=[],current=null,path=[],quiet=0,candidate=null,votes=0,age=0;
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
   if(quiet===12){current=null;votes=0;age=0}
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
    age++;
    const recent=window.slice(-14).filter(n=>n!==null);
    if(recent.length>=5){
     const expected=path.length?predict(key,path).i:0;
     const ranked=vocal.triadsFor(key).map(c=>{
      const fit=recent.reduce((sum,n,j)=>sum+(j+1)*(c.ns.includes(n)?1:0),0)/(recent.length*(recent.length+1)/2);
      const common=(key<12?[0,3,4,5]:[0,2,5,6]).includes(c.i);
      const bonus=(c.i===current?.i ? .18 : 0)+(c.i===0 ? .10 : 0)
       +(c.ns[0]===note ? .07 : 0)+(c.i===expected ? .11 : 0)+(common ? .12 : 0);
      return {...c,fit,score:fit+bonus}
     }).sort((a,b)=>b.score-a.score);
     const best=ranked[0];
     if(best.i!==candidate){votes=0;candidate=best.i}
     votes++;
     if(best.fit<.4){current=null;votes=0}
     else if(best.fit>=.62&&votes>=3&&best.i!==current?.i&&(!current||age>=11)){
      current=best;age=0;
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
 const ui=()=>`<section class="discover"><div class="label">ESTÚDIO · VOZ AO VIVO</div>
 <h1>Descubra o tom</h1><p>Cante uma frase por 7 a 12 segundos. O tom fica fixo e você recebe quatro acordes para acompanhar.</p>
 <button class="primary" id="startListening" onclick="followVoice.open()">Ouvir e sugerir acordes</button></section>
 <dialog id="follow" aria-labelledby="followTitle" onclose="followVoice.close()">
 <div class="row"><h2 id="followTitle">Tom e progressão</h2><button onclick="this.closest('dialog').close()">Fechar</button></div>
 <div id="following"><div class="label" id="phase">ANÁLISE</div><strong id="tonic">Ouvindo…</strong>
 <progress id="phraseTime" max="88" value="0" aria-label="Análise inicial"></progress>
 <div id="phrase" hidden><small>PROGRESSÃO SUGERIDA</small><div id="sequence"></div>
 <div id="fingering"></div></div></div>
 <p id="followStatus" role="status"></p>
 <div class="row"><button id="followToggle" onclick="followVoice.toggle()">Parar escuta</button><button onclick="followVoice.restart()">Analisar de novo</button></div>
 <button class="primary" id="usePhrase" hidden onclick="followVoice.apply()">Usar na base</button>
 <details id="followOptions"><summary>Ajustar tom e acompanhamento</summary>
 <label>Escolher outro tom<select id="followKey" onchange="followVoice.reset()"><option value="">Automático</option>${Array.from({length:24},(_,i)=>'<option value="'+i+'">'+vocal.keyName(i)+'</option>').join('')}</select></label>
 <label class="padChoice"><input type="checkbox" id="followPad" onchange="followVoice.sound()">Acompanhar com pad</label>
 <small>Use fones e uma só voz. O pad acompanha os acordes ao vivo. A sequência de referência permanece fixa. O áudio fica neste aparelho.</small></details>
 </dialog>`;
 let running=false,advance,state,playing=null;
 function open(){
  halt();analysisId++;$('#video').replaceChildren();$('#follow').showModal();
  $('#followOptions').open=false;restart()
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
 function render(){
  const {key,current,chords,alternative,uncertain,count,quiet}=state;
  const ready=!!chords;
  $('#phase').textContent=ready?'TOM FIXADO':'ANÁLISE INICIAL';
  $('#tonic').textContent=key===null?'Ouvindo…':vocal.keyName(key);
  $('#phraseTime').hidden=ready;$('#phraseTime').value=count;
  $('#phrase').hidden=$('#usePhrase').hidden=!ready;
  if(ready){
   const symbols=chords.map(s=>'<b>'+s+'</b>').join('');
   if($('#sequence').innerHTML!==symbols)$('#sequence').innerHTML=symbols;
   $('#fingering').textContent=current?'Agora · '+current.name+'  ‒  '+(bass?'fundamental '+N[current.ns[0]]+' e quinta '+N[current.ns[2]]:current.ns.map(x=>N[x]).join(' + ')):'';
  }
  const message=ready?(uncertain?'Outra possibilidade é '+vocal.keyName(alternative)+'. Confira antes de usar.':quiet>=12?'Aguardando a voz. Tom e progressão mantidos.':'Acompanhando a voz. O tom permanece fixo.') :
   quiet>=12?'Aproxime o celular de uma só voz.':count>=88?'Ainda há dúvida. Continue com uma frase variada ou escolha o tom.':'Cante uma frase completa sem instrumentos.';
  if(running&&$('#followStatus').textContent!==message)$('#followStatus').textContent=message;
  sound()
 }
 function reset(){
  const value=$('#followKey').value;
  advance=tracker(value===''?null:+value,value===''?null:state?.phrase);state=advance(null);render();
  if(!running)$('#followStatus').textContent=state.chords?'Progressão atualizada. Microfone desligado.':'Inicie a escuta para analisar a frase.'
 }
 function restart(){
  $('#followKey').value='';reset();if(!running)toggle()
 }
 function apply(){
  if(!state?.chords)return;
  const {key,chords}=state;halt();currentKey=key;$('#tonal').value=key;
  $('#chart').value=chords.join(' ');$('#estimate').textContent='Sugestão pela voz · '+vocal.keyName(key);
  $('#follow').close();$('#chart').scrollIntoView({block:'center'})
 }
 function cleanup(){
  if(!running)return;
  running=false;release();state.current=null;
  $('#followToggle').textContent='Retomar escuta';$('#followStatus').textContent='Microfone desligado.';
  $('#fingering').textContent=''
 }
 function close(){stop();advance=null;state=null;$('#followPad').checked=false}
 async function toggle(){
  if(running){stop();return}
  audio();running=true;
  const token=session,out=$('#followStatus');
  $('#followToggle').textContent='Parar escuta';out.textContent='Aguardando permissão…';
  try{
   const read=await vocal.microphone(token,out);
   if(!read)return;
   timer=setInterval(()=>{
    if(token!==session)return;
    const n=read();state=advance(n===null?null:n%12);render()
   },80)
  }catch{
   if(token!==session)return;
   stop();out.textContent='Confira a permissão do microfone no navegador e tente novamente.'
  }
 }
 return {ui,open,close,reset,toggle,cleanup,sound,restart,apply,tracker,predict}
})();
