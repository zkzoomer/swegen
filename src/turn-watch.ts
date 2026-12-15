import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import {matchingJournals} from './helix-journal'

// A progress hint, never a trace receipt. Start at the end of existing journals
// immediately before pasting one request. No copying or changing native records.
export class TurnWatch {
  private positions = new Map<string, number>()
  private request?: {file: string; thread: string; turn?: string}
  private sentAt = Date.now()
  private lastTotal = 0
  private tokens = {samples: 0, input: 0, cached: 0, output: 0}
  private constructor(private task: string, private roots: string[]) {}

  static async beforeSend(task: string, roots: string[]) {
    const watch = new TurnWatch(task, roots)
    for (const dir of await matchingJournals(task, roots)) {
      const file = path.join(dir, 'events.jsonl')
      const stat = await fs.stat(file).catch(error => {
        if (error.code !== 'ENOENT') throw error
      })
      watch.positions.set(file, stat?.size ?? 0)
    }
    return watch
  }

  private accept(file: string, line: string) {
    const {direction, message, recorded_at} = JSON.parse(line)
    if (!message || recorded_at * 1000 + 999 < this.sentAt) return
    const {method, params} = message
    const thread = params?.threadId
    if (!this.request && direction === 'client' && method === 'turn/start' && thread)
      this.request = {file, thread}
    if (!this.request || this.request.file !== file || thread !== this.request.thread || direction !== 'server') return
    const turn = params.turn
    if (method === 'turn/started' && turn?.id && !this.request.turn) this.request.turn = turn.id
    if (method === 'thread/tokenUsage/updated' && this.request.turn && params.turnId === this.request.turn) {
      const {last, total} = params.tokenUsage ?? {}
      if (total?.totalTokens > this.lastTotal && last &&
          [last.inputTokens, last.cachedInputTokens, last.outputTokens].every(n => Number.isSafeInteger(n) && n >= 0) &&
          last.cachedInputTokens <= last.inputTokens) {
        this.lastTotal = total.totalTokens
        this.tokens.samples++
        this.tokens.input += last.inputTokens
        this.tokens.cached += last.cachedInputTokens
        this.tokens.output += last.outputTokens
      }
    }
    if (method === 'turn/completed' && this.request.turn && turn?.id === this.request.turn)
      return {id: this.request.turn, status: String(turn.status ?? 'unknown'), usage: this.tokens.samples ? this.tokens : undefined}
  }

  async poll() {
    const files = this.request ? [this.request.file] :
      (await matchingJournals(this.task, this.roots)).map(dir => path.join(dir, 'events.jsonl'))
    for (const file of files) {
      const from = this.positions.get(file) ?? 0
      const handle = await fs.open(file, 'r').catch(error => {
        if (error.code !== 'ENOENT') throw error
      })
      if (!handle) continue
      try {
        const size = (await handle.stat()).size
        if (size < from) throw new Error('Helix journal was truncated; inspect the active terminal')
        if (size === from) continue
        const chunk = Buffer.alloc(Math.min(size - from, 8 * 1024 * 1024))
        const {bytesRead} = await handle.read(chunk, 0, chunk.length, from)
        // Leave an in-progress record (including partial UTF-8) for the next read.
        const end = chunk.subarray(0, bytesRead).lastIndexOf(10)
        if (end < 0 && bytesRead === 8 * 1024 * 1024) throw new Error('Oversized Helix event; inspect the active terminal')
        if (end < 0) continue
        this.positions.set(file, from + end + 1)
        for (const line of chunk.toString('utf8', 0, end).split('\n')) {
          if (!line) continue
          const result = this.accept(file, line)
          if (result) return result
        }
      } finally {await handle.close()}
    }
    if (!this.request?.turn && Date.now() - this.sentAt > 90_000)
      throw new Error('No matching native turn start; inspect inner-read before retrying. Do not resend blindly.')
  }
}
