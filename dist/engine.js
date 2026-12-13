// Revenue unit: USD 100 million. All attributes and elasticities are game assumptions.
const Engine = (() => {
 const start=2026, end=2031;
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
 function legacyStart(){return {year:start,ai:.62,cost:1,local:.15,adopt:.32,companies:rank(seeds.map(company)),p:settings('均衡演进'),seed:42}}
 // Deterministic company and market shocks. Identical for every scenario with the same seed.
 function noise(w,key){
  let h=2166136261;
  for(let ch of w.seed+'-'+w.year+'-'+key) h=Math.imul(h^ch.charCodeAt(0),16777619);
  h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/2147483648-1
 }

 // Sector assumptions: knowledge work, physical tasks, consumer exposure,
 // liability, structural growth %, contribution margin %, digitization.
 const sectors={
  saas:['企业软件',.96,.05,.10,.58,6.5,22,.86],
  model:['前沿模型',.95,.05,.22,.55,12,21,.96],
  cloud:['云与算力',.78,.32,.12,.58,8,21,.92],
  chips:['芯片与设备',.64,.66,.22,.42,6,22,.75],
  devices:['硬件与网络',.55,.66,.52,.4,4,17,.69],
  internet:['平台与媒体',.82,.15,.85,.43,5,19,.83],
  retail:['零售与电商',.38,.75,.95,.22,3,7,.48],
  food:['食品与餐饮',.25,.82,.85,.25,3,12,.32],
  health:['医疗与制药',.67,.42,.43,.98,5,16,.48],
  energy:['能源与公用事业',.35,.63,.32,.91,3,15,.39],
  industrial:['工业与制造',.39,.91,.24,.52,3,12,.44],
  mobility:['汽车与机器人',.46,.93,.64,.76,5,11,.56],
  transit:['物流与出行',.36,.91,.77,.64,4,9,.48],
  finance:['金融与支付',.91,.12,.51,.99,4,18,.72],
  security:['安全与运维',.89,.12,.08,.89,7,19,.8]
 };
 const catalog={
  model:'OAI OpenAI 150;ANT Anthropic 70;XAI xAI 18;MSTL Mistral 3;DS DeepSeek 6',
  saas:'PATH UiPath 16;ADSK Autodesk 65;CDNS Cadence 50;INTU Intuit 185;PLTR Palantir 45;ROP Roper 75;SNPS Synopsys 72;TRI Thomson_Reuters 76;PAYX Paychex 60;SHOP Shopify 110;SAP SAP 390;ORCL Oracle 580;HUBS HubSpot 32',
  cloud:'CRWV CoreWeave 52;NBIS Nebius 5;IBM IBM 650',
  chips:'AMD AMD 350;ADI Analog_Devices 110;AMAT Applied_Materials 280;ARM Arm 42;ASML ASML 350;ALAB Astera_Labs 9;AVGO Broadcom 640;INTC Intel 530;KLAC KLA 120;LRCX Lam_Research 190;MRVL Marvell 80;MCHP Microchip 45;MPWR Monolithic_Power 28;MU Micron 380;NVDA NVIDIA 1650;NXPI NXP 120;QCOM Qualcomm 440;TER Teradyne 32;TXN Texas_Instruments 175;TSM TSMC 1200',
  devices:'AAPL Apple 4100;CSCO Cisco 570;LITE Lumentum 20;SNDK SanDisk 75;STX Seagate 92;WDC Western_Digital 95;TMUS T-Mobile 860;CMCSA Comcast 1200',
  internet:'GOOGL Alphabet 3800;META Meta 2000;APP AppLovin 55;NFLX Netflix 450;TTWO Take-Two 60;MSTR Strategy 5;DIS Disney 930',
  retail:'AMZN Amazon 7000;WMT Walmart 6800;COST Costco 2700;MELI MercadoLibre 270;PDD PDD 620;ROST Ross_Stores 220;ORLY O’Reilly 175;CPRT Copart 48;TGT Target 1050;HD Home_Depot 1600',
  food:'CCEP Coca-Cola_Europacific 230;KDP Keurig_Dr_Pepper 160;MDLZ Mondelez 380;MNST Monster_Beverage 80;PEP PepsiCo 930;SBUX Starbucks 370;MCD McDonald’s 260;KO Coca-Cola 470',
  health:'ALNY Alnylam 35;AMGN Amgen 360;DXCM Dexcom 46;GEHC GE_HealthCare 210;GILD Gilead 290;IDXX IDEXX 43;ISRG Intuitive_Surgical 98;MRNA Moderna 21;REGN Regeneron 145;VRTX Vertex 120;UNH UnitedHealth 4400;LLY Eli_Lilly 620',
  energy:'AEP American_Electric_Power 210;BKR Baker_Hughes 280;CEG Constellation_Energy 245;EXC Exelon 230;FANG Diamondback_Energy 145;XEL Xcel_Energy 145;XOM ExxonMobil 3300;CVX Chevron 1900',
  industrial:'AXON Axon 27;CTAS Cintas 105;FAST Fastenal 82;FER Ferrovial 110;HONA Honeywell_Aerospace 175;HON Honeywell 220;LIN Linde 340;RKLB Rocket_Lab 7;SPCX SpaceX 170;CAT Caterpillar 670;DE Deere 460;GE GE_Aerospace 420',
  mobility:'PCAR PACCAR 290;TSLA Tesla 970;GM General_Motors 1850;F Ford 1850;ABB ABB 340;FIG Figure_AI 1;BOT Boston_Dynamics 2',
  transit:'ABNB Airbnb 120;BKNG Booking 265;CSX CSX 140;DASH DoorDash 135;MAR Marriott 265;ODFL Old_Dominion 56;UPS UPS 890;FDX FedEx 890;UBER Uber 510',
  finance:'PYPL PayPal 330;JPM JPMorgan_Chase 1760;BAC Bank_of_America 1100;GS Goldman_Sachs 580;V Visa 400;MA Mastercard 325;AXP American_Express 720',
  security:'CRWD CrowdStrike 44;DDOG Datadog 34;FTNT Fortinet 67;PANW Palo_Alto_Networks 92;ZS Zscaler 28'
 };
 const ndx=new Set('ADBE AMD ABNB ALNY GOOGL AMZN AEP AMGN ADI AAPL AMAT APP ARM ASML ALAB ADSK ADP AXON BKR BKNG AVGO CDNS CTAS CSCO CCEP CMCSA CEG CPRT CRWV COST CRWD CSX DDOG DXCM FANG DASH EXC FAST FER FTNT GEHC GILD HONA HON IDXX INTC INTU ISRG KDP KLAC LRCX LIN LITE MAR MRVL MELI META MCHP MU MSFT MRNA MDLZ MPWR MNST NBIS NFLX NVDA NXPI ORLY ODFL PCAR PLTR PANW PAYX PYPL PDD PEP QCOM REGN RKLB ROP ROST SNDK STX SHOP SPCX SBUX MSTR SNPS TMUS TTWO TER TSLA TXN TRI VRTX WMT WDC WDAY XEL'.split(' '));
 const special={
  OAI:[84,39,99,95,19,51,37,98],ANT:[79,38,99,96,12,46,50,98],DS:[58,21,95,87,10,71,99,95],MSTL:[54,22,91,85,20,68,94,86],XAI:[80,25,92,86,23,58,54,91],
  PATH:[72,64,84,93,68,78,81,66],GOOGL:[97,69,97,91,10,46,88,85],META:[94,43,91,84,3,39,94,78],NVDA:[83,48,94,97,1,27,98,95],TSLA:[89,44,86,93,1,39,90,84],AMZN:[95,90,88,90,3,34,80,75],
  FIG:[49,28,91,94,4,46,82,95],BOT:[69,44,88,96,2,42,80,75],SAP:[94,99,69,97,68,44,72,53],ORCL:[95,97,77,92,43,36,84,65]
 };
 const labs={OAI:1,ANT:1,GOOGL:.92,META:.8,DS:.77,MSTL:.56,XAI:.68};
 const builders={TSLA:1,ABB:.95,FIG:1,BOT:1,ISRG:.65,NVDA:.6,HON:.45};
 Object.assign(params,{
  robots:['机器人进步速度','影响物理任务的自动化可行性，受制造企业研发和技术突破影响。'],
  retrain:['再就业与转岗','决定每年有多少失业者能重返就业市场，缓解需求下滑。'],
  action:['社会动员强度','影响抵制、罢工和政治压力。'],
  rivalry:['竞争与交易活跃度','改变每年可争夺的客户预算、合作和并购提案频率。']
 });
 Object.values(presets).forEach((a,i)=>a.push(...[[50,58,54,55],[79,40,56,76],[70,54,58,74],[35,70,75,38],[85,16,88,94]][i]));
 presets['机器替代浪潮']=[84,65,75,42,94,49,50,100,12,98,72];
 strategies.auto=['自主经营','每年根据本地化、席位风险和竞争差距自行决策。'];
 strategies.efficiency=['精益自动化','加速数字化和生产自动化，每年投入营收的 1.5%。'];
 for(let k of ['agent','price','moat','local'])strategies[k][1]=strategies[k][1].replace(/消耗 (.*?) 个增长百分点/,'投入营收的 $1%');
 function enrich(c,group,ticker=c.id,mode='auto'){
   let digit=sectors[group][7],cash=.18+.29*c.health/100;
   return {...c,group,ticker,strategy:mode,decision:'balanced',digit,automation:.06+.12*digit,cash:c.rev*cash,margin:sectors[group][6],priceIndex:100,costIndex:100,pressure:0,ally:null,until:0}
 }
 function fromLine(row,g){
  const [id,title,r]=row.split(' '),s=sectors[g],j=n=>noise({seed:65,year:2026},id+n),sw=g==='saas'||g==='security';
  const attr=special[id]||[53+s[4]*24+17*j(1),39+s[4]*37+17*j(2),25+56*s[7]+16*j(3),81+15*j(4),sw?62+23*j(5):6+6*j(5),20+47*s[1]+18*j(6),35+33*s[7]+23*j(7),38+s[5]*3+17*j(8)].map(v=>Math.round(clamp(v)));
  return enrich(company([id,title.replaceAll('_',' '),s[0],+r,...attr]),g)
 }

 // Historical calibration. Revenue figures are native currency millions, never USD mix.
 const facts=typeof AnnualFacts!=='undefined'?AnnualFacts:require('./history.js');
 const fx={USD:1,EUR:.886,CNY:7.129,TWD:31.167};
 const bWhite=100*(1811+666)/(73149+17110),bBlue=100*(747+1089)/(15298+20859);
 const delta=(a,b)=>clamp(Math.log(a/b),-.50,.50);
 function triple(d,t){return [d.earn[t],d.earn[t-1],d.earn[t-2]].every(v=>Number.isFinite(v)&&v>0)}
 function fit(end,panel=facts){
  // Ridge on centered log growth. No fitted effects based on sector or issuer.
  const rows=[];
  for(const d of Object.values(panel)){
   for(let y=2015;y<=end;y++){
    let e=d.earn;
    if(!triple(d,y-1)||!(e[y]>0))continue;
    rows.push([delta(e[y-1],e[y-2]),delta(e[y-2],e[y-3]),delta(e[y],e[y-1])])
   }
  }
  const n=rows.length;
  if(!n)throw Error('Missing training observations');
  const [u,v,z]=[0,1,2].map(i=>rows.reduce((s,r)=>s+r[i],0)/n);
  let xx=1,xy=0,yy=1,xz=0,yz=0;
  for(const [a,b,c] of rows){xx+=(a-u)**2;xy+=(a-u)*(b-v);yy+=(b-v)**2;xz+=(a-u)*(c-z);yz+=(b-v)*(c-z)}
  let det=xx*yy-xy*xy,b1=(xz*yy-yz*xy)/det,b2=(yz*xx-xz*xy)/det;
  return {end,n,b0:z-b1*u-b2*v,b1,b2}
 }
 function calibrated(coef,lag){
  return 100*Math.expm1(coef.b0+coef.b1*delta(lag[0],lag[1])+coef.b2*delta(lag[1],lag[2]))
 }
 const latest=fit(2025);
 const filings12=typeof FilingSignals12!=='undefined'?FilingSignals12:require('./financial12.js');
 // Apply dated financials to the Explore fork only. Do not overwrite
 // management saves, manual edits, or the starting state of old challenges.
 function opening12(w){
  if(w.revision12!==3||w.legacy12||w.year!==start||w.opened12)return w;
  const companies=w.companies.map(c=>{
   const f=filings12.signals[c.ticker];
   if(!f||!c.vintage||c.dead||c.edited||!c.lag||c.refGrowth!==c.growth)return c;
   const rev=f.lag[0]/100;
   return {...c,rev,base:rev,lag:f.lag.map(v=>v/100),vintage:+f.end.slice(0,4),
    margin:f.margin??c.margin,filing12:f.ticker}
  });
  return {...w,companies:rank(companies),opened12:true}
 }
 function initializeFacts(c){
  const d=facts[c.ticker];if(!d)return;
  const r=d.earn[2025],split=c.ticker==='HON',liquid=!['JPM','BAC','GS','AXP','HON'].includes(c.ticker);
  c.base=c.rev=(r-(split?facts.HONA.earn[2025]:0))/fx[d.curr]/100;
  c.health=foundation(c);
  c.cash=liquid&&d.cash!=null?d.cash/fx[d.curr]/100:c.rev*(.18+.29*c.health/100);
  if(d.oi!=null&&!split)c.margin=clamp(100*d.oi/r,-55,46);
  c.vintage=2025;
  if(triple(d,2025)&&!split){
   c.lag=[2025,2024,2023].map(y=>d.earn[y]/fx[d.curr]/100);
   c.refGrowth=c.growth
  }
 }
 function distributeBudget(list){
  const segments=new Map();
  for(const q of list){let k=market(q.candidate);if(!segments.has(k))segments.set(k,[]);segments.get(k).push(q)}
  redistribute(list,.16);
  for(const segment of segments.values())redistribute(segment,.84)
 }
 function demand(c,coef,yearOffset){
  const fallback=sectors[c.group][5]*(.38+.62*Math.pow(.93,yearOffset))+.062*(c.growth-60);
  return c.lag?calibrated(coef,c.lag)+.062*(c.growth-c.refGrowth):fallback
 }
 function weight(basic,utility){return basic**.94*Math.exp(utility*.95)}
 function migrate(q){return q.basic+q.gain}
 // This predictor does not read targets. It is also tested on physically truncated panels.
 function predictAt(meta,origin,horizon,panel=facts){
  if(!Number.isInteger(horizon)||horizon<1||horizon>5)throw Error('Expected one to five years');
  const coef=fit(origin-1,panel),pool=[];
  for(const {id,name,ticker,group} of meta){
   const d=panel[ticker];if(!d||!triple(d,origin))continue;
   const lag=[0,1,2].map(i=>d.earn[origin-i]);
   pool.push({id,name,ticker,group,origin,horizon,curr:d.curr,originDate:d.dates[origin],
    growth:60,refGrowth:60,lag,base:lag[0],rev:lag[0],soloLag:lag.slice(),prior:lag[0]/lag[1],industry:lag[0]})
  }
  for(let j=0;j<horizon;j++){
   const groups=new Map();
   for(let c of pool){
    let basic=c.rev*(1+demand(c,coef,j)/100);
    c.soloLag=[c.soloLag[0]*(1+calibrated(coef,c.soloLag)/100),...c.soloLag.slice(0,2)];
    c.industry*=1+demand({group:c.group,growth:60},coef,j)/100;
    // Only firms in the same currency and fiscal closing month share a budget.
    const key=c.group+c.curr+c.originDate.slice(0,7);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push({candidate:c,gain:0,basic,contest:.15,weight:weight(basic,0)})
   }
   for(const list of groups.values()){
    distributeBudget(list);
    for(let q of list){const c=q.candidate;c.rev=migrate(q);c.lag=[c.rev,...c.lag.slice(0,2)]}
   }
  }
  return pool.map(c=>({id:c.id,name:c.name,ticker:c.ticker,group:c.group,origin,horizon,year:origin+horizon,curr:c.curr,originDate:c.originDate,
    model:c.rev,solo:c.soloLag[0],flat:c.base,trend:c.base*c.prior**horizon,industry:c.industry,train:coef.end,trainN:coef.n}))
 }
 function backtest(horizon=1,panel=facts){
  if(!Number.isInteger(horizon)||horizon<1||horizon>5)throw Error('Expected one to five years');
  const meta=roster().map(({id,name,ticker,group})=>({id,name,ticker,group})).sort((a,b)=>a.ticker.localeCompare(b.ticker));
  let result=[];
  for(let origin=Math.max(2017,2019-horizon);origin+horizon<=2025;origin++){
   const predictions=predictAt(meta,origin,horizon,panel);
   for(const r of predictions){
    const d=panel[r.ticker],actual=d.earn[r.year];if(!(actual>0))continue;
    result.push({...r,actual,date:d.dates[r.year],flag:d.flag.some(y=>y>=origin-2&&y<=r.year)||(d.breakAt>origin-2&&d.breakAt<=r.year)})
   }
  }
  return result
 }
 function metrics(rows,key='model'){
  if(!rows.length)return null;
  const abs=rows.map(r=>Math.abs(r[key]/r.actual-1)*100).sort((a,b)=>a-b);
  const n=rows.length,usd=rows.filter(r=>r.curr==='USD'),t=usd.reduce((s,c)=>s+c.actual,0);
  return {n,usd:usd.length,median:(abs[Math.floor(n/2)]+abs[Math.floor((n-1)/2)])/2,
   mape:abs.reduce((s,x)=>s+x,0)/n,wape:t?100*usd.reduce((s,c)=>s+Math.abs(c[key]-c.actual),0)/t:null,
   bias:rows.reduce((s,c)=>s+(c[key]/c.actual-1)*100,0)/n,
   win:100*rows.filter(c=>Math.abs(c[key]-c.actual)<Math.abs(c.flat-c.actual)).length/n}
 }


 function roster(){
   let companies=seeds.map(row=>enrich(company(row),row[0]==='ms'?'cloud':row[0]==='tip'?'finance':'saas',({ms:'MSFT',wd:'WDAY',ad:'ADBE',adp:'ADP',sf:'CRM',now:'NOW'})[row[0]]||row[0]));
   for(let [g,lines] of Object.entries(catalog))companies.push(...lines.split(';').map(row=>fromLine(row,g)));
   return companies
 }
 // Addressable annual spend and investment are scenario assumptions in USD millions.
 const products11=[
  ['gpu','NVDA','AI infrastructure','AI 基础设施','compute',65000,3800,48,6,'AMD',2],
  ['infer','NVDA','Inference chips','推理芯片','inference',35000,2100,45,9,'AVGO',4],
  ['edge','NVDA','Robotics platforms','机器人平台','machines',12000,850,32,16,'ABB',10],
  ['copilot','ms','Copilot','Copilot','assistant',28000,1700,48,7,'GOOGL',2],
  ['msAgents','ms','Autonomous agents','自主智能体','agents',22000,1100,39,12,'PATH',6],
  ['azure','ms','Azure AI','Azure AI','compute',55000,4100,30,6,'AMZN',2],
  ['waymo','GOOGL','Waymo','Waymo','rides',16000,1700,24,15,'UBER',7],
  ['gemini','GOOGL','Gemini','Gemini','assistant',26000,1800,36,9,'OAI',2],
  ['search','GOOGL','AI search ads','AI 搜索广告','ads',36000,2800,44,10,'META',4],
  ['openAgents','OAI','Enterprise agents','企业智能体','agents',18000,830,31,14,'ms',5],
  ['plus','OAI','Consumer subscriptions','个人订阅','assistant',21000,760,38,8,'GOOGL',1],
  ['claudeCode','ANT','Claude Code','Claude Code','coding',15000,580,38,10,'cur',1],
  ['claudeWork','ANT','Enterprise automation','企业自动化','agents',14000,450,34,13,'PATH',5],
  ['govern','PATH','Agent governance','智能体治理','governance',2600,65,55,9,'now',3],
  ['orchestrate','PATH','Agent orchestration','智能体编排','agents',3900,85,48,12,'ms',4],
  ['routing','PATH','Model routing','模型路由','inference',1800,40,27,19,'OAI',8],
  ['starlink','SPCX','Starlink','星链','connectivity',21000,980,33,7,'CMCSA',2],
  ['cell','SPCX','Direct to cell','手机直连卫星','connectivity',8600,550,28,17,'TMUS',9],
  ['launch','SPCX','Launch services','发射服务','launch',9500,520,29,12,'RKLB',4]
 ].map(([key,id,name,zh,market,tamM,investmentM,marginPct,riskPct,rival,delay])=>({key,id,name,zh,market,tamM,investmentM,marginPct,riskPct,rival,delay}));
 // Explore revision 2. Paired opportunities are hypotheses about incremental
 // contracts only. They inherit the same market, risk, time to launch and
 // economics. Funding scales with opening revenue, not company identity.
 const rivals12=[
  ['govern','nowGovern','now','AI governance','AI 治理','PATH'],
  ['orchestrate','nowFlow','now','Workflow agents','工作流智能体','PATH'],
  ['routing','nowRoute','now','Model orchestration','模型调度','PATH'],
  ['orchestrate','sfAgents','sf','CRM agents','客户关系智能体','now'],
  ['govern','sfGovern','sf','Agent controls','智能体管控','PATH'],
  ['gpu','amdGpu','AMD','AI accelerators','AI 加速器','NVDA'],
  ['infer','amdInfer','AMD','Inference hardware','推理硬件','NVDA'],
  ['edge','amdEdge','AMD','Embedded AI','嵌入式 AI','NVDA'],
  ['azure','awsAI','AMZN','AWS inference','AWS 推理','ms'],
  ['azure','gcpAI','GOOGL','Cloud inference','云端推理','ms'],
  ['search','metaAds','META','AI ad delivery','AI 广告投放','GOOGL'],
  ['launch','rocketLaunch','RKLB','New launch contracts','新发射合同','SPCX'],
  ['starlink','rocketBus','RKLB','Satellite systems','卫星系统','SPCX']
 ];
 const products12=products11.map(p=>({...p,market:p.key==='routing'?'routing':p.market})).concat(
  rivals12.map(([base,key,id,name,zh,rival])=>{
   const peer=products11.find(p=>p.key===base);
   return {...peer,market:base==='routing'?'routing':peer.market,key,id,name,zh,rival}
  }));
 // Displacement comes from a pool of incumbents, never a hard-coded
 // penalty on just one rival. These are modeled overlaps, not market shares.
 const incumbents12={
  agents:['PATH','now','sf','ms','ANT','OAI'],governance:['PATH','now','sf'],routing:['PATH','now','OAI'],
  compute:['AMD','NVDA','AVGO'],cloudAI:['ms','AMZN','GOOGL'],inference:['AMD','NVDA','AVGO'],machines:['AMD','NVDA','ABB'],
  assistant:['ms','GOOGL','OAI','ANT'],ads:['META','GOOGL'],coding:['cur','ANT','OAI','ms'],
  launch:['SPCX','RKLB'],connectivity:['CMCSA','SPCX'],cell:['TMUS','SPCX'],satellites:['RKLB','SPCX'],rides:['UBER']
 };
 for(const p of products12){
  if(['azure','awsAI','gcpAI'].includes(p.key))p.market='cloudAI';
  if(p.key==='rocketBus')p.market='satellites'
 }
 const revised12=w=>!!w.models12&&!w.legacy12;
 const projects12=w=>revised12(w)?products12:products11;
 // This diagnostic changes only subjective starting scores. It is not
 // a new baseline and never writes to a saved world.
 const comparedTraits12=['risk','record','data','domain','agent','local','seat'];
 function neutral12(w,ids){
  const copy=structuredClone(w);
  const [left,right]=ids.map(id=>copy.companies.find(c=>c.id===id));
  for(const key of comparedTraits12)left[key]=right[key]=(left[key]+right[key])/2;
  return copy
 }
 const rollout12={spendPct:5,salesPerDollar:2};
 const keys11=new Set(products11.map(p=>p.key));
 const keys12=new Set(products12.map(p=>p.key));
 function levels12(raw={}){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.entries(raw).some(([k,v])=>!keys12.has(k)||![0,1,2].includes(v)))throw Error('Invalid Explore portfolio');
  return {...raw}
 }
 function baseLevels12(raw){
  return Object.fromEntries(Object.entries(levels12(raw)).filter(([k])=>keys11.has(k)))
 }
 function levels11(raw={}){
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.entries(raw).some(([k,v])=>!keys11.has(k)||![0,1,2].includes(v)))throw Error('Invalid portfolio');
  return {...raw}
 }
 function world11(levels={}){return {...initial(),fund11:{levels:levels11(levels),ledger:{},tesla:config10()}}}
 function valid11(w){
  if(!w.fund11)return !w.sim10;
  try{
   const {levels,ledger,tesla,ops}=w.fund11;
   levels11(levels);config10(tesla);
   const finite=n=>Number.isFinite(n)&&Math.abs(n)<1e10;
   if(ops&&(![ops.subs,ops.permits,ops.fleet,ops.operating].every(finite)||!Object.values(ops.annual).every(x=>Object.values(x).every(finite))))return false;
   return !w.sim10&&!!levels&&!!tesla&&Object.entries(ledger).every(([k,r])=>keys11.has(k)&&typeof r.failed==='boolean'&&(!r.failed||Number.isInteger(r.failedYear)&&r.failedYear>start&&r.failedYear<=w.year)&&Number.isInteger(r.years)&&r.years>=0&&r.years<=5&&[r.salesM,r.costM,r.lostM,r.profitM,r.adoption].every(finite))
  }catch{return false}
 }
 function settle11(w,x,old,op){
  const {levels,ledger:previous}=w.fund11;
  const ledger={},pool={},effects={},projects=projects12(w),revised=revised12(w);
  const displaced=new Map();
  const totals={};
  if(revised)for(const p of projects)totals[p.id]=(totals[p.id]||0)+p.investmentM;
  const add=(id,label,value)=>{const v=effects[id]??={sales:0,lost:0,profit:0};v[label]+=value};
  for(const p of projects){
   const c=old.get(p.id),last=previous[p.key],level=levels[p.key]??1;
   const active=!!c&&!c.dead&&level>0;
   const years=(last?.years||0)+(active&&!last?.failed?1:0);
   // A single budget envelope prevents a longer project list from buying
   // extra growth. Freeze the scale when entering Explore, even after a save.
   const openingM=last?.openingM??(c?.rev||0)*100;
   const allocation=revised?openingM*rollout12.spendPct/100*p.investmentM/totals[p.id]:p.investmentM;
   const costM=active&&!last?.failed?allocation*(level===2?1.8:1)*(.84**(years-1)):0;
   const failed=!!last?.failed||!!(active&&prob(w,'venture/'+p.key,p.riskPct/100*(level===2?.8:1)));
   const months=Math.max(0,12*years-p.delay);
   const fit=p.market==='rides'?x.ai*(1-.65*x.reg):p.market==='machines'?x.robot:p.market==='governance'?.6+x.reg*.4:x.adopt*.55+.45;
   const strength=active&&!failed?(level===2?1.55:1)*fit*(.5+c.agent/200)*(c.strategy==='agent'?1.12:1):0;
   const adoption=unit((1-Math.exp(-months/38))*strength);
   const r=ledger[p.key]={years,level,failed,failedYear:failed?last?.failedYear||w.year+1:null,adoption,costM,salesM:0,lostM:0,profitM:0};
   const group=pool[p.market]??={budget:0,claims:0};
   group.budget=Math.max(group.budget,p.tamM);
   r.claim=p.tamM*adoption;
   if(revised){
    r.openingM=openingM;
    r.investedM=(last?.investedM||0)+costM;
    // Preserve existing contracts when forking from a later V11 save.
    r.inheritedM=last?.inheritedM??last?.salesM??0;
    r.capacityM=r.inheritedM+r.investedM*rollout12.salesPerDollar*adoption;
    r.claim=active&&!failed?Math.min(p.tamM,r.capacityM):0
   }
   group.claims+=r.claim
  }
  // Competing claims share a finite market. Existing buyers can also leave an incumbent.
  const taxi=op?.annual.TSLA?.['无人出租车']||0;
  pool.rides.budget=Math.max(0,pool.rides.budget-taxi);
  for(const p of projects){
   const r=ledger[p.key],last=previous[p.key],g=pool[p.market],rival=old.get(p.rival);
   r.salesM=r.claim*Math.min(1,g.budget/Math.max(g.claims,1));delete r.claim;
   r.profitM=r.salesM*p.marginPct/100-r.costM;
   if(revised){
    const peers=incumbents12[p.market].map(id=>old.get(id)).filter(c=>c&&!c.dead&&c.id!==p.id&&c.rev>0);
    const total=sum(peers,c=>c.rev);
    r.transfers={};
    for(const peer of peers){
     const list=displaced.get(peer.id)||[];
     list.push({r,amount:r.salesM*.14*peer.rev/total});
     displaced.set(peer.id,list)
    }
    // A V11 save can have a named incumbent and no transfer breakdown.
    const prior=last?.transfers||{[p.rival]:last?.lostM||0};
    for(const [id,v] of Object.entries(prior))add(id,'lost',v)
   }else r.lostM=rival&&!rival.dead?Math.min(r.salesM*.14,rival.rev*100*.04):0;
   add(p.id,'sales',r.salesM-(last?.salesM||0));
   add(p.id,'profit',r.profitM-(last?.profitM||0));
   if(!revised)add(p.rival,'lost',(last?.lostM||0)-r.lostM)
  }
  for(const [id,claims] of displaced){
   const requested=sum(claims,c=>c.amount);
   const scale=requested?Math.min(1,old.get(id).rev*100*.04/requested):0;
   for(const {r,amount} of claims){
    const v=amount*scale;
    if(v)r.transfers[id]=v;
    r.lostM+=v;add(id,'lost',-v)
   }
  }
  return {ledger,effects}
 }
 function apply11(c,prev,impact){
  if(!impact)return 0;
  const base=c.rev;
  for(const [key,value] of [['业务组合',impact.sales],['跨界竞争',impact.lost]]){
   const delta=Math.max(-base*.35,value/100);
   c.rev+=delta;c.parts[key]=100*delta/prev.rev
  }
  return c.rev-base
 }


 function initial(){
   const companies=roster();companies.forEach(initializeFacts);
   return {edition:3,year:start,ai:.62,cost:1,local:.15,adopt:.32,robot:.22,physical:.11,white:bWhite,blue:bBlue,wage:100,buy:100,unrest:6,build:100,software:100,ban:0,target:'',events:[],companies:rank(companies),p:settings('均衡演进'),seed:42}
 }


 const unit=x=>clamp(x,0,1),prob=(w,k,p)=>(noise(w,k)+1)/2<unit(p);
 const sum=(arr,f=x=>x)=>arr.reduce((a,c)=>a+f(c),0);
 function technology(w,live,events){
  const p=w.p, z=w.shock||{}, lab=live.filter(c=>labs[c.id]),mach=live.filter(c=>builders[c.id]);
  function strength(c){return (.3+.7*c.health/100)*(.4+.6*c.agent/100)*clamp((c.rev/c.base)**.24,.3,1.5)*(c.decision==='agent'?1.18:1)}
  const level=(list,t)=>sum(list,c=>strength(c)*t[c.id])/sum(Object.values(t));
  const labPower=level(lab,labs),botPower=level(mach,builders);
  const first=(list,t)=>list.reduce((top,c)=>!top||t[c.id]*strength(c)*(1+.25*noise(w,c.id+'R'))>t[top.id]*strength(top)*(1+.25*noise(w,top.id+'R'))?c:top,null);
  const lead=first(lab,labs),factory=first(mach,builders);
  const jump=lead&&prob(w,'jump',labPower*p.ai*.005),robotJump=factory&&prob(w,'bot',botPower*p.robots*.004);
  const open=jump&&prob(w,'open',lead.local*.008);
  if(z.title)events.push(['外部冲击',z.title]);
  if(jump)events.push(['前沿突破',lead.name+(open?' 开放高性能小模型，私有部署加速，推理成本额外下降。':' 提高跨应用任务可靠性，更多企业开放自动执行权限。')]);
  if(robotJump)events.push(['机器人突破',factory.name+' 改善精细操作，制造和物流行业加快部署。']);
  const ai=unit(w.ai+(1-w.ai)*unit(p.ai*.004*(.36+.82*labPower)+(jump?.17:0)+(z.ai||0)/100));
  const robot=unit(w.robot+(1-w.robot)*unit(p.robots*.0034*(.35+.88*botPower)+(robotJump?.13:0)+(z.robot||0)/100));
  const cost=Math.max(.00005,w.cost*(1-p.cost/100)*(open?.66:1));
  const local=w.local+(1-w.local)*unit(p.local*.01*(.1+.24*(1-cost))+(open?.12:0));
  const reg=unit((p.reg+(z.reg||0))/100+w.unrest*.002);
  const trust=unit((p.trust+(z.trust||0))/100-w.unrest*.004);
  const adopt=w.adopt+(1-w.adopt)*ai*trust*(1-.48*reg)*(.13+.28*(1-cost))*(w.ban&&w.target==='white'?.18:1);
  const physical=w.physical+(1-w.physical)*robot**1.4*(.16+.25*trust)*(1-.28*reg)*(w.ban&&w.target==='blue'?.15:1);
  const build=Math.max(1.2,100*(.025+.975*cost**.64)*(1-.6*(ai-.62)));
  const software=clamp(w.software*.75+.25*(100-(100-build)*(.24+.56*adopt)),12,110);
  return {ai,cost,local,robot,reg,trust,adopt,physical,build,software,leader:lead?.name||'无',factory:factory?.name||'无'}
 }
 function society(w,t,live,events){
  const p=w.p,z=w.shock||{},macro=(p.economy-50)*.12+noise(w,'macro')*3.3+(z.demand||0);
  const adoption=sum(live,c=>c.digit)/Math.max(1,live.length);
  const displacement=(a,b)=>Math.max(0,a-b);
  const dw=displacement(t.adopt*t.ai,w.adopt*w.ai),db=displacement(t.physical*t.robot,w.physical*w.robot);
  const whiteBase=w.edition===3?bWhite:4,blueBase=w.edition===3?bBlue:5;
  const hiring=.045+.43*p.retrain/100;
  const white=clamp(w.white+(whiteBase-w.white)*hiring+dw*(21+20*adoption)-.14*macro-.28,2,55);
  const blue=clamp(w.blue+(blueBase-w.blue)*hiring+db*(27+13*adoption)-.15*macro-.28,2,60);
  const wage=clamp(w.wage*(1.025+.06*dw-.004*(white-whiteBase)-.08*dw*t.ai-.023*t.adopt),32,180);
  const buy=clamp(100+.17*(wage-100)-.84*(white-whiteBase)-.75*(blue-blueBase)+.48*macro+6*t.physical+.06*(100-t.software),32,145);
  const unrest=clamp(w.unrest*.52+(.35+p.action*.011)*(.84*Math.max(0,white-whiteBase)+.95*Math.max(0,blue-blueBase)+.57*Math.max(0,100-buy))+noise(w,'social')*3);
  let target=w.target,ban=Math.max(0,w.ban-1),strike=false,boycott=false;
  if(w.ban===1)events.push(['政策到期',(target==='white'?'办公室 AI':'工业机器人')+' 部署限制到期。']);
  if(!ban)target='';
  if(unrest>18&&prob(w,'strike',(unrest-12)/95)){strike=true;events.push(['劳资冲突','制造、物流和零售员工罢工，实体行业本年产能下降。'])}
  if(unrest>15&&prob(w,'boycott',unrest*.009)){boycott=true;events.push(['消费抵制','消费者抵制激进自动化，面向个人的高自动化企业失去部分订单。'])}
  if(!w.ban&&unrest>30&&prob(w,'politics',(unrest-22)*(.006+t.reg*.012))){
   ban=2;target=white-whiteBase>blue-blueBase?'white':'blue';
   events.push(['行政禁令',target==='white'?'未来两年限制高暴露行业新增无人值守 AI 工作流，采购与部署放缓。':'未来两年限制高暴露行业新增自动化产线，机器人订单承压。'])
  }
  return {white,blue,wage,buy,unrest,ban,target,strike,boycott,macro,dw,db}
 }
 function choose(c,x){
  if(c.strategy!=='auto')return c.strategy;
  if(c.cash<c.rev*.08)return 'balanced';
  if(c.seat>42&&x.adopt>.41)return 'price';
  if(c.local<65&&x.local>.45&&c.risk>50)return 'local';
  if(sectors[c.group][2]>.5&&c.automation<x.physical*.9)return 'efficiency';
  if(c.agent<85&&x.ai>.69||labs[c.id]&&c.agent<99.8)return 'agent';
  if(c.data<75&&x.reg>.66)return 'moat';
  return 'balanced'
 }

 // Contested budgets mostly move between direct substitutes. A smaller share
 // can move across product lines within the same industry.
 const niches={
  '服务与销售':'sf ic si HUBS','人员与薪酬':'wd adp PAYX','工程设计':'ad ADSK SNPS CDNS','流程与数据':'PATH now gl SAP PLTR ROP ORCL','编程与财税':'cur INTU TRI',
  '加速与计算':'NVDA AMD INTC ARM QCOM AVGO MRVL','设备与代工':'TSM ASML AMAT KLAC TER LRCX','存储':'SNDK MU STX WDC','器件':'ALAB ADI TXN MPWR NXPI MCHP',
  '智能终端':'AAPL','网络通信':'CSCO CMCSA TMUS LITE','媒体内容':'DIS TTWO NFLX','广告与平台':'GOOGL META APP MSTR',
  '电商':'AMZN MELI PDD','综合零售':'TGT COST WMT ROST','专业零售':'ORLY HD CPRT',
  '饮料':'KO PEP CCEP KDP MNST','餐饮食品':'MCD SBUX MDLZ','创新药':'ALNY AMGN MRNA VRTX REGN GILD LLY','医疗服务与器械':'GEHC IDXX DXCM ISRG UNH',
  '公用事业':'AEP CEG EXC XEL','油气':'XOM BKR FANG CVX','航空航天':'HONA SPCX RKLB GE','工业服务':'AXON CTAS FAST FER LIN HON','重型机械':'CAT DE',
  '汽车':'TSLA GM F PCAR','机器人':'FIG BOT ABB','货运':'CSX FDX UPS ODFL','出行住宿':'BKNG MAR ABNB','配送':'DASH UBER','银行':'JPM BAC GS','支付':'MA V AXP PYPL tip'
 };
 const niche=Object.fromEntries(Object.entries(niches).flatMap(([key,s])=>s.split(' ').map(id=>[id,key])));
 Object.assign(niche,{cur:'开发工具',TRI:'企业信息',INTU:'财税管理'});
 function market(c){return niche[c.id]||sectors[c.group][0]}
 function redistribute(list,fraction){
  const pool=sum(list,q=>q.basic*q.contest),weights=sum(list,q=>q.weight);
  for(const q of list)q.gain+=fraction*(pool*q.weight/weights-q.basic*q.contest)
 }
 // Multinomial choice over normalized task costs. Provider share is a
 // counterfactual consumer choice, not an observed market statistic.
 function routes(c,x,seat,record){
  const friction=(record+c.data+c.domain)/300;
  const price=.59+.48*seat/100-.19*c.agent/100;
  const agent=.09+.8*x.cost+1.7*(1-x.ai)+.64*friction+.46*x.reg-.32*c.risk/100;
  const own=.14+.55*x.build/100+.57*(1-x.local)+.77*friction+.15*x.reg-.23*c.risk/100;
  const odds=[Math.exp(-3.7*price),x.adopt*Math.exp(-3.7*agent),x.adopt*x.local*Math.exp(-3.7*own)];
  return odds.map(v=>v/sum(odds))
 }


 const catalogOrder={
 云服务:'ms GOOGL AMZN ORCL IBM CRWV',模型调用:'OAI ANT XAI DS MSTL',加速芯片:'NVDA AMD AVGO INTC',电力:'CEG EXC AEP XEL',网络设备:'CSCO LITE',晶圆代工:'TSM INTC',芯片设计:'SNPS CDNS',制造设备:'ASML AMAT KLAC TER',自动化设备:'ABB BOT FIG',物流:'UPS FDX CSX ODFL',广告:'GOOGL META APP',支付:'V MA PYPL',工业软件:'SAP ADSK PLTR',车队设备:'TSLA PCAR GM F',卫星通信:'SPCX TMUS',发射服务:'SPCX RKLB',航空组件:'HONA GE',工程协作:'cur ms',企业检索:'gl ms',流程自动化:'PATH now si',客户管理:'sf ic HUBS',安全防护:'CRWD ZS PANW FTNT',薪酬管理:'wd adp PAYX',创意设计:'ad ADSK',财务管理:'INTU tip SAP'
 };
 const chains={saas:'云服务 模型调用 安全防护',model:'云服务 加速芯片 电力',cloud:'加速芯片 电力 网络设备',chips:'晶圆代工 芯片设计 制造设备',devices:'加速芯片 自动化设备 物流',internet:'加速芯片 云服务 安全防护',retail:'物流 广告 支付',food:'物流 广告 支付',health:'云服务 安全防护 流程自动化',energy:'工业软件 自动化设备 安全防护',industrial:'加速芯片 工业软件 物流',mobility:'加速芯片 自动化设备 工业软件',transit:'车队设备 云服务 支付',finance:'云服务 安全防护 流程自动化',security:'云服务 模型调用 网络设备'};
 const extras={TSLA:'卫星通信',SPCX:'航空组件',META:'卫星通信 工程协作',GOOGL:'发射服务 电力',AMZN:'发射服务 加速芯片',ms:'模型调用 企业检索',NVDA:'云服务',UPS:'卫星通信',F:'卫星通信',OAI:'工程协作',ANT:'工程协作',sf:'企业检索'};
 const shared=['工程协作','企业检索','流程自动化','客户管理','薪酬管理','创意设计','财务管理'];
 const hashOrder=s=>{let h=17;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;return h};
 function contracts(w){
  const live=w.companies.filter(c=>!c.dead&&c.rev>0),map=new Map(live.map(c=>[c.id,c])),rows=[],totals=new Map(live.map(c=>[c.id,{sold:0,bought:0}]));
  for(const b of live){
   const mix=new Set([...(chains[b.group]+' '+(extras[b.id]||'')).trim().split(' '),shared[hashOrder(b.id)%shared.length]]);
   let i=0;
   for(let product of mix){
    const ai=['加速芯片','云服务','模型调用','工程协作'].includes(product);
    const budget=b.rev*([.026,.015,.008][i++]||.004)*(b.group==='model'?3:1)*(ai?(.72+w.adopt*.85)*(1-.34*w.local)*(b.strategy==='agent'?1.3:1):product==='自动化设备'?.6+w.physical:.95);
    const bids=catalogOrder[product].split(' ').map(k=>map.get(k)).filter(c=>c&&c!==b).map(c=>({c,s:(.6+hashOrder(b.id+c.id+product)%991/750)*(.5+c.health/150+c.agent*(ai?.008:.002)+c.domain*.003)*(c.ally===b.id?1.45:1)*(.6+(c.rev/100)**.21)/Math.max(.1,c.priceIndex/100)**.65})).sort((a,b)=>b.s-a.s).slice(0,2);
    for(const {c,s} of bids){
     const amount=budget*s/sum(bids,x=>x.s);totals.get(c.id).sold+=amount;
     rows.push({buyer:b.id,seller:c.id,amount,product})
    }
   }
  }
  for(let r of rows){r.amount*=Math.min(1,.36*map.get(r.seller).rev/totals.get(r.seller).sold);totals.get(r.buyer).bought+=r.amount}
  for(const c of live){let t=totals.get(c.id);t.sold=Math.min(t.sold,.36*c.rev)}
  return {rows,totals}
 }
 function rivals(w,c){
  const list=w.companies.filter(x=>x.group===c.group&&(!x.dead||x.exit===w.year)),same=x=>market(c)===market(x);
  const weights=arr=>sum(arr,x=>x.bid?.[2]||0),all=weights(list),n=weights(list.filter(same));
  return list.filter(x=>x.id!==c.id).map(x=>{
   let gain=null;
   if(c.bid&&x.bid&&all){
    const [a,b,s]=c.bid,[d,e,t]=x.bid;
    gain=c.bid11&&x.bid11
     ?.16*(d*e*c.bid11[0]-a*b*x.bid11[0])+(same(x)?.84*(d*e*c.bid11[1]-a*b*x.bid11[1]):0)
     :(d*e*s-a*b*t)*(.16/all+(same(x)&&n?.84/n:0))
   }
   return {id:x.id,same:same(x),gain}
  }).sort((a,b)=>Math.abs(b.gain)-Math.abs(a.gain)||+b.same-+a.same)
 }


  // Costs are points of the settlement year's revenue, just like strategy investment.
 const research6=[
  {cost:2,stat:'agent',gain:8},{cost:3,stat:'seat',gain:-16,requires:0},
  {cost:2,stat:'record',gain:9},{cost:3,stat:'local',gain:16,requires:2},
  {cost:2,stat:'data',gain:10},{cost:3,stat:'risk',gain:-18,requires:4}
 ];
 function agenda(w,id){
  const firm=w.companies.find(c=>c.id===id&&!c.dead);
  if(!firm||w.year>=end)throw Error('Inactive');
  const peer=rivals(w,firm).map(r=>w.companies.find(c=>c.id===r.id)).find(c=>!c.dead&&c.domain>3);
  const order=contracts(w).rows.filter(o=>o.seller===id).sort((a,b)=>b.amount-a.amount)[0];
  const issue=w.ban||w.unrest>=15?'labor':order&&w.year%2===0?'client':'privacy';
  const limit=Math.min(6,Math.floor(2+Math.max(0,firm.cash/firm.rev)*12));
  return {peer,order,issue,limit}
 }
 function govern(w,id,plan){
  const {peer,issue,limit,order}=agenda(w,id);
  const {tech,hire,respond,strategy}=plan,copy=structuredClone(w),get=k=>copy.companies.find(c=>c.id===k),c=get(id);
  const owned=c.tech6||[],node=research6[tech];
  if(!Number.isInteger(tech)||tech< -1||tech>=research6.length||owned.includes(tech)||node?.requires!=null&&!owned.includes(node.requires)||typeof hire!=='boolean'||hire&&!peer||typeof respond!=='boolean'||!Object.hasOwn(strategies,strategy))throw Error('Invalid decision');
  const cost=(node?.cost||0)+(hire?2:0)+(respond?2:0);
  if(cost>limit)throw Error('Budget');
  c.strategy=strategy;
  if(node){c.tech6=[...owned,tech];c[node.stat]=clamp(c[node.stat]+node.gain)}
  if(hire){const rival=get(peer.id);rival.domain-=3;c.domain=clamp(c.domain+6);c.agent=clamp(c.agent+3)}
  if(respond&&issue==='labor'){c.domain=clamp(c.domain+5);c.health=clamp(c.health+4)}
  if(respond&&issue==='privacy'){c.record=clamp(c.record+5);c.local=clamp(c.local+5)}
  const bonus=!respond?0:issue==='client'?Math.min(.32,order.amount/c.rev*2.5):issue==='labor'?.18:.10;
  const v=step(copy,null,{id,cost,bonus});
  const prev=w.office6,renew=!prev||prev.id!==id||w.year>=prev.until;
  v.office6=renew?{id,from:w.year,until:Math.min(end,w.year+5),base:c.rev}:prev;
  const control=step(w).companies.find(x=>x.id===id);
  v.turn6={baseline:control.rev,margin:control.margin,id,tech,hire,issue,respond,cost,strategy,peer:peer?.id,client:order?.buyer};
  v.events.unshift(['董事会',c.name+' · '+strategies[strategy][0]+' · 专项支出占营收 '+cost+'%'+(hire?' · 从 '+peer.name+' 招聘团队':'')]);
  return v
 }


 // A one-time launch expense buys a competitive advantage, never a fixed result.
 const moves8=['efficiency','agent','moat','local','price','balanced'];
 const channels8=['scale','trust','distribution','research'];
 function plan8(x){
  if(!x||!moves8.includes(x.move)||!channels8.includes(x.channel)||![2,4,6].includes(x.cost)||
    typeof x.name!=='string'||!x.name.trim()||x.name.length>55||typeof x.reason!=='string'||x.reason.length>260) throw Error('Invalid strategy');
  return {name:x.name.trim(),reason:x.reason,move:x.move,channel:x.channel,cost:x.cost}
 }
 function ideas8(raw){
  const a=JSON.parse(raw.trim().replace(/^```(?:json)?\s*|\s*```$/gi,''));
  if(!Array.isArray(a)||!a.length||a.length>3)throw Error('Expected 1–3 strategies');
  return a.map(plan8)
 }
 const events8={
  robotics:{title:'Robotics breakthrough',robot:20,ai:0,reg:0,trust:5,demand:0},
  slowdown:{title:'Demand shock',demand:-7,robot:0,ai:0,reg:0,trust:-5},
  mandate:{title:'AI oversight order',reg:30,trust:-15,demand:0,robot:0,ai:0}
 };
  // Each rate applies to last year's revenue. Scaling it back to the opening
 // revenue makes the annual terms additive even after M&A and compounding.
 // V10. Engine money is $100M. The operating ledger uses USD millions.
 const options10={fsd:[0,8,2],cities:[0,6,2],robot:[0,5000,500],delay:[0,60,12],paid:[0,100,60],overlap:[0,100,60]};
 const defaults10=Object.fromEntries(Object.entries(options10).map(([k,v])=>[k,v[2]]));
 function config10(raw={}){
  if(!raw||Array.isArray(raw)||typeof raw!=='object')throw Error('Expected business assumptions');
  for(const [k,v] of Object.entries(raw)){
   const range=options10[k];
   if(!Object.hasOwn(options10,k)||!Number.isInteger(v)||v<range[0]||v>range[1])throw Error('Invalid business assumption '+k)
  }
  return {...defaults10,...raw}
 }
 // V12. All line parameters are scenario assumptions, not reported segment data.
 // Shares cover existing operations only. New ventures have their own ledger.
 const drivers12=['fleet','mobility','energy','services','accelerators','wafers','tools','cloud','tokens','subscriptions','ads','seats','devices','commerce'];
 const originalLines12={
  TSLA:[['Vehicles','fleet',68,4,-12,14,15],['Storage','energy',12,13,24,19,35],['Service','services',9,6,8,12,20]],
  UBER:[['Trips','mobility',52,7,4,22,20],['Delivery','commerce',30,8,6,10,22]],
  NVDA:[['Compute','accelerators',75,9,55,46,28,'TSM',22],['Graphics','devices',12,3,6,30,16,'TSM',18]],
  AMD:[['Data center','accelerators',48,11,64,28,38,'TSM',31],['Client','devices',38,4,18,21,24,'TSM',25]],
  TSM:[['Fabrication','wafers',81,4,10,38,16,'ASML',12]],
  ASML:[['Lithography','tools',72,3,8,31,11],['Installed base','services',24,5,4,26,12]],
  ms:[['Azure','cloud',34,10,34,32,26,'NVDA',16],['Workplace','seats',28,5,16,42,18]],
  AMZN:[['AWS','cloud',18,11,31,32,26,'NVDA',14],['Stores','commerce',62,5,6,6,14]],
  GOOGL:[['Search','ads',59,5,-15,36,17],['Cloud','cloud',15,12,39,21,30,'AMD',9]],
  META:[['Ad impressions','ads',92,7,24,39,19,'NVDA',12]],
  OAI:[['API','tokens',45,18,65,25,65,'ms',44],['Plus','subscriptions',48,14,46,36,47,'ms',25]],
  ANT:[['API','tokens',72,20,76,22,78,'AMZN',42],['Claude','subscriptions',20,18,48,30,51,'GOOGL',20]],
  sf:[['CRM','seats',77,6,13,27,17],['Automation','subscriptions',11,10,25,21,25,'AMZN',9]],
  PATH:[['Robotic process automation','seats',76,4,8,24,14],['Support','services',14,1,-20,11,12]],
  ad:[['Creative','seats',65,4,19,36,16],['Document','subscriptions',21,6,14,32,22,'ms',7]],
  AAPL:[['Hardware','devices',72,3,6,28,13,'TSM',9],['Services','subscriptions',23,9,8,43,18]],
  SHOP:[['Payments','commerce',67,12,14,10,30],['Storefront','subscriptions',25,8,12,28,22,'GOOGL',8]]
 };
 const lines12={...originalLines12,
  PATH:[['Process automation','seats',60,4,8,24,20],['Cloud automation','subscriptions',20,10,28,23,28],['Support','services',10,1,-20,11,12]],
  F:[['Vehicles','fleet',78,3,-8,8,10],['Commercial services','services',11,6,8,14,15]],
  SPCX:[['Satellite connectivity','subscriptions',58,12,10,21,32],['Launch services','services',32,8,6,15,24]],
  RKLB:[['Space systems','devices',65,12,14,12,32],['Launch services','services',25,10,8,8,26]],
  now:[['Workflow subscriptions','seats',60,6,12,32,22],['Platform usage','subscriptions',26,11,25,28,30],['Professional services','services',4,2,-12,9,12]]
 };
 function template12(id,book=lines12){
  return {source:'Scenario D',lines:(Object.hasOwn(book,id)?book[id]:[['Core','services',60,4,10,15,20]]).map(
   ([name,driver,share,growth,ai,margin,capacity,supplier='',spend=0])=>({name,driver,share,growth,ai,margin,capacity,supplier,spend}))}
 }
 // Anchor the default weighted growth assumption to the frozen solo
 // forecast. Do not re-center on user edits or on outcomes after the fork.
 function anchor12(id,trendPct,book=lines12){
  if(!Object.hasOwn(book,id)||!Number.isFinite(trendPct))return 0;
  const {lines}=template12(id,book);
  return trendPct-sum(lines,r=>r.share*r.growth)/sum(lines,r=>r.share)
 }
 function trend12(c,years){
  if(!c.lag||!years)return null;
  let lag=c.lag;
  for(let i=0;i<years;i++)lag=[lag[0]*(1+calibrated(latest,lag)/100),...lag.slice(0,2)];
  return 100*((lag[0]/c.lag[0])**(1/years)-1)
 }
 const bounds12={share:[.1,100],growth:[-45,65],ai:[-100,100],margin:[-50,85],capacity:[0,120],spend:[0,80]};
 function validate12(id,raw,companies){
  const has=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
  const text=(s,n)=>typeof s==='string'&&s.trim()&&s.length<=n&&!/[<>\x00-\x1f]/.test(s);
  const known=k=>companies.some(c=>c.id===k);
  if(!known(id)||!has(raw,['lines','source'])||!text(raw.source,180)||!Array.isArray(raw.lines)||!raw.lines.length||raw.lines.length>6)throw Error('Expected a source and 1–6 business lines');
  const names=new Set();
  const lines=raw.lines.map(r=>{
   if(!has(r,['name','driver','supplier',...Object.keys(bounds12)])||!text(r.name,45)||names.has(r.name.trim())||!drivers12.includes(r.driver))throw Error('Invalid line name, fields or driver');
   names.add(r.name.trim());
   for(const [key,[min,max]] of Object.entries(bounds12))if(!Number.isFinite(r[key])||r[key]<min||r[key]>max)throw Error(key+' · '+min+'–'+max);
   if(r.supplier!==''&&(!known(r.supplier)||r.supplier===id)||!!r.supplier!==!!r.spend||r.spend+r.margin>100)throw Error('Check supplier, spend and margin');
   return {...r,name:r.name.trim()}
  });
  if(sum(lines,r=>r.share)>100+1e-8)throw Error('Total share exceeds 100%');
  return {source:raw.source.trim(),lines}
 }
 function scenario12(w,models={},revision=3){
  if(!models||typeof models!=='object'||Array.isArray(models)||Object.keys(models).length>500)throw Error('Invalid scenario models');
  return {...w,revision12:revision,models12:Object.fromEntries(Object.entries(models).map(([id,p])=>[id,validate12(id,p,w.companies)]))}
 }

 // Potential monthly trips. Outside demand includes trips not taken.
 function rides12(demand,limit,uber,other,taxi,fee=5,discount=0,elasticity=.223,fare=16){
  const u=uber*Math.exp(elasticity*discount),rest=u+other+3;
  const robo=Math.min(limit,demand*taxi/(rest+taxi));
  const remaining=demand-robo,platform=remaining*u/rest,peers=remaining*other/rest;
  const receipts=(platform+peers)*15,net=platform*(fee-discount);
  return {robo,platform,peers,outside:remaining*3/rest,net,receipts,
   spend:net+peers*fee+receipts+robo*fare}
 }
 function transport12(old,p,x,cities,limit,last,month){
  const active=id=>old.has(id)&&!old.get(id).dead;
  const demand=cities*1e6;
  // Price-sensitive plans target more elastic rider cohorts.
  const elasticity=old.get('UBER')?.strategy==='price'?.46:.223;
  const uber=active('UBER')?p.overlap/15:0,other=(100-p.overlap)*.075;
  const taxi=2*x.trust*(.6+x.ai*.6);
  const base=rides12(demand,0,uber,other,0);
  // Choose a quarterly response using prior observations, never future draws.
  let discount=last?.discount||0;
  if((month-1)%3===0){
   const forecast=d=>rides12(last?.demand||0,last?.limit||0,uber,other,last?.taxi||0,5,d,elasticity);
   const promo=forecast(1),hold=forecast(0);
   const budget=Math.max(0,(old.get('UBER')?.cash||0)*1e8*.02);
   discount=last?.pressure>=2&&promo.net>hold.net&&promo.platform*3<=budget?1:0
  }
  if(!limit||!uber)discount=0;
  const actual=rides12(demand,limit,uber,other,taxi,5,discount,elasticity);
  const pressure=actual.platform<base.platform*.98?(last?.pressure||0)+1:0;
  const driverM=(actual.receipts-base.receipts)*2/3/1e6;
  const spendM=(actual.spend-base.spend)/1e6;
  // No same-month recycling. Only the covered households enter this channel.
  const retailM=((last?.driverM||0)*.8-(last?.spendM||0)*.6)*.3;
  return {month,demand,limit,taxi,discount,pressure,base,actual,driverM,spendM,retailM,
   uberM:(actual.net-base.net)/1e6,driverHours:(actual.receipts-base.receipts)/15*.5}
 }

 // Monthly volume and price indices for a fixed slice of opening revenue.
 // Supplier orders use the CHANGE from the opening contract, delivered next
 // month. Orders never feed another procurement round within the same tick.
 function economy12(w,x,old,op){
  const state=w.economy12, firms={},months=[],models=new Map();
  const live=id=>old.has(id)&&!old.get(id).dead;
  const book=w.legacy12?originalLines12:lines12;
  const ids=Array.from(new Set([...Object.keys(book),...Object.keys(w.models12)])).filter(live).sort();
  let orders=state?.pending||[];
  for(const id of ids){
   const c=old.get(id),model=w.models12[id]||template12(id,book);
   models.set(id,model);
   const lines=model.lines.map((r,i)=>{
    const prev=state?.firms[id]?.lines[i];
    const openingM=prev?.openingM??c.rev*r.share;
    return {name:r.name,driver:r.driver,openingM,volume:prev?.volume??1,price:prev?.price??1,
     capacity:prev?.capacity??1,revenueM:0,profitM:0,lostM:0}
   });
   const anchor=state?.firms[id]?.anchor??anchor12(id,trend12(c,end-w.year),book);
   firms[id]={lines,anchor,source:model.source,share:sum(model.lines,r=>r.share),supplyM:0,consumerM:0}
  }
  // Convert annual usage into compute units separately from the API price.
  // A 50% efficiency gain with 60% more tasks means 80% as much compute.
  const month0=(w.year-start)*12;
  for(let t=1;t<=12;t++){
   const pending=[],delivered=[],incoming=new Map();
   // Split the available monthly order envelope proportionally, independently
   // of company traversal order. Residual demand goes to outside suppliers.
   const requested=new Map();
   for(const r of orders)if(live(r.buyer)&&live(r.supplier)){
    requested.set(r.supplier,(requested.get(r.supplier)||0)+Math.abs(r.deltaM))
   }
   const consumerM=(op?.months[t-1]?.market?.retailM||0);
   for(const [id,weight] of [['AMZN',.2],['WMT',.25],['SHOP',.02]]){
    if(!live(id))continue;
    const seller=firms[id]??={lines:[],share:0,source:'Retail',consumerM:0,supplyM:0};
    seller.consumerM+=consumerM*weight;
    incoming.set(id,consumerM*weight)
   }
   for(const order of orders){
    if(!live(order.supplier)||!live(order.buyer))continue;
    const seller=firms[order.supplier]??={lines:[],share:0,source:'Supplier',consumerM:0,supplyM:0};
    const budget=old.get(order.supplier).rev*100*.10/12;
    const factor=Math.min(1,budget/Math.max(1e-12,requested.get(order.supplier)));
    const deltaM=order.deltaM*factor;
    seller.supplyM+=deltaM;
    incoming.set(order.supplier,(incoming.get(order.supplier)||0)+deltaM);
    delivered.push({...order,deltaM,externalM:order.deltaM-deltaM})
   }
   for(const id of ids){
    const firm=firms[id],c=old.get(id),model=models.get(id);
    const adopt=x.adopt-w.adopt,efficiency=1-x.cost/w.cost,skill=c.agent/100;
    for(const [i,r] of model.lines.entries()){
     const l=firm.lines[i],supplier=r.supplier;
     // Replace the year-one trend, never stack it on the original anchor.
     const offset=c.filing12&&w.year===start?anchor12(id,filings12.signals[c.filing12].growth):firm.anchor;
     let demand=(r.growth+offset)/100+adopt*r.ai/100,price=0;
     switch(r.driver){
      case 'fleet': demand+=.18*x.db-.08*adopt;price=-.03*efficiency;break;
      case 'mobility': demand+=.25*(x.buy/w.buy-1);break;
      case 'energy': demand+=.35*x.dw;break;
      case 'accelerators': demand+=.65*x.dw+.3*adopt;price=-.1*efficiency;break;
      case 'wafers': demand+=.28*x.dw;break;
      case 'tools': demand+=.2*(state?.computeGrowth||0);break;
      case 'cloud': demand+=.4*adopt+.35*efficiency;price=-.25*efficiency;break;
      case 'tokens': demand+=.5*adopt+.9*efficiency;price=-.62*efficiency;break;
      case 'subscriptions': demand+=skill*adopt*.3;break;
      case 'ads': demand+=.25*skill*adopt+.35*(x.buy/w.buy-1);break;
      case 'seats': demand-=adopt*c.seat/100;price=.06*skill*adopt;break;
      case 'devices': demand+=.16*adopt+.6*(x.buy/w.buy-1);break;
      case 'commerce': demand+=.8*(x.buy/w.buy-1);break;
      case 'services': demand+=.2*(x.buy/w.buy-1);break;
     }
     const capacity=r.capacity/100*(supplier&&!live(supplier)?0:1);
     l.capacity*=Math.pow(1+capacity,1/12);
     const wanted=l.volume*Math.pow(Math.max(.1,1+demand),1/12);
     l.volume=Math.min(wanted,l.capacity);
     l.price*=Math.pow(1+price,1/12);
     const sales=l.openingM*l.volume*l.price/12;
     l.revenueM+=sales;
     l.lostM+=(wanted-l.volume)*l.openingM*l.price/12;
     l.profitM+=sales*r.margin/100;
     if(supplier&&live(supplier)){
      // Incoming orders are already in the seller ledger. Only their
      // input cost propagates. Each hop absorbs at least 20% of the change.
      const pass=(incoming.get(id)||0)*r.share/100;
      const usage=r.driver==='tokens'?l.openingM*l.volume/12*(x.cost/(state?.openingCost||w.cost))**.35:sales;
      const deltaM=(Math.max(0,usage+pass)-l.openingM/12)*r.spend/100;
      pending.push({buyer:id,supplier,line:i,deltaM,month:month0+t+1})
     }
    }
   }
   months.push({month:month0+t,delivered,consumerM});
   orders=pending
  }
  for(const [id,f] of Object.entries(firms)){
   const prev=state?.firms[id];
   f.salesM=sum(f.lines,l=>l.revenueM);
   f.profitM=sum(f.lines,l=>l.profitM);
   f.previousM=prev?.salesM??sum(f.lines,l=>l.openingM);
   f.supplyDeltaM=f.supplyM-(prev?.supplyM||0);
   f.consumerDeltaM=f.consumerM-(prev?.consumerM||0)
  }
  return {firms,months,pending:orders,computeGrowth:x.dw,openingCost:state?.openingCost||w.cost}
 }

 function operations10(w,x,old){
  let market= w.models12 ? w.sim10.prior?.market : undefined;
  const {config:p,age,prior}=w.sim10,months=[],annual={},previous=prior?.annual||{};
  const tesla=old.get('TSLA'),active=tesla&&!tesla.dead;
  const stop=w.ban&&w.target==='blue',capacity=stop?0:(x.strike?.65:1);
  const opening=1740000*p.paid/100;
  let subs=prior?.subs??opening,permits=prior?.permits||0,fleet=prior?.fleet||0;
  for(let t=1;t<=12;t++){
   const month=age*12+t;
   const add=active?subs*p.fsd/100*(.5+x.trust)*Math.max(0,1-subs/12000000):0;
   subs=Math.min(12000000,subs+add);
   const before=Math.floor(permits);
   if(active)permits+=p.cities*capacity*(1-x.reg)*(.55+x.ai*.6);
   const cities=Math.floor(permits);
   const added=active?Math.floor(Math.min(cities*1250-fleet,capacity*(cities*45+150*p.cities))):0;
   fleet+=added;
   const limit=active?fleet*30*13*x.trust*(x.boycott?.72:1):0;
   if(w.models12)market=transport12(old,p,x,cities,limit,market,month);
   const rides=market?market.actual.robo:limit;
   const units=active&&month>p.delay?Math.floor(p.robot*capacity*(.4+x.robot)*Math.min(20,1.075**(month-p.delay-1))):0;
   const fsd=(subs-opening)*99/1e6,fares=rides*16/1e6,optimus=units*.025;
   const flows={};
   function book(id,name,value){
    if(!old.has(id)||old.get(id).dead||!active)return;
    (flows[id]??={})[name]=value;
    const ledger=annual[id]??={};ledger[name]=(ledger[name]||0)+value
   }
   book('TSLA','FSD 订阅',fsd);
   book('TSLA','无人出租车',fares);
   book('TSLA','机器人销售',optimus);
   book('UBER','出行分流',market?market.uberM:-fares*p.overlap/100*.25);
   // One foregone vehicle purchase per 25k rides across three OEMs.
   for(const [id,share] of [['F',.4],['GM',.4],['TSLA',.2]])book(id,'购车替代',-rides/25000*.035*share);
   for(const id of ['ABB','FIG','BOT']){
    const cap=(old.get(id)?.rev||0)*100*.15;
    const lost=-(annual[id]?.['机器人竞争']||0);
    book(id,'机器人竞争',-Math.min(optimus*.05,Math.max(0,cap-lost)))
   }
   const operating=active?fsd*.75+fares*.22+optimus*.18-added*.035-units*.005-(p.robot&&month<=p.delay?15:0):0;
   months.push({...(market?{market}:{}),month,subs:Math.round(subs),cities,newCities:cities-before,fleet,rides:Math.round(rides),units,flows,operating,orders:{}})
  }
  return {...(market?{market}:{}),subs,permits,fleet,months,annual,previous,operating:sum(months,m=>m.operating)}
 }
 function renew10(list,w,op){
  // Twelve distinct cohorts renew. Winners retain a modest next-month advantage.
  const loyalty=new Map();
  for(const month of op.months){
   const bids=list.map(q=>{
    const id=q.candidate.id;
    const signal=.1*noise(w,'renew'+month.month+id)+(loyalty.get(id)||0);
    return {...q,gain:0,basic:q.basic/12,weight:q.weight*Math.exp(signal)}
   });
   distributeBudget(bids);
   // Annual pairwise transfers use the mean monthly share of each bid pool.
   const total=sum(bids,b=>b.weight),segments=new Map();
   for(const b of bids){
    const k=market(b.candidate);
    segments.set(k,(segments.get(k)||0)+b.weight)
   }
   for(const b of bids){
    const c=b.candidate;
    if(month.month%12===1)c.bid11=[0,0];
    c.bid11[0]+=b.weight/total/12;
    c.bid11[1]+=b.weight/segments.get(market(c))/12
   }
   bids.forEach((b,i)=>{
    const id=b.candidate.id;
    list[i].gain+=b.gain;
    loyalty.set(id,clamp(.2*b.gain/b.basic,-.05,.05));
    month.orders[id]=100*b.gain
   })
  }
 }
 function apply10(c,prev,op){
  const ledger=op.annual[c.id];
  if(!ledger)return 0;
  const before=c.rev;
  for(const [k,v] of Object.entries(ledger)){
   const change=(v-(op.previous[c.id]?.[k]||0))/100;
   const booked=Math.max(-.15*before,change);
   c.rev+=booked;c.parts[k]=booked*100/prev.rev
  }
  return c.rev-before
 }


 function explain9(rows,j){
  const start=rows[0],totals=new Map(),last=new Map(),gaps=[0];
  function add(map,key,i,v){
   if(!map.has(key))map.set(key,[0,0]);
   map.get(key)[i]+=v
  }
  for(let t=1;t<=j;t++){
   const pair=rows[t];
   gaps.push(100*(pair[0].rev/start[0].rev-pair[1].rev/start[1].rev));
   pair.forEach((c,i)=>{
    const scale=rows[t-1][i].rev/start[i].rev;
    for(const [key,value] of Object.entries(c.parts)){
     add(totals,key,i,value*scale);
     if(t===j)add(last,key,i,value*scale)
    }
   })
  }
  const ordered=map=>[...map].map(([key,[left,right]])=>({key,left,right,delta:left-right})).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
  const gap=gaps[j],change=gap-(gaps[j-1]||0);
  let swing=1,crossover=0;
  for(let t=1;t<=j;t++){
   if(Math.abs(gaps[t]-gaps[t-1])>Math.abs(gaps[swing]-gaps[swing-1]))swing=t;
   if(t>1&&gaps[t]*gaps[t-1]<0)crossover=t
  }
  return {gap,change,totals:ordered(totals),last:ordered(last),gaps,turn:crossover||swing,crossover}
 }

 // Link challenges replay standard worlds. Edited rosters travel in a file.
 function challenge9(w,ids,plans,preset,side,business=null){
  if(![0,1].includes(side))throw Error('side');
  const plain=w.fund11?world11(revised12(w)?baseLevels12(w.fund11.levels):w.fund11.levels):initial();
  if(w.fund11)plain.fund11.tesla=w.fund11.tesla;
  const canonical=run(plain,w.year-start).at(-1);
  canonical.seed=w.seed;canonical.p=w.p;
  const {models12,legacy12,revision12,...starting}=w;
  if(revised12(w)&&w.fund11)canonical.fund11.levels=w.fund11.levels;
  const custom=JSON.stringify(canonical)!==JSON.stringify(starting);
  return {...(w.fund11?{...(models12?{v:12,models12,revision:legacy12?1:revision12||2}:{v:11}),portfolio:w.fund11.levels,tesla:w.fund11.tesla,business:config10(business||w.fund11.tesla)}:business?{v:10,business:config10(business)}:{v:9}),year:w.year,seed:w.seed,p:w.p,ids,side,preset,plans:ids.map((_,i)=>{
   const a=plans[i];return a?plan8({...a,name:'Match plan',reason:''}):null
  }),...(custom?{snapshot:starting}:{})}
 }
 function read9(x,check){
  if(!x||![9,10,11,12].includes(x.v)||![0,1].includes(x.side)||!Number.isInteger(x.year)||x.year<start||x.year>=end||
    !Array.isArray(x.ids)||x.ids.length!==2||!Array.isArray(x.plans)||x.plans.length!==2||
    !Number.isInteger(x.seed)||x.seed<0||x.seed>999999||typeof x.preset!=='string'||
    !x.p||Object.keys(x.p).length!==Object.keys(params).length||
    !Object.keys(params).every(k=>Number.isFinite(x.p[k])&&x.p[k]>=0&&x.p[k]<=(k==='cost'?80:100)))throw Error('Match data');
  const startWorld=x.v>=11?world11(x.v===12&&[2,3].includes(x.revision)?baseLevels12(x.portfolio):x.portfolio):initial();
  if(x.v>=11)startWorld.fund11.tesla=config10(x.tesla);
  let w=x.snapshot||run(startWorld,x.year-start).at(-1);
  if(x.snapshot&&(w.sim10||Object.hasOwn(w,'models12')||Object.hasOwn(w,'economy12')||!!w.fund11!==(x.v>=11)||!valid11(w)||!check||!check(w)||w.year!==x.year))throw Error('World');
  if(x.v===12){
   if(![undefined,1,2,3].includes(x.revision))throw Error('Unsupported model revision');
   w=scenario12(w,x.models12,x.revision||1);
   if(!x.revision||x.revision===1)w.legacy12=true;else if(!x.snapshot)w.fund11.levels=levels12(x.portfolio)
  }
  w.p=x.p;w.seed=x.seed;
  const plans=x.plans.map(p=>p===null?null:plan8({...p,name:'Match plan',reason:''}));
  const business=x.v>=10?config10(x.business):null;
  const rows=duel(w,x.ids,plans,x.preset,false,business),i=x.side;
  const target=100*(rows.at(-1)[i].rev/rows[0][i].rev-1);
  return {w,business,ids:x.ids,plans,preset:x.preset,side:i,target}
 }


 function duel(w,ids,plans,preset='live',quiet=false,business=null){
  if(w.year>=end)throw Error('Five-year horizon reached');
  if(ids.length!==2||ids[0]===ids[1]||!ids.every(id=>w.companies.some(c=>c.id===id&&!c.dead&&c.rev>0)))throw Error('Select two active companies');
  const copy=structuredClone(opening12(w));
  if(Object.hasOwn(events8,preset))copy.shock={...events8[preset]};
  else if(preset!=='live'){
   if(!Object.hasOwn(presets,preset))throw Error('Unknown scenario');
   copy.p=settings(preset)
  }
  ids.forEach((id,i)=>{
   if(!plans[i])return;
   const c=copy.companies.find(c=>c.id===id),p=plan8(plans[i]);
   c.strategy=p.move;
   c.launch8={channel:p.channel,cost:p.cost,start:w.year+1}
  });
  if(business)copy.sim10={config:config10(business),age:w.fund11?w.year-start:0,prior:w.fund11?.ops};
  const frames=[copy];
  for(let t=0;t<Math.min(5,end-w.year);t++)frames.push(step(frames.at(-1),null,null,quiet));
  const rows=frames.map(v=>ids.map(id=>v.companies.find(c=>c.id===id)));
  if(business)Object.defineProperty(rows,"frames",{value:frames});
  return rows
 }


 function step(w,cut=null,board=null,quiet=false){
  w=opening12(w);
  if(!Number.isInteger(w.year)||w.year<start||w.year>=end)throw Error('Five-year horizon reached');
  const book=contracts(w),cancel=cut?book.rows.find(r=>r.buyer===cut.buyer&&r.seller===cut.seller&&r.product===cut.product):null;

  const year=w.year+1,events=[],live=w.companies.filter(c=>!c.dead),p=w.p;
  const t=technology(w,live,events),x={...t,...society(w,t,live,events)};
  const {reg,adopt,ai,local,physical}=x,force=ai*adopt*(1-.62*x.cost),groups={},old=new Map(w.companies.map(c=>[c.id,c]));
  const mode=w.sim10||(w.fund11?{config:w.fund11.tesla,age:w.year-start,prior:w.fund11.ops}:null);
  const op=mode?operations10({...w,sim10:mode},x,old):null;
  const funds=w.fund11?settle11(w,x,old,op):null;
  const economy=w.models12?economy12(w,x,old,op):null;
  const entrants=live.map(c=>{
   const launch=c.launch8,liveAge=launch?year-launch.start:-1;
   const spend=liveAge===0?launch.cost:0;
   const project=c.project5,age=project?year-project.start:-1;
   if(project&&age===project.lag)c={...c,agent:clamp(c.agent+project.agent),seat:clamp(c.seat+project.seat)};
   const g=c.group,[,knowledge,manual,consumer,liability,baseline,marginBase]=sectors[g];
   const digital=['saas','security'].includes(g),model=g==='model',exposure=digital?1:g==='cloud'?.33:g==='internet'?.23:.05;
   const a=choose(c,x),ally=c.until>=year&&!old.get(c.ally)?.dead&&old.has(c.ally)?c.ally:null;
   const investment=spend+(board?.id===c.id?board.cost:0)+(age===0?project.cost:0)+(({agent:2,price:1.8,local:1.5,moat:1.2,efficiency:1.5})[a]||0);
   const blocked=w.ban>0&&(w.target==='white'?knowledge>.72:manual>.6);
   const deploy=blocked?.12:1;
   const agent=c.agent+(100-c.agent)*unit(.018+.064*ai+(a==='agent'?.19:0)+(ally?.06:0));
   const fit=c.local+(100-c.local)*(.03*local+(a==='local'?.2:0));
   const seat=c.seat*(1-.17*p.price/100*adopt-(a==='price'?.23:0));
   const data=c.data+(100-c.data)*(.006+(a==='moat'?.14:0)),record=c.record+(100-c.record)*(a==='moat'?.11:0);
   const digit=c.digit+(1-c.digit)*deploy*(.21*adopt+.08*agent/100+(a==='efficiency'?.18:0));
   const automation=c.automation+(1-c.automation)*deploy*(knowledge*adopt*agent/100*.19+manual*physical*.23+(a==='efficiency'?.1:0));
   const productivity=unit(.13*(digit-c.digit)+.52*(automation-c.automation)+exposure*.32*(w.build-x.build)/100+(model?.24*(1-x.cost/w.cost):0));
   const costIndex=c.costIndex*(1-productivity);
   const discount=unit(productivity*(.32+.32*p.rivalry/100)+exposure*(1-x.software/w.software)*.53+(model?.08*(1-x.cost/w.cost):0));
   const priceIndex=c.priceIndex*(1-discount);
   const moat=(data*.35+record*.45+c.domain*.20)/100;
   const pressure=clamp((11-c.margin)*.035+Math.max(0,-c.rate)*.012+(55-c.health)*.009,0,1);
   const route=routes(c,x,seat,record);
   const {sold,bought}=book.totals.get(c.id);
   const exposurePair=[sold/c.rev,bought/c.rev];
   const change=i=>100*(exposurePair[i]-(c.exposurePair?.[i]??exposurePair[i]));
   const procurement=clamp(-change(1),-2,2)-(cancel?.buyer===c.id?20*cancel.amount/c.rev:0);
   const parts={
    ...(project&&age>=project.lag?{'项目增长':project.uplift}:{}),
    '客户订单变化':clamp(change(0),-3,3),
    ...(cancel?.seller===c.id?{'订单取消':-100*cancel.amount/c.rev}:{}),
    [c.lag?'历史营收校准':'行业需求']:c.filing12&&w.year===start?filings12.signals[c.filing12].growth:demand(c,latest,year-start-1),
    '市场饱和':-Math.max(0,Math.log2(c.rev/c.base))*2.2,
    '经济周期':x.macro*.65,
    '购买力变化':consumer*((x.buy/w.buy-1)*58+.085*(x.buy-100)),
    '供应链订单':({chips:65*x.dw+19*x.db,cloud:53*x.dw,energy:15*x.dw+9*x.db,industrial:24*x.db,mobility:46*x.db,model:94*x.dw+4*adopt,saas:8*x.dw,security:25*x.dw})[g]||0,
    '降价与销量':-discount*100*(.64-.31*consumer),
    '数字化与自动化':productivity*33+1.4*digit*automation,
    'Agent 商业化':(digital||g==='cloud'?12:2)*force*(agent/100)**2*(1-.33*reg)+exposure*adopt*p.price*.056*(1-seat/100),
    '席位流失':-force*seat*.26,
    '绕过应用与自建':-(route[1]+route[2])*(.37+.63*c.risk/100)*(1-.42*moat)*24*exposure,
    '本地化适配':local*(fit/100-.65)*(model?24:exposure*17),
    '责任与合规':reg*(moat-.65)*liability*13,
    '社会与政策':-(blocked?4+4*exposure:0)-(x.strike?manual*9:0)-(x.boycott?consumer*automation*10:0)-(w.ban&&w.target==='blue'&&builders[c.id]?6:0),
    '合作收益':ally?1.8:0,
    '执行波动':quiet?0:noise(w,c.id)*(c.rev<20?6:3.5)+noise(w,'market'+g)*2.2
   };
   const segment=economy?.firms[c.id];
   if(segment){
    // Replace the covered fraction of generic operating drivers, not a
    // second application of full segment sales on top of historic growth.
    const covered=revised12(w)?segment.share/100:unit(segment.previousM/(100*c.rev));
    // Explicit lines already price AI adoption. Only uncovered business
    // receives the generic AI monetization term.
    if(revised12(w))parts['Agent 商业化']*=1-covered;
    for(const key of ['行业需求','历史营收校准','供应链订单','降价与销量','席位流失','购买力变化','客户订单变化','绕过应用与自建']){
     if(key in parts)parts[key]*=1-covered
    }
    parts['业务线经营']=clamp((segment.salesM-segment.previousM)/c.rev,-100*covered,120);
    parts['上游采购']=clamp(segment.supplyDeltaM/c.rev,-10,10);
    parts['家庭消费']=clamp(segment.consumerDeltaM/c.rev,-5,5)
   }
   let rate=sum(Object.values(parts));if(rate< -80){parts['合同保底']=-80-rate;rate=-80}
   const basic=c.rev*(1+rate/100);
   // Generalized customer cost includes price, task failure, integration and compliance.
   // Finite sector budgets redistribute through the existing choice model.
   const fit8=!launch?0:({scale:.3+.45*manual+.25*physical,trust:.25+.45*reg+.3*liability,
    distribution:.45+.35*consumer+.2*(x.buy/100),research:.25+.45*knowledge+.30*adopt})[launch.channel];
   const maturity=!launch?0:launch.channel==='research'?(liveAge===0?0:1.35):.86**liveAge;
   const edge=launch?.cost ? Math.sqrt(launch.cost/4)*.39*fit8*maturity*(1-.4*pressure):0;
   const utility=edge+(board?.id===c.id?board.bonus:0)+1.9*agent/100*knowledge*adopt+1.2*moat+.75*digit+.9*automation*manual+.7*fit/100*local*knowledge+1.2*liability*reg*record/100-1.4*Math.log(Math.max(.1,priceIndex/100))-.6*pressure+(ally?.1:0);
   const contest=unit((.06+.28*p.rivalry/100)*(.92-.5*moat+.46*force*c.risk/100));
   const attraction=weight(basic,utility);
   const candidate={...c,bid11:undefined,bid:[basic,contest,attraction],exposurePair,procurement,route,ally,decision:a,prev:c.rank,pressure,digit,automation,agent,local:fit,seat,data,record,priceIndex,costIndex,parts};
   const q={candidate,gain:0,basic,contest,weight:attraction,investment,marginBase,discount,productivity};
   (groups[g]??=[]).push(q);
   return candidate
  });
  for(const list of Object.values(groups)){
   const budget=sum(list,q=>q.basic);
   if(op&&(w.models12||mode.age<2))renew10(list,w,op);else distributeBudget(list);
   for(let q of list){
    const c=q.candidate,prev=old.get(c.id),gain=q.gain;
    c.rev=migrate(q);
    const delta=op?apply10(c,prev,op):0;
    const impact=funds?.effects[c.id],change11=apply11(c,prev,impact);
    c.rate=(c.rev/prev.rev-1)*100;c.parts['客户预算迁移']=gain/prev.rev*100;
    c.share=100*c.rev/budget;
    c.margin=clamp(c.procurement+.5*prev.margin+.5*q.marginBase+q.productivity*55-q.discount*64+.36*Math.min(8,c.rate)-q.investment-(x.strike?2:0)-(c.group==='model'?2:0),-55,46);
    const f=economy?.firms[c.id];
    if(f?.salesM){
     const weight=Math.min(f.share/100,f.salesM/(100*c.rev));
     c.margin=clamp(c.margin*(1-weight)+weight*(100*f.profitM/f.salesM-q.investment),-55,46)
    }
    if(op&&c.id==='TSLA'){
     const net=(op.operating-(mode.prior?.operating||0))/100;
     c.margin=clamp((c.margin*(c.rev-delta)+100*net)/c.rev,-55,46)
    }
    if(impact)c.margin=clamp((c.margin*(c.rev-change11)+impact.profit)/c.rev,-55,46);
    c.cash=Math.min(c.rev*.82,prev.cash+c.rev*(c.margin-Math.min(6,q.marginBase*.4))/100);
    c.health=clamp(.68*prev.health+.32*foundation(c)+clamp(c.rate*.28,-12,3)+Math.min(0,c.margin*.32)+Math.min(0,c.cash/c.rev*35));
    c.pressure=unit(.43*c.pressure+.57*unit(.022*(q.marginBase*.67-c.margin)+.011*Math.max(0,-c.rate)+Math.max(0,.23-c.cash/c.rev)+.007*(60-c.health)));
   }
  }
  const transactions=deals(w,year,groups,events,reg,old);
  const companies=rank([...entrants,...w.companies.filter(c=>c.dead).map(c=>({...c,prev:c.rank,rate:0,parts:{}}))]);
  for(let c of entrants)if(c.lag&&!c.dead)c.lag=[c.rev,c.lag[0],c.lag[1]];
  const fund11=funds?{levels:{...w.fund11.levels},ledger:funds.ledger,tesla:mode.config,ops:{...(op.market?{market:op.market}:{}),subs:op.subs,permits:op.permits,fleet:op.fleet,annual:op.annual,operating:op.operating}}:null;
  return {...(w.legacy12?{legacy12:true}:{}),...(economy?{revision12:w.revision12,models12:w.models12,economy12:economy}:{}),...(fund11?{fund11}:{}),...(w.sim10?{sim10:{age:w.sim10.age+1,config:w.sim10.config,prior:op}}:{}),...(w.office6?{office6:w.office6}:{}),edition:w.edition,year,...x,events,transactions,companies,p:{...p},seed:w.seed,applied:{...w.p},appliedSeed:w.seed,appliedShock:w.shock||null}
 }


 function deals(w,year,groups,events,reg,old){
  const tx=[],rivalry=w.p.rivalry/100;
  function retire(c,reason,owner){
   c.exit=year;c.reason=reason;c.owner=owner||'';c.dead=true;c.rev=0;c.health=0;c.share=0;c.cash=0;
   c.parts[reason]=-100-c.rate;c.rate=-100;c.ally=null
  }
  for(let [g,rows] of Object.entries(groups)){
   let list=rows.map(q=>q.candidate),used=new Set();
   const total=sum(list,c=>c.rev);
   for(let c of [...list].sort((a,b)=>b.pressure-a.pressure)){
    if(used.has(c.id))continue;
    let risk=c.pressure,insolvent=c.cash<-.08*c.rev||c.health<=8||c.rev<=.04*c.base;
    if(!insolvent&&risk<.14)continue;
    let peers=list.filter(b=>b!==c&&!used.has(b.id)&&b.health>35&&b.cash>0&&b.rev>=c.rev*.82&&(market(b)===market(c)||insolvent));
    peers.sort((a,b)=>b.cash-a.cash);
    let b=peers.find(b=>b.cash>c.rev*.24&&b.rev<180*c.rev&&(c.rev+b.rev)/total<.98-.39*reg);
    if(b&&prob(w,'deal'+c.id,(insolvent?.68:.46*risk)*(.28+rivalry)*(1-reg*.53))){
     const merger=b.rev/c.rev<2.2&&!insolvent,cost=c.rev*(merger?.085:.23),retained=c.rev*(merger?.94:.84);
     const kind=merger?'合并':'收购';
     b.rev+=retained;b.cash-=cost;b.parts['并表收入']=retained/old.get(b.id).rev*100;b.rate=(b.rev/old.get(b.id).rev-1)*100;
     for(let k of ['agent','data','domain','record','local'])b[k]+=.5*Math.max(0,c[k]-b[k]);
     events.push([kind,b.name+' 与 '+c.name+(merger?' 合并':' 达成收购交易')+'，后者经营压力 '+Math.round(risk*100)+'，由 '+b.name+' 承接 '+Math.round(retained*10)/10+' 亿美元营收。']);
     tx.push({kind,buyer:b.id,seller:c.id,retained,cost});
     retire(c,merger?'并入':'被收购',b.id);used.add(b.id);used.add(c.id);b.ally=null;
    }else if(insolvent){
     events.push(['破产',c.name+' 的现金、营收或生存力跌破退出线，未能获得救助。']);
     tx.push({kind:'破产',seller:c.id});retire(c,'破产');used.add(c.id)
    }
   }
   const avail=list.filter(c=>!c.dead&&!used.has(c.id)&&!c.ally);
   if(avail.length>1&&prob(w,'collab'+g,(.04+rivalry*.23+Math.max(...avail.map(c=>c.pressure))*.41))){
    const sortBy=c=>c.pressure+.4*noise(w,'pair'+c.id);
    avail.sort((a,b)=>sortBy(b)-sortBy(a));
    let a=avail.shift(),match=b=>Math.abs((a.agent-a.record)-(b.agent-b.record))-.6*Math.abs(Math.log(b.rev/a.rev));
    let b=avail.sort((a,b)=>match(b)-match(a))[0];
    a.ally=b.id;b.ally=a.id;a.until=b.until=year+3;
    events.push(['合作',a.name+' 与 '+b.name+' 共建自动化方案，未来三年共享技术并联合获客。']);
    tx.push({kind:'合作',buyer:a.id,seller:b.id});
   }
   const after=sum(list,c=>c.rev);
   for(let c of list){
    c.share=after?c.rev/after*100:0;
    if(c.ally&&!list.some(b=>b.id===c.ally&&b.ally===c.id&&!b.dead))c.ally=null
   }
  }
  return tx
 }
 function run(w,n){w=opening12(w);if(!Number.isInteger(n)||n<0||n>5||w.year+n>end)throw Error('Five-year horizon exceeded');let arr=[w];for(let i=0;i<n;i++)arr.push(step(arr.at(-1)));return arr}
 return {filings12,opening12,comparedTraits12,neutral12,projects12,levels12,rollout12,anchor12,trend12,scenario12,validate12,rides12,template12,drivers12,bounds12,valid11,products11,world11,levels11,config10,options10,defaults10,explain9,challenge9,read9,events8,duel,ideas8,plan8,agenda,govern,research6,contracts,rivals,facts,fx,fit,latest,bWhite,bBlue,backtest,predictAt,metrics,calibrated,market,initial,company,rank,step,run,foundation,settings,traits,params,presets,paths,strategies,seeds,start,end,sectors,enrich,ndx,labs,builders}
})();
if(typeof module!=='undefined')module.exports=Engine;

