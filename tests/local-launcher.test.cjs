const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),{execFile}=require('node:child_process'),{promisify}=require('node:util')
const exec=promisify(execFile)
async function fixture(t,mutate=false,qc='passed',authFail=false,dryRun=false,browserFail=false,settings={}){
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'swegen-local-launcher-'));t.after(()=>fs.rm(root,{recursive:true,force:true}))
 await fs.writeFile(path.join(root,'events.jsonl'),'')
 const project=path.join(root,'project'),bin=path.join(root,'bin'),task=path.join(root,'linked-task'),kit=path.join(root,'private-kit')
 for(const dir of [project,bin,task,kit,path.join(root,'remote/home/daytona/workspace'),path.join(project,'agent/node_modules/.bin')])await fs.mkdir(dir,{recursive:true})
 const repo=path.resolve(__dirname,'..')
 for(const name of ['dist','scripts'])await fs.cp(path.join(repo,name),path.join(project,name),{recursive:true})
 await fs.mkdir(path.join(project,'agent'),{recursive:true});await fs.copyFile(path.join(repo,'agent/logging.cjs'),path.join(project,'agent/logging.cjs'))
 await fs.symlink(path.join(repo,'node_modules'),path.join(project,'node_modules'))
 for(const name of ['JOB.template.md','AGENTS.md'])await fs.copyFile(path.join(repo,name),path.join(project,name))
 const skill=path.join(project,'skills/swe-multimodal-task-author');await fs.mkdir(skill,{recursive:true});await fs.writeFile(path.join(skill,'SKILL.md'),'fixture skill')
 for(const name of ['README.md','build_media_task.py','capturekit/README.md','capturekit/capturekit.py','capturekit/ghost_path.js','scripts/audit_cmds.py']){const file=path.join(kit,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,'fixture kit playwright==1.48.0\n')}
 await fs.writeFile(path.join(project,'scripts/audit_handoff.py'),"print('{\"status\":\"ok\"}')\n")
 await fs.writeFile(path.join(task,'task.toml'),'fixture=true\n')
 if(settings.nativeMarker)await fs.writeFile(path.join(task,'.helix-workspace'),JSON.stringify({contract_name:'CliWorkspaceMarkerV1',contract_version:1,task_id:'fixture-task',pipeline_id:'p',workspace_id:'fixture-workspace'}))
 if(settings.briefOnly||settings.extraBrief!==undefined)await fs.writeFile(path.join(root,'assignment.md'),settings.extraBrief??'Transport-only fixture assignment.')
 await fs.copyFile(path.join(__dirname,'fixtures/local-outer.cjs'),path.join(project,'agent/node_modules/.bin/tsx'));await fs.chmod(path.join(project,'agent/node_modules/.bin/tsx'),0o755)
 const fakeHelix=`#!/usr/bin/env python3
import sys,os,json,pathlib,tty,zipfile,hashlib,time
root=pathlib.Path(os.environ['FIXTURE_ROOT']);args=sys.argv[1:]
with (root/'events.jsonl').open('a') as f:f.write(json.dumps({'kind':'helix','args':args,'cwd':os.getcwd(),'remote':os.environ.get('FIXTURE_REMOTE')})+'\\n')
if args[:2]==['task','author']:
 tty.setraw(0);print('\\x1b[2J\\x1b[HREADY\\r\\n>_ OpenAI Codex (fixture)\\r\\n› Ask Codex to do anything',flush=True);pending=b''
 while True:
  pending+=os.read(0,65536)
  if b'\\r' not in pending:continue
  line,pending=pending.split(b'\\r',1)
  if b'/quit' in line:
   j=pathlib.Path.home()/'.micro1-helix/journal/author/fixture-session';j.mkdir(parents=True,exist_ok=True)
   data=(json.dumps({'helix_event':'capture_started','recorded_at':int(time.time()),'session_id':'fixture-session'})+'\\n'+json.dumps({'helix_event':'capture_ended','recorded_at':int(time.time()),'complete':True})+'\\n').encode()
   (j/'events.jsonl').write_bytes(data)
   (j/'session.json').write_text(json.dumps({'id':'fixture-session','directory':os.getcwd(),'thread_id':'fixture-thread','pending_snapshot':None,'uploaded_digest':hashlib.sha256(data).hexdigest()}))
   print('\\r\\nDisconnected from this task. Any running work continues.\\r\\n',flush=True);break
  (pathlib.Path.cwd()/'instruction.md').write_text('fixture authored content')
  if os.environ.get('FIXTURE_CHAT'):
   j=pathlib.Path.home()/'.micro1-helix/journal/author/fixture-session';j.mkdir(parents=True,exist_ok=True)
   (j/'session.json').write_text(json.dumps({'id':'fixture-session','directory':os.getcwd()}))
   with (j/'events.jsonl').open('a') as events:
    for method in ('turn/start','turn/started','turn/completed'):
     print(json.dumps({'direction':'client' if method=='turn/start' else 'server','recorded_at':int(time.time()),'message':{'method':method,'params':{'threadId':'inner','turn':{'id':'one','status':'completed'}}}}),file=events)
  print('\\r\\nDONE\\r\\n',flush=True)
elif args[:2]==['task','download']:print(json.dumps({'ok':True,'data':{'directory':str(root/'linked-task')}}))
elif args[:2]==['task','status']:print(json.dumps({'ok':True,'data':{'task_id':os.environ.get('FIXTURE_TASK','fixture-task')}}))
elif args[:2]==['task','oracle']:print(json.dumps({'ok':True,'data':{'reward':1.0}}))
elif args[:2]==['task','zip']:
 destination=args[args.index('--destination')+1]
 with zipfile.ZipFile(destination,'x') as z:
  for p in pathlib.Path.cwd().rglob('*'):
   if p.is_file():z.write(p,p.relative_to(pathlib.Path.cwd()))
 print(destination)
else:print(json.dumps({'ok':True}))
`
 await fs.writeFile(path.join(bin,'helix'),fakeHelix,{mode:0o755})
 for(const name of ['uv','rv','codex'])await fs.writeFile(path.join(bin,name),'#!/bin/sh\nprintf "fixture tool ready\\n"\n',{mode:0o755})
 await fs.writeFile(path.join(bin,'docker'),`#!/usr/bin/env python3
import sys,os,json,hashlib,tarfile,io
args=sys.argv[1:]
if args and args[0]=='build' and os.environ.get('FIXTURE_BROWSER_FAIL')=='yes':sys.exit(7)
config=json.dumps({'architecture':'amd64','os':'linux','rootfs':{'diff_ids':['sha256:'+'c'*64]}}).encode()
config_id='sha256:'+hashlib.sha256(config).hexdigest()
if args[:2]==['image','inspect']:
 print(json.dumps({'Id':config_id,'Architecture':'amd64','Os':'linux','RootFS':{'Layers':['sha256:'+'c'*64]}}) if '{{json .}}' in args else config_id)
elif args and args[0]=='save':
 data={'manifest.json':json.dumps([{'Config':'config.json','RepoTags':['swegen-capture-browsers:pw1.48.0-b4bedaaee2a9']}]).encode(),'config.json':config}
 with tarfile.open(fileobj=sys.stdout.buffer,mode='w|') as tar:
  for name,content in data.items():
   info=tarfile.TarInfo(name);info.size=len(content);tar.addfile(info,io.BytesIO(content))
else:print('fixture docker ready')
`,{mode:0o755})
 const env={...process.env,HOME:path.join(root,'local-home'),PATH:bin+path.delimiter+process.env.PATH,FIXTURE_ROOT:root,FIXTURE_MUTATE:typeof mutate==='string'?mutate:mutate?'yes':'no',FIXTURE_QC:qc,FIXTURE_AUTH_FAIL:authFail?'yes':'no',FIXTURE_BROWSER_FAIL:browserFail?'yes':'no',NODE_OPTIONS:'--require '+path.join(__dirname,'fixtures/fake-daytona.cjs'),DAYTONA_API_KEY:'fixture-key',DAYTONA_SNAPSHOT:'fixture-snapshot',MEDIA_CAPTURE_KIT_DIR:kit,OPENROUTER_API_KEY:'fixture-provider-key-123456789',CODEX_MODEL:'fixture-model',CODEX_REASONING_EFFORT:'medium'}
 // Isolate provider selection from the operator's environment and auth files.
 env.SWEGEN_RV_MODE=settings.rvMode
 env.SWEGEN_SKIP_TASK_ZIP=settings.skipTaskZip?'1':undefined
 env.RV_AUTH_PATH=path.join(root,'rv-auth.json')
 if(settings.openrouterKey===false)env.OPENROUTER_API_KEY=undefined
 if(settings.rvAuthFile)await fs.writeFile(env.RV_AUTH_PATH,settings.rvAuthFile==='invalid'?'invalid fixture JSON':JSON.stringify({openrouter_api_key:'fixture-file-key-123456789'}))
 env.FIXTURE_PROVIDER_AUTH_FAIL=settings.providerAuthFail?'yes':'no'
 env.FIXTURE_RV_MODE_FAIL=settings.modeFail?'yes':'no'
 await fs.mkdir(path.join(env.HOME,'.codex'),{recursive:true})
 await fs.writeFile(path.join(env.HOME,'.codex/auth.json'),JSON.stringify(settings.codexLogin===false?{}:{tokens:{access_token:'fixture-codex-login'}}))
 env.CODEX_HOME=path.join(env.HOME,'.codex')
 const args=[path.join(project,'dist/index.js'),'--task-url','https://helix.micro1.ai/pipelines/p/tasks?task_id=fixture-task','--output-dir',path.join(root,'outputs')]
 if(!settings.briefOnly&&!settings.polish)args.push('--pr',settings.prUrl??'https://github.com/owner/repository/pull/123')
 if(settings.briefOnly||settings.extraBrief!==undefined)args.push('--brief-file',path.join(root,'assignment.md'))
 if(settings.polish){
  const prior=path.join(root,'previous-run'),qc=path.join(prior,'author-staging/qc-results')
  await fs.mkdir(qc,{recursive:true});await fs.writeFile(path.join(prior,'context.json'),JSON.stringify({taskDir:task}))
  const checks=['swemultimodal/probe-gameability'],result='gameability-final-rerun4.json'
  await fs.writeFile(path.join(qc,result),JSON.stringify({records:[{check_id:checks[0],status:'error',error:'prior saved failure'}]}))
  await fs.writeFile(path.join(qc,'ledger.json'),JSON.stringify({initial_judgment:1,attempts:{[checks[0]]:5},batches:[{status:'finished',snapshot:'old',checks,lanes:[{checks,result}]}]}))
  args.push('--polish','--task-dir',task,'--resume-from',prior)
 }
 if(dryRun)args.push('--dry-run')
 if(settings.chat){
  env.FIXTURE_CHAT='yes'
  env.CODEX_THREAD_ID='outer-task-chat'
  if(settings.gate){
   env.SWEGEN_HELIX_GATE_LOCK=settings.gate
   env.FIXTURE_TASK=settings.taskId
   args[2]=args[2].replace('fixture-task',settings.taskId)
  }
  await fs.unlink(path.join(project,'agent/node_modules/.bin/tsx')) // Starting an SDK outer must fail this fixture.
  await fs.writeFile(path.join(bin,'rv'),`#!/usr/bin/env python3
import sys,json
args=sys.argv
ids=['judgment-check'] if '--stage' in args else ['static'] if '--until' in args else [args[i+1] for i,a in enumerate(args) if a=='--check']
print(json.dumps({'records':[{'check_id':c,'status':'completed','output':{'outcome':'passed'}} for c in ids]}))
`)
  const cli=async(name,...arguments_)=>JSON.parse((await exec(process.execPath,[path.join(project,'dist',name+'.js'),...arguments_],{cwd:project,env,timeout:18000})).stdout)
  const start=()=>cli('runtime','start',...args.slice(1))
  const {context,operation}=await start()
  const call=(action,...params)=>cli('bridge-client',action,'--context',context,...params)
  const wait=id=>cli('runtime','wait','--context',context,'--operation',id)
  const status=()=>cli('runtime','status','--context',context)
  const complete=async(...params)=>(await wait((await call(...params)).operation)).result
  const events=async()=>(await fs.readFile(path.join(root,'events.jsonl'),'utf8')).trim().split('\n').filter(Boolean).map(JSON.parse)
  try{
   const ready=await wait(operation)
   assert.equal(ready.context,context,JSON.stringify(ready))
   const c=JSON.parse(await fs.readFile(context))
   assert.equal(c.client,'chat');assert.equal(c.workerId,null)
   assert.equal((await status()).threadId,'outer-task-chat')
   assert.equal((await events()).some(e=>e.kind==='create'),false)
   await settings.chat({context,c,start,call,wait,complete,status,events})
  }finally{
   if((await status()).state==='running'){
    await call('runtime-abort').catch(()=>{})
    await wait('finished')
   }
  }
  return
 }
 let result
 try{const r=await exec(process.execPath,args,{cwd:project,env,timeout:20000,maxBuffer:2*1024*1024});result={...r,code:0}}catch(e){result={stdout:e.stdout||'',stderr:e.stderr||'',code:e.code}}
 const events=(await fs.readFile(path.join(root,'events.jsonl'),'utf8')).trim().split('\n').filter(Boolean).map(JSON.parse)
 return {root,task,result,events}
}
test('whole local launcher records authoring, runs oracle locally, downloads logs then deletes compute',async t=>{
 const {root,task,result,events}=await fixture(t)
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 assert.match(result.stdout,/\$ helix doctor --output json/)
 assert.match(result.stdout,/\[inner\] \$ helix task author/)
 assert.doesNotMatch(result.stdout,/^fixture tool ready$|^\{"ok":true\}$|^remote check done$|Full text evidence/m)
 const helix=events.filter(x=>x.kind==='helix')
 assert.ok(helix.some(x=>x.args[1]==='author'))
 assert.equal(helix.filter(x=>x.args[1]==='oracle'&&x.cwd===task).length,1)
 assert.ok(helix.every(x=>!x.remote),'No Helix command may run in Daytona')
 assert.equal(events.filter(x=>x.kind==='create').length,1)
 const provider=events.findIndex(x=>x.kind==='remote-command'&&x.command.includes('urllib.request'))
 const subscription=events.findIndex(x=>x.kind==='remote-command'&&x.command.includes('/probe_preflight.py'))
 const author=events.findIndex(x=>x.kind==='helix'&&x.args[1]==='author')
 assert.ok(provider>=0&&subscription>provider&&author>subscription,'Default mode must validate both credentials before authoring')
 assert.equal(events.some(x=>x.kind==='remote-command'&&x.command==='rv mode codex'),false)
 const removed=events.findIndex(x=>x.kind==='delete')
 assert.ok(removed>events.findLastIndex(x=>x.kind==='download'))
 assert.equal(events.some(x=>x.kind==='stop'),false)
 assert.ok((await fs.readdir(path.join(root,'outputs'))).some(x=>x.includes('handoff')&&x.endsWith('.zip')))
 await assert.rejects(fs.access(path.join(root,'assignment.md')),{code:'ENOENT'})
 const run=path.join(root,'outputs/logs',(await fs.readdir(path.join(root,'outputs/logs')))[0])
 assert.match(await fs.readFile(path.join(run,'JOB.md'),'utf8'),/Assigned PR: https:\/\/github.com\/owner\/repository\/pull\/123/)
})
test('PR launch preserves optional special instructions in the generated job',async t=>{
 const notes='Keep the fix in the assigned package. Do not launch hosted evaluations.'
 const {root,result}=await fixture(t,false,'passed',false,false,false,{extraBrief:notes})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 const run=path.join(root,'outputs/logs',(await fs.readdir(path.join(root,'outputs/logs')))[0])
 const job=await fs.readFile(path.join(run,'JOB.md'),'utf8')
 assert.match(job,/Assigned PR: https:\/\/github.com\/owner\/repository\/pull\/123/)
 assert.ok(job.includes('Additional instructions:\n\n'+notes))
})
test('legacy brief-only launch remains supported',async t=>{
 const {root,result}=await fixture(t,false,'passed',false,false,false,{briefOnly:true})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 const run=path.join(root,'outputs/logs',(await fs.readdir(path.join(root,'outputs/logs')))[0])
 const job=await fs.readFile(path.join(run,'JOB.md'),'utf8')
 assert.ok(job.includes('Transport-only fixture assignment.'))
 assert.doesNotMatch(job,/Assigned PR:/)
})
test('invalid PR is rejected before local Helix operations or worker creation',async t=>{
 const {result,events}=await fixture(t,false,'passed',false,false,false,{prUrl:'https://github.com/owner/repository/issues/123'})
 assert.notEqual(result.code,0)
 assert.match(result.stderr,/--pr must be an HTTPS GitHub pull request URL/)
 assert.deepEqual(events,[])
})
test('post-oracle configuration change cannot produce a completed handoff or delete evidence',async t=>{
 const {root,result,events}=await fixture(t,true)
 assert.notEqual(result.code,0)
 assert.match(result.stderr,/final unchanged task|final LOCAL|final local|unchanged task|final.*oracle/i)
 assert.equal(events.some(x=>x.kind==='delete'),false)
 assert.equal(events.some(x=>x.kind==='stop'),true)
 assert.ok((await fs.readdir(path.join(root,'outputs'))).some(x=>x.includes('recovery-handoff')))
})

for(const change of ['prompt','metadata'])test(`small ${change} edit reuses the oracle and saved author session`,async t=>{
 const {root,result,events}=await fixture(t,change)
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 const helix=events.filter(x=>x.kind==='helix')
 assert.equal(helix.filter(x=>x.args[1]==='author').length,1)
 assert.equal(helix.filter(x=>x.args[1]==='oracle').length,1)
 const run=path.join(root,'outputs/logs',(await fs.readdir(path.join(root,'outputs/logs')))[0])
 const reuse=JSON.parse(await fs.readFile(path.join(run,'author-staging/oracle-reuse.json'),'utf8'))
 assert.notEqual(reuse.oracleInput,reuse.currentInput)
 assert.match(reuse.executionInput,/^[a-f0-9]{64}$/)
})

test('oracle reuse after a small edit does not accept a stale QC completion',async t=>{
 const {result,events}=await fixture(t,'prompt-stale-qc')
 assert.notEqual(result.code,0)
 assert.match(result.stderr,/Finalize QC on the unchanged final task/)
 assert.equal(events.filter(x=>x.kind==='helix'&&x.args[1]==='oracle').length,1)
 assert.equal(events.some(x=>x.kind==='delete'),false)
})

test('a passing oracle cannot hide unresolved QC or delete its recovery worker',async t=>{
 const {root,result,events}=await fixture(t,false,'unresolved')
 assert.notEqual(result.code,0)
 assert.match(result.stderr,/QC incomplete/)
 assert.equal(events.some(x=>x.kind==='delete'),false)
 assert.equal(events.some(x=>x.kind==='stop'),true)
 assert.ok((await fs.readdir(path.join(root,'outputs'))).some(x=>x.includes('recovery-handoff')))
})
test('an evidenced dispute returns commentary without a submission note or clean-QC claim',async t=>{
 const {root,task,result}=await fixture(t,false,'disputed')
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 assert.match(result.stdout,/Review handoff packaged/)
 assert.match(result.stdout,/swemultimodal\/probe-gameability: Excluded behavior/)
 assert.doesNotMatch(result.stdout,/QC passed/)
 await assert.rejects(fs.access(path.join(task,'disputes.md')))
 assert.ok((await fs.readdir(path.join(root,'outputs'))).some(x=>x.includes('review-handoff')))
})
test('live subscription preflight fails before either task agent starts',async t=>{
 const {result,events}=await fixture(t,false,'passed',true)
 assert.notEqual(result.code,0)
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='author'),false)
 assert.equal(events.some(x=>x.kind==='delete'),false)
 assert.equal(events.some(x=>x.kind==='stop'),true)
})

test('compute-only dry run never claims task completion or a QC pass',async t=>{
 const {result,events}=await fixture(t,false,'passed',false,true)
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 assert.match(result.stdout,/no task agents or QC ran/)
 assert.doesNotMatch(result.stdout,/QC passed|Handoff packaged/)
 assert.equal(events.some(x=>x.kind==='helix'),false)
})
test('missing browser bundle fails before creating any billed worker or task agent',async t=>{
 const {result,events}=await fixture(t,false,'passed',false,false,true)
 assert.notEqual(result.code,0)
 assert.match(result.stderr,/browser preparation failed before worker creation/i)
 assert.equal(events.some(x=>x.kind==='create'),false)
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='author'),false)
})


test('default OpenRouter mode still reads and validates the configured rv auth file',async t=>{
 const {root,result,events}=await fixture(t,false,'passed',false,false,false,{openrouterKey:false,rvAuthFile:true})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 const remote=JSON.parse(await fs.readFile(path.join(root,'remote/root/.rv/auth.json'),'utf8'))
 assert.equal(remote.openrouter_api_key,'fixture-file-key-123456789')
 assert.ok(events.some(x=>x.kind==='remote-command'&&x.command==='rv mode openrouter'))
 assert.ok(events.some(x=>x.kind==='remote-command'&&x.command.includes('https://openrouter.ai/api/v1/key')))
})

test('Codex mode needs no OpenRouter key or auth file and selects official mode after live login validation',async t=>{
 const {root,result,events}=await fixture(t,false,'passed',false,false,false,{rvMode:'codex',openrouterKey:false})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 await assert.rejects(fs.access(path.join(root,'rv-auth.json')),{code:'ENOENT'})
 await assert.rejects(fs.access(path.join(root,'remote/root/.rv/auth.json')),{code:'ENOENT'})
 const subscription=events.findIndex(x=>x.kind==='remote-command'&&x.command.includes('/probe_preflight.py'))
 const mode=events.findIndex(x=>x.kind==='remote-command'&&x.command==='rv mode codex')
 const author=events.findIndex(x=>x.kind==='helix'&&x.args[1]==='author')
 assert.ok(subscription>=0&&mode>subscription&&author>mode,'Mode selection must follow real subscription preflight and precede agents')
 assert.equal(events.some(x=>x.kind==='remote-command'&&(x.command==='rv mode openrouter'||x.command.includes('urllib.request'))),false)
})

test('Codex mode ignores unusable OpenRouter credentials rather than validating or transferring them',async t=>{
 const {root,result,events}=await fixture(t,false,'passed',false,false,false,{rvMode:'codex',rvAuthFile:'invalid',providerAuthFail:true})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 await assert.rejects(fs.access(path.join(root,'remote/root/.rv/auth.json')),{code:'ENOENT'})
 assert.equal(events.some(x=>x.kind==='remote-command'&&x.command.includes('urllib.request')),false)
})

test('Codex mode rejects a failed live subscription before mode selection, agents or QC',async t=>{
 const {result,events}=await fixture(t,false,'passed',true,false,false,{rvMode:'codex',openrouterKey:false})
 assert.notEqual(result.code,0)
 assert.ok(events.some(x=>x.kind==='remote-command'&&x.command.includes('/probe_preflight.py')))
 assert.equal(events.some(x=>x.kind==='remote-command'&&x.command==='rv mode codex'),false)
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='author'),false)
 assert.equal(events.some(x=>x.kind==='session'),false)
 assert.equal(events.some(x=>x.kind==='stop'),true)
})

test('Codex mode rejects an invalid login file without falling back to an OpenRouter key',async t=>{
 const {result,events}=await fixture(t,false,'passed',false,false,false,{rvMode:'codex',codexLogin:false})
 assert.notEqual(result.code,0)
 assert.match(result.stderr,/Codex probe login is missing/)
 assert.equal(events.some(x=>x.kind==='remote-command'&&x.command.includes('urllib.request')),false)
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='author'),false)
 assert.equal(events.some(x=>x.kind==='session'),false)
 assert.equal(events.some(x=>x.kind==='stop'),true)
})

test('failure to select official Codex mode stops startup after authenticated preflight',async t=>{
 const {result,events}=await fixture(t,false,'passed',false,false,false,{rvMode:'codex',openrouterKey:false,modeFail:true})
 assert.notEqual(result.code,0)
 assert.match(result.stderr,/rv mode codex/)
 assert.ok(events.some(x=>x.kind==='remote-command'&&x.command.includes('/probe_preflight.py')))
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='author'),false)
 assert.equal(events.some(x=>x.kind==='stop'),true)
})

test('unsupported rv mode is rejected before any worker or local task operation',async t=>{
 const {result,events}=await fixture(t,false,'passed',false,false,false,{rvMode:'unsupported',openrouterKey:false})
 assert.notEqual(result.code,0)
 assert.match(result.stderr,/SWEGEN_RV_MODE must be openrouter or codex/)
 assert.deepEqual(events,[])
})

test('Codex-mode dry run remains auth-free and transport-only',async t=>{
 const {result,events}=await fixture(t,false,'passed',false,true,false,{rvMode:'codex',openrouterKey:false,codexLogin:false})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 assert.match(result.stdout,/no task agents or QC ran/)
 assert.equal(events.some(x=>x.kind==='remote-command'&&(/rv mode |subscription_login_present|probe_preflight.py|urllib.request/).test(x.command)),false)
 assert.equal(events.some(x=>x.kind==='helix'),false)
})

test('default OpenRouter mode still rejects failed provider authentication before agents',async t=>{
 const {result,events}=await fixture(t,false,'passed',false,false,false,{providerAuthFail:true})
 assert.notEqual(result.code,0)
 assert.ok(events.some(x=>x.kind==='remote-command'&&x.command.includes('urllib.request')))
 assert.equal(events.some(x=>x.kind==='remote-command'&&x.command.includes('/probe_preflight.py')),false)
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='author'),false)
 assert.equal(events.some(x=>x.kind==='stop'),true)
})


test('whole polishing launch restores prior QC before authoring and preserves the linked draft',async t=>{
 const {root,task,result,events}=await fixture(t,false,'passed',false,false,false,{polish:true})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='download'),false)
 const remote=JSON.parse(await fs.readFile(path.join(root,'remote/home/daytona/author-staging/qc/ledger.json'),'utf8'))
 assert.equal(remote.attempts['swemultimodal/probe-gameability'],5)
 const original=JSON.parse(await fs.readFile(path.join(root,'remote/home/daytona/author-staging/qc/gameability-final-rerun4.json'),'utf8'))
 assert.equal(original.records[0].status,'error')
 const restored=events.findIndex(x=>x.kind==='remote-command'&&x.command.includes('Prior QC records and retry ledger restored'))
 const author=events.findIndex(x=>x.kind==='helix'&&x.args[1]==='author')
 assert.ok(restored>=0&&author>restored)
 const run=path.join(root,'outputs/logs',(await fs.readdir(path.join(root,'outputs/logs')))[0])
 const context=JSON.parse(await fs.readFile(path.join(run,'context.json'),'utf8'))
 assert.equal(context.mode,'polish');assert.equal(context.taskDir,task)
 assert.match(await fs.readFile(path.join(run,'JOB.md'),'utf8'),/POLISH EXISTING DRAFT/)
 const final=JSON.parse(await fs.readFile(path.join(run,'author-staging/qc-results/ledger.json'),'utf8'))
 assert.equal(final.attempts['swemultimodal/probe-gameability'],6)
})

test('skip task ZIP still requires author trace, QC, oracle and evidence cleanup',async t=>{
 const {root,task,result,events}=await fixture(t,false,'passed',false,false,false,{skipTaskZip:true})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 assert.ok(events.some(x=>x.kind==='helix'&&x.args[1]==='author'))
 assert.equal(events.filter(x=>x.kind==='helix'&&x.args[1]==='oracle'&&x.cwd===task).length,1)
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='zip'),false)
 assert.equal((await fs.readdir(path.join(root,'outputs'))).some(x=>x.endsWith('.zip')),false)
 assert.equal(await fs.readFile(path.join(task,'instruction.md'),'utf8'),'fixture authored content')
 assert.ok(events.findIndex(x=>x.kind==='delete')>events.findLastIndex(x=>x.kind==='download'))
 assert.match(result.stdout,/ZIP delivery skipped/)
 assert.doesNotMatch(result.stdout,/Handoff packaged|handoff packaged/)
})
test('skip task ZIP cannot hide unresolved QC or delete recovery evidence',async t=>{
 const {root,result,events}=await fixture(t,false,'unresolved',false,false,false,{skipTaskZip:true})
 assert.notEqual(result.code,0)
 assert.equal(events.some(x=>x.kind==='helix'&&x.args[1]==='zip'),false)
 assert.equal(events.some(x=>x.kind==='delete'),false)
 assert.equal(events.some(x=>x.kind==='stop'),true)
 const run=path.join(root,'outputs/logs',(await fs.readdir(path.join(root,'outputs/logs')))[0])
 assert.match(await fs.readFile(path.join(run,'author-staging/failure-summary.md'),'utf8'),/Incomplete/)
})

test('linked polishing starts compute without a task status writer but keeps native author and oracle',async t=>{
 const {root,result,events}=await fixture(t,false,'passed',false,false,false,{polish:true,nativeMarker:true})
 assert.equal(result.code,0,result.stdout+'\n'+result.stderr)
 const helix=events.filter(x=>x.kind==='helix')
 assert.equal(helix.some(x=>x.args[0]==='task'&&x.args[1]==='status'),false)
 assert.ok(helix.some(x=>x.args[1]==='author'))
 assert.equal(helix.filter(x=>x.args[1]==='oracle').length,1)
 const run=path.join(root,'outputs/logs',(await fs.readdir(path.join(root,'outputs/logs')))[0])
 const binding=JSON.parse(await fs.readFile(path.join(run,'helix-task-binding.json'),'utf8'))
 assert.equal(binding.method,'native-workspace-marker');assert.equal(binding.taskId,'fixture-task')
})

test('chat runtime starts once, waits for real operations, and only packages on explicit finish',async t=>{
 await fixture(t,false,'passed',false,false,false,{chat:async({c,context,start,call,wait,complete,status,events})=>{
  await assert.rejects(start(),/already has a live controller/)
  await assert.rejects(call('runtime-finish'),/traces/)
  await call('checkpoint','--phase','reproduction','--next','Inspect captures')
  assert.equal((await status()).next.action,'Inspect captures')
  const script=path.join(c.staging,'check.sh')
  await fs.writeFile(script,"printf 'hello from fixture'")
  const accepted=await call('worker-run','--file',script)
  assert.equal((await status()).active[0].operation,accepted.operation)
  const receipt=await wait(accepted.operation)
  assert.equal(receipt.result.logs?.stdout,'hello from fixture',JSON.stringify(receipt))
  assert.deepEqual(await wait(receipt.operation),receipt)
  assert.equal((await events()).filter(x=>x.kind==='session').length,1)
  assert.ok(JSON.parse(await fs.readFile(context)).workerId)
  assert.equal((await complete('inner-start')).event,'connected')
  await assert.rejects(call('qc-run'),/writer/)
  const turn=await complete('inner-send','--file',script)
  assert.equal(turn.event,'turn_finished',JSON.stringify(turn))
  assert.equal(turn.traceSaved,false)
  assert.equal((await complete('inner-exit')).traceSaved,true)
  const preflight=await complete('qc-run','--checks','preflight')
  assert.equal(preflight.exitCode,0,JSON.stringify(preflight))
  const batch=await complete('qc-run')
  assert.equal(batch.qc?.status,'passed',JSON.stringify(batch))
  const ledger=JSON.parse(await fs.readFile(path.join(c.staging,'qc-results/ledger.json')))
  assert.equal(ledger.batches[1].lanes.length,5)
  assert.equal((await complete('oracle-start')).passed,true)
  assert.equal((await call('qc-finalize')).review.status,'passed')
  await fs.writeFile(path.join(c.staging,'validation-summary.md'),'Fixture validation')
  const prose=path.join(c.staging,'reasoning.md')
  await fs.writeFile(prose,'Fixture reasoning')
  await call('outer-save-text','--file',prose)
  assert.equal((await status()).state,'running')
  const end=await wait((await call('runtime-finish')).operation)
  assert.equal(end.state,'completed',JSON.stringify(end))
  assert.equal((await status()).state,'completed')
  await fs.access(end.delivery)
  const history=await events()
  assert.equal(history.filter(x=>x.kind==='create').length,1)
  assert.ok(history.findIndex(x=>x.kind==='delete')>history.findLastIndex(x=>x.kind==='download'))
 }})
})
test('chat abort before remote work never bills a worker or certifies a draft',async t=>{
 await fixture(t,false,'passed',false,false,false,{skipTaskZip:true,chat:async({call,wait,events})=>{
  const result=await wait((await call('runtime-abort','--reason','test interrupted')).operation)
  assert.equal(result.state,'incomplete')
  assert.match(result.error,/test interrupted/)
  assert.equal((await events()).some(x=>x.kind==='create'),false)
 }})
})
test('aborting an idle chat writer saves its native capture but does not pass delivery',async t=>{
 await fixture(t,false,'passed',false,false,false,{skipTaskZip:true,chat:async({c,complete,call,wait})=>{
  assert.equal((await complete('inner-start')).event,'connected')
  const end=await wait((await call('runtime-abort','--reason','recovery fixture')).operation)
  assert.equal(end.state,'incomplete')
  assert.match(await fs.readFile(path.join(c.logs,'inner-1/terminal.txt'),'utf8'),/traceSaved: true/)
  assert.equal((await wait('ready')).state,'incomplete','a closed run is not ready for new work')
 }})
})
test('chat provisioning failure preserves evidence and stops exactly one recovery worker',async t=>{
 await fixture(t,false,'passed',true,false,false,{skipTaskZip:true,chat:async({call,wait,events})=>{
  await call('worker-sync')
  const result=await wait('finished')
  assert.equal(result.state,'incomplete')
  const history=await events()
  assert.equal(history.filter(x=>x.kind==='create').length,1)
  assert.ok(history.some(x=>x.kind==='stop'))
  assert.ok(!history.some(x=>x.kind==='delete'))
 }})
})

test('five independent task chats share one writer without client polling or extra workers',async t=>{
 const directory=await fs.mkdtemp(path.join(os.tmpdir(),'swegen-parallel-'))
 t.after(()=>fs.rm(directory,{recursive:true,force:true}))
 const gate=path.join(directory,'private/writer.lock')
 const started=[],released=[]
 let ready
 const barrier=new Promise(resolve=>{ready=resolve})
 const deadline=setTimeout(()=>ready(),15000)
 t.after(()=>clearTimeout(deadline))
 const runs=Array.from({length:5},(_,i)=>fixture(t,false,'passed',false,false,false,{
  gate,taskId:'assignment-'+i,skipTaskZip:true,chat:async({c,complete,call,wait,events})=>{
   started.push(i)
   if(started.length===5)ready()
   await barrier
   assert.equal((await complete('inner-start')).event,'connected')
   const closed=await complete('inner-exit')
   assert.equal(closed.traceSaved,true)
   released.push(i)
   const result=await wait((await call('runtime-abort','--reason','end of writer fixture')).operation)
   assert.equal(result.state,'incomplete')
   const requests=(await fs.readFile(path.join(c.logs,'bridge-events.jsonl'),'utf8')).trim().split('\n').map(l=>JSON.parse(l).request.action)
   assert.deepEqual(requests,['inner-start','inner-exit','runtime-abort'])
   assert.ok(!(await events()).some(e=>e.kind==='create'))
  }
 }))
 const results=await Promise.allSettled(runs)
 for(const result of results)if(result.status==='rejected')throw result.reason
 assert.equal(released.length,5)
})
