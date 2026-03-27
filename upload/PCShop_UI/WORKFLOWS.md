## UI Workflows (PCShop_UI)

This document describes **frontend user flows** for the PCShop UI. It is a baseline document created to comply with project documentation rules and will be refined as features are verified in code.

### Guest browsing flow

```mermaid
flowchart TD
  A[Landing / Home] --> B[Browse categories]
  B --> C[Product listing]
  C --> D[Product details]
  D --> E[Add to cart]
  E --> F[Cart]
  F --> G[Checkout]
  G --> H[Order confirmation]
```

### Account flow

```mermaid
flowchart TD
  A[Header: Account menu] --> B{Authenticated?}
  B -- No --> C[Login/Register]
  B -- Yes --> D[Account page]
  D --> E[Profile / Addresses]
  D --> F[Orders]
  D --> G[Logout]
```

### Global layout flow (header/footer)

```mermaid
flowchart TD
  A[AppLayout] --> B[Header: Logo + Search + Nav + Cart + Account]
  A --> C[Main content (routes/pages)]
  A --> D[Footer: Links + Support + Social + Legal]
```

### Notes / TODO

- **TODO**: Confirm actual routes and pages in source code and update diagrams accordingly.
- **TODO**: Document checkout steps and edge cases (inventory, shipping, payment failures) once backend/API contract is known.

