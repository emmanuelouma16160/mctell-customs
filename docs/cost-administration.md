
# Mctell Customs — Cost Administration

## 1. Module overview

Phase: 6D.4B

The cost administration module provides protected
purchase cost management, inventory valuation,
estimated product profitability and financial
audit history.

The module is restricted to authorized active
business owners.

Purchase cost information is confidential and
must never be exposed to ordinary customers,
anonymous visitors or unauthorized staff.

## 2. Administrative routes

| Route | Purpose |
| --- | --- |
| `/admin/inventory/costs` | Financial dashboard |
| `/admin/inventory/costs/[variantId]` | Individual variant cost management |
| `/admin/inventory` | Inventory administration |
| `/admin/inventory/[variantId]` | Individual inventory and stock history |

## 3. Database objects

### Financial tables

- `public.variant_costs`
- `public.variant_cost_history`

### Financial views

- `public.admin_variant_profitability`
- `public.admin_cost_dashboard`

### Financial functions

- `public.admin_cost_summary()`
- `public.save_variant_unit_cost(...)`
- `private.save_variant_unit_cost(...)`

### Related authorization

- `private.can_manage_catalogue()`
- Active owner membership in `public.staff_members`

## 4. Application architecture

The financial module is implemented under:

`src/app/admin/inventory/costs/`

The main files are:

- `page.js`: Financial dashboard.
- `queries.js`: Protected dashboard queries.
- `actions.js`: Protected purchase cost operations.
- `cost-form.js`: Interactive purchase cost form.
- `cost-filters.js`: Dashboard search and filters.
- `formatters.js`: Financial display utilities.
- `loading.js`: Dashboard loading interface.
- `error.js`: Dashboard error recovery.

The individual variant directory contains:

- `[variantId]/page.js`
- `[variantId]/queries.js`
- `[variantId]/loading.js`
- `[variantId]/not-found.js`

## 5. Security architecture

Financial operations require active owner
authorization.

The application uses the existing authenticated
Supabase server client and `requireStaff(["owner"])`
authorization checks.

Security is enforced through multiple layers:

1. Protected administrative layout.
2. Page-level authorization.
3. Protected server-side database queries.
4. Protected server actions.
5. PostgreSQL row-level security.
6. Restricted database privileges.
7. Explicit authorization within financial RPCs.

Hiding financial navigation links is not a
substitute for database or server-side authorization.

Confidential financial operations must not be
performed through unrestricted direct table writes.

## 6. Financial calculations

### Gross profit per unit

Gross profit = Effective selling price - Purchase cost

### Gross margin

Gross margin = Gross profit / Effective selling price
multiplied by 100.

A zero selling price produces an undefined margin.

### Markup

Markup = Gross profit / Purchase cost multiplied by 100.

A zero purchase cost produces an undefined markup.

### Physical inventory valuation

Physical inventory value = Purchase cost x Physical stock

### Available inventory

Available stock = Physical stock - Reserved stock

### Potential revenue

Potential revenue = Effective selling price
x Eligible available stock

### Potential gross profit

Potential gross profit = Gross profit per unit
x Eligible available stock

Eligible sales projections exclude products and
variants that do not meet the active, nonarchived
reporting requirements.

Missing purchase costs must not be interpreted
as genuine zero-cost inventory.

PostgreSQL is the authoritative source for
financial calculations.

## 7. Effective selling price

Profitability uses the effective selling price
calculated by the database.

Where an applicable sale price exists, financial
calculations must reflect that selling price
rather than blindly using the normal retail price.

Purchase cost changes must not modify the retail
price or sale price.

## 8. Purchase cost workflow

1. An authorized owner opens a product variant.
2. The current purchase cost and version are loaded.
3. The owner enters a valid new purchase cost.
4. The owner provides a mandatory change reason.
5. The form generates a unique request UUID.
6. The protected server action validates the request.
7. The database function verifies authorization.
8. Concurrent changes are checked.
9. The purchase cost and audit record are written
   within the same database transaction.
10. Financial information is refreshed.

## 9. Purchase cost validation

The current implementation requires:

- A positive purchase cost.
- No more than two decimal places.
- Maximum supported amount of 9,999,999,999.99.
- A nonempty change reason.
- A change reason of no more than 500 characters.
- A valid variant UUID.
- A valid request UUID.
- The expected current cost version when applicable.

Below-cost selling generates a financial warning.
It is not automatically prohibited.

## 10. Transaction protection

The financial workflow implements:

- Duplicate form submission prevention.
- Unique request identifiers.
- Database-level request idempotency.
- Concurrent cost update detection.
- Transactional purchase cost and audit recording.
- Safe handling of uncertain request outcomes.

Retries must preserve the original request
identifier and corresponding request payload.

A stale financial update must not silently
overwrite a more recent successful update.

## 11. Financial audit history

Cost history records preserve information such as:

- Product variant identifier.
- Previous purchase cost.
- New purchase cost.
- Reason for the change.
- Responsible staff identity.
- Operation timestamp.
- Historical cost version information.

Audit records must not be deleted merely to
remove development activity.

Any discrepancy between the current cost and
its latest audit entry must be investigated.

## 12. Archived products

Archived products retain their historical
financial information for accountability.

The application must not allow ordinary
purchase cost editing of archived products.

Archived inventory must remain distinguishable
from active sales projections.

## 13. Automated regression tests

Run from the project root:

    node --test tests/cost-administration.test.mjs

The existing tests cover financial formatting,
stock formatting, percentages, date handling
and administrative navigation.

Automated utility tests are supplemented by
database security tests and browser tests.

## 14. Verification command

Run:

    node scripts/verify-cost-administration.mjs

This command checks required files, automated
tests, ESLint and Git diff formatting.

A production build can be included with:

    node scripts/verify-cost-administration.mjs --build

The verification script does not change database
records or require financial credentials.

## 15. Reporting limitations

The module calculates estimated gross profitability
using recorded purchase costs.

It is not yet a complete accounting system.

The current implementation does not establish:

- Realized sales profit.
- Historical order-level cost of goods sold.
- Net business profit.
- Operating expense accounting.
- Tax reconciliation.
- FIFO or weighted-average accounting valuation.
- Supplier invoice reconciliation.

These capabilities require separate implementation
during later development phases.

## 16. Maintenance rules

- Preserve all existing authorization checks.
- Preserve exact monetary precision.
- Keep financial calculations server-side.
- Avoid unnecessary schema changes.
- Retain audit history.
- Test every financial modification.
- Never commit confidential credentials.
- Use hosted Supabase migrations for approved
  future database changes.
- Maintain JavaScript-only application source files.
