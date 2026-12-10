
# Mctell Customs — Development Checkpoint

## 1. Project information

Project: Mctell Customs

Application: Professional e-commerce website

Checkpoint: Phase 6D.4B — Cost Administration

## 2. Technology architecture

- JavaScript application source.
- Next.js App Router.
- React.
- Tailwind CSS.
- Supabase PostgreSQL.
- Supabase Authentication.
- Supabase Storage for private documents.
- Cloudinary for product photographs.
- Zod validation.
- Node.js built-in test runner.
- Git version control.

The existing installed dependency versions
are recorded in the project package files.

## 3. Completed development modules

### Authentication and user management

- Customer registration and authentication.
- Login and sign-out.
- Protected customer account page.
- Customer profiles.
- Staff membership.
- Active owner authorization.

### Product catalogue

- Categories.
- Brands.
- Products.
- Product variants.
- Bulk pricing architecture.
- Product creation and editing.
- Classification management.
- Safe product archiving.

### Product photographs

- Cloudinary integration.
- Protected photograph upload operations.
- Product photograph metadata.
- Up to five product photographs.
- Cover photograph selection.
- Photograph preview and ordering.
- Integrated photograph section within the
  same product creation form.

### Inventory

- Inventory levels.
- Physical and reserved stock.
- Available stock calculations.
- Protected stock adjustments.
- Stock movement history.
- Duplicate operation protection.

### Cost administration

- Protected purchase cost recording.
- Purchase cost updates.
- Purchase cost history.
- Owner-only financial dashboard.
- Individual variant financial management.
- Gross profit and margin calculations.
- Markup calculations.
- Physical inventory valuation.
- Potential sales projections.
- Missing-cost identification.
- Below-cost warnings.
- Financial search, filtering and sorting.
- Concurrent update protection.
- Request idempotency.

### Administrative navigation

- Shared protected administrative layout.
- Desktop navigation sidebar.
- Responsive mobile navigation.
- Active route highlighting.
- Staff identity display.
- Keyboard accessibility.

## 4. Verification history

The developer reported successful completion
of the following checkpoints:

- Step 12B: Financial dashboard verification.
- Step 13: Individual cost management verification.
- Step 14: Administrative navigation verification.
- Step 15: Comprehensive security and regression
  verification.

These are developer-reported local test results.

The final verification script, production-mode
smoke tests and Git checkpoint are part of
Step 16 and must be completed separately.

## 5. Local development

Install locked project dependencies when
setting up a fresh working copy:

    npm.cmd ci

Start the development server:

    npm.cmd run dev

Run lint:

    npm.cmd run lint

Run automated financial regression tests:

    node --test tests/cost-administration.test.mjs

Run the consolidated checkpoint verification:

    node scripts/verify-cost-administration.mjs

Include the production build:

    node scripts/verify-cost-administration.mjs --build

Start the built production-mode application:

    npm.cmd run start

## 6. Database workflow

The project uses hosted Supabase.

The linked remote project must be verified
before applying any migrations.

Inspect migration history:

    npx.cmd supabase migration list --remote

Preview pending migrations:

    npx.cmd supabase db push --remote --dry-run

Apply approved pending migrations only when
a database change is intentionally required:

    npx.cmd supabase db push --remote

Do not push migrations unnecessarily.

Local Docker is not required for the currently
established hosted migration workflow.

## 7. Confidential configuration

Environment-specific credentials are maintained
outside version-controlled source files.

Confidential values must never be committed,
including:

- Supabase service-role credentials.
- Database passwords.
- Cloudinary API secrets.
- Private access tokens.
- SMTP credentials.
- Future payment provider secrets.

The `.env.local` file must remain excluded
from Git.

Public client configuration should be reviewed
separately from privileged server credentials.

## 8. Deferred implementation

The following items remain deferred until
their appropriate development phases:

- Professional customer-facing storefront.
- Public product browsing and searching.
- Customer product detail experiences.
- Shopping cart.
- Checkout.
- Wholesale and bulk purchasing experience.
- Payment integration.
- Order management.
- Order-level financial records.
- Delivery zones and delivery fees.
- Interactive delivery maps.
- Customer delivery tracking.
- Administrative delivery management.
- Notifications.
- Custom SMTP and production email delivery.
- Final production deployment.

## 9. Interactive delivery map requirement

The future delivery system must include:

- Business location marker.
- Customer delivery location.
- Customer confirmation or correction of
  their delivery destination.
- Route visualization.
- Distance and estimated duration.
- Delivery zone validation.
- Delivery fee calculations.
- Customer order tracking.
- Administrative delivery management.
- Permission-based location sharing.
- Responsive mobile usability.

## 10. Product photograph requirement

The photograph upload section must remain
within the same Add New Product form.

It must not become a separate mandatory
product creation workflow.

The existing five-photo limit, cover selection,
preview, ordering, removal and alternative
text requirements must be preserved.

## 11. Development standards

- JavaScript only for application source.
- Exact file paths in implementation instructions.
- Complete replacement code for modified files.
- Self-contained implementation lessons.
- No unnecessary dependencies.
- No unnecessary migrations.
- Systematic verification before progression.
- Secure server-side authorization.
- Responsive professional interface design.
- Accessible user interactions.
- Auditable business operations.

## 12. Next major development direction

After the Phase 6D.4B checkpoint has passed,
the next proposed major development direction
is the customer-facing storefront and public
product catalogue experience.

The storefront must expose only approved
public product information.

Purchase costs, internal profitability and
confidential administrative records must
remain protected.

The storefront must not use an unrestricted
privileged database client for public reads.

## 13. Release status

This checkpoint represents an administrative
development milestone.

It does not represent a fully deployed,
production-ready e-commerce business.

Customer purchasing, payments, order processing
and other unfinished business modules require
additional development and verification.
