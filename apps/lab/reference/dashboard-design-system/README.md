# Dashboard design system (reference only)

The design-system gallery that used to live in the dashboard at `src/features/design-system`. The dashboard
never routed it, so it was removed from the dashboard on 2026-11-28 (professionalism plan PRO-3.2, owner
decision D11) and kept here as a reference for redesign work.

- Source: `Goteav-Dashboard` commit `929d9c7e1f0397f822bacfe917e601b14edc8ce6` (branch `feat/professionalism-plan`),
  the last commit that still had the folder.
- **Read-only.** Nothing here is built, type-checked or scanned: the folder is outside the lab's registry globs
  (`{web,dashboard,hub}/*/*`), outside `tsconfig.json` `include`, outside `lab:check`, and the Hub's ESLint and
  Prettier already skip `apps/lab`. The files import dashboard aliases (`@/components/...`, `@/lib/...`) and will
  not compile from this folder.
- To reuse a piece, copy it into a lab version (`dashboard/<page>/v{n}-<idea>/parts/`) and fix its imports there.

## Layout

```
design-system/                   the gallery as it was: pages, components, demo data, tables, tests
support/src/...                  dashboard files that only the gallery used, removed with it
  components/media/              media-stack, media-viewer
  components/shared/             toast-button
  components/ui/                 breadcrumb, context-menu (shadcn primitives)
  lib/mock/                      analytics, clients, leads, contracts, contracts-registry
  lib/i18n/dictionaries/{ar,en}/ design-system.json, and ds-keys.json: the `ds*` keys removed from
                                 common.json and the `nav.items.ds*` / `designSystem*` keys removed from nav.json
```

The full set of files removed from the dashboard (including unrelated dead files deleted in the same task) is also
backed up as a zip in `F:/Goteav/backups/`.
