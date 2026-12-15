import {fork} from 'node:child_process'
import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import {createInterface} from 'node:readline'
import {awaitResult, readStatus} from './runtime-state'
import {metrics} from './runtime-metrics'
import * as dotenv from 'dotenv'

const usage = `Task-chat runtime (no SDK outer)
  start --task-url URL --pr URL [--task-dir DIR] [--brief-file FILE] [--output-dir DIR]
  status --context FILE
  metrics --context FILE [--usage JSONL]
  wait --context FILE --operation ready|ID|finished
  mcp [--output-dir DIR]  # read-only swegen_wait over stdio
Use the context's bridge helper for task operations, runtime-finish and runtime-abort.`

function start(args: string[]) {
  // Detach only the service. It owns worker TTL, native cleanup and completion,
  // even when the chat or the CLI which started it disconnects.
  return new Promise((resolve, reject) => {
    const child = fork(path.join(__dirname, 'index.js'), ['--runtime-only', ...args], {
      detached: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'],
    })
    child.once('error', reject)
    child.once('exit', code => reject(new Error('Controller exited before accepting start: ' + code)))
    child.once('message', (message: {error?: string}) => {
      child.disconnect()
      child.unref()
      if (message.error) reject(new Error(message.error))
      else resolve(message)
    })
  })
}

const waitTool = {
  name: 'swegen_wait',
  description: 'Wait once for an accepted swegen operation. Pass the exact context and operation returned by start or the task bridge. Cancellation detaches without cancelling work.',
  inputSchema: {type: 'object', additionalProperties: false, required: ['context', 'operation'],
    properties: {context: {type: 'string'}, operation: {type: 'string'}}},
  annotations: {readOnlyHint: true, openWorldHint: false},
}

// A narrow stdio MCP transport: no command execution, author input, credentials,
// socket access, arbitrary paths or scheduling. The CLI uses the same waiter.
async function serveWaits(output: string) {
  const calls = new Map<number | string, AbortController>()
  const send = (message: object) => process.stdout.write(JSON.stringify({jsonrpc: '2.0', ...message}) + '\n')
  async function handle(request: any) {
    const {id, method, params} = request
    const reply = (result: unknown) => send({id, result})
    if (method === 'notifications/cancelled') return calls.get(params.requestId)?.abort()
    if (id == null) return
    if (method === 'initialize') return reply({
      protocolVersion: ['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25'].includes(params.protocolVersion) ? params.protocolVersion : '2025-11-25',
      capabilities: {tools: {}}, serverInfo: {name: 'swegen-wait', version: '1.0.0'},
    })
    if (method === 'ping') return reply({})
    if (method === 'tools/list') return reply({tools: [waitTool]})
    if (method !== 'tools/call' || params?.name !== waitTool.name)
      return send({id, error: {code: -32601, message: 'Unknown method or tool'}})
    const controller = new AbortController()
    calls.set(id, controller)
    const timer = setTimeout(() => controller.abort(new Error('Wait deadline reached; reattach by operation ID')), 9 * 3600_000)
    try {
      const {context, operation} = params.arguments
      const root = await fs.realpath(path.join(output, 'logs'))
      const run = await fs.realpath(path.dirname(context))
      if (typeof operation !== 'string' || path.basename(context) !== 'context.json' ||
          path.dirname(run) !== root || !/^run-[a-zA-Z0-9]+$/.test(path.basename(run)) ||
          await fs.realpath(path.join(run, 'operations')) !== path.join(run, 'operations'))
        throw new Error('Expected a task runtime under the configured output directory')
      const result = await awaitResult(context, operation, controller.signal)
      reply({content: [{type: 'text', text: JSON.stringify(result)}]})
    } catch (error) {
      reply({isError: true, content: [{type: 'text', text: String(error)}]})
    } finally {clearTimeout(timer); calls.delete(id)}
  }
  for await (const line of createInterface({input: process.stdin})) {
    try {
      void handle(JSON.parse(line)).catch(() => send({id: null, error: {code: -32600, message: 'Invalid request'}}))
    } catch {send({id: null, error: {code: -32700, message: 'Invalid JSON'}})}
  }
  for (const controller of calls.values()) controller.abort()
}

async function main() {
  const [command, ...args] = process.argv.slice(2)
  if (!command || [command, ...args].some(arg => arg === '--help' || arg === '-h')) return console.log(usage)
  if (command === 'start') return console.log(JSON.stringify(await start(args)))
  const option = (name: string) => {
    const index = args.indexOf('--' + name)
    if (index >= 0) return args[index + 1]
  }
  if (command === 'mcp') {
    dotenv.config({quiet: true})
    return serveWaits(path.resolve(option('output-dir') || process.env.LOCAL_OUTPUT_DIR || './outputs'))
  }
  const context = option('context') || process.env.SWEGEN_CONTEXT_PATH
  if (!context) throw new Error('Expected --context from runtime start')
  if (command === 'status') return console.log(JSON.stringify(readStatus(context)))
  if (command === 'metrics') return console.log(JSON.stringify(await metrics(context, option('usage'))))
  if (command !== 'wait') throw new Error(usage)
  console.log(JSON.stringify(await awaitResult(context, option('operation') || 'ready', AbortSignal.timeout(9 * 3600_000))))
}
main().catch(error => {console.error(String(error)); process.exitCode = 1})
