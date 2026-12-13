const assert=require('node:assert/strict');
const E=require('./dist/engine'),{provider8}=require('./desktop/launch.cjs');
const w=E.initial(),orig=structuredClone(w),ids=['TSLA','F'];
const plan={name:'Automate the factory',move:'efficiency',channel:'scale',cost:2,reason:'Lower unit cost'};
const rival={...plan,channel:'trust',move:'moat',cost:4};
const baseline=E.duel(w,ids,[]),chosen=E.duel(w,ids,[plan]),both=E.duel(w,ids,[plan,rival]);
const growth=r=>r.at(-1).map((c,i)=>100*(c.rev/r[0][i].rev-1));
assert.deepEqual(baseline,E.run(w,5).map(v=>ids.map(id=>v.companies.find(c=>c.id===id))));
assert.deepEqual(both,E.duel(w,ids,[plan,rival]));
assert.notDeepEqual(growth(both),growth(chosen));
assert(growth(baseline)[0]<growth(baseline)[1]);
assert(growth(chosen)[0]>growth(chosen)[1]);
assert.deepEqual(w,orig);
for(const bad of [{cost:100},{channel:'magic'},{move:'buy'},{name:''}]){
 assert.throws(()=>E.ideas8(JSON.stringify([{...plan,...bad}])))
}
assert.deepEqual(E.ideas8(JSON.stringify([{...plan,uplift:200}])),[plan]);
assert.throws(()=>E.duel(w,['F','F'],[]));
for(const preset of Object.keys(E.presets))for(const pair of [['OAI','ANT'],['NVDA','AMD'],ids]){
 const rows=E.duel(w,pair,[plan,rival],preset);
 assert(rows.flat().every(c=>Number.isFinite(c.rev)&&Number.isFinite(c.margin)));
}
console.log('Baseline, Tesla plan, both plans',growth(baseline),growth(chosen),growth(both),chosen[1][0].margin-baseline[1][0].margin);
const env={RIVALS_MODEL:'demo',RIVALS_ENDPOINT:'http://127.0.0.1:11434/v1/chat/completions',RIVALS_API_KEY:'local-fixture'};
(async()=>{
 const text=await provider8('demo request',env,async(url,options)=>{
  assert.equal(url.href,env.RIVALS_ENDPOINT);
  assert.equal(options.headers.Authorization,'Bearer local-fixture');
  assert.equal(options.redirect,'error');
  assert.equal(JSON.parse(options.body).messages[0].content,'demo request');
  return {ok:true,json:async()=>({choices:[{message:{content:JSON.stringify([plan])}}]})};
 });
 assert.deepEqual(E.ideas8(text),[plan]);
 await assert.rejects(provider8('test',{...env,RIVALS_ENDPOINT:'http://example.invalid'}),/setup/);
 await assert.rejects(provider8('test',env,async()=>({ok:false})),/provider/);
 console.log('PASS plan validation, fair matchups and API adapter fixtures');
})().catch(e=>{console.error(e);process.exitCode=1});
for(const name of Object.keys(E.events8)){
 const changed=E.duel(w,ids,[],name);
 assert.notEqual(changed[1][0].rev,baseline[1][0].rev);
 assert.deepEqual(w,orig);
}
