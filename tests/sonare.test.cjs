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
for (const file of ['samples.js','band.js','app.js','practice.js','studio.js']) {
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
