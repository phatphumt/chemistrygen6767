# Chemistry Problem Generator

## Project Overview
Thai IPST M4–M6 (grades 10–12) chemistry practice problem generator. Generates problems via the MaxPlus AI API (Anthropic-compatible proxy) and renders them with LaTeX/Markdown.

## Stack
- **React 19** + **TypeScript** (strict, `~6.0.2`) + **Vite 8**
- **Tailwind CSS v4** via `@tailwindcss/vite` plugin — no `tailwind.config.js`
- **shadcn/ui** components (Radix UI-based): Button, Card, Badge, Select, Input, Label, Textarea
- **Framer Motion 12** — AnimatePresence + motion.div for all transitions
- **Lucide React** icons
- **react-markdown** + `remark-math` + `remark-gfm` + `rehype-katex` + `katex` CSS for LaTeX/Markdown rendering
- **Path alias**: `@/` → `./src/`

## Dev
```bash
npm run dev       # Vite dev server (default :5173, falls back to :5175 etc.)
npm run build     # tsc -b && vite build  →  dist/
npm run lint      # eslint
```

## API
- **Endpoint**: `https://api.maxplus-ai.cc` (Anthropic-compatible)
- **Model**: `claude-haiku-4-5-20251001`
- **Auth**: Bearer token (user-supplied API key stored in `localStorage` as `maxplus-api-key`)
- **Non-streaming**: `stream: false`, response parsed from `json.content?.[0]?.text`
- **Dev proxy**: Vite proxies `/api` → `https://api.maxplus-ai.cc` (removes CORS issue locally)
- **Production proxy**: Netlify serverless function at `netlify/functions/proxy.mjs` — `/api/*` redirects to `/.netlify/functions/proxy/:splat` via `netlify.toml`

## Response format
The AI response uses a `---SOLUTION_SEPARATOR---` marker to split the problem statement from the solution. Anything before it is `problem.statement`; anything after is `problem.solution`.

## Dark mode
- Toggled by adding/removing the `dark` class on `document.documentElement`
- Tailwind variant defined as `@custom-variant dark (&:is(.dark *))` in `src/index.css`
- Persisted to `localStorage` as `dark-mode`; falls back to `prefers-color-scheme` on first visit

## Font
Stack Sans Text loaded via Google Fonts CDN in `index.html`. Set on `body` in `src/index.css`.

## Deployment
- **Live URL**: https://chemistrygen6767.netlify.app
- **Netlify site ID**: `b4e8fedf-91aa-4baf-a904-f5248d402b68`
- Deploy command: `npx netlify-cli deploy --prod` (run from project root, requires `netlify login`)
- Build output: `dist/`
- Functions: `netlify/functions/`

## Key files
| File | Purpose |
|------|---------|
| `src/App.tsx` | Entire app — state, API call, UI |
| `src/index.css` | Tailwind v4 import, CSS variables, dark/light theme, body font |
| `index.html` | Google Fonts link, app title |
| `vite.config.ts` | Dev proxy + `@/` alias |
| `tsconfig.app.json` | `"ignoreDeprecations": "6.0"` required for TS 6 `baseUrl` |
| `netlify.toml` | Build config + `/api/*` redirect to proxy function |
| `netlify/functions/proxy.mjs` | CORS proxy for production API calls |

## TypeScript notes
- `"ignoreDeprecations": "6.0"` in `tsconfig.app.json` — required because `baseUrl` is deprecated in TS 6 but needed for `@/` alias with `moduleResolution: bundler`
- `noUnusedLocals` and `noUnusedParameters` are enabled — remove unused imports/vars before building
