function ready(){
 ctx??=new AudioContext();ctx.resume()
 if(!bus){bus=ctx.createGain();let limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=5;limiter.attack.value=.003;limiter.release.value=.18;bus.connect(limiter).connect(ctx.destination)}
}
// Separate partial envelopes simulate the string attack and the decay of piano hammers.
function synthetic(n,t=0,d=1.5,v=.15,low=n<44){
 const at=ctx.currentTime+Math.max(0,t),hz=440*2**((n-69)/12)
 const parts=low?[.86,.73,.38,.16,.08,.13,.06,.04]:[.9,.42,.24,.12,.09,.055,.026,.018]
 parts.forEach((weight,i)=>{
   let o=ctx.createOscillator(),g=ctx.createGain(),h=i+1,f=hz*h*(low?1:Math.sqrt(1+.00011*(h*h-1)))
   o.frequency.setValueAtTime(f*(low?1.009:1.002),at);o.frequency.exponentialRampToValueAtTime(f,at+.045)
   let len=d/(1+i*.26),a=v*weight
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(a,at+.005)
   g.gain.exponentialRampToValueAtTime(a*.38,at+len*.36);g.gain.exponentialRampToValueAtTime(.00001,at+len)
   o.connect(g).connect(outputFor(low?'bass':'piano'));o.start(at);o.stop(at+len+.02)
 })
}
let drill=0,labels=true,offset=0,pattern=[],step=0,miss=false,solved=false,streak=0,root=0,melody=[],feedback='',question='',combo='',line=0
const strings=[43,38,33,28,23],letter=n=>N[n%12],oct=n=>letter(n)+(Math.floor(n/12)-1)
function modes(){return ['Toque livre','Encontre a nota',bass?'Tônica e quinta':'Inversões',bass?'Linha de louvor':'Acordes de louvor','Eco musical']}
function activities(){return modes().slice(1).map((t,i)=>btn(t,'startDrill('+(i+1)+')')).join(' ')}
function summary(){
 let h=hist.filter(x=>x.b===bass&&x.drill)
 return '<section><h2>Treinos no instrumento</h2>'+modes().slice(1).map((t,i)=>{let v=h.filter(x=>x.drill===i+1);return '<p>'+t+' · '+v.filter(x=>x.ok).length+' de '+v.length+' sem erro</p>'}).join('')+'</section>'
}
function startDrill(n){go(2);board(n)}
function board(n=0){
 stop();drill=n;labels=n!==1;offset=0;streak=0
 $('#panel').innerHTML=`<h1>${bass?'Contrabaixo':'Piano'}</h1><div class="row">${modes().map((t,i)=>btn(t,'board('+i+')',n===i?'on':'')).join('')}</div><section id="lesson"><div class="row"><small>${bass?'5 cordas · B E A D G':'2 oitavas · C4 a C6'}</small><small id="score"></small></div><div id="action"></div><div id="surface"></div><div class="row" style="margin-top:16px"><div id="shift"></div><button id="labels" onclick="toggleNoteNames()"></button></div><div id="answerline" aria-live="polite"></div><div class="row" id="controls"></div><small id="lessontext"></small></section>`
 newQuestion()
}
function newQuestion(){
 stop();pattern=[];melody=[];step=0;miss=solved=false;feedback='';combo='';offset=0
 root=pick([0,2,5,7,9]);line=pick(strings)
 let hint='',desc=''
 if(!drill){desc=bass?'Explore o braço do baixo':'Experimente tocar um acorde';hint=bass?'A casa 0 é a corda solta. A corda mais grave fica embaixo.':'Toque várias teclas ao mesmo tempo ou uma de cada vez.'}
 if(drill===1){
 let n=bass?line+pick([1,2,3,4,5,6]):60+pick(scale)
 pattern=[bass?n:n%12];melody=[n]
 desc='Encontre '+names[n%12]+' ('+letter(n)+')'+(bass?' na corda '+letter(line)+'.':' em qualquer oitava.')
 hint=bass?'Cada casa sobe um semitom. Conte a partir da corda solta.':'Use os grupos de teclas pretas. O Dó fica antes do grupo de duas.'}
 if(drill===2&&bass){
 let base=pick([25,26,27,29,30,31,34,35,36]);pattern=[base,base+7,base+12,base+7];melody=pattern;desc='Tônica, quinta, oitava e quinta · '+pattern.map(oct).join(' → ');hint='Comece na corda '+letter(strings.find(s=>base-s>=1&&base-s<=4))+' e procure a quinta uma corda acima e duas casas à direita. A oitava fica mais uma corda acima, na mesma casa da quinta.'}
 if(drill===2&&!bass){
 root=pick([0,5,7]);let inv=pick([1,2]),tri=[root,root+4,root+7];pattern=tri.slice(inv).concat(tri.slice(0,inv)).map(x=>x%12);melody=pattern.map((x,i)=>60+x+(x<pattern[0]?12:0));desc=N[root]+' maior · '+inv+'ª inversão · '+melody.map(oct).join(' → ');hint='Toque do grave para o agudo. Na primeira inversão a terça vem no baixo. Na segunda, a quinta.'}
 if(drill===3){
 root=pick([0,7,5]);let progression=[0,4,5,3];desc='I → V → vi → IV em '+N[root]+' · '+progression.map(i=>ch(root,i)).join(' → ')
 for(let i of progression){let b=(root+scale[i])%12;pattern.push(b);if(!bass)pattern.push((b+(i===5?3:4))%12,(b+7)%12)}
 melody=pattern.map(x=>(bass?24:60)+x)
 hint=bass?'Toque a fundamental de cada acorde em qualquer oitava.':'Toque as notas de cada acorde em sequência, fundamental, terça e quinta. O terceiro acorde é menor.'}
 if(drill===4){pattern=Array.from({length:4},()=>pick([0,2,4,7,9]));melody=pattern.map(x=>(bass?36:60)+x);desc='Escute e repita as quatro notas';hint='Use Dó, Ré, Mi, Sol e Lá em qualquer oitava. Ouça novamente se precisar.'}
 $('#action').innerText=desc;$('#lessontext').innerText=hint;draw();update()
}
function toggleNoteNames(){labels=!labels;draw()}
function draw(){
 let h='',surface=$('#surface')
 if(bass){
 let cols=7;h='<div style="--cols:7"><div class="frets">'+Array.from({length:cols},(_,i)=>'<span>'+(i?offset+i:0)+'</span>').join('')+'</div><div class="wood">'
 strings.forEach((s,j)=>{h+='<div class="string" style="--g:'+(2+j*1.1)+'px">';for(let i=0;i<cols;i++){
 let fret=i?i+offset:0,n=s+fret;h+='<button class="music '+(j===2&&[3,5,7,9,12].includes(fret)?'mark':'')+'" data-n="'+n+'" data-s="'+s+'" aria-label="Corda '+letter(s)+' casa '+fret+'"><span class="'+(!labels?'ghost':'')+'">'+letter(n)+'</span></button>'}h+='</div>'})
 h+='</div></div>';$('#shift').innerHTML=[0,6].map(o=>btn(o?'7–12':'1–6','offset='+o+';draw()',offset===o?'on':'')).join(' ')
 }else{
 h='<div class="piano">';let w=0
 for(let n=60;n<=84;n++){let black=!scale.includes(n%12);h+='<button class="music '+(black?'dark':'')+'" data-n="'+n+'" aria-label="'+oct(n)+'" style="'+(black?'left:'+(w/15*100-2.45)+'%':'')+'">'+(labels?(drill===2||page===6?oct(n):letter(n)):'')+'</button>';if(!black)w++}
 h+='</div>'}
 surface.innerHTML=h;$('#labels').innerText=labels?'Ocultar notas':'Mostrar notas'
 surface.querySelectorAll('button').forEach(el=>{el.onpointerdown=e=>{if(e.button===0)strike(el)};el.onclick=e=>{if(e.detail===0)strike(el)}})
}
function update(){
 $('#score').innerText=drill?'Sequência sem erro · '+streak:''
 $('#answerline').innerText=feedback||(!drill?'Toque uma nota':drill===4?'Ouça o exemplo antes de tocar.':'Passo 1 de '+pattern.length)
 $('#controls').innerHTML=drill?btn('▶ Ouvir exemplo','demo()')+btn(solved?'Próximo exercício':'Trocar exercício','newQuestion()',solved?'primary':''):''
}
function demo(){audio();if(drill===3&&!bass){[0,4,5,3].forEach((i,j)=>chord(root,i,j*1.6,1.8))}else melody.forEach((n,i)=>tone(n,i*.7,1.25,.21,bass));feedback='Agora é sua vez.';if(!solved)step=0;update()}
function strike(el){
 if(page===6){if(earActive)return;ready();el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),350);const played=+el.dataset.n;tone(played,0,1.3,.18,bass);schoolNote(played);return}
 ready();let n=+el.dataset.n; tone(n,0,bass?1.35:2,.19,bass);el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),400)
 if(!drill||solved){if(!drill){feedback=oct(n)+' · '+names[n%12];update()}return}
 let exact=bass&&[1,2].includes(drill),ok=(exact?n:n%12)===pattern[step]&&(drill!==1||!bass||+el.dataset.s===line)
 if(drill===2&&!bass)ok=n===melody[step]
 if(!ok){miss=true;streak=0;feedback='Você tocou '+oct(n)+'. Tente de novo.'+(drill===4?'':drill===1&&bass?' Use a corda '+letter(line)+'.':' Procure '+(drill===2?oct(melody[step]):letter(pattern[step]))+'.');update();return}
 step++;feedback='✓ '+oct(n)+' · Passo '+step+' de '+pattern.length
 if(step===pattern.length){
 solved=true;if(!miss)streak++;feedback=(miss?'Concluído após revisão':'Acertou!')+' · '+pattern.map(letter).join(' → ')
 hist.unshift({b:bass,drill,ok:!miss,date:new Date().toLocaleDateString('pt-BR')});saveAttempt(hist[0])
 }else if(drill===3&&!bass)feedback+=' · Agora toque '+letter(pattern[step])
 update()
}
go(0)
