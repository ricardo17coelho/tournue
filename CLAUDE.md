# Tournue – notes for agents

- Package manager: **pnpm**. Always use the latest dependency versions; TypeScript is pinned to 6.0.x until vue-tsc/Volar and typescript-eslint support TS 7.
- Before finishing a change run: `pnpm lint`, `pnpm build` (includes vue-tsc), `pnpm test:run` (Vitest + PGlite DB tests).
- `src/engine` must stay pure TypeScript (no Vue, no Supabase imports) and every generator/standings change needs a spec in `src/engine/__tests__`.
- Database changes go in a **new** file in `supabase/migrations/`; never edit an applied migration. Add RLS policies for every new table and cover them in `supabase/tests/db.test.mjs`. Keep `tournament_id` on every tournament-owned table (realtime filter + RLS) and add it to the `supabase_realtime` publication.
- Update `src/lib/database.types.ts` with the schema (or regenerate with `pnpm db:types`).
- Never use the Supabase service-role key in the frontend.
- UI strings go through vue-i18n; keep `en`, `de` (Swiss spelling: "ss", not "ß") and `pt` (European Portuguese) in sync.
- Component-wide look (e.g. `VList: { slim: true }`) belongs in the `defaults` of `src/plugins/vuetify.ts`, not repeated as props in templates.
- Styling: always prefer Vuetify utility classes (`d-flex`, `ga-*`, `pa-*`, `rounded-*`, `border`, `bg-*`, `text-*`, `font-weight-*`, `position-*`, …) and component props over custom CSS. Write CSS only for what has no utility (gradients, animations, SVG, translucent tints). Vuetify 4 uses Material 3 type classes: `text-display-*`, `text-headline-*`, `text-title-*`, `text-body-*`, `text-label-*` (`text-h4`, `text-body-1`, `text-caption` no longer exist).
- Vuetify theme colour variables are `r,g,b` triplets: use `rgba(var(--v-theme-primary), 0.12)`, never `rgb(var(--v-theme-primary) / 0.12)` (invalid, silently dropped).
- Routes are file-based (`src/pages`); use `definePage({ meta: { requiresAuth: true } })` for organiser pages.
- The in-app help (`src/help/{en,de,pt}.ts`, route `/help`) documents only what works today; anything else is a `soon` block. When a feature changes, update all three files in the same change (a spec enforces identical structure). Sports and tiebreaker tables are generated from `src/engine/sports.ts`.
