const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path')
const {spawn}=require('node:child_process')
const {createInterface}=require('node:readline')
const {RuntimeSession,readStatus,awaitResult}=require('../dist/runtime-state.js')

async function fixture(t){
 const output=await fs.mkdtemp(path.join(os.tmpdir(),'swegen-runtime-'))
 const logs=path.join(output,'logs/run-xxxxxx')
 await fs.mkdir(logs,{recursive:true})
 const session=new RuntimeSession(logs,'assignment',String,15000)
 t.after(async()=>{await session.drain();session.complete('incomplete');await fs.rm(output,{recursive:true,force:true})})
 return {output,session,logs}
}

function connect(output){
 const child=spawn(process.execPath,[path.resolve(__dirname,'../dist/runtime.js'),'mcp','--output-dir',output],{stdio:['pipe','pipe','inherit']})
 const responses=createInterface({input:child.stdout})[Symbol.asyncIterator]()
 const send=(id,method,params)=>child.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n')
 const read=async()=>JSON.parse((await responses.next()).value)
 const wait=(id,request)=>send(id,'tools/call',{name:'swegen_wait',arguments:request})
 return {child,send,read,wait}
}

test('one pending tool request returns one result without status responses', {timeout:95000}, async t=>{
 const {output,session}=await fixture(t)
 const client=connect(output)
 try{
  client.send(1,'initialize',{protocolVersion:'2025-06-18'})
  assert.equal((await client.read()).result.protocolVersion,'2025-06-18')
  client.send(2,'tools/list')
  assert.deepEqual((await client.read()).result.tools.map(tool=>tool.name),['swegen_wait'])
  const request=session.schedule('worker-run',async()=>{
   await new Promise(resolve=>setTimeout(resolve,Number(process.env.SWEGEN_FIXTURE_DELAY_MS||650)))
   return {exitCode:0}
  })
  client.wait(3,request)
  const response=await client.read()
  assert.equal(response.id,3)
  assert.equal(JSON.parse(response.result.content[0].text).result.exitCode,0)
  assert.equal(readStatus(request.context).next.action,'review_result')
  const escaped=connect(path.join(output,'other'))
  try{
   escaped.wait(4,request)
   assert.equal((await escaped.read()).result.isError,true)
  }finally{escaped.child.kill()}
 }finally{client.child.kill()}
})

test('tool cancellation and disconnect only detach; a later waiter gets the same operation', {timeout:10000},async t=>{
 const {output,session}=await fixture(t)
 let resolve,starts=0
 const pending=new Promise(done=>{resolve=done})
 const request=session.schedule('inner-send',async()=>{starts++;return pending})
 const client=connect(output)
 try{
  client.wait(1,request)
  client.send(undefined,'notifications/cancelled',{requestId:1})
  assert.equal((await client.read()).result.isError,true)
  assert.equal(session.stop.signal.aborted,false)
  client.wait(2,request)
 }finally{client.child.kill()}
 assert.equal(readStatus(request.context).active[0].operation,request.operation)
 const next=connect(output)
 try{
  next.wait(3,request)
  resolve({event:'input_required'})
  const result=JSON.parse((await next.read()).result.content[0].text)
  assert.equal(result.result.event,'input_required')
  assert.equal(starts,1)
  assert.equal(readStatus(request.context).next.action,'inspect_inner_prompt')
 }finally{next.child.kill()}
})

test('status includes queue timing and detects stale controllers instead of treating them as done',async t=>{
 const {logs,session}=await fixture(t)
 await fs.writeFile(session.queueFile,JSON.stringify({position:2,etaSeconds:null,enteredAt:Date.now()/1000-30}))
 const status=readStatus(session.context)
 assert.equal(status.waitingFor,'helix')
 assert.equal(status.helix.position,2)
 assert.equal(status.helix.etaSeconds,null)
 assert.ok(status.helix.elapsedSeconds>=30)
 await fs.writeFile(path.join(logs,'runtime.json'),JSON.stringify({...status,heartbeatAt:new Date(0).toISOString()}))
 assert.equal(readStatus(session.context).state,'unreachable')
 await assert.rejects(awaitResult(session.context,'ready',new AbortController().signal),/unreachable/)
 await assert.rejects(awaitResult(session.context,'../unrelated',new AbortController().signal),/Invalid/)
})

test('unattended writer deadline does not expire an actively monitored request',async t=>{
 t.mock.timers.enable({apis:['Date','setInterval'],now:Date.now()})
 const {session}=await fixture(t)
 session.ready(()=>true)
 let resolve
 const request=session.schedule('inner-start',()=>new Promise(done=>{resolve=done}))
 t.mock.timers.tick(30000)
 assert.equal(session.closing,false)
 resolve({event:'connected'})
 await awaitResult(request.context,request.operation,AbortSignal.timeout(2000))
 t.mock.timers.tick(30000)
 assert.equal(session.closing,true)
 assert.match(await session.done,/Unattended/)
})
