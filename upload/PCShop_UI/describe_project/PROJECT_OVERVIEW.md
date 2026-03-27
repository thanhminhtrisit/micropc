## Project Overview: PCShop_UI

### Purpose

`PCShop_UI` is a frontend UI for an e-commerce experience focused on **PCs and PC components** (CPU/GPU/RAM/SSD, etc.).

### Key UI goals (target)

- **Modern ecommerce look**: clean layout, strong hierarchy, product cards, clear CTAs.
- **Fast navigation**: prominent search, category navigation, cart and account access.
- **Consistent design system**: use **shadcn/ui (latest)** components to standardize UI patterns.

### Tech assumptions (to verify in code)

- **Framework**: React + TypeScript
- **Styling**: Tailwind CSS (typical shadcn/ui setup)
- **UI kit**: shadcn/ui components in `src/components/ui/*`

### Directory structure (expected)

- `src/`: app source
  - `features/`: feature modules (header/footer/account, etc.)
  - `components/ui/`: shadcn/ui components

### Risks / unknowns

- **Unknown routing structure**: routes/pages and auth state management need verification.
- **Unknown shadcn setup**: may require tailwind config, CSS tokens, and `components.json` alignment.

### TODO

- Validate actual stack in `package.json` and configs (`tailwind.config.*`, `postcss.config.*`, etc.).
- Map actual routes and implement ecommerce-like header/navigation accordingly.

