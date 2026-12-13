
const assert=require('node:assert/strict'),E=require('./dist/engine'),fs=require('node:fs'),vm=require('node:vm');
const facts=E.facts,w=E.initial(),meta=w.companies.map(({id,name,ticker,group})=>({id,name,ticker,group})).sort((a,b)=>a.ticker.localeCompare(b.ticker));
assert.equal(Object.keys(facts).length,133);
assert.equal(w.companies.filter(c=>c.vintage===2025).length,133);
assert.equal(w.companies.filter(c=>c.lag).length,132);
assert.equal(w.companies.find(c=>c.ticker==='MSFT').rev,2817.24);
assert.equal(w.companies.find(c=>c.ticker==='HON').rev,200.38);
assert.equal(w.white.toFixed(2),'2.74');assert.equal(w.blue.toFixed(2),'5.08');
assert.equal(facts.PATH.earn[2025],1429.664);
let count=0;
for(let [k,d] of Object.entries(facts)){
 assert.ok(E.fx[d.curr]>0);assert.ok(d.earn[2025]>0);
 assert.equal(new Set(Object.values(d.dates)).size,Object.keys(d.earn).length);
 for(let [y,v] of Object.entries(d.earn)){
  assert(v>0&&Number.isFinite(v)&&y>=2012&&y<=2025);count++;
  assert.ok(Math.abs(new Date(d.dates[y]).getUTCFullYear()-y)<=1,k)
 }
}
assert.equal(count,1719);
for(let [h,n] of [[1,873],[3,728],[5,475]]){
 const rows=E.backtest(h);
 assert.equal(rows.length,n);assert.equal(new Set(rows.map(r=>r.ticker+r.year)).size,n);
 for(let t of new Set(rows.map(r=>r.origin))){
  const clip=o=>Object.fromEntries(Object.entries(o).filter(([y])=>y<=t));
  const past=Object.fromEntries(Object.entries(facts).map(([k,d])=>[k,{earn:clip(d.earn),dates:clip(d.dates),curr:d.curr}]));
  const predicted=E.predictAt(meta,t,h,past);
  assert.deepEqual(predicted,E.predictAt(meta,t,h));
  const observed=rows.filter(r=>r.origin===t);
  for(let r of observed){
   assert.equal(r.train,t-1);assert.equal(r.year,t+h);assert.equal(r.actual,facts[r.ticker].earn[r.year]);
   assert.equal(r.model,predicted.find(p=>p.ticker===r.ticker).model);
   for(let key of ['model','flat','trend','solo','industry'])assert.ok(Number.isFinite(r[key])&&r[key]>0)
  }
  if(h===1){
   const byGroup={};for(const p of predicted){let k=p.group+p.curr+p.originDate.slice(0,7);byGroup[k]=(byGroup[k]||0)+p.model-p.solo}
   assert(Object.values(byGroup).every(x=>Math.abs(x)<1e-6))
  }
 }
 const clean=rows.filter(r=>!r.flag);
 for(let a of [rows,clean,rows.filter(r=>r.group==='saas')])console.log(h,a.length,...['model','flat','trend','solo'].map(k=>E.metrics(a,k).median.toFixed(2)),E.metrics(a).mape.toFixed(2));
}
const ctx=vm.createContext({});ctx.importScripts=(...scripts)=>scripts.forEach(x=>vm.runInContext(fs.readFileSync('dist/'+x,'utf8'),ctx));
ctx.importScripts('sampling.js');let posted=false;ctx.postMessage=()=>posted=true;ctx.onmessage({data:{w,n:1,count:2}});assert(posted);
console.log('PASS fiscal coverage, time cutoffs, budget conservation and simulation worker');

