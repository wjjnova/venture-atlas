'use strict';
const assert=require('node:assert/strict'),E=require('./dist/engine');
const w=E.scenario12(E.world11()),ids=['PATH','now'],projects=E.projects12(w);
const run=(s=w,pair=ids)=>E.duel(s,pair,[],'live',false,E.config10());
const eq=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
const sum=list=>list.reduce((s,x)=>s+x,0);
const snap=JSON.stringify(w),r=run(),reverse=run(w,ids.slice().reverse());
eq(E.explain9(r,5).gap,-E.explain9(reverse,5).gap);
assert.equal(new Set(projects.map(p=>p.key)).size,projects.length);
assert.equal(E.products11.length,19);
for(const id of ids){
 const lines=E.template12(id).lines;
 eq(sum(lines.map(l=>l.share)),90);
 assert.equal(projects.filter(p=>p.id===id).length,3);
}
const even=E.neutral12(w,ids);
for(const k of E.comparedTraits12){
 const [a,b]=ids.map(id=>even.companies.find(c=>c.id===id));
 eq(a[k],b[k])
}
for(const seed of [1,42,95]){
 const rows=run({...w,seed});
 for(let j=1;j<=5;j++){
  const frame=rows.frames[j],ledger=frame.fund11.ledger;
  const perMarket={},buyers={},byFirm={},budget={};
  for(const p of projects){
   const rec=ledger[p.key];
   assert(rec.salesM>=0&&rec.salesM<=rec.capacityM+1e-6);
   if(rec.failed)eq(rec.salesM,0);
   eq(sum(Object.values(rec.transfers)),rec.lostM);
   assert(rec.lostM<=rec.salesM*.14+1e-6);
   for(const [buyer,v] of Object.entries(rec.transfers)){
    assert.notEqual(buyer,p.id);
    buyers[buyer]=(buyers[buyer]||0)+v
   }
   perMarket[p.market]=(perMarket[p.market]||0)+rec.salesM;
   budget[p.market]=Math.max(budget[p.market]||0,p.tamM);
   byFirm[p.id]=(byFirm[p.id]||0)+rec.costM
  }
  for(const [key,v] of Object.entries(perMarket))assert(v<=budget[key]+1e-6);
  for(const [id,v] of Object.entries(buyers))assert(v<=4*rows.frames[j-1].companies.find(c=>c.id===id).rev+1e-6);
  if(j===1)for(const [id,v] of Object.entries(byFirm))eq(v,rows.frames[0].companies.find(c=>c.id===id).rev*E.rollout12.spendPct);
  const a=E.explain9(rows,j);
  eq(sum(a.totals.map(d=>d.delta)),a.gap);
  for(const id of ['PATH','now','sf','AMD','NVDA','GOOGL','META','ms','AMZN','OAI','ANT','F','TSLA','UBER','RKLB','SPCX'])assert(frame.economy12.firms[id].lines.length)
 }
}
const challenge=E.challenge9(w,ids,[],'live',0,E.config10());
assert.equal(challenge.revision,3);
const legacy={...challenge};delete legacy.revision;
eq(E.read9(legacy).target,220.1977560435963);
assert.throws(()=>E.read9({...challenge,revision:7}));
const pause=structuredClone(w);
pause.fund11.levels=E.levels12({nowFlow:0,nowGovern:0,nowRoute:0});
const replay=E.read9(E.challenge9(pause,ids,[],'live',0,E.config10()));
assert.deepEqual(run(replay.w),run(pause));
assert.throws(()=>E.levels11({nowFlow:0}));
assert.throws(()=>E.levels12({nowFlow:9}));
const late=E.scenario12(E.run(E.world11(),3).at(-1));
const f=run(late).frames[1];
eq(f.fund11.ledger.orchestrate.inheritedM,late.fund11.ledger.orchestrate.salesM);
assert.equal(snap,JSON.stringify(w));
console.log('PASS paired coverage, funding, capacity, transfers, attribution, order, late fork and replay versions');
