# theme-service

Which colour theme the shop shows: light or dark.

| | |
|---|---|
| Team | Storefront |
| Tier | Customer facing, low criticality. If it fails the shop still works, in the device theme. |
| Public API | `getInitialTheme()`, `saveTheme(theme)`, `applyTheme(theme)`, `nextTheme(theme)`, `isTheme(value)`, `THEMES`, `THEME_KEY` from `index.js` |
| Depends on | nothing |
| Consumed by | `shop-web` |
| Data | One value, `light` or `dark`, in the browser's local storage under `port-shop-theme`. No user data, never sent to a server. |

Order of precedence: the saved choice, then the device setting (`prefers-color-scheme`), then light.
Missing, invalid or blocked storage falls back to the device theme and never throws.
`applyTheme` sets `data-theme` on `<html>`; the dark colours are tokens in `src/design/tokens.css`.
