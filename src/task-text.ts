import {constants} from 'node:fs'
import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import {createHash} from 'node:crypto'

export function reasoningFileForTask(taskDir: string): string {
  const task = path.resolve(taskDir)
  let root = path.dirname(task)
  while (path.basename(root) !== 'tasks' && path.dirname(root) !== root) root = path.dirname(root)
  return path.basename(root) === 'tasks'
    ? path.join(path.dirname(root), 'reasonings', path.relative(root, task), 'reasoning.md')
    : path.join(path.dirname(task), 'reasonings', path.basename(task), 'reasoning.md')
}

async function prepareReasoningDirectory(task: string, destination: string): Promise<void> {
  // Refuse redirected directories as well as a symlink at the final file.
  const directory = path.dirname(destination)
  const missing: string[] = []
  let current = directory
  while (current !== path.dirname(current)) {
    const info = await fs.lstat(current).catch(error => {if (error.code === 'ENOENT') return undefined; throw error})
    if (info) {
      if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('Reasoning directory must be a regular directory')
    } else missing.unshift(current)
    current = path.dirname(current)
  }
  for (const folder of missing) {
    await fs.mkdir(folder).catch(error => {if (error.code !== 'EEXIST') throw error})
    const info = await fs.lstat(folder)
    if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('Reasoning directory must be a regular directory')
  }
  if ((await fs.readdir(directory)).some(name => name !== 'reasoning.md')) throw new Error('Each reasoning folder must contain only reasoning.md')
  if (directory === task || directory.startsWith(task + path.sep)) throw new Error('Reasoning must live outside the task')
}

// The user explicitly assigns these two documents to the outer agent. Keep this
// narrow path separate from the recorded inner's technical task-file changes.
export async function saveTaskText(context: {staging: string; taskDir: string; logs: string}, file: string, name = path.basename(file)) {
  if (!['instruction.md', 'reasoning.md'].includes(name)) throw new Error('Only instruction.md and reasoning.md can be saved by the outer text writer')
  const staging = await fs.realpath(context.staging), source = await fs.realpath(file)
  const relative = path.relative(staging, source)
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('Task text source must be inside current author staging')
  const text = await fs.readFile(source, 'utf8')
  if (!text.trim() || text.includes('\0') || Buffer.byteLength(text) > 131072 || /\[REMOVE ME:|\[State the task in terms/.test(text)) throw new Error('Task text is empty, invalid or still a template')
  const task = await fs.realpath(context.taskDir)
  await fs.access(path.join(task, 'task.toml'))
  const external = name === 'reasoning.md'
  const destination = external ? reasoningFileForTask(task) : path.join(task, name)
  if (external) await prepareReasoningDirectory(task, destination)
  const legacy = external ? path.join(task, name) : undefined
  const legacyInfo = legacy && await fs.lstat(legacy).catch(error => {if (error.code === 'ENOENT') return undefined; throw error})
  if (legacyInfo && (!legacyInfo.isFile() || legacyInfo.isSymbolicLink())) throw new Error('Legacy task reasoning must be a regular file')
  const prior = legacyInfo ? await fs.readFile(legacy!) : undefined
  if (prior) {
    const hash = createHash('sha256').update(prior).digest('hex')
    await fs.writeFile(path.join(staging, `reasoning-before-migration-${hash}.md`), prior, {flag: 'wx', mode: 0o600})
      .catch(async error => {
        if (error.code !== 'EEXIST') throw error
        const backup = path.join(staging, `reasoning-before-migration-${hash}.md`)
        const info = await fs.lstat(backup)
        if (!info.isFile() || info.isSymbolicLink() || !(await fs.readFile(backup)).equals(prior))
          throw new Error('Existing reasoning migration backup is invalid')
      })
  }
  const handle = await fs.open(destination, constants.O_WRONLY | constants.O_CREAT | constants.O_TRUNC | constants.O_NOFOLLOW, 0o644)
  try {await handle.writeFile(text); await handle.sync()} finally {await handle.close()}
  if (prior) {
    if (!(await fs.readFile(legacy!)).equals(prior)) throw new Error('Task reasoning changed during migration; original remains in place')
    await fs.unlink(legacy!)
  }
  const sha256 = createHash('sha256').update(text).digest('hex')
  const taskChanged = !external || Boolean(prior)
  await fs.appendFile(path.join(context.logs, 'outer-text-writes.jsonl'), JSON.stringify({timestamp: new Date().toISOString(), name, saved: destination, sha256, bytes: Buffer.byteLength(text), taskChanged}) + '\n', {mode: 0o600})
  return {saved: destination, sha256, bytes: Buffer.byteLength(text), taskChanged, note: taskChanged
    ? 'Task prose changed; review affected prompt/media QC. Unchanged executable inputs can reuse a passing local oracle.'
    : 'External platform reasoning saved; task inputs are unchanged'}
}
