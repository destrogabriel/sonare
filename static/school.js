const guestMode=typeof window!=='undefined' && !!document.querySelector('#guest');
const courses=[
 [
 ['As cinco cordas','Da mais grave à mais aguda, as cordas soltas são Si, Mi, Lá, Ré e Sol. Toque cada uma na casa 0. Abafe a anterior antes de passar à próxima.',[23,28,33,38,43]],
 ['Primeiras casas','Cada casa sobe um semitom. Na corda Lá, toque as casas 0, 2, 3 e 5. Use um dedo por casa quando for confortável e mantenha a mão relaxada.',[33,35,36,38]],
 ['Pulso e pausa','Conte 1, 2, 3, 4. Alterne indicador e médio no Mi solto. Toque nos tempos 1 e 2, abafe no 3 e toque no 4. O app confere as notas, o pulso fica por sua conta.',[28,28,28],[0,1,3]],
 ['Tônica e quinta','Toque Dó na casa 3 da corda Lá e Sol na casa 5 da Ré. A quinta fica sete semitons acima. Volte para Dó para sentir o repouso.',[36,43,36]],
 ['Escala de Dó','Suba pelos sete graus até a oitava. Comece na casa 3 da corda Lá. Na Ré, use 0, 2, 3 e 5. Na Sol, termine com 2, 4 e 5.',[36,38,40,41,43,45,47,48]],
 ['Do maior ao menor','Arpeje Dó maior e depois Dó menor. Só a terça desce meio tom, de Mi para Mi bemol. Escute como essa nota muda a cor do acorde.',[36,40,43,36,39,43]],
 ['Graus no louvor','Em Sol maior, I, V, vi e IV correspondem a G, D, Em e C. Sustente uma fundamental por quatro tempos. Comece no Sol da casa 3 da Mi.',[31,38,28,36]],
 ['Ligando acordes','Para sair de Sol e chegar em Dó, passe por Lá e Si. Faça a chegada em Dó coincidir com o primeiro tempo do próximo compasso.',[31,33,35,36]],
 ['Frase de ouvido','Ouça a frase antes de revelar as notas. Cante o movimento, encontre o Mi e tente repetir no baixo. Use as cordas Mi e Lá.',[28,31,33,35,33,31,28]],
 ['Final de ministração','Em Dó maior, toque F, G e C. Alterne a fundamental e a quinta de cada acorde. Termine sustentando o Dó e depois abafe as cordas.',[29,36,31,38,36,43,36]]
 ],
 [
 ['Mapa do teclado','Encontre o Dó antes do grupo de duas teclas pretas. Use o polegar, o indicador e o médio da mão direita para tocar Dó, Ré e Mi, voltando ao Dó.',[60,62,64,62,60]],
 ['Sustenidos e bemóis','Da tecla Dó à tecla Ré há uma tecla preta. Ela pode ser chamada Dó sustenido ou Ré bemol. Suba e volte por semitons.',[60,61,62,61,60]],
 ['Pulso de balada','Conte quatro tempos. Toque Dó no primeiro, segure no segundo, toque Sol no terceiro e Mi no quarto. O exercício avalia a sequência, sem pontuar o ritmo.',[60,67,64],[0,2,3]],
 ['Terças e quintas','A partir de Dó, conte quatro semitons até Mi e sete até Sol. Toque a terça, volte ao Dó e procure a quinta.',[60,64,60,67]],
 ['Escala de Dó','Com a mão direita, use os dedos 1, 2, 3 e passe o polegar por baixo para tocar Fá. Termine com 2, 3, 4 e 5.',[60,62,64,65,67,69,71,72]],
 ['Inversões de Dó','Toque uma nota por vez. Passe o Dó grave para cima, formando Mi, Sol, Dó. Depois passe o Mi para cima. São três posições do mesmo acorde.',[60,64,67,64,67,72,67,72,76]],
 ['Campo harmônico','Em Dó maior, I, V, vi e IV são C, G, Am e F. Toque primeiro as fundamentais. Depois, no teclado físico, monte uma tríade sobre cada uma.',[60,67,69,65]],
 ['Condução de vozes','Ligue C a Am e depois F sem saltos grandes. Mantenha Dó e Mi na primeira mudança e Dó e Lá na segunda. Treine cada acorde de baixo para cima.',[60,64,67,60,64,69,60,65,69]],
 ['Frase de ouvido','Ouça, cante e repita esta frase em Dó maior. Compare a direção das duas primeiras notas e tente terminar sem abrir a dica.',[64,67,69,67,64,62,60]],
 ['Cadência de louvor','Arpeje Dm7, G7 e C em Dó maior. Ouça a tensão de Sol com sétima se resolver. Ao terminar, experimente tocar os acordes em bloco fora do exercício.',[62,65,69,72,62,65,67,71,60,64,67,72]]
 ]];
const assessments=[
 [['Qual corda solta é a mais grave?',['Mi','Si','Sol'],1],['Qual nota fica na casa 3 da corda Lá?',['Dó','Si','Ré'],0],['Qual a quinta justa de Sol?',['Dó','Lá','Ré'],2]],
 [['Onde fica o Dó?',['Antes das três pretas','Antes das duas pretas','Depois das duas pretas'],1],['Quais notas formam Lá menor?',['Lá, Dó, Mi','Lá, Ré, Mi','Lá, Dó♯, Mi'],0],['Qual a primeira inversão de C?',['Sol, Dó, Mi','Dó, Mi, Sol','Mi, Sol, Dó'],2]]
];
let cacheInfo=guestMode?"Treino offline disponível.":"";
let exercise=null, testIndex=0, hits=0, installRequest=null;
const course=()=>courses[bass?0:1];
function schoolState(){
 const rows=hist.filter(x=>x.b===bass),done=new Set(rows.filter(x=>x.lesson).map(x=>x.lesson));
 const rating=rows.find(x=>x.placement!==undefined)?.placement;
 const start=[0,1,3,5][rating]??0;
 let next=course().findIndex((_,i)=>i>=start&&!done.has(i+1));
 if(next<0)next=course().findIndex((_,i)=>!done.has(i+1));
 return {done,rating,next:next<0?0:next}
}
function academyCard(){
 const {done,next}=schoolState();
 return `<button class="schoolCard" onclick="go(6)"><span><small>ESCOLA MUSICAL · ${done.size}/10</small><b>${done.size===10?'Revisar aulas':course()[next][0]}</b><small>Pratique com seu instrumento e o microfone</small></span><strong>›</strong></button>`
}
function schoolSummary(){
 const rows=hist.filter(x=>x.b===bass&&x.lesson);
 return '<section><h2>Escola Musical</h2><p>'+schoolState().done.size+' de 10 aulas concluídas · '+rows.filter(x=>x.mic).length+' práticas com microfone</p>'+rows.slice(0,5).map(x=>'<p>'+course()[x.lesson-1][0]+' · '+(x.mic?'Microfone':'Tela')+' · '+x.date+' · '+(x.errors?x.errors+' correções':'sem erro')+'</p>').join('')+btn('Abrir escola','go(6)')+'</section>'
}
function academy(){
 stop();exercise=null;
 const {done,rating,next}=schoolState();
 $('#panel').innerHTML=`<div class="label">APRENDER · ${bass?'BAIXO':'TECLADO'}</div><h1>Escola Musical</h1>
 <section class="pathHead"><div class="row"><b>${done.size} de 10 aulas</b><small>${rating===undefined?'Avaliação opcional':'Avaliação · '+rating+'/3'}</small></div>
 <progress max="10" value="${done.size}"></progress>
 <h2>${course()[next][0]}</h2><div class="row">${btn(done.size===10?'Revisar':done.size?'Continuar':'Começar','lesson('+next+')','primary')}${btn(rating===undefined?'Descobrir meu nível':'Refazer avaliação','assess(0)')}</div>
 <small>A sugestão muda com seu nível. Você pode abrir qualquer aula.</small></section>
 <div class="paths">${course().map(([title,,notes],i)=>btn('<span class="badge">'+(done.has(i+1)?'✓':String(i+1).padStart(2,'0'))+'</span><span>'+title+'<small>'+notes.length+' notas · '+(done.has(i+1)?'Concluída':i===next?'Sugerida':'Praticar')+'</small></span>','lesson('+i+')',done.has(i+1)?'passed':'')).join('')}</div>`
}
function schoolRecord(data){
 const row={date:new Date().toLocaleDateString('pt-BR'),b:bass,...data};
 hist.unshift(row);saveAttempt(row)
}
function assess(i){
 if(!i)hits=0;
 testIndex=i;
 const [prompt,choices]=assessments[bass?0:1][i];
 $('#panel').innerHTML='<section><div class="label">AVALIAÇÃO · '+(i+1)+'/3</div><h2>'+prompt+'</h2><div class="paths">'+choices.map((c,k)=>btn(c,'grade('+k+')')).join('')+'</div><p id="explain" role="status"></p></section>'+btn('Voltar à escola','academy()')
}
function grade(k){
 const [,choices,correct]=assessments[bass?0:1][testIndex];
 document.querySelectorAll('.paths button').forEach((el,i)=>{el.disabled=true;if(i===correct)el.className='good'});
 if(k===correct)hits++;
 let result=(k===correct?'Acertou! ':'Resposta correta · '+choices[correct]+'. ');
 if(testIndex<2)result+=btn('Próxima','assess('+(testIndex+1)+')');
 else{
  schoolRecord({placement:hits,ok:hits===3});
  result+='<br>'+hits+' de 3 acertos. Sugestão para começar<br>'+btn(course()[schoolState().next][0],'lesson('+schoolState().next+')','primary')
 }
 $('#explain').innerHTML=result
}
function lesson(i){
 stop();drill=0;offset=0;labels=true;
 exercise={i,index:0,notes:course()[i][2],mistakes:0,usedMic:false,hidden:i===8,complete:false};
 $('#panel').innerHTML=`<div class="row">${btn('‹ Escola','academy()')}<small>Aula ${i+1} de 10</small></div>
 <h1>${course()[i][0]}</h1><p>${course()[i][1]}</p>
 <section id="lesson"><div class="row">${btn('▶ Ouvir exemplo','hearLesson()')}${btn('Usar microfone','toggleEar()','primary').replace('<button','<button id="earSwitch"')}</div>
 <div id="steps"></div><div id="coachMessage" role="status"></div>
 <div id="listening"></div><div id="lessonActions"></div>
 <details class="reference"><summary>Consultar posições no instrumento</summary><div id="surface"></div><div class="row" style="margin-top:14px"><div id="shift"></div><button id="labels" onclick="toggleNoteNames()"></button></div>
 <small>${bass?'Use a corda solta na posição 0. ':'Toque uma tecla de cada vez. '}O número junto à nota indica a oitava. No microfone, toque uma nota por vez e abafe entre elas. O áudio fica neste aparelho.</small></details></section>`;
 draw();showSteps();window.scrollTo(0,0)
}
function showSteps(){
 const x=exercise;
 $('#steps').innerHTML=x.notes.map((n,i)=>'<span class="'+(i<x.index?'past':i===x.index?'target':'')+'">'+(x.hidden&&i>=x.index?'?':oct(n))+'</span>').join('');
 $('#coachMessage').textContent=x.complete?'Concluído · '+(x.mistakes?x.mistakes+' correções':'sem erro'):x.hidden?'Repita a frase de ouvido.':'Toque '+oct(x.notes[x.index])+' · '+names[x.notes[x.index]%12];
 $('#lessonActions').innerHTML=x.complete?btn('Repetir','lesson('+x.i+')')+btn(x.i===9?'Ver trilha':'Próxima aula',x.i===9?'academy()':'lesson('+(x.i+1)+')','primary'):x.hidden?btn('Revelar notas','exercise.hidden=false;showSteps()'):''
}
function hearLesson(){
 audio();exercise.notes.forEach((n,i)=>tone(n,(course()[exercise.i][3]?.[i]??i)*.73,.82,.19,bass))
}
function schoolNote(n,microphone=false){
 const x=exercise;if(!x||x.complete)return;
 const expected=x.notes[x.index];
 if(n!==expected){
  x.mistakes=Math.min(999,x.mistakes+1);
  $('#coachMessage').textContent=(microphone?'Ouvi ':'Você tocou ')+oct(n)+'. '+(x.hidden?'Tente novamente.':n%12===expected%12?'Acerte a oitava. Toque mais '+(expected<n?'grave.':'agudo.'):'Procure '+oct(expected)+'.');
  return
 }
 if(microphone)x.usedMic=true;
 x.index++;
 if(x.index===x.notes.length){
  x.complete=true;if(earActive)stop();
  schoolRecord({lesson:x.i+1,mic:x.usedMic,errors:x.mistakes,ok:!x.mistakes})
 }
 showSteps()
}
function installHelp(){
 return '<details class="install"><summary>Instalar o Sonare · 2.9.2</summary><p>No iPhone, abra no Safari, toque em Compartilhar e escolha Adicionar à Tela de Início. No Android, use Instalar aplicativo no menu do Chrome.</p><p>Abra uma vez com internet no app instalado para carregar os sons. Sem conexão, os exercícios funcionam em uma sessão temporária. Para salvar o progresso e acessar o repertório pessoal, entre online.</p><span id="cacheStatus">'+cacheInfo+'</span><button id="installBtn" '+(installRequest?"":"hidden")+' onclick="installRequest?.prompt()">Instalar</button></details>'
}
if(typeof window!=='undefined'){
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installRequest=e;if($('#installBtn'))$('#installBtn').hidden=false});
 if('serviceWorker' in navigator&&!guestMode){
  navigator.serviceWorker.register('/sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
   cacheInfo='Treino offline disponível.';if($('#cacheStatus'))$('#cacheStatus').textContent=cacheInfo
  }).catch(()=>{cacheInfo='Treino offline indisponível neste navegador.';if($('#cacheStatus'))$('#cacheStatus').textContent=cacheInfo})
 }
}
