#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const E=require(fs.existsSync(__dirname+'/dist/engine.js')?'./dist/engine.js':'./app/engine.js');
const presets=Object.fromEntries(['balanced','ai','local','strict','seats','robots'].map((s,i)=>[s,Object.keys(E.presets)[i]]));
const example={ids:['TSLA','UBER'],seed:42,preset:'live',business:E.defaults10};
function main(cmd,input){
 const w=E.world11();
 if(cmd==='template')return E.template12(input);
 if(cmd==='products')return E.products11;
 if(cmd==='products12')return {revision:2,assumptions:E.rollout12,projects:E.projects12({models12:{}}).map(({rival,investmentM,...p})=>({...p,allocationWeight:investmentM}))};
 if(cmd==='companies')return w.companies.map(c=>({id:c.id,name:c.name,sector:c.group,revenueM:c.rev*100,source:c.vintage||'assumption'}));
 if(['schema','help','--help'].includes(cmd))return {
  version:12,optional:"models12: {} enables experimental monthly business lines, or map company IDs to reviewed templates",horizonEnd:2031,funding:['pause','fund','accelerate'],usage:'node rivals.cjs COMMAND [JSON | - for stdin]',commands:['template','products','products12','companies','schema','run','months','world','challenge','replay'],
  example,presets:['live',...Object.keys(presets),...Object.keys(E.events8)],rangesMinMaxDefault:E.options10,
  meanings:{fsd:'monthly net growth assumption %',paid:'monthly-paying share %',cities:'applications per month',overlap:'Uber overlap %',robot:'initial robots/month',delay:'months before shipping'},
  plan:{name:'Automate',reason:'Scale',move:'efficiency',channel:'scale',cost:2},
  moves:['efficiency','agent','moat','local','price','balanced'],channels:['scale','trust','distribution','research'],costs:[2,4,6],
  units:'USD millions except percentages, counts, scores and growth gaps in percentage points. Simulation only.'
 };
 if(!['run','months','world','challenge','replay'].includes(cmd))throw Error('Unknown command. Try schema');
 const data=JSON.parse(input==='-'?fs.readFileSync(0,'utf8'):input??'{}');
 let ids,seed,preset,plans,business,start=w;
 if(cmd==='replay'){
  if(data.snapshot)throw Error('Use the app to validate custom roster files');
  const inv=E.read9(data);
  ({ids,preset,plans,business,w:start}=inv);seed=start.seed;
 }else{
  if(!data||typeof data!=='object'||Array.isArray(data)||Object.keys(data).some(k=>!['ids','seed','preset','plans','business','portfolio','side','models12'].includes(k)))throw Error('Invalid input. See schema');
  ({ids,seed,preset,plans=[]}={...example,...data});
  if(!Array.isArray(ids)||ids.length!==2||!ids.every(s=>typeof s==='string')||!Array.isArray(plans)||plans.length>2||!Number.isInteger(seed)||seed<0||seed>999999||typeof preset!=='string')throw Error('Invalid ids, plans, seed or preset');
  plans=plans.map(p=>p===null?null:E.plan8(p));
  if(Object.hasOwn(presets,preset))preset=presets[preset];
  w.fund11.levels=Object.hasOwn(data,'models12')?E.levels12(data.portfolio):E.levels11(data.portfolio);w.seed=seed;business=E.config10(data.business);
  if(Object.hasOwn(data,"models12"))start=E.scenario12(w,data.models12);
 }
 const rows=E.duel(start,ids,plans,preset,false,business);
 if(cmd==='challenge')return E.challenge9(start,ids,plans,preset,data.side??0,business);
 const control=business?E.duel(start,ids,plans,preset,false,{cities:0,robot:0,fsd:0}):rows;
 const years=rows.frames?.slice(1)||[];
 if(cmd==='months')return years.slice(0,start.models12?5:2).flatMap(f=>f.sim10.prior.months.map(d=>({...d,year:f.year,monthOfYear:1+(d.month-1)%12})));
 if(cmd==='world')return years.map((f,i)=>({
  year:f.year,economy:f.economy12,portfolio:f.fund11.ledger,events:f.events,transactions:f.transactions.map(({cost,retained,...d})=>({...d,...(cost?{costM:cost*100,retainedM:retained*100}:{})})),
  officeUnemploymentPct:f.white,manualUnemploymentPct:f.blue,unrest:f.unrest,ai:f.ai,banYears:f.ban,
  contracts:E.contracts(rows.frames[i]).rows.map(({amount,...r})=>({...r,amountM:amount*100})),
  companies:f.companies.map(c=>({id:c.id,revenueM:c.rev*100,rank:c.rank,health:c.health,exited:!!c.dead,driversPP:c.parts}))
 }));
 const end=rows.length-1,a=E.explain9(rows,end);
 return {...(start.models12?{revision:start.legacy12?1:start.revision12}:{}),version:start.models12?12:start.fund11?11:business?10:9,ids,seed,preset,plans,business,filings:rows[0].map(c=>E.filings12.signals[c.filing12]||null),units:'USD millions and percentage points',gapPP:a.gap,
  winner:Math.abs(a.gap)<.005?null:ids[a.gap>0?0:1],driversPP:a.totals,
  annual:rows.map((pair,j)=>({year:start.year+j,models:rows.frames?.[j].economy12?.firms,portfolio:rows.frames?.[j].fund11?.ledger,companies:pair.map((c,i)=>({id:c.id,revenueM:c.rev*100,vsOffM:(c.rev-control[j][i].rev)*100,growthPct:100*(c.rev/rows[0][i].rev-1),marginPct:c.margin})),ventureFlowsM:rows.frames?.[j].sim10.prior?.annual}))}
}
try{console.log(JSON.stringify(main(process.argv[2]||'schema',process.argv[3])))}
catch(e){console.error(JSON.stringify({error:e.message}));process.exitCode=1}
