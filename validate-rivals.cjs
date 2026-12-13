'use strict';
// A single world settles every firm. Selecting a pair does not change its plans.
const E=require('./dist/engine'),assert=require('node:assert/strict');
const n=Number(process.argv[2]||100);
assert(Number.isInteger(n)&&n>=10&&n<=800);
const pairs=['PATH now','sf now','NVDA AMD','ms GOOGL','ms AMZN','GOOGL META','OAI ANT','TSLA UBER','TSLA F','SPCX RKLB'].map(p=>p.split(' '));
const ids=[...new Set(pairs.flat())], target=pairs[0],w=E.scenario12(E.world11());
const round=v=>+v.toFixed(4);
function run(seed,{revision=3,paused=[],preset='live',even=false,models={}}={}){
 const world=E.scenario12({...w,seed},models,revision);
 world.fund11={...w.fund11,levels:Object.fromEntries(E.projects12(world).filter(p=>paused.includes(p.id)).map(p=>[p.key,0]))};
 const rows=E.duel(even?E.neutral12(world,target):world,target,[],preset,false,E.config10());
 const end=rows.frames.at(-1);
 const out={};
 for(const id of ids){
  const c=end.companies.find(c=>c.id===id),initial=rows.frames[0].companies.find(c=>c.id===id);
  out[id]=c.dead?null:100*(c.rev/initial.rev-1);assert(c.dead||Number.isFinite(out[id]))
 }
 return out
}
const diff=(o,[a,b])=>o[a]==null||o[b]==null?null:o[a]-o[b];
function summarize(gaps){
 const d=gaps.filter(v=>v!==null).sort((a,b)=>a-b);
 const q=p=>{const i=p*(d.length-1);return d.length?round(d[Math.floor(i)]+(i%1)*(d[Math.ceil(i)]-d[Math.floor(i)])):null};
 return {completed:d.length,exits:gaps.length-d.length,leftLeads:d.filter(v=>v>.005).length,rightLeads:d.filter(v=>v<-.005).length,p10:q(.1),median:q(.5),p90:q(.9)}
}
const sample=opts=>Array.from({length:n},(_,i)=>run(i+1,opts));
const before=sample({revision:2}),after=sample({});
const report={revision:3,seedRange:[1,n],gap:'Left minus right cumulative revenue growth, pp. Exits excluded.',pairs:{}};
for(const pair of pairs){
 const [a,b]=pair,key=pair.join('/');
 const example=o=>({left:round(o[a]),right:round(o[b]),gap:round(diff(o,pair))});
 report.pairs[key]={before:summarize(before.map(o=>diff(o,pair))),after:summarize(after.map(o=>diff(o,pair))),seed42:example(after[41]||run(42))}
}
report.workflow={};
for(const [name,opts] of Object.entries({pauseLeft:{paused:['PATH']},pauseRight:{paused:['now']},pauseBoth:{paused:target},equalStartingTraits:{even:true}})){
 const sampleRows=sample(opts),o=sampleRows[41]||run(42,opts);
 report.workflow[name]={...summarize(sampleRows.map(r=>diff(r,target))),seed42:target.map(k=>round(o[k]))}
}
report.workflow.presets=Object.fromEntries(Object.keys(E.presets).map(preset=>[preset,round(diff(run(42,{preset}),target))]));
report.workflow.history=E.backtest(1).filter(r=>target.includes(r.id)&&!r.flag).map(({id,originDate,date,solo,actual})=>({id,originDate,date,soloM:round(solo),actualM:actual,apePct:round(100*Math.abs(solo/actual-1))}));
console.log(JSON.stringify(report,null,2));
