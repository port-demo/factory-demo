---
name: browser-check
description: Drive the live Port Shop in a headless browser with Playwright and record what it shows. Use in the Verify release stage of the bug line.
---

Playwright and Chromium are preinstalled in the managed agent sandbox (`PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`). Use
them from `bash`; do not install another Playwright version or browser.

## Run a check
Write a small script outside the repo (for example `/tmp/check.mjs`) and run it with `node`. If `import 'playwright'`
is not found, run it with `NODE_PATH=$(npm root -g)` or use `python3` with `playwright.sync_api`.

```js
import { chromium } from 'playwright'
const base = process.argv[2]            // e.g. https://port-demo.github.io/factory-demo/release-wi-1234/
const browser = await chromium.launch()
const page = await browser.newPage()
await page.goto(base, { waitUntil: 'networkidle' })
console.log('user:', await page.locator('.user-name').innerText())
console.log('cart badge:', await page.locator('.cart-link .counter').innerText())
await browser.close()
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

## Rules
- The site is static and has no network calls to fake. Reload between checks so each starts from the seeded cart.
- Run each check against both the release preview and `/buggy/` (the baseline): the first proves the fix, the second proves
  the out-of-scope behaviour did not change.
- Record what you did and saw per check. If a page does not load, say so; never mark a check PASS without reading a value.
