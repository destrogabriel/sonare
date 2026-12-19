const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const elements = {};
const context = vm.createContext({
  assert, URL, localStorage: {}, clearInterval, clearTimeout, cancelAnimationFrame() {},
  document: {
    addEventListener() {},
    querySelector(s) { return elements[s] ??= {querySelectorAll: () => []}; }
  }
});
for (const file of ['samples.js','band.js','app.js','practice.js','school.js','ear.js','listening.js','worship.js','service.js','vocal.js','room.js','follow.js','studio.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,'..','static',file),'utf8'),context,{filename:file});
}
assert.match(elements['#panel'].innerHTML,/Descubra o tom/);
vm.runInContext(`
for (const f of [30.87,41.2,55,73.42,98]) {
  const signal = Float32Array.from({length:8192},(_,i)=>Math.sin(2*Math.PI*f*i/48000));
  assert.ok(Math.abs(pitch(signal,48000)-f)<0.2);
}
for (bass of [true,false]) {
  go(2);
  for (drill=1;drill<=4;drill++) {
    for(let i=0;i<50;i++) {
      newQuestion();
      assert.ok(pattern.length && pattern.every(Number.isInteger));
      if(drill===2 && bass) assert.ok(pattern.every(n=>strings.some(s=>n>=s && n<=s+6)));
      if(drill===2 && !bass) assert.ok(melody.every((n,j)=>n>=60 && n<=84 && (!j || n>melody[j-1])));
    }
  }
}
`,context);
console.log('OK - inicio, cinco cordas e 400 rodadas de treino');
vm.runInContext(`
assert.equal(videoCode('https://youtu.be/abcdefghijk?t=3'),'abcdefghijk');
assert.equal(videoCode('https://www.youtube.com/watch?v=abcdefghijk'),'abcdefghijk');
assert.equal(videoCode('https://fake.youtube.com/watch?v=abcdefghijk'),null);
assert.equal(parseChord('F#m7').n,6);
assert.throws(()=>parseChord('Z'));
for(const [base,intervals,target] of [[60,[0,4,7],0],[57,[0,3,7],21],[55,[0,4,7],7]]){
 const signal=Float32Array.from({length:32000},(_,i)=>intervals.reduce((s,n)=>s+.2*Math.sin(i*2*Math.PI*440*2**((base+n-69)/12)/8000),0));
 assert.equal(estimateKey(signal,8000)[0].k,target);
}
assert.throws(()=>estimateKey(new Float32Array(32000),8000))
`,context);
console.log('OK - URLs, cifras e estimativas de C, Am e G em sinais sintéticos');
vm.runInContext(`
for(const t of [5,10,15,30,45,60]){
 const parts=splitTime(t)
 assert.equal(parts.reduce((a,b)=>a+b),t)
 assert.ok(parts.every(n=>n>=1))
}
assert.equal(recommend([]).id,1)
assert.equal(recommend([{drill:1,ok:true},{drill:3,ok:false}]).id,3)
assert.equal(recommend(Array.from({length:10},()=>({drill:1,ok:true})).concat([{drill:1,ok:false}])).id,2)
assert.equal(stamp(65),'01:05')
`,context);
console.log('OK - duração, recomendação, janela de revisão e cronômetro')
vm.runInContext(`
assert.equal(regions.bass.length,12)
assert.equal(regions.piano.length,13)
assert.equal(regions.kit.length,9)
for (const [name,entries] of Object.entries(regions)) {
 for(let i=0;i<entries.length;i++){
  const [midi,start,duration]=entries[i]
  assert.ok(Number.isFinite(midi)&&start>=0&&duration>0)
  if(i)assert.ok(start>entries[i-1][1]+entries[i-1][2])
 }
}
for(let n=23;n<=55;n++){
 const [base]=nearest('bass',n)
 assert.ok(Math.abs(base-n)<17)
}
for(const label of ['G','D','Em','C','Am7','Bb','F#m']){
 const c=parseChord(label)
 assert.deepEqual(pianoVoicing(c).map(x=>(x-c.n+12)%12).sort((a,b)=>a-b),[0,c.s.includes('m')?3:4,7,...(c.s.includes('7')?[10]:[])])
}
`,context)
for(const id of ['bass','piano','kit'])assert.ok(fs.statSync(path.join(__dirname,'..','static',id+'.mp3')).size>100000)
console.log('OK - bancos de áudio, regiões e inversões do piano')
vm.runInContext(`
for(const [idx,levels] of courses.entries()){
 assert.equal(levels.length,10)
 for(const lesson of levels){
  for(const n of lesson[2]){
   assert.ok(idx===0?strings.some(s=>n>=s&&n<=s+12):n>=60&&n<=84)
  }
 }
}
for(const sr of [44100,48000,96000])for(const n of [23,28,33,38,43,48,60,64,72,76,84]){
 const f=440*2**((n-69)/12)
 const data=Float32Array.from({length:sr>60000?16384:8192},(_,i)=>{
  const phase=2*Math.PI*i*f/sr
  return .23*Math.sin(phase)+.12*Math.sin(2*phase)+.06*Math.cos(3*phase)
 })
 const cents=1200*Math.log2(measuredPitch(data,sr)/f)
 assert.ok(Math.abs(cents)<13,[n,sr,cents].join('/'))
}
assert.equal(measuredPitch(new Float32Array(8192),44100),0)
const gate=noteGate()
assert.deepEqual([55,55,55,55,55,0,0,55,55,55,110,110,110].map(gate),[null,null,33,null,null,null,null,null,null,33,null,null,45])
`,context)
console.log('OK - 20 aulas, 33 medições, silêncio, oitavas e repetição')
vm.runInContext(`
for(let kind=0;kind<6;kind++){
 for(let trial=0;trial<60;trial++){
  const [title,options,index,play,why]=listening.generate(kind);
  assert.equal(new Set(options).size,options.length);
  assert.ok(title&&options[index]&&why);
  assert.equal(typeof play,'function')
 }
}
for(let k=0;k<24;k++){
 const list=['G','D','Em','C'];
 assert.equal(worship.arrangement(list,k,0).length,4);
 const form=worship.arrangement(list,k,1);
 assert.equal(form.length,13);
 assert.equal(form.at(-1),N[k%12]+(k>=12?'m':''));
 assert.equal(worship.section(8,4),'Refrão');
 assert.equal(worship.section(12,4),'Final')
}
`,context);
console.log('OK - 360 desafios de ouvido e arranjos em 24 tonalidades')
vm.runInContext(`
for (bass of [true,false]){
 go(2);
 assert.ok($('#panel').innerHTML.includes('onclick="toggleNoteNames()"'));
 const visible=$('#surface').innerHTML;
 toggleNoteNames();
 assert.equal($('#labels').innerText,'Mostrar notas');
 if(bass)assert.equal($('#surface').innerHTML.match(/class="ghost"/g).length,35);
 else assert.equal($('#surface').innerHTML.match(/><\\/button>/g).length,25);
 toggleNoteNames();
 assert.equal($('#labels').innerText,'Ocultar notas');
 assert.equal($('#surface').innerHTML,visible)
}
`,context);
vm.runInContext(`
assert.equal(vocal.analyseNotes(Array(100).fill(null)).length,0);
assert.equal(vocal.analyseNotes(Array(100).fill(7)).length,0);
assert.equal(vocal.analyseNotes(Array.from({length:120},(_,i)=>i%12)).length,0);
for(let k=0;k<24;k++){
 const phrase=k<12?[0,4,7,5,9,5,7,11,2,0]:[0,3,7,5,8,5,7,10,2,0];
 const notes=phrase.flatMap(n=>Array(8).fill((n+k)%12));
 const matches=vocal.analyseNotes([null,...notes,null]);
 assert.equal(matches[0].k,k);
 for(const r of matches){
  assert.equal(r.chords.length,4);
  r.chords.forEach(parseChord)
 }
}
assert.notDeepEqual(vocal.harmonize([0,4,5,9,7,11,0,0],0),vocal.harmonize([0,4,7,11,5,9,0,0],0))
`,context);
console.log('OK - melodia em 24 tons, harmonização, silêncio e entradas inconclusivas')
vm.runInContext(`
for(let k=0;k<24;k++){
 const track=followVoice.tracker(k);
 const triads=vocal.triadsFor(k);
 let state;
 for(const c of triads){
  for(let i=0;i<30;i++)state=track(c.ns[Math.floor(i/5)%3]);
  assert.equal(state.current.name,c.name);
  assert.ok(state.next && state.next.i!==state.current.i);
  assert.equal(state.key,k)
 }
 for(let i=0;i<12;i++)state=track(null);
 assert.equal(state.current,null)
}
const autoFollow=followVoice.tracker();
for(let i=0;i<100;i++)assert.equal(autoFollow(0).key,null);
let followResult;
for(let j=0;j<6;j++)for(const n of [0,4,7,5,9,5,7,11,2,0])for(let i=0;i<6;i++)followResult=autoFollow(n);
assert.equal(followResult.key,0);
assert.ok(followResult.path.length<=8);
for(let i=0;i<52;i++)followResult=autoFollow(null);
assert.equal(followResult.key,0)
`,context);
console.log('OK - acompanhamento contínuo, 24 tons, silêncio e retomada')
vm.runInContext(`
assert.ok(!$('nav').innerHTML.includes('go(2)'))
for(let k=0;k<24;k++){
 const seq=k<12?[0,4,7,0,5,9,0,5,7,11,2,7,0,4,7,0]:[0,3,7,0,5,8,0,5,7,10,2,7,0,3,7,0];
 const advance=followVoice.tracker();
 let s;
 for(let j=0;j<2;j++)for(const n of seq)for(let i=0;i<6;i++)s=advance(i===2?(k+1)%12:(n+k)%12);
 assert.equal(s.key,k);
 assert.equal(s.chords.length,4);
 const locked=s.chords.join(' ');
 for(let i=0;i<90;i++)s=advance(null);
 for(let i=0;i<300;i++)s=advance((seq[Math.floor(i/6)%16]+k+2)%12);
 assert.equal(s.key,k);
 assert.equal(s.chords.join(' '),locked)
}
`,context);
vm.runInContext(`
const corrected=followVoice.tracker(21,followResult.phrase)(null)
assert.equal(corrected.key,21)
assert.equal(corrected.chords.length,4)
const empty=followVoice.tracker();
for(let i=0;i<300;i++)assert.equal(empty(i%3===0?null:4).chords,null)
`,context)
console.log('OK - tom fixo, alterações manuais, notas isoladas e pausas')
vm.runInContext(`
for(let k=0;k<24;k++){
 const listen=roomMusic.listener(),triads=vocal.triadsFor(k);
 const chords=(k<12?[0,4,5,3]:[0,5,2,6]).map(i=>triads.find(c=>c.i===i));
 let state;
 for(const c of chords){
  const x=Array(12).fill(.002);
  c.ns.forEach((n,j)=>x[n]+=[.45,.29,.236][j]);
  for(let i=0;i<24;i++)state=listen({x,mixed:true},null)
 }
 assert.equal(state.locked?.key,k);
 assert.equal(state.locked.chords.join(' '),chords.map(c=>c.name).join(' '));
 assert.equal(state.current.name,chords[3].name);
 for(let j=0;j<9;j++)state=listen(null,null);
 assert.equal(state.current,null);
 assert.equal(state.locked.key,k)
}
assert.equal(roomMusic.spectrum(new Float32Array(4096).fill(-100),48000/8192),null)
`,context);
console.log('OK - 24 progressões em mistura, acorde ativo e silêncio')
vm.runInContext(`
setBandTempo(60,true);
assert.equal(bandTempo,60);
setBandTempo(1);
assert.equal(bandTempo,60);
setBandTempo(120,true);
assert.equal(60/bandTempo,.5);
nudge(5);
assert.equal(bandTempo,125);
assert.equal($('#stageTempo').textContent,'125 BPM');
nudge(100);assert.equal(bandTempo,200);
nudge(-300);assert.equal(bandTempo,40)
`,context);
vm.runInContext(`
for(const rate of [44100,48000]){
 const fast=followVoice.tracker(0);
 for(const midi of [59,60,62,60]){
  const hz=440*2**((midi-69)/12);
  const input=Float32Array.from({length:4096},(_,i)=>{
   const t=i/rate*2*Math.PI*hz;
   return .2*Math.sin(t)+.08*Math.sin(2*t)+.04*Math.sin(3*t)
  });
  const n=Math.round(69+12*Math.log2(measuredPitch(input,rate)/440));
  assert.equal(n,midi);
  for(let tick=0;tick<6;tick++){
   const s=fast(n%12);
   assert.ok(!s.current||s.current.ns.includes(n%12));
   if(n===60&&tick>=1)assert.equal(s.current.name,'C')
  }
 }
}
const switches=roomMusic.listener();
for(const root of [11,0,2,0,7,0]){
 const x=Array(12).fill(0);
 for(const delta of [0,4,7])x[(root+delta)%12]=1/3;
 const a=switches({x,mixed:true},0),b=switches({x,mixed:true},0);
 assert.ok(!a.current||a.current.name===N[root]);
 assert.equal(b.current.name,N[root])
}
`,context)
console.log('OK - Si, Dó, Ré, Dó em duas taxas de áudio e trocas rápidas de acordes')
