// Approving or declining from the screen, as the signed-in person.
export const myApproval = (data, person) =>
  data?.pending?.kind === 'approval' && person && data.pending.users.includes(person) ? data.pending : null

// look() re-reads Port, decide() calls decide_work_item. The decision is only sent for the try that was on
// screen when the person confirmed it.
export async function sendDecision({ id, seen, decision, notes, look, decide }) {
  const now = (await look()).pending
  if (!now || now.stage_run !== seen.stage_run || now.checkpoint !== seen.checkpoint) {
    return 'Not sent: what is waiting has changed. Read it again.'
  }
  await decide({ work_item: id, checkpoint: seen.checkpoint, decision, ...(notes && { notes }) })
  return `${decision === 'approve' ? 'Approved' : 'Declined'}: ${seen.title}`
}
