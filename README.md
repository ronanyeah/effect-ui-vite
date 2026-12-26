# effect-ui-vite

An `effect/ui` + Vite template hardened toward Elm-level strictness, demonstrated with a `localStorage` todo app (cross-tab sync, Web Crypto SHA-256 hashing, clipboard copy, and headless `HtmlScene` tests).

## Architecture & strictness

- **TypeScript + Effect LSP** ([`tsconfig.json`](./tsconfig.json)): strictest TypeScript settings plus Effect Language Service diagnostics via `@effect/tsgo`.
- **Linting** ([`oxlint.config.ts`](./oxlint.config.ts)): type-aware `oxlint` banning type-checker escape hatches and validating Tailwind classes inside `tailwind-variants`.
- **Elm-style state & boundaries** (`src/`): plain `Schema` models, exhaustive per-tag `update` handlers, pure views composed with `AppDef.fragment`, and all I/O isolated in services, `Command`s, `Subscription`s, and the mount entry point.
- **DevTools** ([`vite.config.ts`](./vite.config.ts)): `@effect/ui-devtools` enabled in dev for live inspection and MCP dispatch.

## Scripts

See [`package.json`](./package.json) for exact flags:

- `pnpm watch` — dev server
- `pnpm typecheck` — TypeScript + Effect LSP check
- `pnpm lint` / `pnpm lint:fix` — type-aware linter
- `pnpm test` — headless `effect/ui` tests
- `pnpm build` — production build
