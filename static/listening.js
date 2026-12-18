const listening = (() => {
 const titles=['Maior ou menor','Intervalos','Complete a sequência','Graus','Tire a base de ouvido','Mudança de tom'];
 const routes=[[0,4,5,3],[0,5,3,4],[0,3,5,4],[0,3,4,0]];
 const roots=[0,2,5,7,9];
 const interval=['Terça menor','Terça maior','Quarta justa','Quinta justa','Oitava'];
 let task,played,locked;
 function generate(kind){
  const k=pick(roots), route=pick(routes), i=pick([0,1,3,4,5]);
  const progression=xs=>xs.map(d=>ch(k,d)).join(' → ');
  const playRoute=()=>route.forEach((d,j)=>chord(k,d,j*1.12,1.06));
  const base='Tom de '+N[k]+' maior · ';
  switch(kind){
   case 0:{
    const minor=pick([0,1]);
    return ['Qual é a qualidade da tríade?',['Maior','Menor'],minor,()=>performChord({n:k,s:minor?'m':''},0,2), 'A terça fica a '+(minor?3:4)+' semitons da tônica.']
   }
   case 1:{
    const j=pick([0,1,2,3,4]), steps=[3,4,5,7,12][j];
    return ['Qual é a distância entre as notas?',interval,j,()=>{tone(55+k,0,.85);tone(55+k+steps,1,1)},steps+' semitons acima da primeira nota.']
   }
   case 2:return [base+progression(route.slice(0,3))+' → ?', [0,3,4,5].map(d=>ch(k,d)),[0,3,4,5].indexOf(route[3]),playRoute,'O último acorde é o grau '+deg[route[3]]+'.']
   case 3:return [base+'qual grau vem depois da tônica?',deg.slice(0,6),i,()=>{chord(k,0,0,1);chord(k,i,1.2,1.4)},ch(k,i)+' começa em '+keys[k][i]+'.']
   case 4:return [base+'qual sequência tocou?',routes.map(progression),routes.indexOf(route),playRoute,'Ouça de novo seguindo o baixo. '+route.map(d=>deg[d]).join(' → ')]
   case 5:{
    const j=pick([0,1,2]),delta=[-2,0,2][j];
    return ['Compare os dois finais. O tom mudou?',['Desceu um tom','Ficou igual','Subiu um tom'],j,()=>{
     [k,(k+delta+12)%12].forEach((n,h)=>{chord(n,4,h*2.6,.85);chord(n,0,h*2.6+1,1.1)})
    },'De '+N[k]+' para '+N[(k+delta+12)%12]+' maior.']
   }
  }
 }
 function menu(){return '<section class="lab"><div class="label">OUVIDO · 6 EXERCÍCIOS</div><div class="labGrid">'+titles.map((t,i)=>btn(t,'listening.open('+i+')')).join('')+'</div></section>'}
 function open(kind){
  stop();played=locked=false;task=generate(kind);
  const [title,choices]=task;
  $('#panel').innerHTML='<h1>'+titles[kind]+'</h1><section class="lab"><div class="row">'+btn('Trocar exercício','quiz()')+btn('▶ Ouvir','listening.play()','primary')+btn('Parar','stop()')+'</div><h2>'+title+'</h2><div class="labGrid" id="choices">'+choices.map((v,j)=>btn(v,'listening.grade('+kind+','+j+')')).join('')+'</div><p id="verdict" role="status">Ouça e escolha uma opção.</p><div id="again"></div></section>'
 }
 function play(){audio();played=true;task[3]()}
 function grade(kind,j){
  if(locked)return;
  if(!played){$('#verdict').textContent='Ouça o exercício primeiro.';return}
  locked=true;
  const ok=j===task[2];
  record('listening',kind,ok);
  $('#choices').querySelectorAll('button').forEach((el,i)=>{el.disabled=true;el.className=i===task[2]?'good':i===j?'bad':''});
  $('#verdict').textContent=(ok?'Acertou! ':'Revise. ')+task[1][task[2]]+' — '+task[4];
  $('#again').innerHTML=btn('Próximo','listening.open('+kind+')','primary')
 }
 function record(field,i,ok){
  const entry={b:bass,ok,[field]:i};
  hist.unshift(entry);saveAttempt(entry)
 }
 function summary(){
  return [['listening','Ouvido',titles],['service','Simulador de culto',['Tom','Transposição','Refrão','Ministração','Final']]].map(([field,title,items])=>{
   const rows=hist.filter(x=>x.b===bass&&Number.isInteger(x[field]));
   return rows.length?'<section><h2>'+title+'</h2>'+items.map((v,j)=>{
    const attempts=rows.filter(x=>x[field]===j);
    return attempts.length?'<p>'+v+' · '+attempts.filter(x=>x.ok).length+' de '+attempts.length+' acertos</p>':''
   }).join('')+'</section>':''
  }).join('')
 }
 return {menu,open,play,grade,generate,summary,record}
})();
