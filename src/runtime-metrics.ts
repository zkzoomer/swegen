import {createReadStream, existsSync} from 'node:fs'
import * as path from 'node:path'
import {createInterface} from 'node:readline'
import {readStatus} from './runtime-state'

type Tokens = {input: number; cached: number; uncached: number; output: number}
type Counts = {elapsedMs: number; queuedMs: number; helixMs: number; bridgeCalls: number; statusCalls: number;
  results: number; resultBytes: number; responseCalls: number | null; outer: Tokens | null; inner: Tokens | null; innerSamples: number}

function counters(): Counts {
  return {elapsedMs: 0, queuedMs: 0, helixMs: 0, bridgeCalls: 0, statusCalls: 0, results: 0, resultBytes: 0,
    responseCalls: null, outer: null, inner: null, innerSamples: 0}
}
function add(sum: Counts, role: 'outer' | 'inner', input: number, cached: number, output: number) {
  if (![input, cached, output].every(n => Number.isSafeInteger(n) && n >= 0) || cached > input)
    throw new Error('Invalid token counters')
  const value = sum[role] ??= {input: 0, cached: 0, uncached: 0, output: 0}
  value.input += input
  value.cached += cached
  value.uncached += input - cached
  value.output += output
}
async function* records(file: string) {
  const stream = createReadStream(file)
  try {
    for await (const line of createInterface({input: stream})) {
      if (!line.trim()) continue
      try {yield JSON.parse(line)} catch {throw new Error('Invalid or incomplete JSONL in ' + path.basename(file))}
    }
  } finally {stream.destroy()}
}

// Use only explicitly supplied telemetry, not a scan of personal Codex history.
// Never turn one aggregate CLI turn into a guessed number of model calls.
export async function metrics(context: string, usageFile?: string) {
  const status = readStatus(context)
  const logs = path.dirname(context)
  const phases = new Map<string, Counts>(), total = counters()
  const at = (name: string) => {
    if (!phases.has(name)) phases.set(name, counters())
    return [total, phases.get(name)!]
  }
  const timeline: {name: string; time: number}[] = []
  const end = status.state === 'running' ? Date.now() : Date.parse(status.heartbeatAt)
  for await (const event of records(path.join(logs, 'runtime-events.jsonl'))) {
    if (event.type === 'phase') timeline.push({name: event.phase, time: Date.parse(event.at)})
    for (const sum of at(event.phase)) {
      if (event.type === 'request') {
        sum.bridgeCalls++
        if (/-(wait|read|status|logs)$/.test(event.action)) sum.statusCalls++
      }
      if (event.type === 'response' || event.type === 'result') {
        sum.resultBytes += event.bytes
        sum.results++
      }
      if (event.type === 'inner-usage') {
        const {samples, input, cached, output} = event.usage
        sum.innerSamples += samples
        add(sum, 'inner', input, cached, output)
      }
    }
  }
  for (const [i, phase] of timeline.entries()) {
    const elapsed = Math.max(0, (timeline[i + 1]?.time ?? end) - phase.time)
    for (const sum of at(phase.name)) sum.elapsedMs += elapsed
  }
  const phaseAt = (time: number) => {
    for (let i = timeline.length - 1; i >= 0; i--) if (timeline[i].time <= time) return timeline[i].name
    return 'startup'
  }
  const times = path.join(logs, 'helix-times.jsonl')
  if (existsSync(times)) for await (const event of records(times)) {
    for (const sum of at(phaseAt(event.enteredAt * 1000))) {
      sum.queuedMs += event.queuedMs
      sum.helixMs += event.heldMs ?? 0
    }
  }
  let waitToolCalls: number | null = null
  if (usageFile) {
    if (!status.threadId) throw new Error('No owning Codex thread ID for this runtime')
    const seen = new Set<string>()
    let currentThread: string | undefined
    const aggregates = []
    for await (const event of records(usageFile)) {
      if (event.type === 'thread.started') currentThread = event.thread_id
      if (event.type === 'turn.completed' && currentThread === status.threadId) aggregates.push(event.usage)
      if (event.type === 'item.completed' && currentThread === status.threadId && event.item?.tool === 'swegen_wait')
        waitToolCalls = (waitToolCalls ?? 0) + 1
      if (event.type !== 'token_usage_record') continue
      const {usage, thread_id, response_id} = event.payload
      const stamp = Date.parse(event.timestamp)
      if (!response_id || thread_id !== status.threadId || seen.has(response_id) ||
          !(stamp >= Date.parse(status.startedAt) && stamp <= end)) continue
      seen.add(response_id)
      for (const sum of at(phaseAt(stamp))) {
        sum.responseCalls = (sum.responseCalls ?? 0) + 1
        add(sum, 'outer', usage.input_tokens, usage.cached_input_tokens, usage.output_tokens)
      }
    }
    if (!seen.size) for (const usage of aggregates)
      add(total, 'outer', usage.input_tokens, usage.cached_input_tokens, usage.output_tokens)
    if (!total.outer) throw new Error('No matching usage records for this task thread')
  }
  return {taskId: status.taskId, threadId: status.threadId, state: status.state, total, waitToolCalls,
    phases: Object.fromEntries(phases), note: 'Null means unavailable. Inner samples are observed usage updates, not inferred calls. CLI aggregates cover the supplied turns only.'}
}
