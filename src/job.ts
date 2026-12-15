import * as path from 'node:path'

export type CliOptions = {
  taskUrl: string
  prUrl: string
  briefFile: string
  dryRun: boolean
  authSmoke: boolean
  outputDir: string
  taskDir: string
  polish: boolean
  resumeFrom: string
}

export function usage(): string {
  return [
    'Usage:',
    '  npm run start -- --task-url <helix-url> --pr <github-pr-url> [--brief-file <notes.md>] [--task-dir <downloaded-folder>] [--output-dir <path>]',
    '  npm run start -- --task-url <helix-url> --pr <github-pr-url> --dry-run',
    '  npm run start -- --polish --task-url <helix-url> --task-dir <draft-folder> [--resume-from <prior-run-directory>] [--brief-file <notes.md>]',
    '  npm run start -- --auth-smoke',
    '',
    'The task already exists on Helix. Its downloaded template supplies metadata and IDs.',
    '--pr identifies the assigned GitHub pull request; the agent derives its base, behavior and reproduction.',
    '--brief-file optionally adds special instructions or limits. Existing brief-only assignments remain supported.',
    '--task-dir reuses an already downloaded local task; otherwise Helix downloads it locally.',
    '--polish audits and completes the existing draft, preserving valid work and its scope; no PR is required.',
    '--resume-from restores prior QC results and retry counts; supply it whenever the draft has prior QC.',
    '--dry-run tests the compute worker and transfer without either agent or pairing.',
    '--auth-smoke makes one local Codex test call; it creates no Daytona worker.',
  ].join('\n')
}

export function parseArgs(args: string[], defaultOutput = './outputs'): CliOptions {
  let taskUrl = ''
  let prUrl = ''
  let briefFile = ''
  let outputDir = defaultOutput
  let taskDir = ''
  let dryRun = false
  let authSmoke = false
  let polish = false
  let resumeFrom = ''
  const flags = new Map<string, (value: string) => void>([
    ['--task-url', value => { taskUrl = value }],
    ['--pr', value => { prUrl = value }],
    ['--brief-file', value => { briefFile = value }],
    ['--output-dir', value => { outputDir = value }],
    ['--task-dir', value => { taskDir = value }],
    ['--resume-from', value => { resumeFrom = value }],
  ])
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i]
    if (arg === '--dry-run') { dryRun = true; continue }
    if (arg === '--auth-smoke') { authSmoke = true; continue }
    if (arg === '--polish') { polish = true; continue }
    const equals = arg.indexOf('=')
    const flag = equals < 0 ? arg : arg.slice(0, equals)
    const setter = flags.get(flag)
    if (!setter) throw new Error(`unknown argument: ${arg}`)
    const value = equals < 0 ? args[++i] : arg.slice(equals + 1)
    if (!value?.trim() || value.startsWith('--')) throw new Error(`${flag} requires a value`)
    setter(value)
  }
  if (polish && authSmoke) throw new Error('--polish and --auth-smoke are mutually exclusive')
  if (resumeFrom && !polish) throw new Error('--resume-from requires --polish')
  if (polish && !taskDir) throw new Error('--polish requires --task-dir; existing drafts are never downloaded over')
  if (dryRun && authSmoke) throw new Error('--dry-run and --auth-smoke are mutually exclusive')
  if (prUrl) {
    let pr: URL
    try { pr = new URL(prUrl) } catch { throw new Error('--pr must be an HTTPS GitHub pull request URL') }
    const match = /^\/([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)\/pull\/([1-9]\d*)\/?$/.exec(pr.pathname)
    if (pr.protocol !== 'https:' || pr.hostname !== 'github.com' || pr.port || pr.username || pr.password || !match) {
      throw new Error('--pr must be an HTTPS GitHub pull request URL')
    }
    prUrl = `https://github.com/${match[1]}/${match[2]}/pull/${match[3]}`
  }
  if (!authSmoke) {
    if (!taskUrl.trim()) throw new Error('--task-url is required')
    let url: URL
    try { url = new URL(taskUrl) } catch { throw new Error('invalid Helix task URL') }
    if (url.protocol !== 'https:' || !['helix.micro1.ai', 'stage.helix.micro1.ai'].includes(url.hostname) || url.username || url.password) {
      throw new Error('--task-url must be an HTTPS Helix task URL')
    }
    taskUrl = url.toString()
    if (!polish && !prUrl && !briefFile.trim()) throw new Error('--pr or --brief-file is required')
  }
  if (!outputDir.trim()) throw new Error('--output-dir cannot be empty')
  return { taskUrl, prUrl, briefFile: briefFile ? path.resolve(briefFile) : '', dryRun, authSmoke, outputDir: path.resolve(outputDir), taskDir: taskDir ? path.resolve(taskDir) : '', polish, resumeFrom: resumeFrom ? path.resolve(resumeFrom) : '' }
}

export function renderJobText(template: string, options: CliOptions, brief = ''): string {
  if (options.briefFile && !brief.trim()) throw new Error('assignment brief is empty')
  const assignment = [
    options.polish ? [
      'POLISH EXISTING DRAFT: ' + options.taskDir,
      'Audit the current task and saved evidence before edits. Preserve verified media, source/base, gold, tests, prompt and identity; repair demonstrated gaps instead of recreating the task.',
      'Use the existing task as the assignment. A supplied PR is context, not permission to replace the draft. Do not download over or move the linked folder.',
      options.resumeFrom ? 'Prior run and evidence: ' + options.resumeFrom + '. Read its context.json and author-staging, plus the new staging/polish-resume.json receipt. Prior QC records and retry counts are restored; never reset them. If judgment produced records, retry only affected check IDs. Follow the QC guide for an initial stage that failed without records.' : 'No prior run was supplied. Check for previous QC before spending. Do not start a fresh ledger if prior QC exists.',
      'Review snapshot/file dependencies, reuse valid results, and rerun only affected checks. Apply small revisions directly under the author skill without opening Helix or rerunning the oracle. Record substantive technical repairs and rerun the local oracle after changes to execution inputs, including shipped media, grading or environment. Preserve original failed/error reports; a passing oracle does not settle media necessity.',
      'Write the final validation summary around the finished task and list remaining limitations honestly. No hosted upload, evaluation or submission is authorized by polishing alone.',
    ].join('\n\n') : '',
    options.prUrl ? `Assigned PR: ${options.prUrl}\n\n${options.polish ? 'Use it to verify the existing draft scope and base; preserve established work.' : 'Determine the starting commit, intended behavior and reproduction from this PR, linked issues and downloaded task references.'}` : '',
    brief.trim() ? (options.prUrl || options.polish ? 'Additional instructions:\n\n' : '') + brief.trim() : '',
  ].filter(Boolean).join('\n\n')
  if (!assignment) throw new Error('assignment needs a PR or a nonempty brief')
  // Replace template tokens once, without interpreting token-shaped text in the supplied brief.
  const values: Record<string, string> = { TASK_URL: options.taskUrl, TASK_BRIEF: assignment }
  const rendered = template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, name: string) => {
    if (!(name in values)) throw new Error(`unknown job template variable: ${name}`)
    return values[name]
  })
  return rendered.endsWith('\n') ? rendered : `${rendered}\n`
}
