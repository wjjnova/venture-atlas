'use strict';
const assert=require('node:assert/strict');
const E=require('./dist/engine');
const w=E.world11(),ids=['TSLA','UBER'], original=JSON.stringify(w);
const eq=(a,b)=>assert(Math.abs(a-b)<1e-6, a+' != '+b);
const plus=list=>list.reduce((a,b)=>a+b,0);
const row=(world,id)=>world.companies.find(c=>c.id===id);
const model=E.scenario12(w);
const run=(s,city=2,plans=[])=>E.duel(s,ids,plans,'live',false,E.config10({cities:city}));
const a=run(model),b=run(model,1);
eq(E.explain9(run(w),5).gap,-6.63446372584255);
assert.deepEqual(a,run(model));
assert.equal(JSON.stringify(w),original);
assert(a.frames[5].sim10.prior.fleet>b.frames[5].sim10.prior.fleet);
assert.equal(run(model,0).frames.at(-1).sim10.prior.annual.UBER['出行分流'],0);
assert.equal(Object.keys(a.frames[1].economy12.firms).length,22); // 21 specialists + Walmart retail channel
const sample=E.rides12(1e6,1e5,4,3,2,5,0,.223,15);
eq(sample.platform,360000);eq(sample.robo,100000);eq(sample.spend,14100000);
eq(sample.receipts,9450000);
const promo=E.rides12(1e6,1e5,4,3,2,5,1,Math.log(5/4),15);
eq(promo.platform,900000*5/11);assert(promo.net<sample.net);
const pricePlan={name:'Targeted',reason:'',move:'price',channel:'distribution',cost:2};
const priced=run(model,2,[null,pricePlan]);
assert(priced.frames.slice(1).some(f=>f.sim10.prior.months.some(m=>m.market.discount>0)));
for(const preset of Object.keys(E.presets)){
 const rows=run({...model,p:E.settings(preset)});
 let prev=null;
 for(const [i,frame] of rows.frames.entries()){
  if(i===0)continue;
  const prior=rows.frames[i-1];
  for(const d of frame.sim10.prior.months){
   const {actual:r,limit,demand,retailM}=d.market;
   eq(r.platform+r.robo+r.peers+r.outside,demand);
   assert(r.robo<=limit);
   eq(r.spend,r.receipts+r.net+r.peers*5+r.robo*16);
   eq(retailM,prev?(.8*prev.driverM-.6*prev.spendM)*.3:0);
   prev=d.market;
   eq(plus(Object.values(d.orders)),0)
  }
  for(const m of frame.economy12.months){
   assert(m.delivered.every(d=>d.month===m.month&&Number.isFinite(d.deltaM)));
  }
  for(const c of frame.companies){
   assert([c.rev,c.margin,c.cash].every(Number.isFinite)&&c.rev>=0);
   if(!row(prior,c.id).dead)eq(plus(Object.values(c.parts)),100*(c.rev/row(prior,c.id).rev-1))
  }
  for(const f of Object.values(frame.economy12.firms)){
   assert(f.lines.every(l=>l.volume<=l.capacity&&l.revenueM>=0&&l.lostM>=0))
  }
 }
 eq(plus(E.explain9(rows,5).totals.map(d=>d.delta)),E.explain9(rows,5).gap)
}
const oa=E.template12('OAI');oa.lines[0].growth=-20;
const custom=E.scenario12(w,{OAI:oa}),trial=run(custom);
const orders=(rows,month,id)=>plus(rows.frames[1].economy12.months[month-1].delivered.filter(d=>d.supplier===id).map(d=>d.deltaM));
for(const [i,id] of ['ms','NVDA','TSM','ASML'].entries()){
 eq(orders(a,i+1,id),orders(trial,i+1,id));
 assert(orders(a,i+2,id)>orders(trial,i+2,id),id+' did not respond to delayed orders')
}
for(const state of [model,custom]){
 const x=E.challenge9(state,ids,[],'live',0,E.defaults10);
 assert.equal(x.v,12);assert(!x.snapshot);
 const inv=E.read9(JSON.parse(JSON.stringify(x)));
 eq(inv.target,100*(run(state)[5][0].rev/run(state)[0][0].rev-1))
}
for(const c of w.companies)E.validate12(c.id,E.template12(c.id),w.companies);
const line=oa.lines[0];
for(const change of [{driver:'eval'},{growth:Infinity},{share:110},{margin:84},{supplier:'OAI'},{supplier:'bad'},{extra:true},{name:'<b>'}]){
 assert.throws(()=>E.scenario12(w,{OAI:{...oa,lines:[{...line,...change}]}}))
}
assert.throws(()=>E.scenario12(w,{ZZZZ:oa}));
assert.throws(()=>E.scenario12(w,{OAI:{...oa,lines:[line,line]}}));
assert.throws(()=>E.scenario12(w,{OAI:{...oa,lines:[{...line,share:60},oa.lines[1]]}}));
const widget=E.template12('AAPL');
widget.lines[0].growth=-15;
const apple=run(E.scenario12(w,{AAPL:widget}));
assert(row(apple.frames[5],'AAPL').rev<row(a.frames[5],'AAPL').rev);
console.log('PASS V12 monthly clearing, 6 presets, pressure response, retail lag, 4-hop procurement, replay and model validation');
// No disappearing December consumption when using the editor preview path.
const preview=E.run(model,5);
for(const [j,v] of preview.entries())assert.deepEqual(v.companies,a.frames[j].companies);
const loop=E.template12('ASML');
loop.lines[0].supplier='TSM';loop.lines[0].spend=25;
for(const f of E.run(E.scenario12(w,{ASML:loop}),5).slice(1)){
 for(const m of f.economy12.months){
  assert(m.delivered.every(r=>Number.isFinite(r.deltaM)&&r.month===m.month));
 }
}
const next=E.run(w,3).at(-1);
const late=run(E.scenario12(next));
assert.equal(late.length,3);
assert.equal(late.frames[1].economy12.months[0].month,37);
const generic=E.template12('WMT');
const promoted=E.scenario12(w,{WMT:generic});
assert.equal(E.step(promoted).economy12.firms.WMT.lines.length,1);
console.log('PASS preview equivalence, cyclic procurement, new template and late start');
const {execFileSync}=require('node:child_process');
const cli=(cmd,payload)=>JSON.parse(execFileSync(process.execPath,['rivals.cjs',cmd,JSON.stringify(payload)],{maxBuffer:8*1024*1024}));
const payload={models12:{OAI:oa},business:{cities:1}};
const actual=cli('run',payload),link=cli('challenge',payload);
assert.equal(link.v,12);assert.equal(actual.version,12);
eq(actual.gapPP,cli('replay',link).gapPP);
const months=cli('months',payload);
assert.equal(months.length,60);
assert.equal(months.at(-1).month,60);
console.log('PASS V12 CLI pack and challenge replay');
