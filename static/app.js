const $=s=>document.querySelector(s),main=$('main'),N='C Db D Eb E F Gb G Ab A Bb B'.split(' '),names='Dó Ré♭ Ré Mi♭ Mi Fá Sol♭ Sol Lá♭ Lá Si♭ Si'.split(' '),scale=[0,2,4,5,7,9,11],major=[0,2,4,5,7,9,10],keys=['C D E F G A B','Db Eb F Gb Ab Bb C','D E F# G A B C#','Eb F G Ab Bb C D','E F# G# A B C# D#','F G A Bb C D E','Gb Ab Bb Cb Db Eb F','G A B C D E F#','Ab Bb C Db Eb F G','A B C# D E F# G#','Bb C D Eb F G A','B C# D# E F# G# A#'].map(x=>x.split(' ')),deg=['I','ii','iii','IV','V','vi','vii°'],ch=(k,i)=>keys[k][i]+['','m','m','','','m','°'][i],btn=(t,a,c='')=>'<button class="'+c+'" onclick="'+a+'">'+t+'</button>',pages=['Início','Ouvido','Instrumentos','Ferramentas','Histórico','Estúdio','Aprender'],pick=a=>a[Math.floor(Math.random()*a.length)]
let bass=localStorage.instrument!=='1',hist=JSON.parse($('#history-data').textContent||'[]'),ctx,bus,timer,stream,frame,page=0,key=0,bpm=76,minutes=15,level=0,seq,answer,heard=false,done=false,mode=0,session=0
function stop(){followVoice.cleanup();vocal.cleanup();worship.release();stopEar();clearTimeout(cueTimer);session++;clearInterval(timer);cancelAnimationFrame(frame);stream?.getTracks().forEach(t=>t.stop());stream=null;bus?.disconnect();bus=null;mixer=null}
function audio(){stop();ready()}
function clickSound(n,t=0,d=.9,v=.14){let at=ctx.currentTime+t;[1,2,3,4].forEach((h,i)=>{let o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=440*2**((n-69)/12)*h;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(v/[1,2,4,8][i],at+.01);g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g).connect(bus);o.start(at);o.stop(at+d+.01)})}
function chord(k,i,t=0,d=2){[0,2,4].forEach(j=>tone(48+k+scale[(i+j)%7]+(i+j>=7?12:0),t+j*.012,d,.094));tone(36+k+scale[i],t,d,.13,true)}
function play(n){audio();tone(n,0,1.7,.23);$('#note').innerText=N[n%12]+' · '+names[n%12]+' '+(Math.floor(n/12)-1)}
function waves(){let s='';for(let j=0;j<36;j++){let a='';for(let x=0;x<=480;x+=3)a+=x+','+(132+Math.sin(x/62+j*.066)*Math.sin(x/143)*92+Math.cos(x/36+j*.032)*24+j*.85)+' ';s+='<polyline points="'+a+'" stroke="url(#c)" opacity=".7"/>'}return '<svg viewBox="0 0 480 300" preserveAspectRatio="none" fill="none"><defs><linearGradient id="c"><stop stop-color="#9660ff" stop-opacity="0"/><stop offset=".44" stop-color="#b79aff"/><stop offset="1" stop-color="#53ffdf"/></linearGradient></defs>'+s+'</svg>'}
const stylesMusic=['Worship · Balada','Pop gospel','Gospel sincopado','Rock','Reggae'];
let preferredStyle=Number(localStorage.sonareStyle);
if(!Number.isInteger(preferredStyle)||!stylesMusic[preferredStyle])preferredStyle=0;
function styleOptions(){
 return stylesMusic.map((name,i)=>'<option value="'+i+'" '+(i===preferredStyle?'selected':'')+'>'+name+'</option>').join('')
}
function openPreferences(){
 const instrument=$('#prefInstrument');
 instrument.value=bass?'0':'1';
 $('#prefStyle').innerHTML=styleOptions();
 instrument.onchange=()=>{
  $('#prefHelp').textContent=(instrument.value==='0')!==bass&&page!==0&& !$('#chart')?'Trocar de instrumento volta ao início desta seção.':''
 };
 instrument.onchange();
 $('#settings').showModal()
}
function applyPreferences(){
 const changed=bass!==($('#prefInstrument').value==='0');
 const rhythm=+$('#prefStyle').value;
 const styleChanged=preferredStyle!==rhythm;
 preferredStyle=rhythm;
 bass=$('#prefInstrument').value==='0';
 try{localStorage.instrument=bass?'0':'1';localStorage.sonareStyle=String(rhythm)}
 catch{$('#warning').textContent='Preferências válidas apenas nesta sessão.'}
 if($('#chart')){
  if(changed||styleChanged)halt();
  if(styleChanged)$('#groove').value=String(rhythm);
  if(changed){$('#pianoPart').checked=bass;$('#bassPart').checked=!bass}
 }else if(changed)go(page)
}
function tools(){return '<div class="grid tools">'+['Afinador','Metrônomo','Campo harmônico'].map((t,i)=>btn('<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+['M2 10v4M7 6v12M12 2v20M17 7v10M22 10v4','M9 3h5l6 18H4zM11 17L20 4M8 17h8','M8 17V5l12-2v12M8 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0M20 15a3 3 0 1 1-6 0a3 3 0 1 1 6 0'][i]+'"/></svg>'+t+'<small>'+['Afine pelo microfone','Pratique no seu ritmo','Explore os acordes'][i]+'</small>','tool('+i+')')).join('')+'</div>'}
function go(p){if(plan&&!routing)endPlan();stop();page=p;$('nav').innerHTML=[0,6,1,2,5,3,4].map(i=>btn(iconNav(i)+pages[i],'go('+i+')',i===p?'on':'')).join('');main.innerHTML='<div id="panel"></div>';if(p===6)return academy();if(p===5)return band();if(p===1)return quiz();if(p===2)return board();if(p===3)return tool(mode);let h=hist.filter(x=>x.b===bass&&Array.isArray(x.seq))
$('#panel').innerHTML=p===4?'<h1>Histórico</h1>'+schoolSummary()+listening.summary()+summary()+'<h2>Descubra o tom</h2><p>'+h.filter(x=>x.ok).length+' acertos em '+h.length+' desafios de ouvido.</p>'+ (h.length?h.slice(0,30).map(x=>'<section>'+x.date+' · '+(x.ok?'Acertou':'Revisar')+' · '+N[x.k]+' maior<p>'+x.seq.map(i=>ch(x.k,i)).join(' → ')+'</p></section>').join(''):btn('Fazer primeiro desafio','go(1)','primary')):`
${dashboard()}`}
function quiz(){stop();heard=done=false;let options=level?N.map((_,i)=>i):[0,2,5,7,9,10];answer=pick(options);seq=pick([[0,4,5,3,4,0],[3,0,1,4,0],[5,3,0,4,0],[1,3,4,0]])
$('#panel').innerHTML=`${listening.menu()}<h1>Descubra o tom</h1><section><div class="row"><b>Qual é o tom maior?</b><select aria-label="Dificuldade" onchange="level=+this.value;quiz()"><option value="0">6 tons</option><option value="1" ${level?'selected':''}>12 tons</option></select></div><p>Procure no instrumento a nota que combina com o final da base. Você pode ouvir quantas vezes quiser.</p><div class="row">${btn('▶　Ouvir base','listen()','primary')}${btn('■　Parar','stop()')}${btn('Dica','hint()')}</div><div id="result" class="hint" aria-live="polite"></div><div class="grid" id="answers">${options.map(k=>btn(N[k]+'<br><small style="color:inherit">'+names[k]+'</small>','guess('+k+',this)')).join('')}</div><div id="more"></div></section>`}
function hint(){$('#result').innerText='Cante a nota que parece terminar a frase. Compare com uma nota por vez no instrumento.'}
function listen(){audio();heard=true;seq.forEach((i,j)=>chord(answer,i,j*1.65,2.1))}
function guess(k,el){if(done)return;if(!heard){$('#result').innerText='Ouça a base primeiro.';return}done=true;let ok=k===answer;hist.unshift({date:new Date().toLocaleDateString('pt-BR'),b:bass,k:answer,seq,ok});saveAttempt(hist[0]);document.querySelectorAll('#answers button').forEach(b=>{if(b.innerHTML.startsWith(N[answer]+'<'))b.className='good';b.disabled=true});if(!ok)el.className='bad';$('#result').innerText=(ok?'Acertou! ':'O tom era ')+names[answer]+' maior.';$('#more').innerHTML='<h2 class="toolrow">'+seq.map(i=>ch(answer,i)).join(' → ')+'</h2><p>'+seq.map(i=>deg[i]).join(' → ')+'</p><p>Ouça como '+ch(answer,4)+' cria tensão e '+ch(answer,0)+' traz repouso. Essa passagem é chamada de V para I.</p><div class="row">'+btn('Ouvir V → I','audio();chord(answer,4);chord(answer,0,1.4)')+btn('Próximo desafio','quiz()','primary')+'</div>'}
function tool(i){mode=i;if(page!==3)return go(3);stop();$('#panel').innerHTML=tools()+'<section class="center" id="box"></section>';let box=$('#box')
if(!i)box.innerHTML='<h2>Afinador cromático</h2><p>Toque uma corda por vez, sem a base. Se o Si grave oscilar, toque o harmônico da casa 12 e procure B1.</p><div id="freq" class="big">—</div><p id="status">Referência de Lá em 440 Hz</p><div>'+btn('Ativar microfone','mic()','primary')+' '+btn('Parar','tool(0)')+'</div><h2 class="toolrow">Ouvir cordas soltas</h2><p>O som de referência desliga o microfone.</p>'+[23,28,33,38,43].map(n=>btn(N[n%12]+(Math.floor(n/12)-1),'tool(0);audio();synthetic('+n+',0,3,.28,true)')).join(' ')
else if(i===1)box.innerHTML='<h2>Metrônomo · 4/4</h2>'+tempo()+'<p>O primeiro tempo tem um clique mais agudo.</p>'+btn('▶　Iniciar','loop(false)','primary')+' '+btn('Parar','stop()')
else box.innerHTML='<h2>Campo harmônico maior</h2><div class="row"><select aria-label="Tom" onchange="key=+this.value;tool(2)">'+N.map((n,j)=>'<option value="'+j+'" '+(j===key?'selected':'')+'>'+n+' maior</option>').join('')+'</select><small>Toque para ouvir cada acorde</small></div><div class="tabs">'+deg.map((d,j)=>btn(d+' · '+ch(key,j),'audio();chord(key,'+j+')')).join('')+'</div><h2 class="toolrow">'+[0,4,5,3].map(j=>ch(key,j)).join(' → ')+'</h2><p>Um compasso por acorde. '+(bass?'Toque a primeira nota de cada acorde no tempo forte.':'Experimente mudar de acorde movendo o mínimo possível os dedos.')+'</p>'+tempo()+btn('▶　Repetir base','loop(true)','primary')+' '+btn('Parar','stop()')}
function tempo(){return '<div class="big" id="speed">'+bpm+' BPM</div><input type="range" aria-label="BPM" min="40" max="200" value="'+bpm+'" oninput="bpm=+this.value;document.getElementById(\'speed\').innerText=bpm+\' BPM\'">'}
function loop(base){audio();let j=0,next=ctx.currentTime;function tick(){if(next<ctx.currentTime-.1)next=ctx.currentTime;while(next<ctx.currentTime+.1){let t=next-ctx.currentTime;if(base&&j%4===0)chord(key,[0,4,5,3][j/4%4],t,240/bpm);clickSound(j%4?78:85,t,.085,base?.036:.13);next+=60/bpm;j++}}tick();timer=setInterval(tick,25)}
function pitch(a,s){let sum=0;for(let v of a)sum+=v*v;if(sum/a.length<.000005)return 0;let best=0,lag=0,prev=1,rising=false
for(let k=Math.floor(s/600);k<=Math.ceil(s/28);k++){let xy=0,xx=0;for(let j=0;j<2048;j+=3){let x=a[j],y=a[j+k];xy+=2*x*y;xx+=x*x+y*y}let r=xy/xx;if(r>prev)rising=true;if(rising&&r>best){best=r;lag=k}if(best>.88&&r<prev)break;prev=r}return best>.76?s/lag:0}
async function mic(){audio();let id=session;try{let st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});if(id!==session){st.getTracks().forEach(t=>t.stop());return}stream=st;let a=ctx.createAnalyser();a.fftSize=8192;ctx.createMediaStreamSource(st).connect(a);let buf=new Float32Array(8192);function read(){a.getFloatTimeDomainData(buf);let f=pitch(buf,ctx.sampleRate),m=69+12*Math.log2(f/440),n=Math.round(m),c=Math.round(100*(m-n));$('#freq').innerText=f?N[n%12]+(Math.floor(n/12)-1):'—';$('#status').innerText=f?f.toFixed(1)+' Hz · '+c+' cents · '+(Math.abs(c)<=5?'Afinado':c<0?'Suba a afinação':'Baixe a afinação'):'Ouvindo… toque uma nota';timer=setTimeout(read,140)}read()}catch(e){if(id===session)$('#status').innerText='Microfone indisponível. Confira a permissão no navegador ou use as referências abaixo.'}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if($('#status'))$('#status').innerText='Microfone desligado'}});
