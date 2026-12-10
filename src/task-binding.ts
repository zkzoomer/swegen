import * as fs from 'node:fs/promises'
import * as path from 'node:path'

export type TaskBindingProof = {
  method: 'native-workspace-marker' | 'native-status'
  taskId: string
  pipelineId?: string
  workspaceId?: string
}

// A linked polishing draft already has a native assignment marker. Reading it
// does not take Helix's shared writer; real author/oracle/export still use Helix.
export async function verifyTaskBinding(task: string, taskUrl: string, polishing: boolean,
                                        status: () => Promise<string>): Promise<TaskBindingProof> {
  const url = new URL(taskUrl)
  const taskId = url.searchParams.get('task_id')
  if (!taskId) throw new Error('Task URL must include task_id')
  const pipelineId = url.pathname.match(/^\/pipelines\/([^/]+)\/tasks\/?$/)?.[1]
  if (polishing) {
    const marker = path.join(task, '.helix-workspace')
    let stat
    try { stat = await fs.lstat(marker) }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error }
    if (stat) {
      if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('Helix workspace marker must be a regular file')
      let value: Record<string, unknown> | undefined
      try {
        const parsed: unknown = JSON.parse(await fs.readFile(marker, 'utf8'))
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) value = parsed as Record<string, unknown>
      } catch (error) { if (!(error instanceof SyntaxError)) throw error }
      if (value?.contract_name === 'CliWorkspaceMarkerV1' && value.contract_version === 1 ||
          value?.format === 2 && value.environment === 'production') {
        if (value.task_id !== taskId || !pipelineId || value.pipeline_id !== pipelineId)
          throw new Error('Local Helix workspace marker does not match --task-url task and pipeline')
        if (typeof value.workspace_id !== 'string' || !value.workspace_id)
          throw new Error('Local Helix workspace marker has no workspace_id')
        return {method: 'native-workspace-marker', taskId, pipelineId, workspaceId: value.workspace_id}
      }
    }
  }
  // New downloads and older/unknown marker formats retain the native check.
  const result = await status()
  if (!JSON.stringify(JSON.parse(result)).includes(taskId)) throw new Error('Local linked task does not match --task-url')
  return {method: 'native-status', taskId}
}
