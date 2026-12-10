
# Mctell Customs — Administrative Navigation

## 1. Overview

The administrative navigation system provides
a consistent management workspace for the
business owner.

It integrates the existing product catalogue,
classification management, inventory and
cost administration modules.

## 2. Shared administrative layout

File:

`src/app/admin/layout.js`

The shared layout verifies the authenticated
owner using the existing staff authorization
helper.

It renders the administrative shell around
the nested administration pages.

Existing page-level authorization must remain
in place.

## 3. Component structure

Directory:

`src/app/admin/_components/`

### admin-navigation-config.js

Defines:

- Administrative navigation groups.
- Route destinations.
- Icon identifiers.
- Exact and nested route matching.
- Role-based navigation visibility.

### admin-icon.js

Provides lightweight reusable SVG icons.

No external icon library is required.

### admin-navigation.js

Renders the navigation links and determines
the active administrative section.

### admin-shell.js

Provides:

- Desktop sidebar.
- Responsive mobile navigation.
- Contextual administrative header.
- Staff identity display.
- Keyboard navigation support.
- Main content workspace.
- Administrative footer.

## 4. Current navigation structure

### Workspace

- Overview: `/admin`

### Catalogue

- Products: `/admin/products`
- Add new product: `/admin/products/new`
- Categories and brands: `/admin/products/setup`

### Inventory and finance

- Inventory: `/admin/inventory`
- Cost and Profitability: `/admin/inventory/costs`

### Other

- Storefront: `/`
- My account: `/account`

## 5. Active navigation matching

The most specific matching navigation route
takes precedence.

Examples:

- `/admin/products/new` highlights Add new product.
- `/admin/products/setup` highlights Categories and brands.
- Individual product routes highlight Products.
- Individual inventory routes highlight Inventory.
- Individual cost routes highlight Cost and Profitability.

The matching algorithm must not highlight
multiple competing administrative sections.

## 6. Responsive design

The current administrative shell uses:

- A collapsible mobile navigation menu.
- A permanent desktop sidebar from 1024px.
- A 256px desktop sidebar width.
- Scrollable navigation groups.
- A flexible main content area.

Existing page content must remain accessible
when the shared sidebar is displayed.

Horizontal overflow issues should be corrected
within the affected component rather than
hidden globally.

## 7. Accessibility

The administrative interface supports:

- Keyboard-accessible navigation links.
- Visible keyboard focus indicators.
- Escape key handling for the mobile menu.
- Accessible menu labels and expanded state.
- Skip-to-main-content navigation.
- Scrollable mobile navigation.
- Descriptive navigation section labels.

## 8. Authorization

The currently implemented administration
workspace is restricted to active owners.

The navigation configuration controls link
visibility, not actual resource authorization.

Access must also be enforced by:

- Protected pages.
- Server-side queries.
- Server actions.
- Database row-level security.
- Protected database functions.

Additional staff roles require deliberate
permission design before implementation.

## 9. Existing modules

Navigation integration must preserve:

- Product creation and editing.
- Category and brand management.
- Integrated Cloudinary photograph uploads.
- Product archiving and restoration.
- Inventory adjustments.
- Stock movement history.
- Purchase cost management.
- Financial audit history.
- Customer authentication and account access.

## 10. Future navigation expansion

Future administrative modules may include:

- Orders.
- Payments.
- Customers.
- Delivery management.
- Interactive delivery maps.
- Suppliers.
- Promotions.
- Business analytics.
- Notifications.
- Business settings.
- Staff management.

Navigation entries should be introduced when
their corresponding routes and authorization
requirements are implemented.

Do not create misleading links to unfinished
or nonexistent administrative pages.

## 11. Verification

Run:

    node --test tests/cost-administration.test.mjs

Browser verification should include:

- Active owner access.
- Guest rejection.
- Ordinary customer rejection.
- Every implemented navigation route.
- Nested route highlighting.
- Desktop sidebar behaviour.
- Mobile menu behaviour.
- Keyboard accessibility.
- Existing business module regression tests.

## 12. Maintenance

Keep navigation definitions centralized.

Do not duplicate entire administrative shells
inside individual administrative pages.

Preserve the existing security boundaries when
expanding the navigation structure.
