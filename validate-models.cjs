#!/usr/bin/env node
// Offline paired experiments. No production saves, credentials or network.
'use strict';
const E=require('./dist/engine');
const assert=require('node:assert/strict');
const world=E.world11(), n=Number(process.argv[2]||50);
assert(Number.isInteger(n)&&n>0&&n<=800);
const model=E.scenario12(world);
const summarize=xs=>{
 const sorted=xs.slice().sort((a,b)=>a-b);
 const q=p=>{const k=p*(xs.length-1),i=Math.floor(k);return +(sorted[i]+(k-i)*(sorted[Math.ceil(k)]-sorted[i])).toFixed(4)};
 return {p10:q(.1),median:q(.5),p90:q(.9),positive:xs.filter(x=>x>0).length}
};
function run(w,seed,cities){
 const rows=E.duel({...w,seed},['TSLA','UBER'],[],'live',false,E.config10({cities}));
 const frame=rows.frames.at(-1);
 const growth=rows.at(-1).map((c,i)=>100*(c.rev/rows[0][i].rev-1));
 return {growth,gap:growth[0]-growth[1],exit:rows.at(-1).some(c=>c.dead),faresM:frame.sim10.prior.annual.TSLA['无人出租车']}
}
const pairs=Array.from({length:n},(_,i)=>[run(model,i+1,2),run(model,i+1,1)]);
const checkpoints=[];
for(let size=50;size<=n;size*=2){
 const data=pairs.slice(0,size).map(([a,b])=>b.gap-a.gap);
 const {median,positive}=summarize(data);
 const previous=checkpoints.at(-1);
 const frequency=positive/size;
 checkpoints.push({size,median,frequency,stable:!!previous&&Math.abs(previous.median-median)<.2&&Math.abs(previous.frequency-frequency)<.03})
}
const report={
 checkpoints,
 version:12,revision:3,seedRange:[1,n],applications:[2,1],preset:'live',plans:[],
 exits:pairs.filter(pair=>pair.some(r=>r.exit)).length,
 gapA:summarize(pairs.map(([a])=>a.gap)),gapB:summarize(pairs.map(([,b])=>b.gap)),
 reversalCount:pairs.filter(([a,b])=>a.gap*b.gap<0).length,
 changePP:summarize(pairs.map(([a,b])=>b.gap-a.gap)),
 teslaChangePP:summarize(pairs.map(([a,b])=>b.growth[0]-a.growth[0])),
 uberChangePP:summarize(pairs.map(([a,b])=>b.growth[1]-a.growth[1])),
 seed42:[run(model,42,2),run(model,42,1)]
};
assert.equal(report.exits,0,'Exclude exits before reporting growth direction');
const company=(world,id)=>world.companies.find(c=>c.id===id);
const base=E.run(model,5).at(-1);
report.lineStress={};
for(const [id,f] of Object.entries(base.economy12.firms)){
 if(!f.lines.length)continue;
 const pack=E.template12(id);
 pack.lines[0].growth-=10;
 const other=E.run(E.scenario12(world,{[id]:pack}),5).at(-1);
 const delta=k=>+((company(other,k).rev-company(base,k).rev)*100).toFixed(3);
 report.lineStress[id]={driver:pack.lines[0].driver,growthShockPP:-10,revenueChangeM:delta(id),supplier:pack.lines[0].supplier||null,supplierChangeM:pack.lines[0].supplier?delta(pack.lines[0].supplier):null}
}
report.historyScope='V11 historical revenue models only. No validation of V12 business lines or adoption.';
report.historicalMedianAPE=[1,3,5].map(years=>{
 const rows=E.backtest(years);
 return {years,n:rows.length,flat:E.metrics(rows,'flat').median,solo:E.metrics(rows,'solo').median,model:E.metrics(rows).median}
});
// Retrospective neutral-driver diagnostic. The 2026 roster and segment
// shares are not point-in-time data. No forecast accuracy claim.
report.neutralSegmentCheck=[1,3,5].map(years=>{
 const rows=E.backtest(years).filter(r=>!r.flag&&E.anchor12(r.id,100)!==0).map(r=>{
  const {lines}=E.template12(r.id);
  const shift=E.anchor12(r.id,100*((r.solo/r.flat)**(1/years)-1));
  const project=offset=>r.solo+lines.reduce((s,l)=>s+l.share/100*(r.flat*(1+Math.min(l.growth+offset,l.capacity)/100)**years-r.solo),0);
  return {...r,anchored:project(shift),unanchored:project(0)}
 });
 return {years,n:rows.length,...Object.fromEntries(['solo','unanchored','anchored'].map(k=>[k,E.metrics(rows,k).median]))}
});
console.log(JSON.stringify(report,null,2))
