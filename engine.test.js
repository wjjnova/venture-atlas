const assert=require('node:assert/strict'),E=require('./dist/engine');
const equal=(a,b)=>assert.ok(Math.abs(a-b)<1e-7, a+' vs '+b);
const w0=E.initial(),kinds=new Set();
assert.equal(w0.companies.length,145);
assert.equal(new Set(w0.companies.map(c=>c.id)).size,145);
assert.equal(w0.companies.filter(c=>E.ndx.has(c.ticker)).length,100);
let count=0;
for(const p of [...Object.keys(E.presets).map(E.settings),...Array.from({length:128},(_,n)=>Object.fromEntries(Object.keys(E.params).map((k,i)=>[k,((n*639)%2048)&(1<<i)?(k==='cost'?80:100):0])))]){
 let start={...E.initial(),p},copy=JSON.stringify(start);
 let years=E.run(start,5);
 assert.equal(JSON.stringify(start),copy);
 assert.deepEqual(E.run(start,5),years);
 for(let i=1;i<=5;i++){
  let w=years[i],before=years[i-1];assert.equal(w.year,E.start+i);
  for(let k of ['ai','local','cost','adopt'])assert(w[k]>=0&&w[k]<=1);
  for(let [k] of w.events)kinds.add(k);
  for(const group of Object.keys(E.sectors)){
   const members=w.companies.filter(c=>c.group===group);
   const gain=members.reduce((s,c)=>s+(c.parts['客户预算迁移']||0)*before.companies.find(x=>x.id===c.id).rev/100,0);
   equal(gain,0);
   if(members.some(c=>!c.dead))equal(members.reduce((s,c)=>s+c.share,0),100);
  }
  for(const {buyer,seller,retained,kind} of w.transactions){
   if(kind==='合作')continue;
   assert(w.companies.find(c=>c.id===seller).dead);
   if(buyer)equal(w.companies.find(c=>c.id===buyer).parts['并表收入']*before.companies.find(c=>c.id===buyer).rev/100,retained)
  }
  w.companies.forEach((c,j)=>{
   let prev=before.companies.find(v=>v.id===c.id);
   assert.equal(j+1,c.rank);
   if(j)assert(c.rev<=w.companies[j-1].rev);
   assert(c.rev>=0&&Number.isFinite(c.rev));assert(c.health>=0&&c.health<=100);
   if(c.route)equal(c.route.reduce((s,v)=>s+v,0),1);
   if(c.ally)assert(w.companies.find(x=>x.id===c.ally).ally===c.id);
   if(prev.dead)assert(c.dead&&c.rev===0);
   equal(c.rev,prev.rev*(1+c.rate/100));
   equal(c.rate,Object.values(c.parts).reduce((a,b)=>a+b,0));count++;
  });
 }
}
console.log('PASS',count,'company-years: reproducibility, immutability, bounds, ranks, exit, revenue, attribution');
// Within five years these rare events require explicit stress fixtures.
for(const seed of [0,1,5]){
 const stressed=E.world11();
 Object.assign(stressed,{seed,unrest:98,white:45,blue:45});
 stressed.p.action=100;stressed.p.reg=100;
 for(const c of stressed.companies.slice(-25))c.cash=-1000;
 for(const frame of E.run(stressed,2))for(const [kind] of frame.events)kinds.add(kind);
}
for(let kind of ['破产','收购','合并','合作','行政禁令','劳资冲突','消费抵制','前沿突破','机器人突破'])assert(kinds.has(kind),kind);
const a=E.step(w0),b=E.step({...w0,shock:{title:'demand contraction',demand:-6,reg:25}});
assert(b.buy<a.buy);assert(!b.shock);assert.equal(b.appliedShock.demand,-6);
let high=E.run({...w0,p:E.settings('机器替代浪潮')},5).at(-1),retrained=E.run({...w0,p:{...E.settings('机器替代浪潮'),retrain:100}},5).at(-1);
assert(high.white>retrained.white&&high.blue>retrained.blue&&high.buy<retrained.buy);
console.log('PASS', [...kinds], 'and shock, allocation, M&A, employment feedback.');
