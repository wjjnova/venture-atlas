const assert=require('node:assert/strict');
const {initial}=require('./dist/engine');
const objects=new Map();
const SAVES={
  head:key=>objects.get(key)||null,
  get:key=>objects.get(key)||null,
  put(key,body,{onlyIf,customMetadata}){
    const old=objects.get(key);
    if(onlyIf.etagDoesNotMatch==='*'?old:old?.etag!==onlyIf.etagMatches)return null;
    const entry={body,customMetadata,etag:crypto.randomUUID()};
    objects.set(key,entry);
    return entry;
  }
};
(async()=>{
  const worker=(await import('./worker.mjs')).default;
  const call=(user,path='',body,version='*',origin='https://example.org')=>worker.fetch(
    new Request('https://example.org/api/worlds'+path,{method:body?'PUT':'GET',body,
    headers:{'oai-authenticated-user-id':user,Origin:origin,'Content-Type':'application/json','X-Version':version}}),{SAVES});
  const save=JSON.stringify({ids:['F'],history:[initial()]});
  assert.equal((await call('')).status,401);
  assert.equal((await call('a','/0',save,'*','https://elsewhere.org')).status,403);
  assert.equal((await call('a','/0','{}')).status,400);
  assert.equal((await call('a','/0',save)).status,200);
  assert.equal((await call('a','/0',save)).status,409);
  assert.equal(await (await call('a','/0')).text(),save);
  assert.equal((await call('b','/0')).status,404);
  assert.deepEqual((await (await call('b')).json()).slots,[null,null,null]);
  const slot=(await (await call('a')).json()).slots[0];
  assert.equal(slot.year,'2026');
  assert.equal((await call('a','/0',save,slot.etag)).status,200);
  assert.equal((await call('a','/0',save,slot.etag)).status,409);
  if(require('fs').existsSync('./dist/server/index.js')){
    const server=(await import('./dist/server/index.js')).default;
    for(const path of ['/','/app.js','/FutureRivals-Desktop.zip','/v1/','/research/financials.csv','/worker.mjs']){
      const res=await server.fetch(new Request('https://example.org'+path),{SAVES});
      assert.equal(res.status,path==='/worker.mjs'?404:200);
      if(res.ok)assert.deepEqual(Buffer.from(await res.arrayBuffer()),require('fs').readFileSync('dist'+path.replace(/\/$/,'/index.html')));
    }
  }
})();
