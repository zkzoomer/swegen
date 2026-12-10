const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path')
const {verifyTaskBinding}=require('../dist/task-binding.js')
const url='https://helix.micro1.ai/pipelines/pipeline-id/tasks?task_id=task-id'
const marker={contract_name:'CliWorkspaceMarkerV1',contract_version:1,task_id:'task-id',pipeline_id:'pipeline-id',workspace_id:'workspace-id'}
async function draft(t,value){
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'swegen-binding-'))
 t.after(()=>fs.rm(dir,{recursive:true,force:true}))
 if(value!==undefined)await fs.writeFile(path.join(dir,'.helix-workspace'),typeof value==='string'?value:JSON.stringify(value))
 return dir
}
test('linked polishing verifies native task and pipeline without requesting the shared writer',async t=>{
 const dir=await draft(t,marker)
 const before=await fs.readFile(path.join(dir,'.helix-workspace'))
 const proof=await verifyTaskBinding(dir,url,true,()=>{throw new Error('must not request task status')})
 assert.deepEqual(proof,{method:'native-workspace-marker',taskId:'task-id',pipelineId:'pipeline-id',workspaceId:'workspace-id'})
 assert.deepEqual(await fs.readFile(path.join(dir,'.helix-workspace')),before)
})
test('a wrong task or pipeline is rejected before status or compute',async t=>{
 for(const value of [{...marker,task_id:'other'},{...marker,pipeline_id:'other'}]){
  const dir=await draft(t,value)
  await assert.rejects(verifyTaskBinding(dir,url,true,()=>{throw new Error('status must not repair a mismatch')}),/does not match/)
 }
})
test('Helix 0.4 format 2 markers verify without status and reject mismatched identity',async t=>{
 const current={format:2,environment:'production',task_id:'task-id',pipeline_id:'pipeline-id',workspace_id:'workspace-id'}
 const dir=await draft(t,current)
 const before=await fs.readFile(path.join(dir,'.helix-workspace'))
 assert.deepEqual(await verifyTaskBinding(dir,url,true,()=>{throw new Error('status has no task ID in Helix 0.4')}),
  {method:'native-workspace-marker',taskId:'task-id',pipelineId:'pipeline-id',workspaceId:'workspace-id'})
 assert.deepEqual(await fs.readFile(path.join(dir,'.helix-workspace')),before)
 for(const change of [{task_id:'other'},{pipeline_id:'other'},{workspace_id:''}]){
  const invalid=await draft(t,{...current,...change})
  await assert.rejects(verifyTaskBinding(invalid,url,true,()=>{throw new Error('must not repair marker')}),/does not match|workspace_id/)
 }
})
test('incomplete native bindings and symlinks are rejected',async t=>{
 const dir=await draft(t,{...marker,workspace_id:''})
 await assert.rejects(verifyTaskBinding(dir,url,true,async()=>''),/workspace_id/)
 const linked=await draft(t);await fs.symlink(path.join(dir,'.helix-workspace'),path.join(linked,'.helix-workspace'))
 await assert.rejects(verifyTaskBinding(linked,url,true,async()=>''),/regular file/)
})
test('missing, old and unknown marker formats fall back to native status',async t=>{
 for(const value of [undefined,'old marker',{...marker,contract_version:2}]){
  const dir=await draft(t,value);let calls=0
  const proof=await verifyTaskBinding(dir,url,true,async()=>{calls++;return JSON.stringify({data:{task_id:'task-id'}})})
  assert.equal(calls,1);assert.equal(proof.method,'native-status')
 }
})
test('new-task flow still requires native status even with a marker',async t=>{
 const dir=await draft(t,marker);let calls=0
 await verifyTaskBinding(dir,url,false,async()=>{calls++;return JSON.stringify({data:{task_id:'task-id'}})})
 assert.equal(calls,1)
 await assert.rejects(verifyTaskBinding(dir,url,false,async()=>JSON.stringify({data:{task_id:'wrong'}})),/does not match/)
})
test('missing task URL identity is rejected without querying Helix',async t=>{
 const dir=await draft(t,marker)
 await assert.rejects(verifyTaskBinding(dir,'https://helix.micro1.ai/pipelines/pipeline-id/tasks',true,()=>{throw new Error('not called')}),/task_id/)
})
