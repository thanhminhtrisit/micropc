## 2026-03-17-20:39 | actor: AI | type: Fix

- **summary**: Clean up Tailwind v4 class warnings.
- **details**:
  - Updated Tailwind v4 class shorthands:
    - `src/features/account/AccountPage.tsx`: `flex-shrink-0` → `shrink-0`, `bg-gradient-to-br` → `bg-linear-to-br`.
    - `src/index.css`: `.card-surface` now uses `bg-surface` and `border-border-subtle` utilities (generated from theme tokens).
- **reason**: Keep styles consistent with Tailwind v4 conventions and reduce lint noise.
- **direct_impact**: `src/features/account/AccountPage.tsx`, `src/index.css`.
- **risks**: Low (pure class-name normalization).
- **affected_workflow_logic**: None.
- **notes**: None.

## 2026-03-17-20:39 | actor: AI | type: Refactor

- **summary**: Deduplicate global toast renderer on Account page.
- **details**:
  - Removed page-level `Toaster` from `src/features/account/AccountPage.tsx` to avoid duplicate toast containers (app-level `Toaster` is already mounted in `src/AppLayout.tsx`).
  - Added backup pointer note: `describe_project/AccountPage_prev_2026-03-17-20-39.instructions.txt`.
- **reason**: Prevent double-rendering toast containers and keep notifications consistent across the app.
- **direct_impact**: `src/features/account/AccountPage.tsx`, `describe_project/AccountPage_prev_2026-03-17-20-39.instructions.txt`.
- **risks**: Low (toasts should still work via app-level `Toaster`).
- **affected_workflow_logic**: Notifications/toasts.
- **notes**: None.

## 2026-03-17-20:39 | actor: AI | type: Refactor

- **summary**: Add ecommerce-friendly global utility classes.
- **details**:
  - Added `page-container` and `section-title` utilities in `src/index.css` for consistent layout spacing/typography.
  - Backed up previous `src/index.css` (git HEAD) as `describe_project/index_css_prev_2026-03-17-20-39.css`.
- **reason**: Reduce repeated container/title classes across ecommerce pages and keep UI consistent.
- **direct_impact**: `src/index.css`, `describe_project/index_css_prev_2026-03-17-20-39.css`.
- **risks**: None.
- **affected_workflow_logic**: None.
- **notes**:
  - TODO: Gradually replace hard-coded `max-w/[px]` wrappers with `page-container`.

## 2026-03-17-20:39 | actor: AI | type: Refactor

- **summary**: Refactor Home sections to shadcn/ui and remove invalid header link.
- **details**:
  - Refactored home UI components to use shadcn/ui primitives and lucide icons:
    - `src/features/home/HeroBanner.tsx` now uses shadcn `Button` with route links.
    - `src/features/home/FeatureHighlights.tsx` now uses shadcn `Card` + lucide icons (removed Material Symbols usage).
    - `src/features/home/BrandPartners.tsx` now uses shadcn `Card`.
  - Updated header topbar link from `/support` (non-existent) to `/products`.
  - Added pre-change snapshots into `describe_project/`:
    - `describe_project/HeroBanner_prev_2026-03-17-20-39.tsx`
    - `describe_project/FeatureHighlights_prev_2026-03-17-20-39.tsx`
    - `describe_project/BrandPartners_prev_2026-03-17-20-39.tsx`
- **reason**: Ensure user-facing homepage matches ecommerce styling and uses consistent shadcn/ui (latest) patterns.
- **direct_impact**: `src/features/home/*`, `src/features/header/Header.tsx`, `describe_project/*`.
- **risks**: None.
- **affected_workflow_logic**: Home page browsing entry points.
- **notes**:
  - TODO: Consider removing Google-hosted hero image if offline assets are required.

## 2026-03-17-20:39 | actor: AI | type: Refactor

- **summary**: Refactor header search + header layout to shadcn ecommerce style.
- **details**:
  - Refactored `src/features/header/HeaderSearch.tsx` to use shadcn `Input`/`Button` and `lucide-react` icon, matching shadcn/ui latest patterns.
  - Refactored `src/features/header/Header.tsx` to an ecommerce-style header:
    - Added promo topbar (desktop)
    - Added category dropdown (desktop)
    - Reorganized quick links/cart/theme/account actions
  - Updated `src/AppLayout.tsx` to ensure consistent `bg-background` wrapping and keep `Toaster` (sonner) at app level.
  - Added pre-change snapshots into `describe_project/`:
    - `describe_project/HeaderSearch_prev_2026-03-17-20-39.tsx`
    - `describe_project/Header_prev_2026-03-17-20-39.tsx`
    - `describe_project/AppLayout_prev_2026-03-17-20-39.tsx`
- **reason**: Standardize UI on shadcn/ui (latest) and move toward a modern PC e-commerce layout.
- **direct_impact**: `src/features/header/HeaderSearch.tsx`, `src/features/header/Header.tsx`, `src/AppLayout.tsx`, `describe_project/*`.
- **risks**:
  - Header links include placeholder routes (e.g. `/support`) that may not exist yet.
- **affected_workflow_logic**: Header navigation / UX entry points.
- **notes**:
  - TODO: Add mobile category navigation (Sheet/Drawer) if required.

## 2026-03-17-20:39 | actor: AI | type: Fix

- **summary**: Add mandatory docs + create describe_project mirrors/backups.
- **details**:
  - Added missing mandatory root docs: `WORKFLOWS.md`, `PROJECT_OVERVIEW.md`, `CHANGELOG.md`.
  - Updated `README.md` from placeholder to required baseline sections (install/run/structure).
  - Created `describe_project/` and mirrored required docs into it:
    - `describe_project/README.md`
    - `describe_project/CHANGELOG.md`
    - `describe_project/WORKFLOWS.md`
    - `describe_project/PROJECT_OVERVIEW.md`
  - Backed up previous root `README.md` as `describe_project/README_prev_2026-03-17-20-39.md`.
- **reason**: Enforce project documentation & logging rules before any UI refactor work.
- **direct_impact**: `README.md`, `CHANGELOG.md`, `WORKFLOWS.md`, `PROJECT_OVERVIEW.md`, `describe_project/*`.
- **risks**: None.
- **affected_workflow_logic**: None.
- **notes**:
  - TODO: Next change set will refactor ecommerce UI using shadcn/ui (latest).

## 2026-03-17-20:39 | actor: AI | type: Fix

- **summary**: Bootstrap missing mandatory project documentation + changelog.
- **details**:
  - Created `CHANGELOG.md` to comply with project logging rules.
  - Detected missing mandatory docs in project root: `WORKFLOWS.md`, `PROJECT_OVERVIEW.md` and missing backup directory `describe_project/`.
  - Next steps will create/normalize those docs and start UI refactor using shadcn/ui (latest).
- **reason**: Project rules require these files to always exist; refactor work must pause until documentation baseline exists.
- **direct_impact**: `CHANGELOG.md` (new).
- **risks**: None.
- **affected_workflow_logic**: None.
- **notes**:
  - TODO: After docs baseline, proceed to shadcn/ui latest integration + ecommerce UI refactor.

