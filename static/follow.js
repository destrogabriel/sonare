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
 function tracker(fixed=null){
  let key=fixed,window=[],current=null,path=[],quiet=0,candidate=null,votes=0,age=0;
  let proposed=null,repeats=0,uncertain=false,count=0;
  return note=>{
   window.push(note);if(window.length>160)window.shift();
   quiet=note===null?quiet+1:0;
   if(quiet===12){current=null;votes=0;age=0}
   if(quiet===50){window=[];path=[];key=fixed;repeats=0;uncertain=false}
   if(++count%8===0&&fixed===null&&quiet<8){
    const ranks=vocal.analyseNotes(window,true);
    const best=ranks[0]?.k??null;
    uncertain=best===null||ranks[0].score-ranks[1].score<.045;
    if(best!==proposed){proposed=best;repeats=0}
    repeats++;
    if(best!==key&&repeats>=(key===null?2:4)){
     key=best;path=[];current=null;age=votes=0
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
   return {key,current,next:current?predict(key,path):null,uncertain,quiet,path:path.slice()}
  }
 }
 const ui=()=>`<button class="primary" onclick="followVoice.open()">Acompanhamento ao vivo</button>
 <dialog id="follow" aria-labelledby="followTitle" onclose="followVoice.close()">
 <div class="row"><h2 id="followTitle">Acompanhamento ao vivo</h2><button onclick="this.closest('dialog').close()">Fechar</button></div>
 <div class="row"><label>Tom<select id="followKey" onchange="followVoice.reset()"><option value="">Detectar pela voz</option>${Array.from({length:24},(_,i)=>'<option value="'+i+'">'+vocal.keyName(i)+'</option>').join('')}</select></label>
 <button id="lockKey" disabled onclick="followVoice.lock()">Fixar tom</button></div>
 <div id="following"><div class="row"><strong id="tonic">Aguardando</strong><span id="sung">Voz · —</span></div>
 <div class="suggestions"><div><small>AGORA</small><b id="presentChord">—</b></div><div><small>PRÓXIMO POSSÍVEL</small><b id="futureChord">—</b></div></div>
 <div id="fingering"></div></div>
 <p id="followStatus" role="status">Aproxime o celular de uma só voz. O áudio é analisado aqui e não é gravado.</p>
 <div class="row"><button id="followToggle" class="primary" onclick="followVoice.toggle()">Iniciar ao vivo</button><button onclick="followVoice.reset()">Recomeçar</button></div>
 <label class="padChoice"><input type="checkbox" id="followPad" onchange="followVoice.sound()">Tocar acordes com pad</label>
 <small>Use fones para o microfone captar só o cantor. As cifras sugerem uma harmonização. O próximo acorde depende da sequência anterior.</small>
 <div id="trail"></div></dialog>`;
 let running=false,advance,state,playing=null;
 function open(){
  halt();analysisId++;$('#video').replaceChildren();$('#follow').showModal();reset()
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
 function render(n){
  const {key,current,next,uncertain,path,quiet}=state;
  const manual=$('#followKey').value!=='';
  $('#tonic').textContent=key===null?'Buscando tom':vocal.keyName(key)+(manual?' · fixo':uncertain?' ?':'');
  $('#sung').textContent='Voz · '+(n===null?'—':oct(n));
  $('#lockKey').disabled=key===null;
  $('#lockKey').textContent=manual?'Automático':'Fixar tom';
  $('#presentChord').textContent=current?.name||'—';
  $('#futureChord').textContent=next?.name||'—';
  $('#fingering').textContent=!current?'':bass?'Baixo · '+N[current.ns[0]]+'  /  quinta '+N[current.ns[2]]:'Teclado · '+current.ns.map(x=>N[x]).join('  +  ');
  $('#trail').textContent=path.length?'Recentes · '+path.map(i=>vocal.triadsFor(key).find(c=>c.i===i).name).join(' → '):'';
  const message=quiet>=12?'Aguardando a voz…':key===null?'Cante uma frase com quatro ou mais notas diferentes.':uncertain?'Tom incerto. Se souber o tom, selecione acima.':!current?'Ouvindo a frase…':'Microfone ativo · acompanhando a voz';
  if(running&&$('#followStatus').textContent!==message)$('#followStatus').textContent=message;
  sound()
 }
 function reset(){
  const value=$('#followKey').value;
  advance=tracker(value===''?null:+value);state=advance(null);render(null)
 }
 function lock(){
  $('#followKey').value=$('#followKey').value===''?String(state.key):'';reset()
 }
 function cleanup(){
  if(!running)return;
  running=false;release();advance=null;state=null;
  $('#followToggle').textContent='Iniciar ao vivo';$('#followStatus').textContent='Microfone desligado.';
  $('#lockKey').disabled=true;$('#sung').textContent='Voz · —'
 }
 function close(){stop();$('#followPad').checked=false}
 async function toggle(){
  if(running){stop();return}
  audio();running=true;reset();
  const token=session,out=$('#followStatus');
  $('#followToggle').textContent='Parar ao vivo';out.textContent='Aguardando permissão…';
  try{
   const read=await vocal.microphone(token,out);
   if(!read)return;
   timer=setInterval(()=>{
    if(token!==session)return;
    const n=read();state=advance(n===null?null:n%12);render(n)
   },80)
  }catch{
   if(token!==session)return;
   stop();out.textContent='Confira a permissão do microfone no navegador e tente novamente.'
  }
 }
 return {ui,open,close,reset,toggle,cleanup,sound,lock,tracker,predict}
})();
