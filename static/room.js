// Spectral peaks from a speaker or ensemble. Chroma folds octaves together.
const roomMusic=(()=>{
 const all=Array.from({length:24},(_,k)=>({k,ns:[k%12,(k+(k<12?4:3))%12,(k+7)%12],name:N[k%12]+(k>=12?'m':'')}));
 const keys=all.map(({k})=>vocal.triadsFor(k));
 function spectrum(db,hz){
  const peaks=[];
  for(let i=Math.max(2,Math.ceil(57/hz));i<Math.min(db.length-1,1500/hz);i++){
   const a=db[i-1],b=db[i],c=db[i+1];
   if(b<-74||b<=a||b<c||!Number.isFinite(a+c))continue;
   const f=(i+.5*(a-c)/(a-2*b+c))*hz;
   const midi=69+12*Math.log2(f/440);
   if(Math.abs(midi-Math.round(midi))<.46)peaks.push({f,b,n:Math.round(midi)})
  }
  if(!peaks.length)return null;
  peaks.sort((x,y)=>y.b-x.b);
  const bins=Array(12).fill(0),strong=peaks[0].b;
  let prominent=null,best=0;
  for(const p of peaks.slice(0,16)){
   if(p.b<strong-23)break;
   const harmonic=peaks.some(q=>q.f<p.f*.6&&q.b>p.b-4&&Math.abs(p.f/q.f-Math.round(p.f/q.f))<.045);
   const power=10**((p.b-strong)/30)*(harmonic ? .18 : 1);
   bins[p.n%12]+=power*(p.f<190?1.32:1);
   // Prefer a melodic peak with supporting partials over a louder isolated bass.
   if(p.f>=90&&p.f<960){
    const support=[2,3].filter(h=>peaks.some(q=>q.b>strong-22&&Math.abs(q.f/p.f-h)<.055)).length;
    const salience=10**((p.b-strong)/30)*(1+.55*support)*(harmonic&&!support ? .2 : 1);
    if(salience>best){prominent=p.n;best=salience}
   }
  }
  const sum=bins.reduce((a,b)=>a+b,0);
  if(peaks.filter(p=>p.b>strong-12).length>12||sum<=0)return null;
  const x=bins.map(v=>v/sum);
  return {x,prominent,mixed:x.filter(v=>v>.105).length>=3}
 }
 function chordScore(x,c){
  const [a,b,d]=c.ns.map(n=>x[n]);
  return a*1.12+b+d+.7*Math.min(a,b,d)
 }
 function mean(rows){
  const x=Array(12).fill(0);
  for(const r of rows)r.x.forEach((v,i)=>x[i]+=v/rows.length);
  return x
 }
 function bestChord(x,choices){
  return choices.reduce((a,b)=>chordScore(x,a)>=chordScore(x,b)?a:b)
 }
 function rank(rows){
  if(rows.length<40)return [];
  const x=mean(rows);
  if(x.filter(v=>v>.046).length<4)return [];
  const changes=[];
  for(let i=0;i+4<rows.length;i+=6){
   const sample=mean(rows.slice(i,i+6)),c=bestChord(sample,all);
   if(chordScore(sample,c)>.69)changes.push(c.name)
  }
  if(new Set(changes).size<2)return [];
  return keys.map((choices,k)=>{
   const notes=new Set(choices.flatMap(c=>c.ns));
   const fit=x.reduce((a,v,i)=>a+(notes.has(i)?v:0),0);
   const priority=k<12?[1,.38,.21,.78,.83,.61]:[1,.7,.76,.68,.68,.8];
   const votes=changes.reduce((a,name)=>a+(priority[choices.findIndex(c=>c.name===name)]||0),0)/changes.length;
   const tonic=choices[0];
   const start=changes[0]===tonic.name ? .082 : 0;
   const score=fit*.72+votes*.42+chordScore(x,tonic)*.12+start;
   return {k,score,fit}
  }).sort((a,b)=>b.score-a.score)
 }
 function progression(rows,k){
  const events=[];
  for(let i=0;i+4<rows.length;i+=4){
   const c=bestChord(mean(rows.slice(i,i+4)),keys[k]);
   if(events.at(-1)?.name===c.name)events.at(-1).len++;
   else events.push({name:c.name,len:1})
  }
  const stable=events.filter(e=>e.len>=2).map(e=>e.name).filter((x,i,a)=>x!==a[i-1]);
  if(stable.length>=4)return stable.slice(0,4);
  const parts=Array.from({length:4},(_,i)=>bestChord(mean(rows.slice(Math.floor(i*rows.length/4),Math.floor((i+1)*rows.length/4))),keys[k]).name);
  return new Set(parts).size>1?parts:null
 }
 function listener(){
  let samples=[],decisions=[],last=null,candidate=null,votes=0,quiet=0,locked=null;
  return (frame,fixed)=>{
   if(!frame){
    if(++quiet>=2){last=null;candidate=null;votes=0}
    if(quiet===30&&!locked){samples=[];decisions=[]}
   }else{
    quiet=0;samples.push(frame);if(samples.length>156)samples.shift();
   }
   const count=samples.length;
   const mixed=count>=12&&samples.filter(s=>s.mixed).length/count>=.35;
   if(!locked&&mixed&&frame&&count>=56&&(count%8===0||count===156)){
    const ranks=rank(samples);
    decisions.push(ranks[0]?.k);if(decisions.length>4)decisions.shift();
    if(ranks.length&&count>=88&&ranks[0].fit>.77&&decisions.filter(x=>x===ranks[0].k).length>=3){
     const [a,b]=ranks, margin=a.score-b.score;
     if(margin>.026||count>=144){
      const key=fixed??a.k,chords=progression(samples,key);
      if(chords)locked={key,chords,alternative:b.k,uncertain:fixed===null&&margin<.045,source:samples.slice()}
     }
    }
   }
   const key=fixed??locked?.key??null;
   if(key!==null&&frame){
    // Track changes separately from the long key-estimation window.
    const x=frame.x;
    const best=bestChord(x,all);
    const supported=best.ns.every(n=>x[n]>.085)&&chordScore(x,best)>.84;
    const c=supported?best:bestChord(x,keys[key]);
    if(candidate!==c.name){candidate=c.name;votes=0}
    if(last&&chordScore(x,last)<chordScore(x,c)-.24)last=null;
    if(++votes>=2)last=chordScore(x,c)>.62?c:null
   }
   return {locked,current:last,mixed,quiet,count}
  }
 }
 return {spectrum,listener,rank,progression}
})();
