let cueTimer, librarySongs, editing=null, analysisId=0;
async function post(url,data){
 if(guestMode)throw Error('Para salvar, reconecte e entre na sua conta.');
 const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json','X-CSRFToken':document.querySelector('[name=csrfmiddlewaretoken]').value},body:JSON.stringify(data)});
 if(!res.ok||res.redirected)throw Error('Não foi possível salvar. Confira a conexão e o login.');
 return res.json()
}
function saveAttempt(data){
 if(guestMode)return;
 post('/tentativa/',data).catch(()=>$('#warning').textContent='Este resultado não foi salvo. Confira a conexão e o login.')
}
function videoCode(link){
 if(!link.trim())return '';
 try{
  const u=new URL(link.trim()),parts=u.pathname.split('/');
  if(!['https:','http:'].includes(u.protocol))return null;
  let id;
  if(u.hostname==='youtu.be')id=parts[1];
  else if(['youtube.com','m.youtube.com','www.youtube.com','music.youtube.com'].includes(u.hostname))id=parts[1]==='watch'?u.searchParams.get('v'):['shorts','embed','live'].includes(parts[1])?parts[2]:'';
  return /^[a-zA-Z0-9_-]{11}$/.test(id||'')?id:null
 }catch{return null}
}
let bandTempo=76;
function setBandTempo(value,commit=false){
 const v=Math.round(Number(value));
 if(v>=40&&v<=200)bandTempo=v;
 if(commit)$('#speedB').value=bandTempo;
 $('#stageTempo').textContent=bandTempo+' BPM'
}
function nudge(delta){
 setBandTempo(Math.max(40,Math.min(200,bandTempo+delta)),true);taps=[];$('#tapInfo').textContent=''
}
function studioTab(tab){
 halt();analysisId++;$('#video').replaceChildren();
 for(const name of ['listen','play','songs']){
  $('#studio-'+name).hidden=name!==tab;
  $('#tab-'+name).setAttribute('aria-pressed',String(name===tab))
 }
 window.scrollTo(0,0)
}
function band(){
 followVoice.init();
 librarySongs??=JSON.parse($('#songs-data').textContent);
 $('#panel').innerHTML=`<div id="band">
 <div class="studioNav" role="group" aria-label="Estúdio">${['listen','play','songs'].map((id,i)=>'<button id="tab-'+id+'" aria-pressed="'+(!i)+'" onclick="studioTab(this.id.slice(4))">'+['Escutar','Ensaiar','Repertório'][i]+'</button>').join('')}</div>
 <div id="studio-listen">${followVoice.ui()}
 <details class="studioBox"><summary>Outras formas de analisar</summary>
 ${vocal.ui()}<label>Arquivo de áudio<input type="file" accept="audio/*" id="file" onchange="analyse(this.files[0])"></label>
 <div class="hint" id="estimate" role="status"></div></details></div>
 <div id="studio-songs" hidden><section id="repertoire"><h2>Meu repertório</h2>
 <label>Música<select id="saved" onchange="loadSong(this.value)"></select></label>
 <label>Nome<input id="title" maxlength="100" placeholder="Ensaio de domingo"></label>
 <label>YouTube · opcional<input id="link" type="url" placeholder="https://youtu.be/…" oninput="$('#video').replaceChildren()"></label>
 <div class="row"><button onclick="showVideo()">Abrir vídeo</button><button class="primary" onclick="studioTab('play')">Ensaiar</button></div><div id="video"></div>
 <small>O vídeo tem andamento próprio. O BPM controla a banda do Sonare.</small>
 <button id="saveSong" onclick="writeSong()">Salvar música</button></section></div>
 <div id="studio-play" hidden><section id="player"><div class="row"><label>Tom<select id="tonal" onchange="shiftKey(+this.value)"></select></label>
 <label>Ritmo<select id="groove" onchange="halt()">${styleOptions()}</select></label></div>
 <label>Cifras · um compasso por acorde<input id="chart" maxlength="256" oninput="halt()"></label>
 <div id="bars"></div>
 <div class="bpmRow"><button onclick="nudge(-5)" aria-label="Diminuir 5 BPM">−</button>
 <label><input type="number" inputmode="numeric" min="40" max="200" id="speedB" oninput="setBandTempo(this.value);taps=[];document.getElementById('tapInfo').textContent=''" onchange="setBandTempo(this.value,true)"> BPM</label>
 <button onclick="nudge(5)" aria-label="Aumentar 5 BPM">+</button>
 <button onclick="tapBeat()" aria-label="Marcar BPM com toques">Marcar</button></div><small id="tapInfo"></small>
 <div class="transport"><button class="primary" onclick="backing()">Tocar base</button><button onclick="halt()">Parar</button></div>
 <button id="fullStage" onclick="openStage()">Modo ensaio</button>
 </section>
 <details class="studioBox"><summary>Progressões e tom</summary>
 <div class="row"><button onclick="preset(0)">Louvor</button><button onclick="preset(1)">Adoração</button><button onclick="preset(2)">Vamp</button></div>
 <button onclick="referenceTone()">Ouvir acorde</button></details>
 <details class="studioBox"><summary>Instrumentos e mixagem</summary>
 <div class="row"><label><input type="checkbox" id="pianoPart">Piano</label><label><input type="checkbox" id="bassPart">Baixo</label><label><input type="checkbox" id="drumPart" checked>Bateria</label></div>
 ${worship.ui()}${mixUI()}</details>
 <div class="studioLinks">${btn('Simulador de culto','servicePractice.start()')}${btn('Salvar no repertório',"studioTab('songs')")}</div>
 <dialog id="stage" aria-label="Modo ensaio" oncancel="event.preventDefault();closeStage()">
 <div class="row"><small id="meter"></small><button onclick="closeStage()">Voltar</button></div>
 <div class="label">AGORA</div><div id="nowChord">—</div>
 <div id="dots"><i></i><i></i><i></i><i></i></div>
 <p>Próximo acorde</p><div id="afterChord">—</div>
 <div class="bpmRow"><button onclick="nudge(-5)" aria-label="Diminuir 5 BPM">−</button><b id="stageTempo"></b><button onclick="nudge(5)" aria-label="Aumentar 5 BPM">+</button></div>
 <button id="stagePlay" class="primary" onclick="stageToggle()">▶ Tocar</button>
 </dialog></div><div class="hint" id="notice" role="status"></div></div>`;
 for(let i=0;i<24;i++)$('#tonal').add(new Option(N[i%12]+(i<12?' maior':' menor'),i));
 soundInfo();refreshList();loadSong(editing?.id||'')
}
function refreshList(){
 $('#saved').replaceChildren(new Option('Nova música',''));
 for(const s of librarySongs)$('#saved').add(new Option(s.title,s.id))
}
let currentKey=7;
function loadSong(id){taps=[];
 halt();analysisId++;editing=librarySongs.find(x=>x.id===+id)||null;
 $('#saved').value=editing?.id||'';$('#title').value=editing?.title||'';
 $('#link').value=editing?.video?'https://youtu.be/'+editing.video:'';
 $('#video').replaceChildren();$('#estimate').textContent='';$('#file').value='';
 $('#tonal').value=currentKey=editing?.key??7;
 $('#chart').value=editing?.chords||'G D Em C';setBandTempo(editing?.bpm||76,true);
 $('#pianoPart').checked=bass;$('#bassPart').checked=!bass;$('#drumPart').checked=true;
 $('#notice').textContent=''
}
function showVideo(){
 halt();const id=videoCode($('#link').value);
 if(!id){$('#video').textContent='Confira o link do YouTube.';return}
 const frame=document.createElement('iframe');frame.src='https://www.youtube-nocookie.com/embed/'+id;frame.title='Referência do YouTube';frame.allowFullscreen=true;
 const a=document.createElement('a');a.href='https://youtu.be/'+id;a.target='_blank';a.rel='noopener';a.textContent='Abrir no YouTube';a.style.color='#68efcf';
 $('#video').replaceChildren(frame,a)
}
function parseChord(c){
 const m=/^([A-G])([b#]?)(m?)(7?)$/.exec(c);
 if(!m)throw Error('Confira a cifra '+c+'. Use C, F#, Bb, Am, G7 ou Em7.');
 return {n:(N.indexOf(m[1])+(m[2]==='#'?1:m[2]==='b'?-1:0)+12)%12,s:m[3]+m[4]}
}
function chart(){
 const list=$('#chart').value.trim().split(/\s+/);
 if(list.length>32||!list[0])throw Error('Informe de 1 a 32 acordes.');
 list.forEach(parseChord);return list
}
function shiftKey(k){
 halt();
 try{
 const list=chart().map(parseChord);
 $('#chart').value=list.map(c=>N[(c.n+k-currentKey+24)%12]+c.s).join(' ');
 currentKey=k;$('#tonal').value=k;
 $('#notice').textContent='Cifras transpostas. Para mudar entre maior e menor, escolha outra sugestão ou edite as cifras.'
 }catch(e){$('#tonal').value=currentKey;$('#notice').textContent=e.message}
}
function preset(i){
 halt();const list=(currentKey<12?['C G Am F','C F Am G','F G']:['Cm Ab Eb Bb','Cm Fm Ab G','Fm G7'])[i];
 $('#chart').value=list.split(' ').map(parseChord).map(c=>N[(c.n+currentKey)%12]+c.s).join(' ');$('#notice').textContent=''
}
function performChord(c,t,d){
 [0,c.s.includes('m')?3:4,7,...(c.s.includes('7')?[10]:[])].forEach((v,j)=>tone(48+c.n+v,t+j*.013,d,.10,false))
}
function referenceTone(){halt();audio();performChord({n:currentKey%12,s:currentKey>=12?'m':''},0,2.5)}
function halt(){stop();if($('#notice'))$('#notice').textContent='';if($('#bars'))$('#bars').replaceChildren()}
function tempoValue(){
 const b=+$('#speedB').value;
 if(!Number.isInteger(b)||b<40||b>200)throw Error('Escolha um andamento de 40 a 200 BPM.');return b
}
async function writeSong(){
 const out=$('#notice'),button=$('#saveSong');
 try{
 if(!$('#title').value.trim()){$('#title').focus()}
 const title=$('#title').value.trim(),video=videoCode($('#link').value);
 if(!title||video===null)throw Error('Informe o nome e confira o link, se preenchido.');
 const obj={id:editing?.id??null,title,video,key:currentKey,chords:chart().join(' '),bpm:tempoValue()};
 button.disabled=true;
 const data=await post('/musica/',obj);obj.id=data.id;
 librarySongs=[obj,...librarySongs.filter(s=>s.id!==obj.id)];
 if(out.isConnected){editing=obj;refreshList();$('#saved').value=obj.id;out.textContent='Música salva.'}
 }catch(e){out.textContent=e.message}finally{button.disabled=false}
}
function drum(t,kick,snare){
 const at=ctx.currentTime+t;
 if(kick){
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(145,at);o.frequency.exponentialRampToValueAtTime(48,at+.09);
 g.gain.setValueAtTime(.36,at);g.gain.exponentialRampToValueAtTime(.001,at+.26);o.connect(g).connect(outputFor("kit"));o.start(at);o.stop(at+.27)
 }
 const len=snare?.15:.045,buf=ctx.createBuffer(1,Math.floor(ctx.sampleRate*len),ctx.sampleRate),a=buf.getChannelData(0);
 for(let j=0;j<a.length;j++)a[j]=(Math.random()-.5)*Math.exp(-6*j/a.length)*(snare?.42:.16);
 const o=ctx.createBufferSource(),f=ctx.createBiquadFilter();o.buffer=buf;f.type='highpass';f.frequency.value=snare?1100:6500;o.connect(f).connect(outputFor("kit"));o.start(at)
}
function backing(){
 halt();try{
 const base=chart(),list=worship.arrangement(base,currentKey),rhythm=$('#groove').selectedIndex;
 setBandTempo(tempoValue(),true);
 if(!worship.pref.strings&&!worship.pref.pad&&!['pianoPart','bassPart','drumPart'].some(id=>$('#'+id).checked))throw Error('Ative pelo menos um instrumento.');
 const cells=list.map(x=>{const el=document.createElement('span');el.textContent=x;$('#bars').append(el);return el});
 audio();setupMixer();if(worship.pref.pad)worship.sustain(currentKey);$('#notice').textContent='Base em repetição';let next=ctx.currentTime+.05,j=0;
 function tick(){
 if(next<ctx.currentTime-.15)next=ctx.currentTime;
 while(next<ctx.currentTime+.1){
 if(worship.pref.form&&j>=list.length*8){
  clearInterval(timer);
  cueTimer=setTimeout(()=>{halt();playingStage=false;$('#stagePlay').textContent='▶ Tocar';$('#notice').textContent='Arranjo concluído.'},Math.max(0,next-ctx.currentTime)*1000);
  return
 }
 // Read the current tempo for every eighth note, preserving the bar position.
 const beat=60/bandTempo;
 const t=Math.max(0,next-ctx.currentTime),b=j%8,bar=Math.floor(j/8)%list.length,c=parseChord(list[bar]);
 if(b%2===0)cueTimer=setTimeout(()=>{
 cells.forEach((el,i)=>el.classList.toggle('current',i===bar));
 renderBeat(list,bar,b/2);
 if(worship.pref.form){
  const phase=worship.section(bar,base.length);
  $('#notice').textContent=phase;
  if($('#stage').open){$('#meter').textContent=phase+' · '+$('#meter').textContent;if(bar===list.length-1)$('#afterChord').textContent='Fim'}
 }
 },1000*t);
 worship.step(c,b,bar,list.length,t,beat,rhythm,{piano:$('#pianoPart').checked,bass:$('#bassPart').checked,kit:$('#drumPart').checked},base.length);
 j++;next+=beat/2
 }}
 tick();timer=setInterval(tick,30)
 }catch(e){$('#notice').textContent=e.message}
}
// Compare pitch-class energy against major and minor tonal profiles.
function estimateKey(samples,rate){
 const stride=Math.max(1,Math.floor(rate/8000)),sr=rate/stride,size=Math.floor(sr*.38);
 const count=Math.min(100,Math.floor(samples.length/(size*stride)));
 if(count<6)throw Error('Use um trecho de pelo menos 3 segundos.');
 const x=new Float64Array(size),weights=new Float64Array(12);
 const coeff=Array.from({length:60},(_,i)=>2*Math.cos(2*Math.PI*440*2**((i+36-69)/12)/sr));
 let used=0;
 for(let f=0;f<count;f++){
 const start=Math.floor(f*(samples.length-size*stride)/(count-1));let rms=0;
 for(let i=0;i<size;i++){
 let v=0;for(let j=0;j<stride;j++)v+=samples[start+i*stride+j]/stride;
 rms+=v*v;x[i]=v*(.5-.5*Math.cos(2*Math.PI*i/size))
 }
 if(rms/size<1e-7)continue;
 const frame=new Float64Array(12);
 for(let m=0;m<coeff.length;m++){
 let a=0,b=0,k=coeff[m];
 for(let i=0;i<size;i++){const v=x[i]+k*a-b;b=a;a=v}
 frame[m%12]+=Math.sqrt(Math.max(0,a*a+b*b-k*a*b))
 }
 const sum=frame.reduce((a,b)=>a+b,0);
 if(sum>0){used++;frame.forEach((v,i)=>weights[i]+=v/sum)}
 }
 if(used<4)throw Error('Pouco som para estimar. Experimente um refrão.');
 const profiles=[[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]];
 const results=[];
 for(let k=0;k<24;k++){
 const p=profiles[Math.floor(k/12)],mean=p.reduce((a,b)=>a+b,0)/12;
 let xy=0,xx=0,yy=0;
 for(let i=0;i<12;i++){const a=weights[(i+k)%12]-used/12,b=p[i]-mean;xy+=a*b;xx+=a*a;yy+=b*b}
 results.push({k,score:xy/Math.sqrt(xx*yy||1)})
 }
 return results.sort((a,b)=>b.score-a.score)
}
async function analyse(file){
 if(!file)return;halt();const token=++analysisId,out=$('#estimate');
 out.textContent='Analisando o áudio neste aparelho…';
 try{
 if(file.size>16*1024*1024)throw Error('Escolha um trecho menor que 16 MB. Prefira de 20 a 45 segundos.');
 ready();const decoded=await ctx.decodeAudioData(await file.arrayBuffer());
 const [first,second]=estimateKey(decoded.getChannelData(0),decoded.sampleRate);
 if(token!==analysisId||!out.isConnected)return;
 out.textContent=(first.score<.55||first.score-second.score<.08?'Resultado incerto. Compare as opções.':'Sugestões em ordem de afinidade. Confirme de ouvido.')+' ';
 for(const {k} of [first,second]){
 const b=document.createElement('button');b.textContent=$('#tonal').options[k].text;
 b.onclick=()=>{studioTab('play');shiftKey(k);referenceTone()};out.append(b)
 }
 }catch(e){out.textContent=e.name==='EncodingError'?'Áudio incompatível. Tente MP3 ou WAV.':e.message}
}
