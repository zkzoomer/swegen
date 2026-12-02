const {test}=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),{execFile}=require('node:child_process'),{promisify}=require('node:util')
const {stagePolishResume,provisionPolishResume}=require('../dist/polish.js')
const exec=promisify(execFile)
async function fixture(t){
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'swegen-polish-'));t.after(()=>fs.rm(root,{recursive:true,force:true}))
 const task=path.join(root,'task'),prior=path.join(root,'prior'),staging=path.join(root,'staging'),qc=path.join(prior,'author-staging/qc-results')
 for(const p of [task,staging,qc])await fs.mkdir(p,{recursive:true})
 await fs.writeFile(path.join(task,'instruction.md'),'Keep the existing draft.')
 await fs.writeFile(path.join(prior,'context.json'),JSON.stringify({taskDir:task}))
 const ledger={initial_judgment:1,attempts:{'swemultimodal/probe-gameability':5},batches:[{status:'finished',snapshot:'old-input',checks:['swemultimodal/probe-gameability'],lanes:[{checks:['swemultimodal/probe-gameability'],result:'gameability-final-rerun4.json',records:[{check_id:'swemultimodal/probe-gameability',status:'error'}]}]}]}
 const result=JSON.stringify({records:[{check_id:'swemultimodal/probe-gameability',status:'error',error:'saved failure'}]})+'\n'
 await fs.writeFile(path.join(qc,'ledger.json'),JSON.stringify(ledger,null,2)+'\n');await fs.writeFile(path.join(qc,'gameability-final-rerun4.json'),result)
 return {root,task,prior,staging,qc,ledger,result}
}
test('polishing restores exact raw results and charged retry counts without task changes',async t=>{
 const f=await fixture(t),receipt=await stagePolishResume(f.prior,f.staging,f.task)
 assert.equal(receipt.attempts['swemultimodal/probe-gameability'],5)
 for(const name of ['ledger.json','gameability-final-rerun4.json'])assert.deepEqual(await fs.readFile(path.join(f.qc,name)),await fs.readFile(path.join(f.staging,'qc-results',name)))
 assert.deepEqual(await fs.readdir(f.task),['instruction.md'])
 assert.equal(await fs.readFile(path.join(f.task,'instruction.md'),'utf8'),'Keep the existing draft.')
})
test('wrong-task evidence and unsafe/symlink result paths fail closed',async t=>{
 const f=await fixture(t),other=path.join(f.root,'other');await fs.mkdir(other)
 await assert.rejects(stagePolishResume(f.prior,f.staging,other),/different task/)
 f.ledger.batches[0].lanes[0].result='../secret.json';await fs.writeFile(path.join(f.qc,'ledger.json'),JSON.stringify(f.ledger))
 await assert.rejects(stagePolishResume(f.prior,f.staging,f.task),/Unsafe prior/)
 f.ledger.batches[0].lanes[0].result='escaped.json';await fs.writeFile(path.join(f.qc,'ledger.json'),JSON.stringify(f.ledger))
 await fs.writeFile(path.join(f.root,'external.json'),'private');await fs.symlink(path.join(f.root,'external.json'),path.join(f.qc,'escaped.json'))
 await assert.rejects(stagePolishResume(f.prior,f.staging,f.task),/escapes/)
})
test('existing probe reports cannot silently start a fresh ledger',async t=>{
 const f=await fixture(t),reports=path.join(f.task,'qc_artifacts/probes');await fs.mkdir(reports,{recursive:true});await fs.writeFile(path.join(reports,'gameability.md'),'Original finding')
 await assert.rejects(stagePolishResume('',f.staging,f.task),/retry counts must not reset/)
 await fs.rm(path.join(f.task,'qc_artifacts'),{recursive:true});assert.equal(await stagePolishResume('',f.staging,f.task),undefined)
})
test('worker import retains failures and refuses to overwrite a newer ledger',async t=>{
 const f=await fixture(t),receipt=await stagePolishResume(f.prior,f.staging,f.task),remote=path.join(f.root,'remote')
 const map=p=>p.replaceAll('/home/daytona/author-staging',remote)
 const sandbox={fs:{uploadFile:async(source,dest)=>fs.copyFile(source,map(dest))},process:{executeCommand:async(command)=>{
  try{const r=await exec('bash',['-c',map(command)],{maxBuffer:1024*1024});return {exitCode:0,result:r.stdout}}
  catch(e){return {exitCode:1,result:e.stderr}}
 }}}
 await fs.mkdir(remote)
 await provisionPolishResume(sandbox,f.staging,receipt)
 const ledger=path.join(remote,'qc/ledger.json');assert.deepEqual(JSON.parse(await fs.readFile(ledger,'utf8')),f.ledger)
 assert.equal(await fs.readFile(path.join(remote,'qc/gameability-final-rerun4.json'),'utf8'),f.result)
 await provisionPolishResume(sandbox,f.staging,receipt)
 const advanced={...f.ledger,attempts:{'swemultimodal/probe-gameability':6}};await fs.writeFile(ledger,JSON.stringify(advanced))
 await assert.rejects(provisionPolishResume(sandbox,f.staging,receipt),/Existing worker QC state differs/)
 assert.deepEqual(JSON.parse(await fs.readFile(ledger,'utf8')),advanced)
})
test('changing evidence after staging cannot be imported as verified results',async t=>{
 const f=await fixture(t),receipt=await stagePolishResume(f.prior,f.staging,f.task)
 await fs.writeFile(path.join(f.staging,'qc-results/ledger.json'),'{}')
 const sandbox={fs:{uploadFile:async()=>{throw new Error('Must not upload altered ledger')}},process:{executeCommand:async()=>({exitCode:0,result:''})}}
 await assert.rejects(provisionPolishResume(sandbox,f.staging,receipt),/evidence changed/)
})
