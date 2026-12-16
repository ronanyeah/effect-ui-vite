# effect-ui-vite

An `effect/ui` + Vite template hardened to Elm-level strictness, demonstrated with a `localStorage` todo app featuring cross-tab sync, async Web Crypto SHA-256 fingerprinting, and clipboard copy.

## Strictness guarantees

- **Strictest TypeScript + Effect LSP** ([`tsconfig.json`](./tsconfig.json)): extends `@tsconfig/strictest` with `verbatimModuleSyntax` and runs `@effect/tsgo` (`@effect/language-service`) during typecheck for Effect-specific diagnostics (`experimentalApiUsage` is disabled in `diagnosticSeverity` while `effect/ui` carries `@stability experimental`).
- **No type-checker escape hatches** ([`oxlint.config.ts`](./oxlint.config.ts)): lint-bans `any`, all type assertions (`as` / `<T>`), non-null assertions (`!`), and all `@ts-*` comments (including `@ts-expect-error`), plus validates Tailwind classes inside `tailwind-variants` via `eslint-plugin-better-tailwindcss`.
- **Exhaustive Elm-style updates** ([`src/App.ts`](./src/App.ts), [`src/app/model.ts`](./src/app/model.ts)): `update` uses one handler per `AppMessage` tag with no catch-alls.
- **Plain `Schema` models, validated at boundaries** ([`src/Todo.ts`](./src/Todo.ts), [`src/services/TodoStorage.ts`](./src/services/TodoStorage.ts)): `AppModel` holds plain `Schema` data; `localStorage` JSON is decoded through `Schema.fromJsonString(Schema.Array(Todo))` on both initial load and cross-tab `storage` events.
- **I/O only at explicit effect boundaries** ([`src/services/TodoStorage.ts`](./src/services/TodoStorage.ts), [`src/services/Hasher.ts`](./src/services/Hasher.ts), [`src/services/Clipboard.ts`](./src/services/Clipboard.ts), [`src/app/commands.ts`](./src/app/commands.ts), [`src/App.ts`](./src/App.ts), [`src/index.ts`](./src/index.ts)): `init`, `update`, `view`, and `head` are pure; side effects live in `Layer`s, `Command.Service`s, `Subscription`s, and the mount entry point.
- **Typed variants & DevTools** ([`src/app/styles.ts`](./src/app/styles.ts), [`vite.config.ts`](./vite.config.ts)): `tailwind-variants` for typed UI variants, and `@effect/ui-devtools` for live inspection and MCP dispatch during dev.

## Scripts

```sh
pnpm watch      # start dev server (with Effect UI DevTools)
pnpm typecheck  # run effect-tsgo tsc --noEmit
pnpm lint       # run oxlint
pnpm lint:fix   # run oxlint --fix
pnpm build      # production build
```
