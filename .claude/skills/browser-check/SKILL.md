---
name: browser-check
description: Drive the live Port Shop in a headless browser with Playwright and record what it shows. Use in the Verify release stage of the bug line.
---

Playwright and Chromium are preinstalled in the managed agent sandbox (`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`). Use
them from `bash`; do not install another Playwright version or browser.

## Run a check
Write the script outside the repo as a **CommonJS `.cjs` file** (for example `/tmp/check.cjs`) and run it with
`NODE_PATH=$(npm root -g) node /tmp/check.cjs <url>`. Do not use `import` or a `.mjs` file: Node ignores `NODE_PATH`
for ES modules, so `import 'playwright'` fails with `ERR_MODULE_NOT_FOUND`. If `require('playwright')` still fails,
check `ls $(npm root -g)` and `python3 -c "import playwright"`, and use `python3` with `playwright.sync_api` instead.

```js
const { chromium } = require('playwright')
;(async () => {
  const base = process.argv[2]            // e.g. https://port-demo.github.io/factory-demo/release-wi-1234/
  // The sandbox proxy re-signs TLS, so ignore certificate errors.
  const browser = await chromium.launch({ args: ['--ignore-certificate-errors'] })
  const page = await (await browser.newContext({ ignoreHTTPSErrors: true, viewport: { width: 1200, height: 900 } })).newPage()
  await page.goto(base, { waitUntil: 'networkidle' })
  console.log('user:', await page.locator('.user-name').innerText())
  console.log('cart badge:', await page.locator('.cart-link .counter').innerText())
  await browser.close()
})().catch((e) => { console.error(e); process.exit(1) })
```

The same in Python, if Node cannot find the package:

```python
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=["--ignore-certificate-errors"])
    page = b.new_context(ignore_https_errors=True, viewport={"width": 1200, "height": 900}).new_page()
    page.goto(base, wait_until="networkidle")
    print(page.locator(".user-name").inner_text())
    b.close()
```

## What the shop exposes
| What | Selector |
|---|---|
| Signed-in user name | `.user-name` |
| Items in the cart (header badge) | `.cart-link .counter` |
| Product cards and their buttons | `article.card`, button `Add to cart` |
| Cart lines | `#cart .line`, name in `.line-name` |
| Add or remove one in the cart | buttons labelled `Add one <product>` and `Remove one <product>` |
| Line total, subtotal, shipping, total | the last `span` of each `#cart .line` and each `#cart .row` |
| Free-shipping message | `.shipping-tracker-text` |

Read values with `innerText()`; compare numbers after stripping `$`. Click, wait for the UI to update, then read again.

## Screenshots
Take a screenshot of what each check shows, as evidence for the report. Save them outside the repo as PNG, for example
`/tmp/shots/<check>-release.png` and `/tmp/shots/<check>-buggy.png`:

```js
await page.screenshot({ path: '/tmp/shots/cart-release.png' })               // the viewport
await page.locator('#cart').screenshot({ path: '/tmp/shots/cart-release.png' }) // or just the part you checked
```

Take the shot after the UI has updated and before you read the value you report. Keep it to one shot per check and
side (release and `/buggy/`), at most about 8 in total; each must be under 10 MB.

Upload each one with the Port MCP and embed it in the report:
1. `wc -c < /tmp/shots/<file>.png` for the exact size, then call `create_markdown_image_upload` with `filename`
   (the path), `contentType` `image/png` and `size`.
2. Run the returned `curlCommand` from `bash`. It uploads straight to storage.
3. Call `finalize_markdown_image_upload` with the returned `key` and `name` and an `altText` that says what the shot
   shows (for example `Cart after one click on Add, release preview`). It returns a ready `markdown` snippet.
4. Paste the snippet under the matching check in `verification_report`.

If an upload fails, say so in the report and keep going; a missing screenshot never turns a FAIL into a PASS or the reverse.

## Rules
- The site is static and has no network calls to fake. Reload between checks so each starts from the seeded cart.
- Run each check against both the release preview and `/buggy/` (the baseline): the first proves the fix, the second proves
  the out-of-scope behaviour did not change.
- Record what you did and saw per check. If a page does not load, say so; never mark a check PASS without reading a value.
