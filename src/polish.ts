import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import {createHash, randomUUID} from 'node:crypto'
import {quoteShell} from './utils'

type FileReceipt = {name: string; sha256: string}
export type PolishResume = {sourceRun: string; priorStaging: string; taskDir: string; files: FileReceipt[]; attempts: Record<string, number>}
type Transport = {
  fs: {uploadFile(source: string, destination: string): Promise<unknown>}
  process: {executeCommand(command: string, cwd: string, env: undefined, timeout: number): Promise<{exitCode?: number; result: string}>}
}
const hash = (bytes: Buffer): string => createHash('sha256').update(bytes).digest('hex')
const safeName = /^[a-z0-9-]+\.json$/

export async function stagePolishResume(source: string, staging: string, task: string): Promise<PolishResume | undefined> {
  const taskDir = await fs.realpath(task)
  if (!source) {
    const reports = await fs.readdir(path.join(taskDir, 'qc_artifacts/probes')).catch(() => [])
    if (reports.some(name => name.endsWith('.md'))) throw new Error('Existing probe reports need --resume-from with their original QC ledger; retry counts must not reset')
    return undefined
  }
  const sourceRun = await fs.realpath(source)
  const context = JSON.parse(await fs.readFile(path.join(sourceRun, 'context.json'), 'utf8'))
  if (typeof context.taskDir !== 'string' || await fs.realpath(context.taskDir) !== taskDir) throw new Error('Prior run belongs to a different task folder')
  const priorStaging = await fs.realpath(path.join(sourceRun, 'author-staging'))
  const priorQc = await fs.realpath(path.join(priorStaging, 'qc-results'))
  if (!priorQc.startsWith(priorStaging + path.sep)) throw new Error('Prior QC directory escapes author staging')
  const ledgerFile = path.join(priorQc, 'ledger.json')
  const ledgerBytes = await fs.readFile(ledgerFile)
  const ledger = JSON.parse(ledgerBytes.toString())
  if (!Number.isSafeInteger(ledger.initial_judgment) || ledger.initial_judgment < 0 || !Array.isArray(ledger.batches) ||
      !ledger.attempts || typeof ledger.attempts !== 'object' || Array.isArray(ledger.attempts) ||
      Object.values(ledger.attempts).some(n => !Number.isSafeInteger(n) || (n as number) < 0)) throw new Error('Invalid prior QC ledger')
  const names = new Set<string>(['ledger.json'])
  for (const batch of ledger.batches) {
    if (!Array.isArray(batch.lanes)) throw new Error('Invalid prior QC lanes')
    for (const lane of batch.lanes) {
      if (typeof lane.result !== 'string' || !safeName.test(lane.result)) throw new Error('Unsafe prior QC result path')
      names.add(lane.result)
    }
  }
  const destination = path.join(staging, 'qc-results')
  await fs.mkdir(destination, {recursive: true, mode: 0o700})
  const files: FileReceipt[] = []
  for (const name of names) {
    const original = await fs.realpath(path.join(priorQc, name))
    if (!original.startsWith(priorQc + path.sep) || !(await fs.stat(original)).isFile()) throw new Error('Prior QC result escapes its directory')
    const bytes = name === 'ledger.json' ? ledgerBytes : await fs.readFile(original)
    await fs.writeFile(path.join(destination, name), bytes, {flag: 'wx', mode: 0o600})
    files.push({name, sha256: hash(bytes)})
  }
  const resume: PolishResume = {sourceRun, priorStaging, taskDir, files, attempts: ledger.attempts}
  await fs.writeFile(path.join(staging, 'polish-resume.json'), JSON.stringify(resume, null, 2) + '\n', {mode: 0o600})
  return resume
}

// Restore canonical raw records and the exact ledger before any new QC call. Never
// replace a newer worker ledger or silently turn a failed/error finding into PASS.
export async function provisionPolishResume(sandbox: Transport, staging: string, resume: PolishResume): Promise<void> {
  const root = '/home/daytona/author-staging/qc'
  const incoming = root + '/.resume-' + randomUUID()
  const setup = await sandbox.process.executeCommand('install -d -m 700 ' + quoteShell(incoming), '/home/daytona/author-staging', undefined, 30)
  if (setup.exitCode !== 0) throw new Error('Could not prepare QC resume directory: ' + setup.result)
  for (const file of resume.files) {
    if (!safeName.test(file.name)) throw new Error('Unsafe QC resume filename')
    const source = path.join(staging, 'qc-results', file.name)
    if (hash(await fs.readFile(source)) !== file.sha256) throw new Error('QC resume evidence changed: ' + file.name)
    await sandbox.fs.uploadFile(source, incoming + '/' + file.name)
  }
  const script = `import fcntl,hashlib,json,pathlib,shutil,sys
root,incoming=map(pathlib.Path,sys.argv[1:3])
files=json.loads(sys.argv[3])
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
with (root/'lock').open('a') as lock:
 fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
 for f in files:
  source=incoming/f['name']; target=root/f['name']
  assert sha(source)==f['sha256'],'QC resume transfer checksum mismatch'
  if target.exists():
   assert sha(target)==f['sha256'],'Existing worker QC state differs; collect its newer evidence first'
 for f in sorted(files,key=lambda f:f['name']=='ledger.json'):
  target=root/f['name']
  if not target.exists():(incoming/f['name']).replace(target)
shutil.rmtree(incoming)
print('Prior QC records and retry ledger restored without resetting attempts')
`
  const command = 'python3 -c ' + quoteShell(script) + ' ' + quoteShell(root) + ' ' + quoteShell(incoming) + ' ' + quoteShell(JSON.stringify(resume.files))
  const result = await sandbox.process.executeCommand(command, '/home/daytona/author-staging', undefined, 60)
  if (result.exitCode !== 0) throw new Error('QC resume refused: ' + result.result)
}
