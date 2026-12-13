const assert=require('node:assert/strict'),crypto=require('node:crypto');
const {newAttempt,parseCallback,validateId,credential,readStream,bearer}=require('./desktop/launch.cjs');
const config={accounts:[{id:'my-issued-client',sub:'user123'}],host:'urn:uuid:'+crypto.randomUUID()};
const {a,url}=newAttempt(config,-1),reg=new URL(url);
assert.equal(reg.searchParams.get('client_id'),'dynamic_agent_client');
assert.equal(reg.searchParams.get('code_challenge'),crypto.createHash('sha256').update(a.verifier).digest('base64url'));
const returned=new URLSearchParams({code:'test_code',client_id:'my-issued-client',state:a.state});
assert.equal(parseCallback(a,returned).client_id,config.accounts[0].id);
assert.throws(()=>parseCallback(a,new URLSearchParams('state=wrong&code=unauthorized')));
assert.throws(()=>parseCallback(a,new URLSearchParams({state:a.state,error:'access_denied'})));
const again=newAttempt(config,0);assert(!new URL(again.url).searchParams.has('agent_name_hint'));
assert.throws(()=>parseCallback(again.a,new URLSearchParams({state:again.a.state,code:'x',client_id:'other'})));
const {privateKey,publicKey}=crypto.generateKeyPairSync('rsa',{modulusLength:2048});
const keys=[{kid:'test',...publicKey.export({format:'jwk'})}],encode=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
function sign(extra={}){
 const payload=encode({alg:'RS256',kid:'test'})+'.'+encode({iss:'https://auth.openai.com',sub:'user123',aud:config.accounts[0].id,nonce:a.nonce,exp:Date.now()/1000+60,...extra});
 return payload+'.'+crypto.sign('RSA-SHA256',Buffer.from(payload),privateKey).toString('base64url')
}
const verify=jwt=>validateId(jwt,config.accounts[0].id,a,keys);
assert.equal(verify(sign()).sub,'user123');
for(let obj of [{aud:'wrong'},{nonce:'wrong'},{exp:0},{iss:'example.org'}])assert.throws(()=>verify(sign(obj)));
assert.throws(()=>verify(sign().slice(0,-4)+'abcd'));
assert.throws(()=>credential({scope:'openid profile email'}));
async function main(){
 const creds=credential({scope:'resource.invoke chatgpt.tokens.use.direct',token_type:'Bearer',expires_in:1,access_token:'old',refresh_token:'test'});
 let calls=0;global.fetch=async (url,{body})=>{calls++;assert.equal(body.get('grant_type'),'refresh_token');return Response.json({access_token:'new',refresh_token:'next',expires_in:3600,token_type:'Bearer'})};
 const session={creds,id:config.accounts[0].id};
 const results=await Promise.all([bearer(session),bearer(session)]);
 assert.equal(calls,1);assert.equal(session.creds.refresh,'next');assert.equal(results[0].Authorization,'Bearer new');
 const delta='data: {"type":"response.output_text.delta","delta":"示例"}\n\n';
 const stream=s=>[Buffer.from(s).subarray(0,9),Buffer.from(s).subarray(9)];
 assert.equal(await readStream(stream(delta+'data: {"type":"response.completed"}\n\n')),'示例');
 await assert.rejects(readStream(stream(delta)));
 await assert.rejects(readStream(stream('data: {"type":"response.failed"}\n\n')));
 console.log('PASS OAuth registration, PKCE, state, nonce, signature, grant checks, refresh and streaming fixtures');
}
main();
