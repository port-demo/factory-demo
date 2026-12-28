import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { myApproval, sendDecision } from './approval.mjs'

const seen = { kind: 'approval', checkpoint: 'spec_approval', stage_run: 'wi-1-1', title: 'Spec', users: ['me@x.test'] }

test('only a signed-in responder is offered the decision', () => {
  assert.equal(myApproval({ pending: seen }, 'me@x.test'), seen)
  assert.equal(myApproval({ pending: seen }, 'other@x.test'), null)
  assert.equal(myApproval({ pending: seen }, null), null)
  assert.equal(myApproval({ pending: { ...seen, kind: 'question' } }, 'me@x.test'), null)
})

test('a decision is sent only for what was on screen', async () => {
  const sent = []
  const run = (pending) => sendDecision({ id: 'wi-1', seen, decision: 'reject', notes: 'no', look: async () => ({ pending }), decide: async (a) => sent.push(a) })
  assert.match(await run({ ...seen, stage_run: 'wi-1-2' }), /^Not sent/)
  assert.match(await run(null), /^Not sent/)
  assert.equal(sent.length, 0)
  assert.match(await run(seen), /^Declined/)
  assert.deepEqual(sent, [{ work_item: 'wi-1', checkpoint: 'spec_approval', decision: 'reject', notes: 'no' }])
})

test('sign-in uses PKCE, ignores a callback with the wrong state and returns who signed in', async () => {
  const seenBodies = []
  const jwt = `h.${Buffer.from(JSON.stringify({ email: 'me@x.test' })).toString('base64url')}.s`
  let answer = null
  let status = 200
  const issuer = createServer(async (req, res) => {
    let body = ''
    for await (const chunk of req) body += chunk
    seenBodies.push(body)
    res.setHeader('Content-Type', 'application/json')
    res.statusCode = status
    res.end(JSON.stringify(req.url === '/v1/register' ? { client_id: 'c1' } : answer ?? { access_token: jwt, expires_in: 3600 }))
  })
  await new Promise((resolve) => issuer.listen(0, '127.0.0.1', resolve))
  process.env.BYO_FACTORY_ISSUER = `http://127.0.0.1:${issuer.address().port}`
  process.env.BYO_FACTORY_CALLBACK_PORT = '47699'
  const { signIn, personToken, restore, signOut, store } = await import('./auth.mjs')
  // Not the real Keychain.
  let kept = null
  Object.assign(store, { load: () => kept, save: (value) => (kept = value), clear: () => (kept = null) })
  const who = await signIn({
    open: async (url) => {
      const q = new URL(url).searchParams
      assert.equal(q.get('code_challenge_method'), 'S256')
      assert.equal((await fetch(`${q.get('redirect_uri')}?code=x&state=wrong`)).status, 404)
      await fetch(`${q.get('redirect_uri')}?code=good&state=${q.get('state')}`)
    },
  })
  assert.equal(who, 'me@x.test')
  assert.equal(await personToken(), jwt)
  assert.match(seenBodies.at(-1), /code=good.*code_verifier=/)
  assert.equal(kept, null, 'nothing to keep without a refresh token')

  // A later run signs in from what was kept, and keeps the newer token Port hands back.
  kept = { client_id: 'c1', refresh_token: 'old', email: 'me@x.test' }
  answer = { access_token: jwt, refresh_token: 'new', expires_in: 3600 }
  assert.equal(await restore(), 'me@x.test')
  assert.match(seenBodies.at(-1), /grant_type=refresh_token&refresh_token=old/)
  assert.equal(kept.refresh_token, 'new')

  // Port no longer accepts it: forget it and ask again.
  status = 400
  assert.equal(await restore(), null)
  assert.equal(kept, null)
  signOut()
  await assert.rejects(personToken(), /Not signed in/)
  issuer.close()
})

test('the screen offers the decision only to the signed-in responder', async () => {
  const { frame, view } = await import('./tui.mjs')
  Object.assign(view, { id: 'wi-1', data: { title: 't', state: 'awaiting_input', stage: 'spec', stages: Object.fromEntries(['spec', 'build', 'review', 'release'].map((s) => [s, { status: 'todo', cost: 0, checks: [], outputs: [] }])), pending: seen }, person: null })
  assert.match(frame(130, 40), /not signed in/)
  assert.doesNotMatch(frame(130, 40), /y approve/)
  view.person = 'me@x.test'
  assert.match(frame(130, 40), /Waiting for YOU: Spec · v read it · y approve · n decline/)
  view.ask = { seen, decision: 'reject', notes: 'too big' }
  assert.match(frame(130, 40), /> too big/)
  Object.assign(view, { ask: null, person: null, data: null, id: null })
})
