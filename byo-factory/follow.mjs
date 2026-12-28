// Follows one work item: runs a worker when a try is open, otherwise waits and looks at Port again by itself.
import { nextAction } from './flow.mjs'

// look() reads Port, work(status) runs the worker, wait() resolves to 'poll', 'r' or 'q',
// gate(reason) shows what is being waited on (only when it changes).
export async function follow({ look, work, wait, gate }) {
  let lastWorked
  let shown
  for (;;) {
    let status
    try {
      status = await look()
    } catch (error) {
      // A look that fails is tried again; it must not end a run that is waiting on a person.
      if (!shown) throw error
      if ((await wait()) === 'q') return null
      continue
    }
    const action = nextAction(status)
    if (action.kind === 'finished') return status
    // The same try still open after a worker ran it is never run again by itself, or it would loop and spend.
    if (action.kind === 'work' && status.stage_run !== lastWorked) {
      lastWorked = status.stage_run
      shown = undefined
      gate(null)
      await work(action.role, status)
      continue
    }
    const reason = action.kind === 'wait' ? action.reason : `The ${status.stage} try is still open after a worker ran it`
    if (reason !== shown) gate((shown = reason))
    const key = await wait()
    if (key === 'q') return null
    // Only a person pressing r may run an open try a second time.
    if (key === 'r') lastWorked = undefined
  }
}
