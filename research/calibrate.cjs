'use strict';
const snapshot=require('./sec.json');
const external=new Set('PTC SSNC VEEV PAYC MANH AKAM FICO U GTLB DT BILL BOX TWLO ESTC ZM NET DBX TENB'.split(' '));
const software=new Set('PATH NOW CRM ADBE MSFT WDAY INTU ORCL ADSK PLTR SNOW DDOG CRWD ZS PANW HUBS TEAM OKTA DOCU CDNS SNPS'.split(' '));
const clip=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const change=(a,b)=>a>0&&b>0?clip(Math.log(a/b),-.5,.5):null;
const pct=(a,b)=>Number.isFinite(a)?clip(a/b,-1,1):null;
const year=(a,b)=>Math.abs((Date.parse(a.end)-Date.parse(b.end))/86400000-365)<=15;
const avg=xs=>xs.reduce((s,v)=>s+v,0)/xs.length;
const median=xs=>{const x=xs.slice().sort((a,b)=>a-b);return (x[Math.floor(x.length/2)]+x[Math.floor((x.length-1)/2)])/2};
function panel(data){
 const out=[];
 for(const [ticker,{rows,cik}] of Object.entries(data.companies)){
  for(let i=2;i<rows.length;i++){
   const [b,a,r,t]=rows.slice(i-2,i+2);
   if(!year(r,a)||!year(a,b)||!(b.filed<a.filed&&a.filed<r.filed))continue;
   const features={recent:change(r.revenue,a.revenue),prior:change(a.revenue,b.revenue),rd:pct(r.rd,r.revenue),gross:pct(r.gross,r.revenue),operating:pct(r.operating,r.revenue),rpo:change(r.obligations,a.obligations),coverage:r.obligations>0?Math.log1p(r.obligations/r.revenue):null,deferred:change(r.deferred,a.deferred)};
   const target=t&&year(t,r)&&t.filed>r.filed?t:null;
   out.push({ticker,cik,origin:r,lag:[r.revenue,a.revenue,b.revenue],features,target,y:target?change(t.revenue,r.revenue):null})
  }
 }
 return out
}
const variants={base:['recent','prior'],operations:['recent','prior','rd','gross','operating'],contracts:['recent','prior','rpo','coverage','deferred'],full:['recent','prior','rd','gross','operating','rpo','coverage','deferred']};
// Standardize on previously published training rows. Missing fields contribute
// zero after centering. Solve the ridge normal equations by elimination.
function estimate(train,x,keys,lambda=20){
 const n=keys.length;
 const stats=keys.map(k=>{
  const values=train.map(t=>t.features[k]).filter(Number.isFinite);
  const mean=values.length?avg(values):0;
  return {mean,sd:values.length?Math.max(.03,Math.sqrt(avg(values.map(v=>(v-mean)**2)))):1}
 });
 const z=r=>keys.map((k,j)=>((r.features[k]??stats[j].mean)-stats[j].mean)/stats[j].sd);
 const y=avg(train.map(t=>t.y));
 const A=keys.map((_,i)=>Array.from({length:n+1},(_,j)=>i===j?lambda:0));
 for(const t of train){
  const v=z(t);
  for(let i=0;i<n;i++){
   for(let j=0;j<n;j++)A[i][j]+=v[i]*v[j];
   A[i][n]+=v[i]*(t.y-y)
  }
 }
 for(let k=0;k<n;k++){
  const d=A[k][k];
  for(let j=k;j<=n;j++)A[k][j]/=d;
  for(let i=0;i<n;i++)if(i!==k){
   const v=A[i][k];for(let j=k;j<=n;j++)A[i][j]-=v*A[k][j]
  }
 }
 const effects=z(x).map((v,i)=>v*A[i][n]);
 return Math.expm1(clip(y+effects.reduce((a,b)=>a+b,0),-.5,.5))
}
function forecast(rows,x){
 const train=rows.filter(r=>r.target&&r.target.filed<x.origin.filed);
 if(train.length<25)return null;
 const out={ticker:x.ticker,filed:x.origin.filed,target:x.target?.filed,actual:x.target?.revenue/x.origin.revenue-1,n:train.length,latest:train.map(r=>r.target.filed).sort().at(-1),flat:0,naive:x.origin.revenue/x.lag[1]-1};
 for(const [name,keys] of Object.entries(variants))out[name]=estimate(train,x,keys);
 return out
}
const round=v=>+v.toFixed(4);
function metrics(rows,key){
 const errors=rows.map(r=>100*Math.abs((r[key]-r.actual)/(1+r.actual)));
 return {mean:round(avg(errors)),median:round(median(errors))}
}
function summary(rows){
 return {n:rows.length,firms:new Set(rows.map(r=>r.ticker)).size,...Object.fromEntries(['flat','naive',...Object.keys(variants)].map(k=>[k,metrics(rows,k)]))}
}
const groups={software:t=>software.has(t),other:t=>!software.has(t)&&!external.has(t)};
function run(){
 const data=panel(snapshot);
 for(const [name,include] of Object.entries(groups)){
  const rows=data.filter(r=>include(r.ticker));
  const dev=rows.filter(r=>r.target&&r.target.filed>='2021'&&r.target.filed<'2025').map(r=>forecast(rows,r)).filter(Boolean);
  console.log(name,summary(dev))
 }
}
if(require.main===module)run();
module.exports={external,panel,forecast,metrics,summary,groups}
