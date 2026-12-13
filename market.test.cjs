
const assert=require('node:assert/strict'),E=require('./dist/engine'),directory=E.facts,app=require('fs').readFileSync('dist/app.js','utf8'),byId=(w,id)=>w.companies.find(c=>c.id===id),metrics={index:true},groupLabels=E.sectors;
const validate=eval('(()=>{'+app.slice(app.indexOf('const knownIds'),app.indexOf('let pending;',app.indexOf('const knownIds')))+';return valid})()');
let count=0;
for(const preset of Object.keys(E.presets)){
 const history=E.run({...E.initial(),p:E.settings(preset)},20);
 assert(validate(JSON.parse(JSON.stringify({metric:'index',span:10,history,ids:history[0].companies.slice(0,11).map(c=>c.id)}))),preset);
 for(const [i,v] of history.entries()){
  const b=E.contracts(v);count+=b.rows.length;
  assert(Math.abs([...b.totals.values()].reduce((s,t)=>s+t.sold-t.bought,0))<1e-6);
  for(const r of b.rows)assert(r.amount>0&&r.buyer!==r.seller&&!byId(v,r.seller).dead&&!byId(v,r.buyer).dead);
  for(const c of v.companies.filter(c=>!c.dead)){
   assert(b.totals.get(c.id).sold<=.36*c.rev+1e-6);
   if(i)assert(Math.abs(E.rivals(v,c).reduce((s,r)=>s+r.gain,0)-byId(history[i-1],c.id).rev*c.parts['客户预算迁移']/100)<1e-6)
  }
 }
}
const w=E.initial(),copy=JSON.stringify(w),book=E.contracts(w),r=book.rows.filter(x=>x.seller==='NVDA').sort((a,b)=>b.amount-a.amount)[0],a=E.step(w),b=E.step(w,r);
assert.equal(copy,JSON.stringify(w));assert(byId(a,r.seller).rev>byId(b,r.seller).rev);assert(byId(a,r.buyer).margin>byId(b,r.buyer).margin);
console.log('PASS',count,'orders and saves',r,byId(a,r.seller).rev,byId(b,r.seller).rev)


const opening=E.initial();
const managed=E.govern(opening,'PATH',{strategy:'auto',respond:true,hire:true,tech:0});
const file={metric:'index',span:10,history:[opening,managed,E.step(managed)],ids:['PATH']};
assert(validate(JSON.parse(JSON.stringify(file))));
managed.companies.find(c=>c.id==='PATH').tech6.push(9);
assert(!validate(file));
