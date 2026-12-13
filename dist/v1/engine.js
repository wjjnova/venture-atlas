// Revenue unit: USD 100 million. All attributes and elasticities are game assumptions.
const Engine = (() => {
 const start=2026, end=2046;
 const traits={data:'数据护城河',record:'系统记录强度',agent:'Agent 能力',domain:'领域专长',seat:'席位收入占比',risk:'套利脆弱性',local:'本地 AI 适应性',growth:'增长潜力'};
 const params={
  ai:['AI 能力提升速度','决定 Agent 在界面操作、工具调用和命令行任务上的可靠性提升速度。'],
  cost:['AI 成本下降速度','每年推理成本降幅，上限为 80%。低成本也会降低自建软件门槛。'],
  local:['本地 AI 普及速度','端侧和私有部署的扩散速度。模型越便宜，扩散越快。'],
  reg:['监管强度','数据主权和责任追溯要求。强监管有利于可信记录系统，也会限制外部 Agent。'],
  trust:['社会接受度','员工与客户愿意把工作交给 Agent 的程度，影响自动化渗透率。'],
  economy:['经济景气度','50 为中性。景气时企业增加采购，低迷时更倾向于整合席位。'],
  price:['定价转型速度','推动企业从按席位收费转向按用量或成果收费。']
 };
 const presets={
  '均衡演进':[55,35,45,50,65,60,55],
  '智能爆发':[96,65,55,20,92,72,65],
  '本地优先':[75,70,100,55,85,52,40],
  '强监管时代':[42,32,40,96,40,52,45],
  '席位危机':[90,72,90,18,98,22,5]
 };
 function settings(name){return Object.fromEntries(Object.keys(params).map((k,i)=>[k,presets[name][i]]))}
 const paths={
  ms:'https://www.microsoft.com/investor/reports/ar25/',
  sf:'https://investor.salesforce.com/news/news-details/2025/Salesforce-Announces-Fourth-Quarter-and-Fiscal-Year-2025-Results/default.aspx',
  ad:'https://www.sec.gov/Archives/edgar/data/796343/000079634326000045/adbe2025annualreporta.pdf',
  adp:'https://www.sec.gov/Archives/edgar/data/8670/000130817926000409/adp015474-def14a.htm',
  now:'https://investor.servicenow.com/news/news-details/2026/ServiceNow-Reports-Fourth-Quarter-and-Full-Year-2025-Financial-Results-Board-of-Directors-Authorizes-Additional-5B-for-Share-Repurchase-Program/default.aspx',
  wd:'https://investor.workday.com/news-and-events/press-releases/news-details/2025/Workday-Announces-Fiscal-2025-Fourth-Quarter-and-Full-Year-Financial-Results-02-25-2025/default.aspx'
 };
 const seeds=[
 ['ms','Microsoft','云与办公',2817.24,91,84,90,79,38,28,86,73],
 ['sf','Salesforce','客户关系',378.95,89,94,76,90,78,67,45,57],
 ['ad','Adobe','创意设计',237.69,64,40,70,86,88,87,58,52],
 ['adp','ADP','薪酬管理',205.609,90,98,42,98,27,18,52,39],
 ['now','ServiceNow','企业工作流',132.78,88,93,82,91,65,47,67,78],
 ['wd','Workday','人力资源',84.46,90,96,57,92,74,49,42,62],
 ['cur','Cursor','编程助手',10,46,20,98,93,72,88,72,99],
 ['ic','Intercom','客户服务',3.6,64,62,83,84,56,65,44,66],
 ['gl','Glean','企业搜索',2.5,60,25,88,74,82,84,57,91],
 ['tip','Tipalti','财务支付',2.1,78,86,54,91,22,32,49,62],
 ['si','Sierra','客户服务',1.4,58,34,96,90,10,61,41,97]
 ];
 const strategies={'balanced':['均衡发展','兼顾能力和业务增长，无额外转型支出。'],'agent':['投资 Agent','加快 Agent 能力提升，每年消耗 2 个增长百分点。'],'local':['布局本地 AI','加速本地适配，每年消耗 1.5 个增长百分点。'],'price':['按成果收费','加速降低席位占比，每年消耗 1.8 个增长百分点。'],'moat':['深耕数据','强化数据和记录壁垒，每年消耗 1.2 个增长百分点。']};
 const clamp=(n,min=0,max=100)=>Math.max(min,Math.min(max,n));
 function company([id,name,sector,rev,...t]){
  let c={id,name,sector,rev,base:rev,first:start,strategy:'balanced',rate:null,parts:{},...Object.fromEntries(Object.keys(traits).map((k,i)=>[k,t[i]]))};
  c.health=foundation(c);return c
 }
 function foundation(c){return clamp(10+.16*c.data+.17*c.record+.15*c.agent+.12*c.domain+.1*c.local+.09*c.growth+.12*(100-c.risk)+Math.min(9,2.5*Math.log10(c.rev+1)))}
 function rank(list){return list.sort((a,b)=>b.rev-a.rev||a.id.localeCompare(b.id)).map((c,i)=>({...c,rank:i+1}))}
 function initial(){return {year:start,ai:.62,cost:1,local:.15,adopt:.32,companies:rank(seeds.map(company)),p:settings('均衡演进'),seed:42}}
 // Deterministic company and market shocks. Identical for every scenario with the same seed.
 function noise(w,key){
  let h=2166136261;
  for(let ch of w.seed+'-'+w.year+'-'+key) h=Math.imul(h^ch.charCodeAt(0),16777619);
  h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/2147483648-1
 }
 function step(w){
  const year=w.year+1;
  let {ai:s,cost:d,local:l,reg:r,trust:t,economy:e,price:p}=Object.fromEntries(Object.entries(w.p).map(([k,v])=>[k,v/100]));
  const ai=w.ai+(1-w.ai)*s*.46, cost=w.cost*(1-d), cheap=1-cost;
  const local=w.local+(1-w.local)*l*(.10+.25*cheap);
  const adopt=w.adopt+(1-w.adopt)*ai*t*(1-.52*r)*(.14+.32*cheap);
  const force=adopt*ai*(.4+.6*cheap), macro=noise(w,'macro')*3.3;
  const live=w.companies.filter(c=>!c.dead);
  const edge=c=>(.4*c.agent+.18*c.data+.17*c.domain+.25*c.local*local-.25*c.risk*force)/100;
  const avg=live.reduce((sum,c)=>sum+edge(c),0)/Math.max(1,live.length);
  const companies=rank(w.companies.map(c=>{
   if(c.dead) return {...c,prev:c.rank,rate:0,parts:{}};
   let {strategy:a}=c;
   const boost=k=>Number(a===k);
   const agent=c.agent+(100-c.agent)*(.018+.075*s+.21*boost('agent'));
   const fit=c.local+(100-c.local)*(.024*l+.2*boost('local'));
   const seat=c.seat*(1-.19*p*adopt-.24*boost('price'));
   const data=c.data+(100-c.data)*(.008+.12*boost('moat'));
   const record=c.record+(100-c.record)*.1*boost('moat');
   let next={...c,agent,seat,data,record,local:fit,prev:c.rank};
   let scale=Math.min(1,Math.log10(1+c.rev)/3);
   let moat=(data*.35+record*.45+c.domain*.20)/100;
   let parts={
    '业务自然增长':(c.growth*.19-4.5)*(1-.32*scale)*Math.pow(.955,year-c.first-1)+2,
    '市场趋于饱和':-Math.max(0,Math.log2(c.rev/c.base))*(2.5+4.5*scale),
    '经济与采购周期':(e-.5)*16+macro,
    'Agent 商业化':force*(agent/100)**2*(27-14*scale)*(1-.34*r)+adopt*p*(1-seat/100)*6,
    '席位流失':-force*seat/100*(23+9*(1-e)),
    '绕过应用与自建':-force*c.risk/100*(1-.61*moat)*(24+13*local)*(1-.45*r),
    '本地化替代与适配':local*(fit/100-.63)*(16+12*r),
    '数据主权与责任':r*(moat-.68)*17+r*adopt*(record/100-.65)*9,
    '同业竞争':(edge(c)-avg)*adopt*17,
    '转型投入':-2*boost('agent')-1.5*boost('local')-1.8*boost('price')-1.2*boost('moat'),
    '执行波动':noise(w,c.id)*(3.2+6*(1-scale))
   };
   let rate=Object.values(parts).reduce((a,b)=>a+b,0);
   let rev=c.rev*(1+rate/100);
   let health=clamp(c.health*.67+foundation(next)*.33+Math.min(3,rate*.38)+Math.min(0,Math.log2(rev/c.base))*5);
   let dead=health<=8||rev<=.05*c.base;
   if(dead){parts['退出市场']=-100-rate;rev=0;rate=-100;health=0}
   return {...next,rev,rate,parts,health,dead,exit:dead?year:null}
  }));
  return {year,ai,cost,local,adopt,companies,macro,p:{...w.p},seed:w.seed}
 }
 function run(w,n){let arr=[w];for(let i=0;i<n;i++)arr.push(step(arr.at(-1)));return arr}
 return {initial,company,rank,step,run,foundation,settings,traits,params,presets,paths,strategies,seeds,start,end}
})();
if(typeof module!=='undefined')module.exports=Engine;
