import test from 'node:test';
import assert from 'node:assert/strict';
import { request, collectRepositories } from './audit-repositories.mjs';
const url='https://api.github.com/users/Jeevan-0508/repos';
const response=(status,body,headers={})=>new Response(JSON.stringify(body),{status,headers});
test('authenticated request uses token without logging it',async()=>{
 let seen;const result=await request(url,{token:'synthetic-secret',fetchImpl:async(_,opts)=>{seen=opts;return response(200,[]);}});
 assert.deepEqual(result,[]);assert.equal(seen.headers.authorization,'Bearer synthetic-secret');
});
test('403 permission denial fails immediately and omits response body/token',async()=>{
 let calls=0;await assert.rejects(request(url,{token:'synthetic-secret',fetchImpl:async()=>{calls++;return response(403,{message:'Denied synthetic-secret'});},sleep:async()=>assert.fail('unexpected retry')}),e=>e.message.includes('403')&&!e.message.includes('synthetic-secret'));assert.equal(calls,1);
});
test('rate limit honors bounded retry-after and then succeeds',async()=>{
 const waits=[];let calls=0;const r=await request(url,{token:'synthetic-secret',fetchImpl:async()=>++calls===1?response(403,{message:'secondary rate limit'},{'retry-after':'2'}):response(200,[]),sleep:async ms=>waits.push(ms)});
 assert.deepEqual(r,[]);assert.deepEqual(waits,[2000]);assert.equal(calls,2);
});
test('long primary-rate reset fails without premature retry',async()=>{
 let calls=0;await assert.rejects(request(url,{fetchImpl:async()=>{calls++;return response(403,{}, {'x-ratelimit-remaining':'0','x-ratelimit-reset':'2000'});},now:()=>1_000_000,sleep:async()=>assert.fail('unexpected wait')}),/rate limit/);assert.equal(calls,1);
});
test('429 repeats only bounded times and rejects incomplete pagination',async()=>{
 let calls=0;await assert.rejects(request(url,{fetchImpl:async()=>{calls++;return response(429,{}, {'retry-after':'1'});},sleep:async()=>{}}),/rate limit/);assert.equal(calls,3);
 await assert.rejects(collectRepositories('Jeevan-0508',{fetchImpl:async()=>response(200,{unexpected:true})}),/invalid repository list/);
});
test('Actions without explicit token fails without writing output',async()=>{
 const {execFileSync}=await import('node:child_process');const {mkdtempSync,existsSync,rmSync}=await import('node:fs');const {tmpdir}=await import('node:os');const {join}=await import('node:path');
 const dir=mkdtempSync(join(tmpdir(),'audit-test-'));try{const output=join(dir,'audit.json');assert.throws(()=>execFileSync(process.execPath,['scripts/audit-repositories.mjs','--output',output],{env:{...process.env,GITHUB_ACTIONS:'true',GITHUB_TOKEN:''},stdio:'pipe'}),e=>e.status===1&&String(e.stderr).includes('GITHUB_TOKEN is required'));assert.equal(existsSync(output),false);}finally{rmSync(dir,{recursive:true,force:true});}
});
