const assert=require('node:assert/strict'),E=require('./dist/engine'),{execFileSync}=require('node:child_process');
const w=E.initial(),ids=['TSLA','UBER'],original=structuredClone(w);
const simulate=(business,preset='live')=>E.duel(w,ids,[],preset,false,business);
const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const base=simulate({}),off=simulate({fsd:0,cities:0,robot:0});
assert.deepEqual(original,w);
assert.deepEqual(base,simulate({}));
assert.ok(base[5][0].rev>off[5][0].rev&&base[5][1].rev<off[5][1].rev);
assert.equal(simulate({cities:0}).frames[5].sim10.prior.fleet,0);
assert.equal(simulate({overlap:0}).frames[5].sim10.prior.annual.UBER['出行分流'],0);
assert.throws(()=>simulate({cities:99}));
assert.throws(()=>simulate({fsdd:3}));
const fast={fsd:4,cities:5,robot:2000,delay:6};
const inv=E.challenge9(w,ids,[],'live',1,fast);
eq(E.read9(inv).target,100*(simulate(fast)[5][1].rev/base[0][1].rev-1));
for(const key of Object.keys(E.presets)){
 const r=simulate(fast,key);
 for(let t=1;t<=5;t++){
  const f=r.frames[t],prev=r.frames[t-1],op=f.sim10.prior;
  assert.equal(op.months.length,12);
  for(const d of op.months){
   if(d.month<=6)assert.equal(d.units,0);
   eq(Object.values(d.orders).reduce((a,b)=>a+b,0),0);
   eq(d.flows.UBER['出行分流'],-.15*d.flows.TSLA['无人出租车']);
  }
  for(const c of f.companies){
   const before=prev.companies.find(p=>p.id===c.id);
   if(!before.rev)continue;
   eq(Object.values(c.parts).reduce((a,b)=>a+b,0),100*(c.rev/before.rev-1));
   if(t<=2)eq(op.months.reduce((s,d)=>s+d.orders[c.id],0),c.parts['客户预算迁移']*before.rev);
   if(['BOT','ABB','FIG'].includes(c.id))assert.ok(-op.annual[c.id]['机器人竞争']<=before.rev*15+1e-7)
  }
 }
}
const cli=(cmd,data)=>JSON.parse(execFileSync(process.execPath,['rivals.cjs',cmd,'-'],{input:JSON.stringify(data)}));
assert.equal(cli('months',{}).length,24);
eq(cli('replay',inv).gapPP,E.explain9(simulate(fast),5).gap);
eq(cli('run',{}).gapPP,E.explain9(E.duel(E.world11(),ids,[],'live',false,{}),5).gap);
assert.equal(cli('companies',{}).length,145);
