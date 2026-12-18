let plan=null, routing=false, clockId, playingStage=false, taps=[];
const icons=[
 'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 'M2 10V14 M7 6V18 M12 2V22 M17 6V18 M22 10V14',
 'M2 5H22V19H2Z M7 5V13 M12 5V13 M17 5V13',
 'M6 3V12 M6 16V21 M18 3V8 M18 12V21 M3 12H9V16H3Z M15 8H21V12H15Z',
 'M3 12A9 9 0 1 0 5 6 M3 3V8H8 M12 7V12L16 15',
 'M9 17V5L21 3V15 M9 17A3 3 0 1 1 3 17A3 3 0 1 1 9 17 M21 15A3 3 0 1 1 15 15A3 3 0 1 1 21 15',
 'M2 6L12 2L22 6L12 10Z M5 8V16Q12 23 19 16V8 M22 6V15'
];
function iconNav(i){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>'
}
function splitTime(total){
 const a=Math.ceil(total*.25),b=Math.floor(total*.35);
 return [a,b,total-a-b]
}
function recommend(rows){
 const stats=[1,2,3,4].map(id=>{
  const recent=rows.filter(x=>x.drill===id).slice(0,10);
  return {id,errors:recent.filter(x=>!x.ok).length,count:recent.length}
 });
 const worst=stats.filter(x=>x.errors).sort((a,b)=>b.errors-a.errors)[0];
 if(worst)return worst;
 return stats.find(x=>!x.count)||stats.sort((a,b)=>a.count-b.count)[0]
}
function dashboard(){
 const rows=hist.filter(x=>x.b===bass&&x.placement===undefined), recent=rows.slice(0,10),rec=recommend(rows);
 const parts=splitTime(minutes),title=modes()[rec.id];
 const success=recent.filter(x=>x.ok).length;
 const reason=rec.errors?rec.errors+' de '+rec.count+' tentativas recentes precisaram de revisão.':rec.count?'Continue praticando esta técnica.':'Experimente uma atividade nova.';
 return `<div class="hero">${waves()}<div class="label">TREINO GUIADO · ${bass?'BAIXO':'TECLADO'}</div>
 <h1>Treino de hoje</h1><p>Descubra o tom, ${['','encontre as notas','pratique '+title.toLowerCase(),'acompanhe a harmonia','repita uma melodia'][rec.id]} e toque com a banda.</p>
 <div class="choose"><select aria-label="Tempo de treino" onchange="minutes=+this.value;go(0)">${[5,10,15,30,45,60].map(m=>'<option '+(minutes===m?'selected':'')+' value="'+m+'">'+m+' min</option>').join('')}</select>
 ${btn('▶　Iniciar treino','beginPlan('+rec.id+')','primary')}</div></div>
 ${academyCard()}<div class="liveLinks">${btn('Treinar ouvido','go(1)')}${btn('Simulador de culto','servicePractice.start()')}</div><div class="overview"><section><h2>Etapas do treino</h2>${['Descubra o tom',title,'Play-along'].map((n,i)=>btn('<small>0'+(i+1)+'</small><span>'+n+'</span><small>'+parts[i]+' min　›</small>',['go(1)','startDrill('+rec.id+')','go(5)'][i],'stepBtn')).join('')}</section>
 <section><div class="label">SEU PROGRESSO</div><h2>${recent.length?success+' de '+recent.length+' sem erro':'Primeiro treino'}</h2>
 <div class="ticks">${Array.from({length:10},(_,i)=>'<i class="'+(!recent[i]?'':recent[i].ok?'yes':'review')+'"></i>').join('')}</div>
 <small>Últimas 10 tentativas · mais recente à esquerda</small>
 <p><b>${title}</b><br>${reason}</p>${btn('Praticar agora','startDrill('+rec.id+')')}</section></div>
 <h2 class="toolrow">Prática no instrumento</h2><div class="options">${activities()}</div>
 <h2 class="toolrow">Ferramentas</h2>${tools()}${installHelp()}`
}
function stamp(s){return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function beginPlan(id){
 plan={id,parts:splitTime(minutes),index:0,done:0,initial:hist.length};
 enterStep()
}
function enterStep(){
 const p=plan;
 routing=true;
 try{
  if(p.index===0)go(1);
  else if(p.index===1)startDrill(p.id);
  else {go(5);loadSong('')}
 }finally{routing=false}
 p.remaining=p.parts[p.index]*60000;p.running=false;
 const coach=$('#coach');coach.hidden=false;
 coach.innerHTML=`<div class="coachRow"><span id="coachTitle">${p.index+1}/3 · ${['Ouvido','Técnica','Banda'][p.index]}</span><b id="watch"></b>
 <button aria-label="Pausar ou retomar cronômetro" id="pauseBtn" onclick="pauseClock()">Pausar</button><button class="primary" onclick="advance()">${p.index===2?'Concluir':'Avançar'}</button>
 <button aria-label="Encerrar treino" onclick="endPlan();go(0)">×</button></div><progress id="remaining" max="100"></progress>`;
 if(p.index<2)window.scrollTo(0,0);
 else $('#chart').closest('section').scrollIntoView({block:'start'});
 resumeClock()
}
function resumeClock(){
 plan.running=true;plan.until=Date.now()+plan.remaining;
 $('#pauseBtn').textContent='Pausar';clearInterval(clockId);clockId=setInterval(tickClock,250);tickClock()
}
function tickClock(){
 if(!plan||!plan.running)return;
 plan.remaining=Math.max(0,plan.until-Date.now());
 $('#watch').textContent=stamp(Math.ceil(plan.remaining/1000));
 $('#remaining').value=100*(1-plan.remaining/(plan.parts[plan.index]*60000));
 if(!plan.remaining){
  clearInterval(clockId);plan.running=false;$('#pauseBtn').disabled=true;
  $('#coachTitle').textContent='Tempo esgotado'
 }
}
function pauseClock(){
 if(!plan?.running){if(plan?.remaining)resumeClock();return}
 tickClock();clearInterval(clockId);plan.running=false;$('#pauseBtn').textContent='Retomar'
}
function advance(){
 tickClock();clearInterval(clockId);
 plan.done+=plan.parts[plan.index]*60000-plan.remaining;
 if(++plan.index<3)return enterStep();
 const elapsed=stamp(Math.round(plan.done/1000)),attempts=hist.slice(0,hist.length-plan.initial).filter(x=>x.b===bass);
 endPlan();go(0);window.scrollTo(0,0);
 $('#panel').insertAdjacentHTML('afterbegin','<section class="finish"><div class="label">RESUMO DO TREINO</div><h2>'+elapsed+' de prática</h2><p>'+attempts.length+' exercícios respondidos · '+attempts.filter(x=>x.ok).length+' sem erro</p>'+btn('Ver histórico','go(4)')+'</section>')
}
function endPlan(){clearInterval(clockId);plan=null;$('#coach').hidden=true}
function tapBeat(){
 const now=performance.now();
 if(now-taps.at(-1)>1700)taps=[];
 taps.push(now);taps=taps.slice(-7);
 if(taps.length<2){$('#tapInfo').textContent='Continue marcando o pulso…';return}
 const bpm=Math.round(60000*(taps.length-1)/(now-taps[0]));
 if(bpm<40||bpm>200){taps=[now];$('#tapInfo').textContent='Marque entre 40 e 200 BPM.';return}
 halt();$('#speedB').value=bpm;$('#tapInfo').textContent=bpm+' BPM · '+taps.length+' toques'
}
function renderBeat(list,bar,beat){
 if(!$('#stage')?.open)return;
 $('#nowChord').textContent=list[bar];$('#afterChord').textContent=list[(bar+1)%list.length];
 $('#meter').textContent='Compasso '+(bar+1)+' de '+list.length+' · '+$('#speedB').value+' BPM';
 document.querySelectorAll('#dots i').forEach((el,i)=>el.classList.toggle('pulse',i===beat))
}
function openStage(){
 try{
 const list=worship.arrangement(chart(),currentKey);tempoValue();
 if(!worship.pref.strings&&!worship.pref.pad&&!['pianoPart','bassPart','drumPart'].some(id=>$('#'+id).checked))throw Error('Ative um instrumento.');
 halt();playingStage=false;$('#stage').showModal();renderBeat(list,0,0);stageToggle()
 }catch(e){$('#notice').textContent=e.message}
}
function stageToggle(){
 if(playingStage){halt();playingStage=false}
 else{backing();playingStage=true}
 $('#stagePlay').textContent=playingStage?'■ Parar':'▶ Reiniciar'
}
function closeStage(){halt();playingStage=false;$('#stage').close()}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  if(plan?.running)pauseClock();
  if(playingStage)stageToggle()
 }
})
