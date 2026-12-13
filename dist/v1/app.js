(()=>{

'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)], E=Engine, dialog=$('#dialog');
const icons={
 overview:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 compare:'M4 20V10m5 10V4m6 16V8m5 12V3',log:'M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h3',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 save:'M4 3h12l5 5v13H3V3zm3 0v6h9V3M7 21v-8h10v8',down:'m6 9 6 6 6-6',
 world:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 reset:'M3 5v5h5M4 9a9 9 0 1 1 .5 7',chart:'M3 3v18h18M6 15l5-6 4 3 6-8',plus:'M12 5v14M5 12h14',
 sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zm6 6h4v4h-4zm-6 6h4v4H7z',
 cup:'M7 4h10v6a5 5 0 0 1-10 0zM7 6H3q0 7 5 7m9-7h4q0 7-5 7m-4 2v5m-4 1h8',
 ai:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
 cost:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M15 8h-5a2 2 0 0 0 0 4h4a2 2 0 0 1 0 4H9m3-10v2m0 8v2',
 local:'M3 4h18v13H3zM12 17v4m-4 0h8',reg:'m12 2 8 3v7q0 6-8 10-8-4-8-10V5zM9 12l2 2 4-5',
 trust:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21v-2q0-4 8-4t8 4v2M18 5q5 3 0 6m2 4q3 1 2 5',
 economy:'M3 18 10 11l4 4 7-9m-6 0h6v6',price:'M3 3h9l10 10-9 9L3 12zM9 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
 close:'m5 5 14 14M19 5 5 19',tick:'m4 12 5 5L20 6',info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M12 11v6m0-10v.2',
 next:'m9 5 7 7-7 7',play:'M6 4v16l14-8z',fast:'M2 5v14l10-7zM12 5v14l10-7z',undo:'M9 4 3 10l6 6M3 10h11q7 0 7 9'
};
const ico=(k,n=18)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="${['play','fast'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=v=>Math.abs(v)>0&&Math.abs(v)<.01?v.toPrecision(2):v.toLocaleString('en-US',{maximumFractionDigits:v<10?2:1,minimumFractionDigits:1});
const pct=v=>`${v>0?'+':''}${v.toFixed(1)}%`,tone=v=>v<0?'negative':v>0?'positive':'muted';
const btn=(action,label,icon='',cls='btn',attrs='')=>`<button type="button" class="${cls}" data-act="${action}" ${attrs}>${icon?ico(icon):''}${label}</button>`;
const opt=(o,val)=>Object.entries(o).map(([k,v])=>`<option ${val===k?'selected':''} value="${k}">${esc(v)}</option>`).join('');
const byId=(w,id)=>w.companies.find(c=>c.id===id);
const total=w=>w.companies.reduce((a,c)=>a+c.rev,0);
const key='agentLeague_v1',current=()=>state.history.at(-1);
function fresh(){return {history:[E.initial()],ids:['ms','now','cur','sf','ad'],metric:'index',span:10}}
let state=fresh(),page='home',sort='rev',dir=-1,other='席位危机',compareN=10,testId='',testStrategy='price',plotData,toastTimer;
try{let saved=JSON.parse(localStorage.getItem(key));if(saved?.history?.length)state=saved}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
function toast(msg){clearTimeout(toastTimer);$('#toast').textContent=msg;$('#toast').className='show';toastTimer=setTimeout(()=>$('#toast').className='',3100)}
function scenario(p){return Object.keys(E.presets).find(k=>Object.keys(p).every(x=>p[x]===E.settings(k)[x]))||'自定义情景'}
const presetNotes={'均衡演进':'AI 持续降本，企业逐步接受自动化与新定价。','智能爆发':'高可靠、低成本的 Agent 快速接管工作。','本地优先':'小模型普及，私有部署和端侧能力变得重要。','强监管时代':'数据主权和责任归属要求收紧，采纳放缓。','席位危机':'经济低迷，企业削减席位，厂商定价转型缓慢。'};
const colors=['#51efba','#55a6ff','#b58aff','#ffba62','#ff748b','#6ce2ff','#f590d7','#ddd777'];
const metrics={index:'营收倍数',rev:'营收规模',health:'生存评分',rank:'营收排名'};
function logo(c){
 const marks={
 ms:['#f5f8fb','<path fill="#f25022" d="M1 1h10v10H1z"/><path fill="#7fba00" d="M13 1h10v10H13z"/><path fill="#00a4ef" d="M1 13h10v10H1z"/><path fill="#ffb900" d="M13 13h10v10H13z"/>'],
 sf:['#109fdf','<path fill="white" d="M6 18a5 5 0 0 1-2-9 5 5 0 0 1 9-2 5 5 0 0 1 8 4 4 4 0 0 1-3 7 5 5 0 0 1-6 0 5 5 0 0 1-6 0"/>'],
 ad:['#ed2733','<path fill="#fff" d="M1 21 9 3h6l8 18h-5L12 7 6 21zm8 0 2-5h3l2 5z"/>'],
 adp:['#ee3848','ADP'],wd:['#245ba0','W'],now:['#103933','<path fill="#76dcab" fill-rule="evenodd" d="M2 14a10 10 0 1 1 20 0q0 9-7 5a6 6 0 0 0-6 0q-7 4-7-5M7 14a5 5 0 1 0 10 0 5 5 0 1 0-10 0"/>'],
 cur:['#eceff5','<path fill="#111" d="m12 1 10 6v11l-10 5-10-5V7z"/><path fill="#afb5c0" d="m12 1 10 6-10 5L2 7zm0 11v11l10-5z"/>'],
 ic:['#286ee6','I'],gl:['#3d52ff','G'],tip:['#764cf0','T'],si:['#309287','S']};
 const [bg,m]=marks[c.id]||['#35537a',esc(c.name.slice(0,1))];
 return `<span class="logo" style="--logo:${bg};${c.id==='adp'?'font-size:12px;letter-spacing:-1px':''}">${m.startsWith('<')?`<svg viewBox="0 0 24 24">${m}</svg>`:m}</span>`
}
function title(k,s){return `<h2>${ico(k,21)}${s}</h2>`}
function renderHeader(){
 const w=current(),left=E.end-w.year;
 $('#nav').innerHTML=['home','compare','log'].map((k,i)=>btn('nav:'+k,['模拟总览','情景对比','年度纪事'][i],['overview','compare','log'][i],page===k?'on':'')).join('');
 $('#tools').innerHTML=btn('help','<span class="txt">模型说明</span>','book','','aria-label="模型说明"')+btn('save','<span class="txt">存档</span>','save','btn','aria-label="存档"');
 $('#time').innerHTML=`<div class="row"><div class="year">${w.year}<small>年</small></div>${btn('scenario',scenario(w.p)+ico('down',15),'world','btn scenario')}</div>
 <div class="row">${btn('go:1',left?'推进 1 年':'推演结束','play','btn primary',left?'':'disabled')}${btn('go:5','推进 '+(Math.min(left,5)||5)+' 年','fast','btn',left?'':'disabled')}${w.year>E.start?btn('back','','undo','btn icon','title="回退 1 年" aria-label="回退 1 年"'):''}${btn('reset','','reset','btn icon','title="重新开始" aria-label="重新开始"')}</div>`;
 panorama(w.year);
}
function slider(k,label,v,kind,max=100,icon='',tip=''){
 const suffix=k==='cost'||k==='seat'?'%':'';
 return `<label class="slider" title="${tip}"><div class="label"><span>${icon?ico(icon,17):''}${label}</span><output>${Math.round(v)}${suffix}</output></div><input type="range" data-kind="${kind}" name="${k}" min="0" max="${max}" value="${Math.round(v)}" aria-label="${label}" style="--val:${Math.round(v)*100/max}%"></label>`
}
function controls(){
 return `<section class="panel pad settings" id="world"><div class="head">${title('sliders','世界参数')}${btn('defaults','恢复默认','reset','')}</div>
 <div id="sliders">${Object.entries(E.params).map(([k,[name,tip]])=>slider(k,name,current().p[k],'world',k==='cost'?80:100,k,tip)).join('')}</div>
 <div class="settingEnd head">${btn('seed','随机种子 · '+current().seed,'ai','')}${btn('help','参数说明','info','')}</div></section>`
}
function render(){
 renderHeader();
 $('#view').innerHTML=page==='home'?`<div class="grid"><div class="stack leftSide">
 <section class="panel pad" id="trend"></section>
 <section class="panel" id="table"></section></div>
 <aside class="stack rightSide">${controls()}<section class="panel pad" id="brief"></section></aside></div>`:page==='compare'?comparison():logs();
 if(page==='home')refresh();
}
function refresh(){
 const w=current(),last=Math.min(E.end,Math.max(E.start+state.span,w.year+Math.floor(state.span*.6)));
 const timeline=[...state.history.slice(0,-1),...E.run(w,last-w.year)].slice(-state.span-1);
 const picked=state.ids.map(id=>byId(w,id)).filter(Boolean);
 $('#trend').innerHTML=`<div class="head chartHeader"><div class="cluster accent">${ico('chart',21)}<select id="metric" aria-label="图表指标">${opt(metrics,state.metric)}</select></div><div class="segments">${[5,10,20].map(n=>btn('span:'+n,n+' 年','',n===state.span?'on':'')).join('')}</div></div>
 <div class="legend">${picked.map((c,i)=>btn('detail:'+c.id,`<i class="dot" style="--color:${colors[i]}"></i>${esc(c.name)}`,'','')).join('')}${btn('pick','','plus','add','title="选择对比公司" aria-label="选择对比公司"')}</div>
 <div class="plot" id="plot"></div><div class="note">${ico('info',14)}${{index:'以各公司入场营收为 1×',rev:'单位为亿美元',rank:'按营收从高到低排名',health:'满分 100，低于 40 为高风险'}[state.metric]}${last>w.year?' · '+w.year+' 年之后为情景推演':''}</div>`;
 plotData={timeline,picked};draw();
 table(w.year===E.start?timeline.find(x=>x.year===E.start+1):null);
 $('#brief').innerHTML=`<div class="head">${title('log',w.year===E.start?'开局简报':'年度简报')}${btn('nav:log','全部纪事','','textBtn')}</div>`+events(w);
}
function draw(){
 const el=$('#plot');if(!el)return;
 const {timeline,picked}=plotData,metric=state.metric,rank=metric==='rank',W=el.clientWidth,H=el.clientHeight;
 let vals=picked.map(c=>timeline.map(w=>{let x=byId(w,c.id);return !x?null:metric==='index'?x.rev/x.base:x[metric]}));
 const max=Math.max(...vals.flat(),.1),min=rank?1:0;
 let base=10**Math.floor(Math.log10(max/4)),inc=[1,1.25,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*base>=max/4)*base;
 if(metric==='health')inc=25;if(rank)inc=Math.max(1,Math.ceil((max-1)/4));
 const high=min+inc*4,L=metric==='rev'?50:38,R=W-21,B=H-28,T=13,now=current().year;
 const x=i=>L+(R-L)*i/(timeline.length-1),y=v=>rank?T+(B-T)*(v-min)/(high-min):B-(B-T)*v/high;
 const label=(a,b,s,m='middle',col='#91a4bc')=>`<text x="${a}" y="${b}" text-anchor="${m}" font-size="12" fill="${col}">${s}</text>`;
 let g='',lines='',fills='',defs='';
 for(let i=0;i<=4;i++){let v=min+i*inc;g+=`<path d="M${L} ${y(v)}H${R}" stroke="#2b394b" stroke-dasharray="3 4"/>`+label(L-9,y(v)+4,(v>=10000?+(v/10000).toFixed(1)+'万':+v.toFixed(2))+(metric==='index'?'×':''),'end')}
 const step=timeline.length===21?(W<550?5:2):W<550?(timeline.length===6?1:2):1;
 timeline.forEach((w,i)=>{if(i%step===0)g+=label(x(i),H-4,w.year,'middle',w.year===now?'#5bf1c6':undefined)});
 let ni=timeline.findIndex(w=>w.year===now);
 if(ni>0&&ni<timeline.length-1)g+=`<rect x="${L}" y="${T}" width="${x(ni)-L}" height="${B-T}" fill="#46ffbd07"/><path d="M${x(ni)} ${T}V${B}" stroke="#73c7b1" stroke-dasharray="4 4"/>`+label(x(ni),T-2,now,'middle','#68eac4');
 vals.forEach((vs,i)=>{
  let pts=vs.map((v,j)=>v===null?null:[x(j),y(v)]).filter(Boolean),color=colors[i];
  let d='M'+pts.join('L'),last=pts.at(-1);
  defs+=`<linearGradient id="fill${i}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".13"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient>`;
  if(!rank)fills+=`<path d="${d} L${R} ${B} H${pts[0][0]}Z" fill="url(#fill${i})"/>`;
  lines+=`<path d="${d}" stroke="${color}" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.5"/><circle cx="${last[0]}" cy="${last[1]}" r="3.7" fill="${color}" stroke="#111a27" stroke-width="1.3"/>`;
  if(ni>0&&ni<timeline.length-1)lines+=`<circle cx="${x(ni)}" cy="${y(vs[ni])}" r="3" fill="${color}"/>`
 });
 el.innerHTML=`<svg width="100%" height="100%" role="img" aria-label="${metrics[metric]}，${timeline[0].year} 至 ${timeline.at(-1).year} 年"><defs>${defs}</defs>${g}${fills}${lines}<g id="cursor"></g></svg><div class="hint" hidden></div>`;
 function inspect(e){
  const i=Math.max(0,Math.min(timeline.length-1,Math.round((e.clientX-el.getBoundingClientRect().left-L)/(R-L)*(timeline.length-1))));
  $('#cursor').innerHTML=`<path d="M${x(i)} ${T}V${B}" stroke="#b9c9e5" stroke-dasharray="4 3"/>`+vals.map((a,j)=>a[i]==null?'':`<circle cx="${x(i)}" cy="${y(a[i])}" r="4" fill="${colors[j]}" stroke="#0b1422"/>`).join('');
  const hint=el.querySelector('.hint');hint.hidden=false;
  hint.innerHTML=`<b>${timeline[i].year} 年 · ${timeline[i].year>now?'推演':timeline[i].year===now?'当前':'已结算'}</b>`+picked.map((c,j)=>{
   let v=vals[j][i];return `<div class="row"><span class="cluster"><i class="dot" style="--color:${colors[j]}"></i>${esc(c.name)}</span><b>${v==null?'未入场':metric==='index'?v.toFixed(2)+'×':metric==='rev'?fmt(v)+' 亿':Math.round(v)}</b></div>`}).join('');
  hint.style.left=Math.max(0,Math.min(W-hint.offsetWidth,x(i)>W*.55?x(i)-hint.offsetWidth-12:x(i)+12))+'px';
 }
 el.onpointermove=el.onpointerdown=inspect;el.onpointerleave=()=>{el.querySelector('.hint').hidden=true;$('#cursor').innerHTML=''};
}
window.addEventListener('resize',draw);


function table(next){
 const w=current(),rate=c=>next?byId(next,c.id).rate:c.rate;
 const th=(k,s,cls='')=>`<th class="${cls}">${btn('sort:'+k,s+(sort===k?(dir<0?' ▾':' ▴'):''),'','')}</th>`;
 const val=c=>sort==='rate'?rate(c):c[sort];
 const list=[...w.companies].sort((a,b)=>dir*(val(a)-val(b)));
 $('#table').innerHTML=`<div class="head tablehead">${title('cup',`公司排名 <span class="count">${list.length}</span>`)}${btn('add','添加公司','plus')}</div>
 <div class="scroll"><table><thead><tr><th>排名</th><th class="left">公司</th>${th('rev','营收 (亿美元)')}${th('rate',next?'次年增速':'年增长率')}${th('health','生存力')}${th('agent','Agent','optional')}<th class="optional"></th></tr></thead>
 <tbody>${list.map(c=>{
  const d=c.prev?c.prev-c.rank:0,g=rate(c),h=Math.round(c.health);
  return `<tr data-act="detail:${c.id}" tabindex="0"><td><span class="rank">${c.rank}</span>${d?`<span class="change ${tone(d)}">${d>0?'▲':'▼'}${Math.abs(d)}</span>`:''}</td>
  <td class="left"><div class="name">${logo(c)}<span>${esc(c.name)}<small>${esc(c.sector)}${c.dead?' · 已退出':''}</small></span></div></td>
  <td>${fmt(c.rev)}</td><td class="${tone(g)}">${g===null?'—':pct(g)}</td><td><div class="score" style="--color:${h>=75?'#55eabe':h>=40?'#ffbe6c':'#ff808e'}"><span class="track"><i style="width:${h}%"></i></span><b>${h}</b></div></td>
  <td class="optional">${Math.round(c.agent)}</td><td class="optional muted">${ico('next',15)}</td></tr>`
 }).join('')}</tbody></table></div><div class="sub" style="padding:13px 20px;border-top:1px solid var(--line)">点击公司查看增长原因与策略。${next?'次年增速为当前情景下的模拟值。':''}营收包含财报基准与假设值。</div>`;
}
function item(icon,title,body,color='#55eabe'){
 return `<div class="item"><span class="symbol" style="--color:${color}">${ico(icon,18)}</span><div><b>${title}</b><p>${body}</p></div></div>`
}
function events(w){
 const start=w.year===E.start,ref=start?E.step(w):w;
 let ranked=ref.companies.filter(c=>c.rate!==null&&(!c.dead||c.exit===ref.year)).sort((a,b)=>b.rate-a.rate);
 let top=ranked[0],low=ranked.at(-1),out=ref.companies.filter(c=>c.exit===ref.year);
 const cause=(c,sign)=>Object.entries(c.parts).sort((a,b)=>sign*(b[1]-a[1]))[0]?.[0];
 let html=item('world',start?'AI 接管日常编程':scenario(ref.applied||ref.p)+' · 市场环境',start?`手写代码已很少见。Agent 的跨工具任务可靠性为 62%，本地 AI 渗透率为 15%。`:`任务可靠性达 ${Math.round(w.ai*100)}%，本地 AI 渗透率 ${Math.round(w.local*100)}%，推理成本为初始的 ${(w.cost*100).toFixed(2)}%。`,'#71adff');
 if(top)html+=item('economy',`${start?'次年推演 · ':''}${esc(top.name)} 增速第一`,`营收变化 ${pct(top.rate)}。${top.rate>0?'最大正向因素是':'受影响最大的是'}${cause(top,top.rate>0?1:-1)}。`);
 if(low&&low!==top)html+=item('reg',`${start?'次年推演 · ':''}${esc(low.name)} 增速垫底`,`营收变化 ${pct(low.rate)}。${Object.values(low.parts).some(v=>v<0)?'最大拖累来自'+cause(low,-1)+'。':'各项因素均未产生负增长。'}`,'#ffb670');
 const moved=ref.companies.filter(c=>c.prev>c.rank).sort((a,b)=>(b.prev-b.rank)-(a.prev-a.rank))[0];
 if(moved)html+=item('cup',`${esc(moved.name)} 排名上升`,`营收排名从第 ${moved.prev} 位升到第 ${moved.rank} 位。`,'#bd9bff');
 if(out.length)html+=item('log','退出市场',out.map(c=>esc(c.name)).join('、')+' 触发生存阈值。','#ff8091');
 return html;
}
const metricBox=(k,v)=>`<div class="metric"><span class="sub">${k}</span><b>${v}</b></div>`;
function logs(){
 return `<section class="panel pad"><div class="head">${title('log','年度纪事')}${btn('csv','导出年度数据','save')}</div>${[...state.history].reverse().map((w,i)=>`<details class="log" ${i===0?'open':''}><summary>${w.year} 年　<span class="sub">${w.year===E.start?'模拟起点':scenario(w.applied||w.p)} · ${w.companies.filter(c=>!c.dead).length} 家存续 · 总营收 ${fmt(total(w))} 亿美元</span></summary>${events(w)}${w.applied?`<div class="block sub">${Object.entries(w.applied).map(([k,v])=>E.params[k][0]+' '+v).join(' · ')} · 种子 ${w.appliedSeed}</div>`:''}</details>`).join('')}</section>`
}
function comparison(){
 let w=current(),n=Math.min(compareN,E.end-w.year);
 if(!n)w=state.history[0],n=20;
 let subject=byId(w,testId);
 if(!subject||subject.dead){testId='';subject=null}
 const strategies=Object.fromEntries(Object.entries(E.strategies).map(([k,v])=>[k,v[0]]));
 const choice={'':'沿用全部公司策略',...Object.fromEntries(w.companies.filter(c=>!c.dead).map(c=>[c.id,c.name]))};
 let a=E.run(w,n).at(-1),b=E.run({...w,p:other==='same'?w.p:E.settings(other),companies:w.companies.map(c=>c.id===testId?{...c,strategy:testStrategy}:c)},n).at(-1);
 const custom=Object.keys(w.p).filter(k=>w.p[k]!==b.p[k]);
 return `<div class="compare"><section class="panel pad"><div class="head">${title('compare','情景对比')}<div class="row">${current().year===E.end?'':`<select id="compareN" aria-label="时长">${opt(Object.fromEntries([1,5,10,20].map(t=>Math.min(t,E.end-w.year)).map(t=>[t,t+' 年'])),String(n))}</select>`}</div></div>
 <p class="sub">从 ${w.year} 年的同一组公司出发，使用相同随机种子，分别推演至 ${a.year} 年。${current().year===E.end?'本轮已结束，以下从开局重跑。':'A 沿用当前设置。调整 B 不会改变模拟进度。'}</p>
 <div class="row choices">
 <label class="field">B 的世界情景<select id="other" aria-label="对比情景">${opt({same:'与 A 相同',...Object.fromEntries(Object.keys(E.presets).map(k=>[k,k]))},other)}</select></label>
 <label class="field">B 的策略调整对象<select id="testId" aria-label="策略调整对象">${opt(choice,testId)}</select></label>
 ${subject?`<label class="field">B 的经营策略<select id="testStrategy" aria-label="对比策略">${opt(strategies,testStrategy)}</select></label>`:''}</div>
 ${[a,b].map((x,i)=>`<div class="summary">${metricBox('情景 '+(i?'B':'A'),`<span style="color:${colors[i]}">${scenario(x.p)}</span>`)}${metricBox('总营收（亿美元）',fmt(total(x)))}${metricBox('存续公司',x.companies.filter(c=>!c.dead).length+' / '+x.companies.length)}${metricBox('高风险公司',x.companies.filter(c=>!c.dead&&c.health<40).length)}</div>`).join('')}
 <p class="sub">${custom.length?'参数差异（A / B）　'+custom.map(k=>E.params[k][0]+' '+w.p[k]+' / '+b.p[k]).join('　'):'两组世界参数相同。'}${subject?`　${esc(subject.name)} 策略（A / B）　${strategies[subject.strategy]} / ${strategies[testStrategy]}`:''}</p></section>
 <section class="panel"><div class="head tablehead">${title('chart',a.year+' 年模拟结果')}<span class="sub">营收单位为亿美元，差额为 B 减 A</span></div><div class="scroll"><table><thead><tr><th>公司</th><th>A 营收</th><th>B 营收</th><th>差额</th><th>生存力 A / B</th><th>排名 A / B</th></tr></thead><tbody>
 ${a.companies.map(c=>{let d=byId(b,c.id),diff=d.rev-c.rev;return `<tr class="${c.id===testId?'focusRow':''}"><td><div class="name">${logo(c)}${esc(c.name)}</div></td><td>${fmt(c.rev)}</td><td>${fmt(d.rev)}</td><td class="${tone(diff)}">${diff>0?'+':''}${fmt(diff)}</td><td>${Math.round(c.health)} / ${Math.round(d.health)}</td><td>${c.dead?'退出':c.rank} / ${d.dead?'退出':d.rank}</td></tr>`}).join('')}</tbody></table></div></section></div>`
}
function modal(name,body,action='',label='确认'){
 dialog.innerHTML=`<div class="head"><h2>${name}</h2>${btn('close','','close','muted','aria-label="关闭"')}</div><div class="body">${body}</div>${action?`<div class="actions">${btn('close','取消')}${btn(action,label,'','btn primary')}</div>`:''}`;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
}
const source=c=>E.paths[c.id]&&!c.edited?`<a target="_blank" rel="noopener" href="${E.paths[c.id]}">FY2025 财报</a>`:'模拟假设';
function detail(id){
 const w=current(),c=byId(w,id),newbie=!c;
 const v=c||E.company(['new','','',1,60,60,65,75,50,50,55,70]);
 let result=c?.rate==null&&w.year<E.end?byId(E.step(w),id):c;
 let entries=result?Object.entries(result.parts).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])):[];
 let status=newbie?'':`<div class="summary">${metricBox('营收（亿美元）',fmt(v.rev))}${metricBox('营收排名',v.dead?'已退出':'#'+v.rank)}${metricBox('生存力',Math.round(v.health)+' / 100')}</div>
 <p class="sub">${v.first} 年入场营收 ${fmt(v.base)} 亿美元 · ${source(v)} · ${esc(v.sector)}</p>`;
 let report=entries.length?`<div class="block"><div class="head"><h3>${v.rate==null?'下一年推演':w.year+' 年结算'} · 增长归因</h3><b class="${tone(result.rate)}">${pct(result.rate)}</b></div><p class="sub">各项对年增长率的贡献，单位为百分点</p>${entries.filter(([,n])=>Math.abs(n)>=.005).map(([k,n])=>`<div class="fact"><span>${k}</span><span class="${tone(n)}">${n>0?'+':''}${n.toFixed(2)}</span></div>`).join('')}</div>`:'';
 if(v.dead)return modal(logo(v)+esc(v.name),status+`<p class="block">${v.exit} 年退出市场，后续不再参与竞争。</p>`+report);
 const editRev=newbie||v.first===w.year;
 modal((newbie?'添加公司':logo(v)+esc(v.name)),`${status}<form id="company">
 ${newbie?`<div class="grid2"><label class="field">公司名称<input name="name" maxlength="28" required></label><label class="field">业务领域<input name="sector" maxlength="24" value="企业软件" required></label></div>`:''}
 <div class="grid2">${editRev?`<label class="field">入场营收（亿美元）<input type="number" min="0.001" max="1000000" step="any" name="rev" value="${v.rev}" required></label>`:''}
 <label class="field">经营策略<select name="strategy" id="strategy">${opt(Object.fromEntries(Object.entries(E.strategies).map(([k,a])=>[k,a[0]])),v.strategy)}</select></label></div>
 <p id="strategyNote" class="sub" style="margin-top:9px">${E.strategies[v.strategy][1]}</p>
 <div class="block"><h3>公司特征</h3><p class="sub">0 至 100，均为假设值。套利脆弱性越高，越容易被 Agent 绕过。${newbie?'':'修改后自下一次结算生效。'}</p><div class="grid2">${Object.entries(E.traits).map(([k,n])=>slider(k,n,v[k],'trait')).join('')}</div></div></form>${report}`,`apply:${id}`,newbie?'添加公司':'保存调整')
}
function apply(id){
 const form=$('#company');if(!form.reportValidity())return;
 let w=current(),c=byId(w,id),data=Object.fromEntries(new FormData(form)),v;
 if(!c){
  if(!data.name.trim()||!data.sector.trim()||w.companies.some(x=>x.name.toLowerCase()===data.name.trim().toLowerCase())){form.elements.name.setCustomValidity('请填写有效的名称与领域，公司名称不可重复');form.reportValidity();form.oninput=()=>form.elements.name.setCustomValidity('');return}
  v=E.company(['u'+w.companies.length,data.name.trim(),data.sector.trim(),+data.rev,...Object.keys(E.traits).map(k=>+data[k])]);v.first=w.year;
  w.companies.push(v);
 }else{
  v=c;
  if(data.rev&&+data.rev!==v.rev){v.rev=v.base=+data.rev;v.edited=true}
  for(let k in E.traits)if(+data[k]!==Math.round(v[k]))v[k]=+data[k];
  if(w.year===v.first)v.health=E.foundation(v);
 }
 v.strategy=data.strategy;w.companies=E.rank(w.companies);dialog.close();save();render();toast(c?'已更新公司参数':'已添加 '+v.name);
}


function help(){
 modal('模型说明',`<div class="copy"><h3>模拟设定 · 2026 至 2046 年</h3><p>Coding Agent 已承担大部分编码。界面操作、工具与 CLI 调用的综合可靠性从 62% 开始。随着推理降价与本地部署普及，客户既能购买 Agent 服务，也能绕过现有软件自行完成任务。</p>
 <h3>如何推演</h3><p>切换年份旁的情景，或调节世界参数。点公司可调整特征与策略，点图例旁的加号选择曲线。图中当前年份之后的数值假设策略和参数保持不变。每次推进会结算并记录年度结果。回退会舍弃最后一年的结算及当年的调整。</p>
 <h3>年度计算</h3><p>营收 = 上年营收 ×（1 + 各项增长贡献之和 ÷ 100）。自动化压力 = 采纳率 × 可靠性 ×（0.4 + 0.6 × 累计降本比例）。它同时放大 Agent 变现、席位减少和套利替代。商业化能力、数据壁垒和本地部署适应性决定净效应。厂商还会与所有存续公司的平均能力比较，获得竞争加分或扣分。业务领域目前仅作标签。</p>
 <p>增长还受市场饱和、转型投入和经济周期影响。固定种子让同一年度的外部波动可复现。点公司查看每一项的实际贡献。</p>
 <h3>生存与排名</h3><p>生存力是 0 至 100 的经营韧性分数，不代表存活概率。每年保留上年分数的 67%，加入 33% 的基础能力分，再按增速与累计萎缩调整。低于 40 分视为高风险，降至 8 分或入场营收的 5% 及以下时退出，营收归零。排名按当年营收排序。</p>
 <h3>数据口径</h3><p>6 家公司的开局值采用各自 2025 财年集团总营收，财年截止日不同，包含非 SaaS 业务。为便于推演，统一置于 2026 年。其余 5 家为游戏设定，不代表其实际营收。评分、策略效果、随机波动和所有未来结果均为未经历史回测的假设。</p>
 ${E.initial().companies.map(c=>`<div class="fact"><span>${c.name} · ${c.rev} 亿美元</span><span>${source(c)}</span></div>`).join('')}
 <h3>世界参数</h3>${Object.values(E.params).map(([k,v])=>`<p><b>${k}</b>　${v}</p>`).join('')}<p>除成本年降幅外，滑块表示 0 至 100 的相对强度。调整只影响尚未结算的年份。</p></div>`)
}
function download(name,text,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
}
function csv(){
 let rows=[['年份','公司','领域','营收(亿美元)','增长率(%)','生存力','营收排名','策略','状态',...Object.values(E.traits),...Object.values(E.params).map(a=>'结算时'+a[0]),'结算时随机种子']];
 for(let w of state.history)for(let c of w.companies)rows.push([w.year,c.name,c.sector,+c.rev.toFixed(4),c.rate===null?'':+c.rate.toFixed(3),+c.health.toFixed(2),c.rank,E.strategies[c.strategy][0],c.dead?'已退出':'存续',...Object.keys(E.traits).map(k=>+c[k].toFixed(2)),...Object.keys(E.params).map(k=>w.applied?.[k]??''),w.appliedSeed??'']);
 const quote=v=>'"'+(typeof v==='string'&&/^\s*[=+@-]/.test(v)?"'":'')+String(v).replaceAll('"','""')+'"';
 download('AgentLeague-'+current().year+'.csv','\ufeff'+rows.map(r=>r.map(quote).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function slots(){
 const auto=save();let backup;
 try{backup=JSON.parse(localStorage.getItem(key+'Slot'))}catch{}
 modal('模拟存档',`<div class="copy"><h3>${current().year} 年 · ${scenario(current().p)}</h3><p>${auto?'当前进度已自动保存到本浏览器。可另存一个检查点，重新开始后仍可读取。':'此浏览器无法自动保存，可导出年度数据。'}</p></div>
 <div class="block row">${btn('checkpoint',backup?'覆盖检查点':'保存检查点','save','btn primary',auto?'':'disabled')}${backup?btn('load','读取 '+backup.history.at(-1).year+' 年检查点'):''}</div>
 <div class="block row">${btn('csv','导出年度数据 CSV','log')}${btn('export','导出存档 JSON','save')}</div>
 <label class="field">从 JSON 恢复，确认后覆盖当前进度<input style="padding:9px" id="import" type="file" accept=".json,application/json"></label><p class="sub" id="importMsg"></p>`)
}
function valid(s){
 let number=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
 const keys=(p,o)=>p&&Object.keys(o).length===Object.keys(p).length&&Object.keys(o).every(k=>Object.hasOwn(p,k));
 return s&&Object.hasOwn(metrics,s.metric)&&typeof s.metric==='string'&&[5,10,20].includes(s.span)&&Array.isArray(s.history)&&s.history.length>0&&s.history.length<=21&&s.history.every((w,i)=>w.year===E.start+i&&[w.ai,w.local,w.cost,w.adopt].every(v=>number(v,0,1))&&Number.isInteger(w.seed)&&number(w.seed,0,999999)&&keys(w.p,E.params)&&Object.entries(w.p).every(([k,v])=>number(v,0,k==='cost'?80:100))&&(!w.applied||(keys(w.applied,E.params)&&Object.values(w.applied).every(v=>number(v,0,100))&&Number.isInteger(w.appliedSeed)))&&Array.isArray(w.companies)&&w.companies.length>=11&&w.companies.length<=300&&new Set(w.companies.map(c=>c.id)).size===w.companies.length&&w.companies.every(c=>typeof c.id==='string'&&/^(ms|sf|ad|adp|now|wd|cur|ic|si|gl|tip|u\d+)$/.test(c.id)&&typeof c.name==='string'&&typeof c.sector==='string'&&c.name.length<=28&&Number.isInteger(c.first)&&Number.isInteger(c.rank)&&(!c.prev||Number.isInteger(c.prev))&&(!c.exit||Number.isInteger(c.exit))&&number(c.rev,0,1e20)&&number(c.base,.001,1e6)&&number(c.health,0,100)&&(c.rate===null||number(c.rate,-100,1000))&&Object.hasOwn(E.strategies,c.strategy)&&Object.keys(E.traits).every(k=>number(c[k],0,100))&&c.parts&&Object.entries(c.parts).every(([k,v])=>/^[\u4e00-\u9fa5A-Za-z ]+$/.test(k)&&Number.isFinite(v))))&&Array.isArray(s.ids)&&s.ids.length>=1&&s.ids.length<=8&&s.ids.every(id=>byId(s.history.at(-1),id));
}
let pending;
function advance(n){
 for(let i=0;i<n&&current().year<E.end;i++){
  const w=current(),v=E.step(w);v.applied={...w.p};v.appliedSeed=w.seed;state.history.push(v);
 }
 save();render();toast(current().year+' 年已结算 · '+current().companies.filter(c=>!c.dead).length+' 家公司存续');
}
function action(str){
 const [a,k]=str.split(':'),w=current();
 switch(a){
 case 'nav':page=k;if(k==='compare'&&scenario(w.p)===other)other=other==='均衡演进'?'席位危机':'均衡演进';render();window.scrollTo(0,0);return;
 case 'close':dialog.close();return;
 case 'go':return advance(+k);
 case 'back':toast('已回退至 '+(w.year-1)+' 年');if(state.history.length>1){state.history.pop();state.ids=state.ids.filter(id=>byId(current(),id));if(!state.ids.length)state.ids=['ms']}break;
 case 'reset':return modal('重新开始？','<div class="copy"><p>将回到 2026 年的初始公司和默认参数。当前进度与新增公司会被清除，已保存的检查点会保留。</p></div>','restart','重新开始');
 case 'restart':state=fresh();testId='';other='席位危机';page='home';sort='rev';dir=-1;break;
 case 'scenario':return modal('选择世界情景',`<p class="sub" style="margin-bottom:15px">从 ${w.year} 年开始应用，已结算的结果保持不变。</p>`+Object.entries(presetNotes).map(([name,t])=>btn('preset:'+name,`<span><b>${name}</b><span class="sub">${t}</span></span>${scenario(w.p)===name?ico('tick'):''}`,'','choice '+(scenario(w.p)===name?'on':''))).join(''));
 case 'preset':w.p=E.settings(k);if(page==='compare'&&k===other)other=k==='均衡演进'?'席位危机':'均衡演进';break;
 case 'defaults':w.p=E.settings('均衡演进');break;
 case 'help':return help();
 case 'save':return slots();
 case 'checkpoint':try{localStorage.setItem(key+'Slot',JSON.stringify(state));dialog.close();toast('检查点已保存')}catch{dialog.close();toast('保存失败，请导出 JSON')}return;
 case 'load':pending=JSON.parse(localStorage.getItem(key+'Slot'));return confirmLoad();
 case 'restore':if(valid(pending)){state=pending;page='home';toast('已恢复存档')}pending=null;break;
 case 'csv':return csv();
 case 'export':return download('AgentLeague-'+w.year+'.json',JSON.stringify(state),'application/json');
 case 'span':state.span=+k;save();return refresh();
 case 'sort':dir=sort===k?-dir:-1;sort=k;return table(w.year===E.start?E.step(w):null);
 case 'add':return detail('new');
 case 'detail':return detail(k);
 case 'apply':return apply(k);
 case 'pick':return modal('选择图表公司',`<p class="sub" style="margin-bottom:16px">可选择 1 至 8 家，点击图例中的公司名可打开档案。</p><div class="grid2">${w.companies.map(c=>`<label class="picker"><span class="name">${logo(c)}${esc(c.name)}</span><input type="checkbox" value="${c.id}" ${state.ids.includes(c.id)?'checked':''}></label>`).join('')}</div><p class="sub negative" id="err"></p>`,'pickApply','更新图表');
 case 'pickApply':{
  const ids=$$('dialog input:checked').map(x=>x.value);
  if(!ids.length||ids.length>8){$('#err').textContent='请选择 1 至 8 家公司';return}
  state.ids=[...state.ids.filter(x=>ids.includes(x)),...ids.filter(x=>!state.ids.includes(x))];break;
 }
 case 'seed':return modal('随机种子',`<div class="copy"><p>相同的种子会复现相同的经济与经营波动。修改后从下一年生效。</p></div><label class="field">种子（0 至 999999）<input required id="seed" type="number" value="${w.seed}" min="0" max="999999"></label>`,'setSeed','保存');
 case 'setSeed':if(!$('#seed').reportValidity())return;w.seed=+$('#seed').value;break;
 default:return
 }
 dialog.close();save();render();
}
function confirmLoad(){modal('读取存档？',`<div class="copy"><p>将用 ${pending.history.at(-1).year} 年的存档替换当前进度。</p></div>`,'restore','读取')}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b&&!b.disabled)action(b.dataset.act);if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.addEventListener('keydown',e=>{if(e.target.matches('tr[data-act]')&&['Enter',' '].includes(e.key)){e.preventDefault();action(e.target.dataset.act)}});
document.addEventListener('submit',e=>e.preventDefault());
document.addEventListener('input',e=>{
 let t=e.target;if(t.type!=='range')return;
 t.style.setProperty('--val',(+t.value/t.max*100)+'%');t.parentNode.querySelector('output').textContent=t.value+(['cost','seat'].includes(t.name)?'%':'');
 if(t.dataset.kind==='world'){current().p[t.name]=+t.value;$('.scenario').innerHTML=ico('world')+scenario(current().p)+ico('down',15);refresh()}
});
document.addEventListener('change',async e=>{
 let t=e.target;
 if(t.type==='range'&&t.dataset.kind==='world')save();
 if(t.id==='metric'){state.metric=t.value;save();refresh()}
 if(t.id==='testId'){testId=t.value;render()}
 if(t.id==='testStrategy'){testStrategy=t.value;render()}
 if(t.id==='other'){other=t.value;render()}
 if(t.id==='compareN'){compareN=+t.value;render()}
 if(t.id==='strategy')$('#strategyNote').textContent=E.strategies[t.value][1];
 if(t.id==='import'&&t.files.length){
  try{if(t.files[0].size>8000000)throw Error();let s=JSON.parse(await t.files[0].text());if(!valid(s))throw Error();pending=s;confirmLoad()}catch{if($('#importMsg'))$('#importMsg').textContent='存档格式不兼容或内容不完整，请重新选择。'}
 }
});
render();

})();
