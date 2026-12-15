# theme-service

Light or dark look for the shop: read the saved choice, fall back to the device setting, save and apply a choice.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality (cosmetic) |
| Public API | `getTheme()`, `setTheme(theme)`, `nextTheme(theme)` from `index.js` |
| Depends on | Nothing |
| Consumed by | `shop-web` |
| Data | One value, `light` or `dark`, in the browser's localStorage under `THEME_KEY`. Nothing is sent to a server. |

`index.html` has a small inline script that applies the theme before first paint. It uses the same key and rules; `theme.test.js` checks they agree.
