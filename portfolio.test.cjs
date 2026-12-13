const assert=require('node:assert/strict'),E=require('./dist/engine');
const {execFileSync}=require('node:child_process');
const byId=(w,id)=>w.companies.find(c=>c.id===id);
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
const app=require('node:fs').readFileSync('dist/app.js','utf8'),metrics={index:true},groupLabels=E.sectors,directory=E.facts;
const validate=eval('(()=>{'+app.slice(app.indexOf('const knownIds'),app.indexOf('let pending;',app.indexOf('const knownIds')))+';return valid})()');
const w=E.world11(),ids=['PATH','now'];
assert.equal(E.products11.length,19);
assert.equal(new Set(E.products11.map(p=>p.id)).size,7);
assert.equal(E.end-E.start,5);
assert.throws(()=>E.run(w,6));
assert.throws(()=>E.backtest(6));
assert.throws(()=>E.world11({routing:3}));
assert.throws(()=>E.world11({bogus:0}));
const frames=E.run(w,5);
assert.throws(()=>E.run(frames[3],3));
assert.throws(()=>E.step(frames[5]));
assert.throws(()=>E.duel(frames[5],ids,[]));
assert.equal(E.duel(frames[4],ids,[]).length,2);
assert(validate(JSON.parse(JSON.stringify({history:frames,metric:'index',span:5,ids}))));
const invalid=structuredClone(frames[1]);
invalid.fund11.ledger.gpu.salesM=Infinity;
assert(!E.valid11(invalid));
for(const preset of Object.keys(E.presets)){
 const history=E.run({...w,p:E.settings(preset)},5);
 for(let t=1;t<=5;t++){
  const f=history[t],prior=history[t-1],sales={},limits={};
  assert(E.valid11(f));
  for(const p of E.products11){
   const r=f.fund11.ledger[p.key];
   limits[p.market]=Math.max(limits[p.market]||0,p.tamM);
   sales[p.market]=(sales[p.market]||0)+r.salesM;
   assert(r.salesM>=0&&r.salesM<=p.tamM);
   if(r.failed)assert.equal(r.salesM,0);
   eq(r.profitM,r.salesM*p.marginPct/100-r.costM)
  }
  for(const k of Object.keys(sales))assert(sales[k]<=limits[k]+1e-7);
  for(const c of f.companies){
   const prev=byId(prior,c.id);
   if(prev.dead)continue;
   eq(Object.values(c.parts).reduce((a,b)=>a+b,0),100*(c.rev/prev.rev-1));
   eq(E.rivals(f,c).reduce((s,r)=>s+r.gain,0),prev.rev*c.parts['客户预算迁移']/100);
  }
 }
}
const paused=E.world11({orchestrate:0}),fast=E.world11({orchestrate:2});
const a=E.step(paused),b=E.step(fast);
assert.equal(a.fund11.ledger.orchestrate.salesM,0);
assert(b.fund11.ledger.orchestrate.costM>0);
assert(byId(b,'PATH').rev>byId(a,'PATH').rev);
assert(byId(b,'ms').rev<byId(a,'ms').rev);
const cli=(cmd,args)=>JSON.parse(execFileSync(process.execPath,['rivals.cjs',cmd,JSON.stringify(args)]));
const args={ids,portfolio:{orchestrate:2}},payload=cli('challenge',args);
assert.equal(payload.v,11);assert(!payload.snapshot);
const run=cli('run',args);
eq(run.gapPP,cli('replay',payload).gapPP);
eq(run.annual[5].companies[0].revenueM,100*byId(E.run(fast,5)[5],'PATH').rev);
console.log('PASS V11 bounds, portfolios, sales, monthly transfers, persistence and challenges');
