
'use strict';
// Local-only public OAuth client. No ChatGPT credentials are shared with the website.
const http=require('node:http'),crypto=require('node:crypto'),os=require('node:os'),fs=require('node:fs'),path=require('node:path');
const {spawn}=require('node:child_process');
const origin='http://127.0.0.1:17462',callback=origin+'/auth/callback';
const auth='https://auth.openai.com',api='https://api.openai.com/v1',direct='chatgpt.tokens.use.direct';
const rand=()=>crypto.randomBytes(32).toString('base64url');
const root=path.join(os.homedir(),'.agent-league'),configPath=path.join(root,'registrations.json');
const publicDir=path.join(__dirname,'app');
function persist(cfg){
 fs.mkdirSync(root,{recursive:true,mode:0o700});
 const tmp=configPath+'.'+rand();
 fs.writeFileSync(tmp,JSON.stringify(cfg),{mode:0o600,flag:'wx'});
 fs.renameSync(tmp,configPath)
}
function newAttempt(config,index){
 const account=index===-1?null:config.accounts[index];
 if(index!==-1&&!account)throw Error();
 let a={state:rand(),nonce:rand(),verifier:rand(),expires:Date.now()+600000,account};
 const params=new URLSearchParams({
  client_id:account?.id||'dynamic_agent_client',ext_agent_host_id:config.host,
  ...(!account?{agent_name_hint:'Future Rivals'}:{}),
  response_type:'code',redirect_uri:callback,
  scope:'openid profile email offline_access resource.invoke '+direct,resource:api,
  state:a.state,nonce:a.nonce,code_challenge_method:'S256',
  code_challenge:crypto.createHash('sha256').update(a.verifier).digest('base64url')
 });
 return {a,url:auth+'/api/accounts/authorize?'+params}
}
function validateId(jwt,id,a,keys){
 const chunks=jwt.split('.');if(chunks.length!==3)throw Error();
 const parse=x=>JSON.parse(Buffer.from(x,'base64url').toString());
 let h=parse(chunks[0]);
 if(h.alg!=='RS256'||!h.kid)throw Error();
 const key=keys.find(k=>k.kid===h.kid&&k.kty==='RSA'&&(!k.use||k.use==='sig')&&(!k.alg||k.alg==='RS256'));
 if(!key||!crypto.verify('RSA-SHA256',Buffer.from(chunks.slice(0,2).join('.')),crypto.createPublicKey({key,format:'jwk'}),Buffer.from(chunks[2],'base64url')))throw Error();
 const c=parse(chunks[1]),now=Date.now()/1000,aud=[c.aud].flat();
 if(!aud.includes(id)||((aud.length>1||c.azp)&&c.azp!==id)||c.iss!==auth||!Number.isFinite(c.exp)||c.exp<=now||c.nbf>now+30||c.iat>now+60||c.nonce!==a.nonce||!c.sub||typeof c.sub!=='string'||(a.account&&c.sub!==a.account.sub))throw Error();
 return c
}
function parseCallback(a,p){
 if(!a||a.expires<Date.now()||p.get('state')!==a.state||p.has('error')||!p.get('code'))throw Error();
 const id=p.get('client_id')||a.account?.id;
 if(!id||id==='dynamic_agent_client'||(a.account&&a.account.id!==id))throw Error();
 return {client_id:id,code:p.get('code'),grant_type:'authorization_code',code_verifier:a.verifier,redirect_uri:callback,resource:api}
}
async function checked(url,options={}){
 const r=await fetch(url,{signal:AbortSignal.timeout(25000),...options,redirect:'error'});
 if(!r.ok)throw Error(r.status===429?'limit':r.status===401?'expired':r.status===403?'denied':'failure');
 return r
}
const token=async fields=>(await checked(auth+'/api/accounts/oauth/token',{method:'POST',body:new URLSearchParams(fields)})).json();
function credential(t,previous){
 const scopes=(t.scope||previous?.scope||'').split(/\s+/);
 if(!scopes.includes(direct)||!scopes.includes('resource.invoke')||!t.access_token||t.token_type?.toLowerCase()!=='bearer'||!(t.expires_in>0))throw Error('denied');
 return {scope:scopes.join(' '),access:t.access_token,refresh:t.refresh_token||previous?.refresh,expires:Date.now()+t.expires_in*1000}
}
async function bearer(session){
 if(session.dead)throw Error('expired');
 if(Date.now()+90000>session.creds.expires){
  if(!session.creds.refresh)throw Error('expired');
  session.renewing??=token({grant_type:'refresh_token',refresh_token:session.creds.refresh,client_id:session.id,resource:api}).then(t=>session.creds=credential(t,session.creds)).finally(()=>session.renewing=null);
  await session.renewing
 }
 if(session.dead)throw Error('expired');
 return {Authorization:'Bearer '+session.creds.access}
}
async function logout(s){
 if(!s)return true;
 s.dead=true;s.controller?.abort();
 try{await s.renewing}catch{}
 if(!s.creds.refresh)return true;
 for(let i=0;i<2;i++){
  try{
   const discovery=await (await checked(auth+'/.well-known/openid-configuration',{signal:AbortSignal.timeout(4000)})).json();
   const u=new URL(discovery.revocation_endpoint);
   if(u.origin!==auth||discovery.issuer!==auth)throw Error();
   const r=await checked(u,{method:'POST',body:new URLSearchParams({client_id:s.id,token:s.creds.refresh,token_type_hint:'refresh_token'}),signal:AbortSignal.timeout(5000)});
   if(r.status===200)return true
  }catch{}
  await new Promise(resolve=>setTimeout(resolve,400))
 }
 return false
}
async function readStream(body){
 let answer='',buffer='',decoder=new TextDecoder();
 for await(let chunk of body){
  buffer+=decoder.decode(chunk,{stream:true});
  const lines=buffer.split('\n');buffer=lines.pop();
  for(let line of lines){
   if(!line.startsWith('data:'))continue;
   const data=line.slice(5).trim();if(!data||data==='[DONE]')continue;
   const evt=JSON.parse(data);
   if(evt.type==='response.output_text.delta')answer+=evt.delta;
   if(evt.type==='response.completed'){
    let text=evt.response?.output?.flatMap(o=>o.content||[]).filter(o=>o.type==='output_text').map(o=>o.text).join('')||answer;
    if(!text)throw Error('failure');return text
   }
   if(['response.failed','response.incomplete','error'].includes(evt.type)){
    let code=evt.response?.error?.code||evt.error?.code||evt.code||'';
    throw Error(code.includes('usage')?'limit':'incomplete')
   }
  }
 }
 throw Error('incomplete')
}
// Only the local operator can configure this endpoint. Browser requests carry no keys.
async function provider8(prompt,env=process.env,request=fetch){
 if(typeof prompt!=='string'||!prompt.trim()||prompt.length>8000)throw Error('prompt');
 const model=env.RIVALS_MODEL;
 if(!model||!env.RIVALS_ENDPOINT)throw Error('setup');
 const url=new URL(env.RIVALS_ENDPOINT);
 const local=['localhost','127.0.0.1','[::1]'].includes(url.hostname);
 if(url.username||url.password||url.search||url.hash||!(url.protocol==='https:'||local&&url.protocol==='http:'))throw Error('setup');
 const headers={'Content-Type':'application/json'};
 if(env.RIVALS_API_KEY)headers.Authorization='Bearer '+env.RIVALS_API_KEY;
 const response=await request(url,{method:'POST',redirect:'error',headers,signal:AbortSignal.timeout(90000),body:JSON.stringify({model,messages:[{role:'user',content:prompt}],stream:false})});
 if(!response.ok)throw Error('provider');
 const text=(await response.json()).choices?.[0]?.message?.content;
 if(typeof text!=='string'||!text||text.length>16000)throw Error('provider');
 return text
}

const allowed=['rivals.svg','rivals.png','manifest.webmanifest','research/metrics.csv', 'research/predictions.csv', 'v1/index.html', 'v1/app.js', 'v1/city.js', 'v1/engine.js', 'v1/style.css','index.html','style.css','app.js','history.js','engine.js','city.js','sampling.js'];
const mime={svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json',csv:"text/csv",html:'text/html',css:'text/css',js:'text/javascript'};
const errors={expired:'登录已失效，请重新登录。',denied:'未获得 ChatGPT 计划用量权限，请检查工作区、账号资格和授权。',limit:'已达到用量限制或当前计划不可用，请在 ChatGPT 设置中查看。',incomplete:'模型回答未完成，未应用任何改动。'};
function start(){
 const sessions=new Map();let config;
 const server=http.createServer(async(req,res)=>{
  const send=(n,obj)=>{res.writeHead(n,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(obj))};
  const redirect=to=>{res.writeHead(303,{Location:to});res.end()};
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
  if(req.headers.host!=='127.0.0.1:17462')return send(403,{});
  const url=new URL(origin+req.url),route=url.pathname;
  let sid=(req.headers.cookie||'').split('; ').find(x=>x.startsWith('league='))?.slice(7),client=sessions.get(sid);
  try{
   if(req.method==='GET'&&route==='/auth/callback'){
    let a=client?.pending,fields=parseCallback(a,url.searchParams);client.pending=null;
    const t=await token(fields);
    const keys=await (await checked(auth+'/.well-known/jwks.json')).json();
    const c=validateId(t.id_token,fields.client_id,a,keys.keys),creds=credential(t);
    const id=fields.client_id,match=config.accounts.find(x=>x.id===id);
    if(match&&match.sub!==c.sub)throw Error();
    const entry=match||{id,sub:c.sub};
    entry.label=(typeof c.email==='string'?c.email:'ChatGPT')+' · '+id.slice(-5);
    if(!match)config.accounts.push(entry);
    persist(config);
    if(client.account)await logout(client.account);
    client.account={creds,id,label:entry.label,models:[]};
    return redirect('/#'+(match?'connected':'welcome'))
   }
   if(req.method==='GET'){
    const file=route==='/'?'index.html':route.slice(1);
    if(!allowed.includes(file))return send(404,{});
    if(!client&&file==='index.html'){
     sid=rand();sessions.set(sid,{});res.setHeader('Set-Cookie','league='+sid+'; HttpOnly; SameSite=Lax; Path=/')
    }
    res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]+'; charset=utf-8'});
    return res.end(fs.readFileSync(path.join(publicDir,file)))
   }
   if(req.method!=='POST'||req.headers.origin!==origin||req.headers['content-type']!=='application/json'||!client)return send(403,{});
   let raw='';req.setEncoding('utf8');for await(const chunk of req){raw+=chunk;if(raw.length>12000)return send(413,{})}
   const input=JSON.parse(raw),account=client.account;
   if(route==='/plan/status')return send(200,{active:account?.label,accounts:config.accounts.map(a=>a.label)});
   if(route==='/plan/login'){
    const {a,url}=newAttempt(config,input.index);client.pending=a;return send(200,{url})
   }
   if(route==='/plan/logout'){
    client.account=null;client.pending=null;return send(200,{revoked:await logout(account)})
   }
   if(route==='/plan/provider'){
    if(client.running)return send(429,{error:'Wait for the current request.'});
    client.running=true;
    try{return send(200,{answer:await provider8(input.prompt)})}
    catch(e){return send(400,{error:e.message==='setup'?'Set RIVALS_ENDPOINT and RIVALS_MODEL, then restart the local app.':'Check your model, endpoint and API credentials.'})}
    finally{client.running=false}
   }
   if(!account)throw Error('expired');
   if(route==='/plan/models'){
    const r=await checked(api+'/models',{headers:await bearer(account)});
    account.models=(await r.json()).models.filter(m=>m.visibility==='list').map(m=>({slug:m.slug,name:m.display_name||m.slug}));
    return send(200,{models:account.models})
   }
   if(route==='/plan/ask'){
    if(account.busy||typeof input.prompt!=='string'||input.prompt.length>4200||!account.models.some(m=>m.slug===input.model))return send(400,{error:'请等待当前请求完成并选择可用模型。'});
    account.busy=true;account.controller=new AbortController();
    try{
     const r=await checked(api+'/responses',{method:'POST',headers:{...await bearer(account),'Content-Type':'application/json'},signal:AbortSignal.any([account.controller.signal,AbortSignal.timeout(120000)]),
      body:JSON.stringify({model:input.model,input:[{role:'user',content:input.analysis===true?input.prompt:input.prompt+'\nWrite the title in simplified Chinese. Return the JSON object only.'}],stream:true,store:false})});
     return send(200,{answer:await readStream(r.body)})
    }finally{account.busy=false}
   }
   send(404,{})
  }catch(e){
   if(route==='/auth/callback')return redirect(e.message==='denied'?'/#denied':'/#failed');
   send(400,{error:errors[e.message]||'连接未完成，请检查网络、登录状态和账号权限。'})
  }
 });
 server.on('error',()=>{console.error('Port 17462 is unavailable. Close the previous Future Rivals server and retry.');process.exitCode=1});
 server.listen(17462,'127.0.0.1',()=>{
  config=fs.existsSync(configPath)?JSON.parse(fs.readFileSync(configPath,'utf8')):{host:'urn:uuid:'+crypto.randomUUID(),accounts:[]};persist(config);
  console.log('Future Rivals  '+origin+'  |  Ctrl+C to stop');
  const cmd=process.platform==='win32'?'rundll32':process.platform==='darwin'?'open':'xdg-open';
  if(!process.env.LEAGUE_NO_BROWSER)spawn(cmd,cmd==='rundll32'?['url.dll,FileProtocolHandler',origin]:[origin],{stdio:'ignore'}).on('error',()=>{})
 });
}
if(require.main===module)start();
module.exports={provider8,bearer,newAttempt,parseCallback,validateId,credential,readStream,start};

