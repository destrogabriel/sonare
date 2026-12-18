const worship=(()=>{
 const options={
  keys:['Piano acústico','Piano elétrico','Órgão'],
  strings:['Sem cordas','Violão','Guitarra ambiente'],
  form:['Repetir cifras','Introdução → Verso → Refrão → Final'],
  energy:['Suave','Média','Forte'], pad:['Desligado','Sustentado na base']
 };
 const pref={keys:0,strings:0,form:0,energy:1,pad:0};
 try{
  const saved=JSON.parse(localStorage.sonareBand);
  for(const k in pref)if(Number.isInteger(saved[k])&&options[k][saved[k]])pref[k]=saved[k]
 }catch{}
 function change(k,v){
  halt();pref[k]=v;
  try{localStorage.sonareBand=JSON.stringify(pref)}catch{}
 }
 function ui(){
  return '<div class="ensemble">'+Object.entries({keys:'Timbre do piano',strings:'Cordas',energy:'Intensidade',pad:'Worship Pad',form:'Estrutura'}).map(([k,label])=>
   '<label>'+label+'<select onchange="worship.change(\''+k+'\',this.selectedIndex)">'+options[k].map((v,i)=>'<option '+(i===pref[k]?'selected':'')+'>'+v+'</option>').join('')+'</select></label>').join('')+'</div><div class="row">'+btn('▶ Só o pad','worship.solo()')+btn('Parar','halt()')+'<small id="padInfo" role="status"></small></div><small>O pad sustenta a tônica e a quinta no tom da base. Na estrutura completa, as cifras passam três vezes com dinâmica crescente e terminam na tônica.</small>'
 }
 const held=new Set();
 function release(){
  for(const osc of held)osc.stop();
  held.clear();
  const info=$('#padInfo');if(info)info.textContent=''
 }
 function sustain(k){
  for(const offset of [0,7,12,19])for(const cents of [-5,5]){
   const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime;
   o.type='triangle';o.frequency.value=440*2**((48+k%12+offset-69)/12);o.detune.value=cents;
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.034,at+.85);
   o.connect(g).connect(outputFor('pad'));o.start();held.add(o)
  }
 }
 function solo(){
  halt();audio();setupMixer();sustain(currentKey);
  $('#padInfo').textContent='Sustentando '+N[currentKey%12]
 }
 function voice(n,t,d,type,v,group){
  const at=ctx.currentTime+t;
  const harmonics=[[1,.23,.08,.15],[1,.62,.35,.21],[1,.55,.34,.21,.11],[1,.32,.14]][type];
  harmonics.forEach((a,j)=>{
   const o=ctx.createOscillator(),g=ctx.createGain();
   o.frequency.value=440*2**((n-69)/12)*(1+j);o.detune.value=type===3?j*4:0;
   const peak=v*a,attack=Math.min(type===3?.36:.008,d*.3);
   g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(peak,at+attack);
   if(type===1||type===3)g.gain.setValueAtTime(peak,at+.79*d);
   else g.gain.exponentialRampToValueAtTime(peak*.06/(j+1),at+.89*d);
   g.gain.linearRampToValueAtTime(0,at+d);
   o.connect(g).connect(outputFor(group));o.start(at);o.stop(at+d+.02)
  })
 }
 function arrangement(list,k,full=pref.form){
  return full?[...list,...list,...list,N[k%12]+(k>=12?'m':'')]:list
 }
 function section(bar,size){return ['Introdução','Verso','Refrão','Final'][Math.floor(bar/size)]}
 function step(c,b,bar,total,t,beat,rhythm,parts,size){
  const full=pref.form, phase=full?Math.floor(bar/size):1;
  const energy=[.55,.8,1][pref.energy]*[.62,1,1.23,.85][phase];
  const end=phase===3, intro=phase===0;
  const rock=rhythm===3&&!end,reggae=rhythm===4&&!end;
  const notes=pianoVoicing(c),pop=rhythm===1||phase===2&&!reggae;
  if(parts.piano&&(reggae?b%2:rock?b%2===0:!b||(!end&&pop&&b===4))){
   notes.forEach((n,i)=>{
    const offset=t+i*.009,d=beat*(reggae?.32:rock?.82:pop&&!end?1.94:3.9);
    if(pref.keys)voice(n,offset,d,pref.keys-1,.075*energy,'piano');
    else tone(n,offset,d,.14*energy,false)
   })
  }
  if(pref.strings&&(reggae?b%2:rock?b%2===0:!b||!end&&b===(rhythm===2?3:4))){
   notes.forEach((n,i)=>voice(n+12,t+.024*i,beat*(reggae?.36:rock?.9:pref.strings===1?1.8:3.1),pref.strings+1,.045*energy,'strings'))
  }
  if(end&&b)return;
  if(parts.bass&&(!intro||!b)&&(rock?b%2===0:reggae?[0,3,5].includes(b):!b||b===4||pop&&b===7||rhythm===2&&b===3)){
   tone(24+c.n+(b===4?7:b===7?12:0),t,beat*(end?3.8:rock?.88:reggae?.84:b%2?.42:rhythm===2&&!b?1.4:1.88),.245*energy,true)
  }
  if(!parts.kit||intro&&b%4)return;
  const fill=!end&&bar%size===size-1&&b>=6;
  if(fill){
   if(bank.kit)sampleVoice('kit',regions.kit[b===6?2:8],1,t,.38,.30*energy);
   else drum(t,false,true);
   if(b===7&&bank.kit)sampleVoice('kit',regions.kit[3],1,t+beat/4,.26,.23*energy)
  }else grooveHit(t,b,bar,total,pop,energy,rhythm===2,rhythm)
 }
 return {pref,ui,change,solo,sustain,release,arrangement,section,step}
})();
