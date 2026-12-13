importScripts('history.js','financial12.js','engine.js');
onmessage=({data:{w,n,count}})=>{
 const stats=new Map(w.companies.map(c=>[c.id,{name:c.name,first:0,survive:0,bankrupt:0,deals:0,rev:[]}]));
 const society={white:[],blue:[],wage:[],buy:[]};let bans=0;
 for(let i=0;i<count;i++){
  let v={...w,seed:(w.seed+i*7919)%1000000},ban=false;
  for(let j=0;j<n;j++){v=Engine.step(v);if(v.ban)ban=true}
  bans+=+ban;
  for(let k of Object.keys(society))society[k].push(v[k]);
  for(let c of v.companies){
   let s=stats.get(c.id);
   s.survive+=+!c.dead;s.first+=+(c.rank<=10&&!c.dead);s.bankrupt+=+(c.reason==='破产');s.deals+=+(!!c.dead&&c.reason!=='破产');s.rev.push(c.rev)
  }
  if(i%5===0)postMessage({progress:i+1})
 }
 const q=a=>{a.sort((a,b)=>a-b);return [.1,.5,.9].map(p=>a[Math.floor((a.length-1)*p)])};
 for(let k of Object.keys(society))society[k]=q(society[k]);
 postMessage({bans,society,rows:[...stats.values()].map(x=>({...x,rev:q(x.rev)}))})
};
