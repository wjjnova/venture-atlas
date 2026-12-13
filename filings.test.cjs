'use strict';
const assert=require('node:assert/strict');
const E=require('./dist/engine');
const {panel,forecast,external,groups}=require('./research/calibrate.cjs');
const snapshot=require('./research/sec.json'),report=require('./docs/design/filing-backtest.json');
const soft=panel(snapshot).filter(x=>groups.software(x.ticker));
const eq=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
assert.equal(E.filings12.asOf,snapshot.snapshot);
for(const [ticker,signal] of Object.entries(E.filings12.signals)){
 assert(!external.has(ticker));
 const x=soft.find(x=>x.ticker===ticker&&x.origin.acc===signal.acc);
 assert(x.origin.filed<=snapshot.snapshot);
 eq(100*forecast(soft,x).base,signal.growth);
 assert.deepEqual(signal.lag,x.lag);
 for(const p of Object.values(signal.ranks))assert(p>=0&&p<=100)
}
for(const group of Object.values(report.groups))for(const row of group.observations){
 assert(row.trainingThrough<row.filed&&row.filed<row.target&&row.target<=snapshot.snapshot)
}
for(const r of report.groups.software.observations.filter(r=>['PATH','NOW'].includes(r.ticker))){
 const cut=structuredClone(snapshot);
 for(const company of Object.values(cut.companies))company.rows=company.rows.filter(f=>f.filed<=r.filed);
 const rows=panel(cut).filter(x=>groups.software(x.ticker));
 const x=rows.find(v=>v.ticker===r.ticker&&v.origin.filed===r.filed);
 assert.equal(x.target,null);
 const pred=forecast(rows,x);
 eq(pred.base,r.base);eq(pred.contracts,r.candidate);
}
const w=E.world11(),before=JSON.stringify(w),ids=['PATH','now'];
const run=s=>E.duel(s,ids,[],'live',false,E.config10());
const model=E.scenario12(w),rows=run(model);
eq(rows[0][0].rev,16.10572);
eq(rows[0][1].rev,132.78);
eq(rows[1][0].parts['历史营收校准'],E.filings12.signals.PATH.growth*.1);
assert.equal(E.opening12(model).companies.filter(c=>c.filing12).length,17);
assert.equal(JSON.stringify(w),before);
const edited=structuredClone(w);edited.companies.find(c=>c.id==='PATH').edited=true;
eq(run(E.scenario12(edited))[0][0].rev,14.29664);
const late=E.step(w);
assert.deepEqual(E.opening12(E.scenario12(late)).companies,late.companies);
const old=E.scenario12(w,{},2),challenge=E.challenge9(old,ids,[],'live',0,E.defaults10);
assert.equal(challenge.revision,2);
eq(E.explain9(run(E.read9(challenge).w),5).gap,-44.5817767489501);
assert.deepEqual(E.run(model,5).map(f=>f.companies),rows.frames.map(f=>f.companies));
console.log('PASS SEC dates, physically truncated panels, percentiles, opening balances and old challenges');
