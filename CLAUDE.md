# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start Vite dev server with HMR
- `npm run build` — type-check (`tsc -b`, project-referenced build across `tsconfig.app.json` / `tsconfig.node.json`) then `vite build`
- `npm run lint` — run ESLint over the whole repo
- `npm run preview` — serve the production build locally

There is no test setup in this repo yet (no test runner, no test scripts, no test files). Do not assume Jest/Vitest conventions apply — check `package.json` before adding tests or introducing a framework.

Type-check a single file without a full build: `npx tsc --noEmit -p tsconfig.app.json`.

## Architecture

This is a React 19 + Vite + TypeScript app, currently the stock Vite React template with shadcn/ui wired in. Structure is minimal today, but the tooling choices constrain how code should be added:

- **Path alias**: `@/*` maps to `src/*` (configured in both `tsconfig.app.json` and `vite.config.ts`). Always import via `@/...` rather than relative `../../` paths for anything under `src/`.
- **Styling**: Tailwind CSS v4 via `@tailwindcss/vite` (no separate `tailwind.config.js` — v4 is CSS-first, configured through `src/index.css`). Component-level CSS files (e.g. `App.css`) exist alongside Tailwind for the template's original styles.
- **shadcn/ui**: configured via `components.json` (style `radix-nova`, base color `neutral`, no RSC, icon library `lucide`). Aliases: `@/components`, `@/components/ui`, `@/lib`, `@/hooks`. Use the shadcn CLI conventions (`npx shadcn add <component>`) to add new primitives into `src/components/ui/` rather than hand-rolling them — the existing `src/components/ui/button.tsx` (a CVA-based variant component using `radix-ui`'s `Slot`) is the reference pattern: `cva` for variant/size classes, `class-variance-authority` + `cn()` (`src/lib/utils.ts`, `clsx` + `tailwind-merge`) for class composition, `data-slot`/`data-variant`/`data-size` attributes for styling hooks.
- **React Compiler**: enabled in `vite.config.ts` via `@vitejs/plugin-react`'s `reactCompilerPreset()` run through `@rolldown/plugin-babel`. This means manual memoization (`useMemo`/`useCallback`/`React.memo`) is generally unnecessary — the compiler auto-memoizes. Be aware this adds a Babel pass to dev/build.
- **TypeScript project references**: `tsconfig.json` is a root pointer file only; real compiler options live in `tsconfig.app.json` (app code, `src/`, DOM lib, bundler resolution) and `tsconfig.node.json` (Vite config itself). `noUnusedLocals`/`noUnusedParameters`/`erasableSyntaxOnly` are enforced — unused vars/params and non-erasable TS syntax will fail the build.
- **ESLint**: flat config (`eslint.config.js`) using `typescript-eslint` recommended, `eslint-plugin-react-hooks` recommended, and `eslint-plugin-react-refresh`'s Vite rules. Type-aware lint rules are not enabled (see README for how to opt in if ever needed).
- **Module type**: package is `"type": "module"` — no CommonJS (`require`) in source.
