import test, { before, after } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

// The components are JSX, so load them through Vite's SSR loader and render them to HTML.
let server
let Footer
let App

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'silent' })
  Footer = (await server.ssrLoadModule('/src/components/Footer.jsx')).default
  App = (await server.ssrLoadModule('/src/App.jsx')).default
})

after(async () => {
  await server.close()
})

test('Footer renders the plain text "Built with Port" and no link', () => {
  const html = renderToStaticMarkup(createElement(Footer))
  assert.match(html, /<footer[^>]*>Built with Port<\/footer>/)
  assert.doesNotMatch(html, /<a[\s>]/)
})

test('the page shows the footer once, after the main content', () => {
  const html = renderToStaticMarkup(createElement(App))
  assert.equal(html.split('Built with Port').length - 1, 1)
  assert.ok(html.indexOf('Built with Port') > html.indexOf('</main>'))
  assert.ok(html.indexOf('</footer>') > html.indexOf('</main>'))
})
