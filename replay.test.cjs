const assert=require('node:assert/strict'),E=require('./dist/engine');
const w=E.initial(),ids=['TSLA','F'];
const rows=E.duel(w,ids,[]);
const a=E.explain9(rows,5);
assert.equal(a.gap.toFixed(2),'-6.58');
assert.equal(a.turn,3);
assert.equal(E.explain9(E.duel(w,ids,[],'live',true),5).gap.toFixed(2),'3.78');
for(const key of Object.keys(E.presets)){
  const world=E.initial();
  world.p=E.settings(key);
  const frames=E.run(world,5);
  for(const c of world.companies){
    const r=frames.map(f=>[c.id,'TSLA'].map(id=>f.companies.find(x=>x.id===id)));
    for(let j=1;j<=5;j++){
      const x=E.explain9(r,j);
      for(const [list,v] of [[x.totals,x.gap],[x.last,x.change]])
        assert.ok(Math.abs(list.reduce((s,d)=>s+d.delta,0)-v)<1e-8,c.name);
    }
  }
}
const plan={move:'efficiency',channel:'scale',cost:2,name:'Private',reason:'Private'};
const x=E.challenge9(w,ids,[plan],'live',1);
assert.ok(!x.snapshot&&!JSON.stringify(x).includes('Private'));
const inv=E.read9({...x,target:99});
assert.equal(inv.target,100*(E.duel(w,ids,[plan]).at(-1)[1].rev/rows[0][1].rev-1));
assert.throws(()=>E.read9({...x,ids:['F','F']}));
assert.throws(()=>E.read9({...x,plans:[{...plan,cost:90},null]}));
const changed=structuredClone(w);
changed.companies[0].rev+=10;
const file=E.challenge9(changed,ids,[],'live',0);
assert.throws(()=>E.read9(file));
assert.deepEqual(E.read9(file,()=>true).w,changed);
