const servicePractice=(()=>{
 const choices=[0,2,5,7,9];
 let scene,k,delta,score,resolved,started,order;
 const parts=['Entrada','Mudança de tom','Refrão','Ministração','Encerramento'];
 const chorus=[0,4,5,3],verse=[5,3,0,4],ending=[3,4,0];
 function start(){
  if(plan)endPlan();
  stop();page=5;
  scene=score=0;k=pick(choices);delta=pick([1,2]);draw()
 }
 function draw(){
  resolved=started=false;
  const prompt=['A banda começou. Em que tom maior estamos?',
   'O ministro pediu para subir '+(delta===1?'meio tom':'um tom')+'. Qual é a nova tônica?',
   '“Volta ao refrão!” Escolha a sequência que começa na tônica e segue para o V.',
   '“Só o ambiente, vamos orar.” O que você mantém?',
   '“Vamos fechar.” Escolha a sequência que resolve na tônica.'][scene];
  const labels=[choices.map(n=>N[n]),[1,2,3].map(i=>N[(k+i)%12]),
   [verse,chorus,ending].map(line),['Banda completa','Só o pad','Virada de bateria'],
   [[0,3,4],ending,[0,4,5]].map(line)][scene];
  order=labels.map((_,i)=>i);
  for(let j=order.length-1;j>0;j--){
   const pos=Math.floor(Math.random()*(j+1));
   [order[pos],order[j]]=[order[j],order[pos]]
  }
  $('#panel').innerHTML=`<div class="liveLinks">${btn('Voltar ao Estúdio','go(5)')}${btn('Recomeçar','servicePractice.start()')}</div>
  <h1>Simulador de culto</h1><section id="scene" class="lab">
  <div class="label">PASSAGEM ${scene+1} / 5 · ${parts[scene]}</div>
  <progress value="${scene}" max="5"></progress>
  <div id="cue">${scene?N[k]+' maior':'?'}</div>
  <small id="liveStatus" role="status">Toque junto · 80 BPM · ${bass?'baixo':'teclado'} por sua conta</small>
  <h2>${prompt}</h2><div class="row">${btn('▶ Ouvir banda','servicePractice.play()','primary')}${btn('Parar','servicePractice.pause()')}</div>
  <div id="moves" class="labGrid">${order.map(i=>btn(labels[i],'servicePractice.choose('+i+',this)')).join('')}</div>
  <p id="explain" role="status">Ouça antes de decidir. A pontuação considera a primeira escolha em cada passagem.</p><div id="advance"></div></section>`
 }
 function line(seq){return seq.map(d=>ch(k,d)).join(' → ')}
 function pause(){stop();$('#liveStatus').textContent='Pausado'}
 function loop(seq,pad=false,finish=false){
  audio();setupMixer();worship.sustain(k);
  const status=$('#liveStatus');
  if(pad){status.textContent='Ministração · somente pad';return}
  let next=ctx.currentTime+.06,j=0;
  function tick(){
   if(next<ctx.currentTime-.1)next=ctx.currentTime;
   while(next<ctx.currentTime+.1){
    const b=j%8,bar=Math.floor(j/8)%seq.length,t=Math.max(0,next-ctx.currentTime);
    if(finish&&j===8*seq.length){
     clearInterval(timer);cueTimer=setTimeout(()=>{stop();status.textContent='Banda encerrada'},t*1000);return
    }
    const symbol=ch(k,seq[bar]);
    if(b%2===0)cueTimer=setTimeout(()=>{
     status.textContent=(scene||resolved?symbol:'Ouça')+' · tempo '+(1+b/2)+' de 4 · 80 BPM'
    },1000*t);
    bandStep(parseChord(symbol),b,bar,seq.length,t,.75,!finish,{piano:bass,bass:!bass,kit:!finish||bar!==seq.length-1||!b});
    j++;next+=.375
   }
  }
  tick();timer=setInterval(tick,30)
 }
 function play(){
  started=true;
  if(resolved)return resultSound();
  loop(scene===0?[0,3,4,0]:scene===2?verse:chorus)
 }
 function resultSound(){
  if(scene===3)loop([],true);
  else if(scene===4)loop(ending,false,true);
  else loop(chorus)
 }
 function choose(i,button){
  if(resolved)return;
  if(!started){$('#explain').textContent='Primeiro, toque em Ouvir banda.';return}
  resolved=true;
  const correct=[choices.indexOf(k),delta-1,1,1,1][scene],ok=i===correct;
  if(ok)score++;
  listening.record('service',scene,ok);
  if(scene===1)k=(k+delta)%12;
  $('#cue').textContent=N[k]+' maior';
  $('#moves').querySelectorAll('button').forEach((el,j)=>{el.disabled=true;el.className=order[j]===correct?'good':el===button?'bad':''});
  $('#explain').textContent=(ok?'Acertou! ':'Acompanhe a correção. ')+[
   'A base repousa em '+N[k]+'. Toque a tônica.',
   'O refrão agora está em '+N[k]+'. Toque '+line(chorus)+'.',
   'Voltamos ao I → V → vi → IV. Acompanhe por dois ciclos.',
   'A banda parou. Deixe espaço para a fala.',
   'IV → V → I encerra em '+N[k]+'. Você acertou '+score+' de 5 decisões.'
  ][scene];
  $('#scene progress').value=scene+1;
  $('#advance').innerHTML=scene===4?btn('Novo culto','servicePractice.start()','primary')+btn('Histórico','go(4)'):btn('Próxima passagem','servicePractice.next()','primary');
  resultSound()
 }
 function next(){if(resolved&&scene<4){stop();scene++;draw()}}
 return {start,play,pause,choose,next}
})();
