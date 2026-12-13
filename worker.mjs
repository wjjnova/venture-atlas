// The hosting gateway supplies authenticated identity. Never trust client IDs.
const privateHeaders={'Cache-Control':'private, no-store','Content-Type':'application/json'};
const json=(data,status=200)=>Response.json(data,{status,headers:privateHeaders});
const fail=status=>json({status},status);
const limit=16*1024*1024;

async function worlds(request,env,url){
  const id=request.headers.get('oai-authenticated-user-id');
  if(!id)return fail(401);
  const origin=request.headers.get('origin');
  if(origin && origin!==url.origin)return fail(403);
  const match=/^\/api\/worlds(?:\/([012]))?$/.exec(url.pathname);
  if(!match)return fail(404);
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id));
  const prefix='v9/'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')+'/';
  const bucket=env.SAVES;
  if(!match[1]){
    if(request.method!=='GET')return fail(405);
    const slots=await Promise.all([0,1,2].map(async i=>{
      const obj=await bucket.head(prefix+i);
      return obj?{etag:obj.etag,...obj.customMetadata}:null;
    }));
    return json({account:request.headers.get('oai-authenticated-user-email')||'ChatGPT',slots});
  }
  const key=prefix+match[1];
  if(request.method==='GET'){
    const obj=await bucket.get(key);
    return obj?new Response(obj.body,{headers:privateHeaders}):fail(404);
  }
  if(request.method!=='PUT')return fail(405);
  const version=request.headers.get('X-Version');
  if(!version||!/^application\/json\b/i.test(request.headers.get('Content-Type')||''))return fail(400);
  if(+request.headers.get('Content-Length')>limit)return fail(413);
  if(!request.body)return fail(400);
  const reader=request.body.getReader(), decoder=new TextDecoder();
  let raw='',size=0;
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    if((size+=value.byteLength)>limit){await reader.cancel();return fail(413)}
    raw+=decoder.decode(value,{stream:true});
  }
  raw+=decoder.decode();
  let state;
  try{state=JSON.parse(raw)}catch{return fail(400)}
  const h=state?.history;
  if(!Array.isArray(h)||!h.length||h.length>21||!Array.isArray(state.ids)||
    !h.every((w,i)=>w?.year===2026+i&&Array.isArray(w.companies)&&w.companies.length>=145&&w.companies.length<=500))return fail(400);
  const saved=await bucket.put(key,raw,{
    onlyIf:version==='*'?{etagDoesNotMatch:'*'}:{etagMatches:version},
    customMetadata:{year:String(h.at(-1).year),time:new Date().toISOString()}
  });
  return saved?json({etag:saved.etag}):fail(409);
}

const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json',csv:'text/csv',zip:'application/zip'};
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname.startsWith('/api/'))return worlds(request,env,url);
    if(!['GET','HEAD'].includes(request.method))return fail(405);
    let path=url.pathname.replace(/\/$/,'/index.html');
    if(/^\/(VentureAtlas|AgentLeague)-Desktop\.zip$/.test(path))path='/FutureRivals-Desktop.zip';
    if(!Object.hasOwn(assets,path))return fail(404);
    const ext=path.split('.').pop();
    const headers={'Content-Type':mime[ext],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'};
    if(ext==='zip')headers['Content-Disposition']='attachment; filename="FutureRivals-Desktop.zip"';
    const body=request.method==='HEAD'?null:Uint8Array.from(atob(assets[path]),c=>c.charCodeAt(0));
    return new Response(body,{headers});
  }
};
