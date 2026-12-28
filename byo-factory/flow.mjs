// What the runner does next is decided only by what Port says about the work item.
export const ORG_URL = 'https://app.port.io/org_QK3lcof2fBt4yu6x'
export const workItemUrl = (id) => `${ORG_URL}/_factory_work_itemEntity?identifier=${id}`
export const STAGES = ['spec', 'build', 'review', 'release']

const FINISHED = ['done', 'failed', 'cancelled']

export function nextAction(status) {
  if (FINISHED.includes(status.state)) return { kind: 'finished' }
  const pending = status.pending_checkpoints ?? []
  if (status.stage === 'release') return { kind: 'wait', reason: 'A person has to merge the pull request in GitHub' }
  if (status.state === 'awaiting_input') return { kind: 'wait', reason: `Waiting on a person in Port: ${pending.join(', ') || 'input needed'}` }
  if (pending.length) return { kind: 'wait', reason: `Waiting on Port: ${pending.join(', ')}` }
  if (status.state === 'running' && ['spec', 'build', 'review'].includes(status.stage)) return { kind: 'work', role: status.stage }
  return { kind: 'wait', reason: `Work item is ${status.state}` }
}

// Everything the screen shows about a work item, taken from get_work_item.
export function summarize(data) {
  const item = data.workItem
  const runs = data.stageRuns ?? []
  const open = runs.findLast((run) => run.identifier === item.latestStageRun)
  const stageOfRun = Object.fromEntries(runs.map((run) => [run.identifier, run.stage]))
  const stages = Object.fromEntries(
    STAGES.map((stage, i) => {
      const mine = runs.filter((run) => run.stage === stage)
      const results = Object.fromEntries((mine.at(-1)?.checkpoints ?? []).map((c) => [c.identifier, c.result]))
      const planned = data.stage?.identifier === stage ? data.stage.checkpoints ?? [] : mine.at(-1)?.checkpoints ?? []
      let status = 'todo'
      if (item.state === 'done' || i < STAGES.indexOf(item.stage)) status = 'done'
      else if (stage === item.stage) status = ['failed', 'cancelled'].includes(item.state) ? 'failed' : 'active'
      return [stage, {
        status,
        cost: mine.reduce((total, run) => total + (run.costUsd || 0), 0),
        checks: planned.map((c) => ({ id: c.identifier, result: results[c.identifier] ?? 'not run' })),
        outputs: (data.artifacts ?? []).filter((a) => stageOfRun[a.stageRun] === stage).map((a) => ({ key: a.key, value: String(a.value), state: a.state })),
      }]
    }),
  )
  const skillList = data.stage?.prompt?.split('## Skills')[1]?.split('\n## ')[0] ?? ''
  return {
    id: item.identifier,
    title: item.title,
    state: item.state,
    stage: item.stage,
    stage_run: item.latestStageRun,
    progress: item.progress,
    pending: data.pendingInput && {
      kind: data.pendingInput.kind,
      checkpoint: data.pendingInput.checkpoint,
      stage_run: data.pendingInput.stageRun,
      title: data.pendingInput.title,
      review: String(data.pendingInput.review ?? ''),
      users: data.pendingInput.responders?.users ?? [],
    },
    pending_checkpoints: (open?.checkpoints ?? []).filter((c) => c.result === 'pending').map((c) => c.identifier),
    skills: [...skillList.matchAll(/^- `([^`]+)`/gm)].map((match) => match[1]),
    stages,
  }
}

export function usageOf(result) {
  const models = Object.values(result.modelUsage ?? {})
  const sum = (pick) => models.reduce((total, m) => total + (pick(m) || 0), 0)
  const u = result.usage ?? {}
  return {
    cost_usd: Math.round((result.total_cost_usd || 0) * 10000) / 10000,
    input_tokens: models.length
      ? sum((m) => m.inputTokens + m.cacheReadInputTokens + m.cacheCreationInputTokens)
      : (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0),
    output_tokens: models.length ? sum((m) => m.outputTokens) : u.output_tokens || 0,
  }
}
