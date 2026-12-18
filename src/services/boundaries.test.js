import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

// The service split only means something if nobody reaches around a service's index.js.
const SRC = join(fileURLToPath(import.meta.url), '..', '..')
const SERVICES = join(SRC, 'services')

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
const sources = walk(SRC).filter((f) => /\.(js|jsx)$/.test(f) && !/\.test\.js$/.test(f))
const importsOf = (file) => [...readFileSync(file, 'utf8').matchAll(/from\s+'([^']+)'/g)].map((m) => m[1])
const serviceOf = (file) => {
  const rel = relative(SERVICES, file)
  return rel.startsWith('..') ? null : rel.split(sep)[0]
}

test('code outside services/ imports a service only through its index.js', () => {
  for (const file of sources.filter((f) => !serviceOf(f))) {
    for (const spec of importsOf(file).filter((s) => s.includes('services/'))) {
      assert.match(spec, /services\/[a-z]+\/index\.js$/, `${relative(SRC, file)} imports ${spec}`)
    }
  }
})

test('a service imports another service only through its index.js', () => {
  for (const file of sources.filter((f) => serviceOf(f) && relative(SERVICES, f).includes(sep))) {
    for (const spec of importsOf(file).filter((s) => s.startsWith('../'))) {
      assert.match(spec, /^\.\.\/[a-z]+\/index\.js$/, `${relative(SRC, file)} imports ${spec}`)
    }
  }
})

test('the declared dependencies are the real ones', () => {
  const deps = {}
  for (const file of sources.filter((f) => serviceOf(f))) {
    const name = serviceOf(file)
    deps[name] ??= new Set()
    for (const spec of importsOf(file)) {
      const m = spec.match(/^\.\.\/([a-z]+)\/index\.js$/)
      if (m) deps[name].add(m[1])
    }
  }
  const actual = Object.fromEntries(Object.entries(deps).map(([k, v]) => [k, [...v].sort()]))
  assert.deepEqual(actual, {
    cart: ['catalog', 'history', 'profile'],
    catalog: [],
    history: ['profile'],
    pricing: ['catalog'],
    profile: [],
    recommendation: ['catalog'],
  })
})
