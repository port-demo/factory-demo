// Gives a worker the code as plain files. The runner fetches it from the public repo with no sign-in and keeps
// the history outside the worker's folder, so the worker has nothing to run git against. Publishing goes through
// the worker's vMCP.
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { REPO, git, gitDir } from './artifacts.mjs'

export function checkout(cwd, id, role, repo = REPO) {
  const work = dirname(cwd)
  const code = join(cwd, 'code')
  const dir = gitDir(work, role)
  rmSync(code, { recursive: true, force: true })
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(dirname(dir), { recursive: true })
  mkdirSync(cwd, { recursive: true })
  git(work, 'clone', '--quiet', `--separate-git-dir=${dir}`, repo, code)
  const at = [`--git-dir=${dir}`, `--work-tree=${code}`]
  const has = (branch) => git(work, ...at, 'ls-remote', '--heads', 'origin', branch).trim() !== ''
  const branch = [`factory/${id}`, `release/${id}`, 'main'].find(has)
  git(work, '-C', code, 'checkout', '--quiet', branch)
  // Never write through a link a worker may have left.
  rmSync(join(cwd, 'change.diff'), { force: true })
  if (role === 'review') writeFileSync(join(cwd, 'change.diff'), git(work, ...at, 'diff', `origin/release/${id}...origin/factory/${id}`))
  writeFileSync(join(dir, 'BYO_BASE'), has(`release/${id}`) ? `origin/release/${id}` : 'origin/main')
  // The pointer to the history.
  rmSync(join(code, '.git'))
  return branch
}
