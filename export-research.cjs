
// Generate reproducible CSVs from the same engine as the interactive dashboard.
const fs=require('node:fs'),E=require('./dist/engine');
const directory=Object.fromEntries(E.initial().companies.map(c=>[c.ticker,c.name]));
const labels={model:'营收校准与竞争',solo:'仅营收校准',flat:'营收不变',trend:'延续上年增速',industry:'行业假设'};
const url=(ticker,tab)=>'https://stockanalysis.com/'+(ticker==='ABB'?'quote/otc/ABBNY':'stocks/'+ticker.toLowerCase())+'/'+tab+'/';
const data=[['代码','公司','财年','截止日','币种（百万）','营收','营业利润','现金及短期投资','总债务','来源差异','业务边界变化','营收来源','财务来源']];
for(let [k,d] of Object.entries(E.facts))for(let [y,v] of Object.entries(d.earn)){
 const src=k==='PATH'&&y>=2023?'https://ir.uipath.com/financials/sec-filings/content/0001734722-25-000007/path-20250131.htm':url(k,y>=d.from?'financials':'revenue');
 data.push([k,directory[k],y,d.dates[y],d.curr,v,...(y==2025?[d.oi,d.cash,d.debt]:[null,null,null]),+d.flag.includes(+y),+(y==d.breakAt),src,url(k,'financials')])
}
const predictions=[['代码','公司','行业','起点财年','起点年结日','目标财年','目标年结日','预测年数','训练截至','训练记录','币种（百万）','起点营收','实际营收',...Object.values(labels),'模型误差百分比','口径变化标记']];
const metrics=[['预测年数','行业','范围','方法','公司数','预测数','美元记录','中位绝对百分比误差','MAPE %','美元 WAPE %','平均有符号误差 %','胜过营收不变 %']];
for(const h of [1,3,5]){
 const all=E.backtest(h);
 for(let r of all)predictions.push([r.ticker,r.name,E.sectors[r.group][0],r.origin,r.originDate,r.year,r.date,h,r.train,r.trainN,r.curr,r.flat,r.actual,...Object.keys(labels).map(k=>r[k]),100*(r.model/r.actual-1),+r.flag]);
 for(let g of ['',...Object.keys(E.sectors)])for(let clean of [false,true]){
  let rows=all.filter(r=>(!g||r.group===g)&&(!clean||!r.flag));
  if(!rows.length)continue;
  for(let [k,label] of Object.entries(labels)){
   let m=E.metrics(rows,k);
   metrics.push([h,g?E.sectors[g][0]:'全部行业',clean?'剔除口径变化':'全样本',label,new Set(rows.map(r=>r.ticker)).size,m.n,m.usd,m.median,m.mape,m.wape,m.bias,k==='flat'?null:m.win])
  }
 }
}
fs.mkdirSync('dist/research',{recursive:true});
for(let [name,rows] of Object.entries({predictions,metrics,financials:data})){
 fs.writeFileSync('dist/research/'+name+'.csv','\ufeff'+rows.map(row=>row.map(x=>'"'+String(x??'').replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
}

