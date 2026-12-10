
import Link from "next/link";
import { redirect } from "next/navigation";

import CostForm from "../cost-form";

import {
  formatMoney,
  formatQuantity,
  formatPercentage,
  formatDateTime,
  getProfitTone,
} from "../formatters";

import {
  getVariantCostDetails,
  normalizeHistoryPage,
  HISTORY_PAGE_SIZE,
} from "./queries";

export const metadata = {
  title: "Product Cost Management | Mctell Customs",
  robots: {
    index: false,
    follow: false,
  },
};

function FinancialCard({
  label,
  value,
  description,
  tone = "text-slate-900",
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-600">
        {label}
      </p>

      <p
        className={`mt-3 break-words text-2xl font-bold ${tone}`}
      >
        {value}
      </p>

      {description && (
        <p className="mt-2 text-xs leading-5 text-slate-500">
          {description}
        </p>
      )}
    </article>
  );
}

function StockCard({ label, value }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-600">
        {label}
      </p>

      <p className="mt-2 break-words text-xl font-bold text-slate-900">
        {formatQuantity(value)}
      </p>
    </div>
  );
}

function VariantStatus({ variant }) {
  if (variant.archived_at) {
    return (
      <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
        Archived
      </span>
    );
  }

  if (
    !variant.product_is_active ||
    !variant.variant_is_active
  ) {
    return (
      <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
        Inactive
      </span>
    );
  }

  return (
    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
      Active
    </span>
  );
}

function HistoryPagination({
  variantId,
  page,
  totalPages,
  totalCount,
}) {
  if (totalCount === 0) {
    return null;
  }

  const basePath =
    `/admin/inventory/costs/${variantId}`;

  const first =
    (page - 1) * HISTORY_PAGE_SIZE + 1;

  const last = Math.min(
    page * HISTORY_PAGE_SIZE,
    totalCount
  );

  function getLink(targetPage) {
    return targetPage === 1
      ? `${basePath}#cost-history`
      : `${basePath}?historyPage=${targetPage}#cost-history`;
  }

  return (
    <nav
      aria-label="Cost history pagination"
      className="flex flex-col gap-4 border-t border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-slate-600">
        Showing {first}–{last} of{" "}
        {formatQuantity(totalCount)} records
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {page > 1 && (
          <Link
            href={getLink(page - 1)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Previous
          </Link>
        )}

        <span className="text-sm font-medium text-slate-700">
          Page {page} of {totalPages}
        </span>

        {page < totalPages && (
          <Link
            href={getLink(page + 1)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Next
          </Link>
        )}
      </div>
    </nav>
  );
}

function HistoryMobileCard({ record }) {
  return (
    <article className="space-y-4 border-b border-slate-200 p-5 last:border-b-0">
      <div>
        <p className="font-bold text-slate-900">
          {formatDateTime(record.created_at)}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          {record.previous_cost == null
            ? "Initial purchase cost"
            : "Purchase cost adjustment"}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">
        <div className="min-w-0">
          <p className="text-xs text-slate-500">
            Previous cost
          </p>

          <p className="mt-1 break-words font-semibold text-slate-700">
            {formatMoney(record.previous_cost)}
          </p>
        </div>

        <div className="min-w-0">
          <p className="text-xs text-slate-500">
            New cost
          </p>

          <p className="mt-1 break-words font-bold text-slate-900">
            {formatMoney(record.new_cost)}
          </p>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-slate-500">
          Reason
        </p>

        <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">
          {record.note || "No reason recorded"}
        </p>
      </div>

      <details className="rounded-lg border border-slate-200 p-3">
        <summary className="cursor-pointer text-xs font-semibold text-slate-600">
          Audit details
        </summary>

        <dl className="mt-3 space-y-3 text-xs">
          <div>
            <dt className="text-slate-500">
              Performed by
            </dt>

            <dd className="mt-1 break-all text-slate-700">
              {record.performed_by ||
                "Unavailable"}
            </dd>
          </div>

          <div>
            <dt className="text-slate-500">
              Audit reference
            </dt>

            <dd className="mt-1 break-all text-slate-700">
              {record.id}
            </dd>
          </div>
        </dl>
      </details>
    </article>
  );
}

function HistoryDesktopTable({ history }) {
  return (
    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Historical purchase cost changes
        </caption>

        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <tr>
            <th scope="col" className="px-5 py-4">
              Date and time
            </th>

            <th scope="col" className="px-4 py-4">
              Previous cost
            </th>

            <th scope="col" className="px-4 py-4">
              New cost
            </th>

            <th scope="col" className="px-4 py-4">
              Reason
            </th>

            <th scope="col" className="px-5 py-4">
              Audit information
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {history.map((record) => (
            <tr
              key={record.id}
              className="align-top hover:bg-slate-50"
            >
              <td className="whitespace-nowrap px-5 py-4 text-slate-700">
                {formatDateTime(
                  record.created_at
                )}

                <p className="mt-1 text-xs text-slate-500">
                  {record.previous_cost == null
                    ? "Initial cost"
                    : "Cost adjustment"}
                </p>
              </td>

              <td className="whitespace-nowrap px-4 py-4 text-slate-600">
                {formatMoney(
                  record.previous_cost
                )}
              </td>

              <td className="whitespace-nowrap px-4 py-4 font-bold text-slate-900">
                {formatMoney(record.new_cost)}
              </td>

              <td className="min-w-44 max-w-md whitespace-pre-wrap break-words px-4 py-4 leading-6 text-slate-700">
                {record.note ||
                  "No reason recorded"}
              </td>

              <td className="px-5 py-4">
                <details className="text-xs">
                  <summary className="cursor-pointer font-semibold text-slate-700">
                    View details
                  </summary>

                  <p className="mt-3 text-slate-500">
                    Performed by
                  </p>

                  <p className="mt-1 break-all text-slate-700">
                    {record.performed_by ||
                      "Unavailable"}
                  </p>

                  <p className="mt-3 text-slate-500">
                    Audit reference
                  </p>

                  <p className="mt-1 break-all text-slate-700">
                    {record.id}
                  </p>
                </details>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function VariantCostPage({
  params,
  searchParams,
}) {
  const { variantId } = await params;

  const query = await searchParams;

  const requestedHistoryPage =
    normalizeHistoryPage(query?.historyPage);

  const {
    variant,
    history,
    historyCount,
    historyPage,
    historyTotalPages,
  } = await getVariantCostDetails(
    variantId,
    requestedHistoryPage
  );

  if (historyPage > historyTotalPages) {
    redirect(
      `/admin/inventory/costs/${variantId}?historyPage=${historyTotalPages}`
    );
  }

  const isArchived = Boolean(
    variant.archived_at
  );

  const hasCost =
    variant.unit_cost != null;

  const belowCost =
    hasCost &&
    variant.gross_profit_per_unit != null &&
    Number(variant.gross_profit_per_unit) < 0;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="space-y-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500"
          >
            <Link
              href="/admin"
              className="hover:text-slate-900"
            >
              Administration
            </Link>

            <span>/</span>

            <Link
              href="/admin/inventory"
              className="hover:text-slate-900"
            >
              Inventory
            </Link>

            <span>/</span>

            <Link
              href="/admin/inventory/costs"
              className="hover:text-slate-900"
            >
              Costs
            </Link>

            <span>/</span>

            <span
              aria-current="page"
              className="font-bold text-slate-800"
            >
              Product variant
            </span>
          </nav>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <h1 className="break-words text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Product Cost Management
              </h1>

              <h2 className="mt-3 break-words text-xl font-semibold text-slate-800">
                {variant.product_name}
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                {variant.variant_name ||
                  "Standard variant"}
              </p>

              <p className="mt-1 break-all text-xs text-slate-500">
                SKU: {variant.sku ||
                  "Not assigned"}
              </p>

              <div className="mt-3">
                <VariantStatus
                  variant={variant}
                />
              </div>
            </div>

            <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700">
              Confidential — Owner access
            </span>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href="/admin/inventory/costs"
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Back to cost dashboard
            </Link>

            <Link
              href={`/admin/inventory/${variant.variant_id}`}
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              View inventory
            </Link>

            <Link
              href={`/admin/products/${variant.product_id}`}
              className="rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              View product
            </Link>
          </div>
        </header>

        <section
          aria-label="Product profitability"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <FinancialCard
            label="Current purchase cost"
            value={formatMoney(
              variant.unit_cost
            )}
            description={
              hasCost
                ? `Updated: ${formatDateTime(
                    variant.cost_updated_at
                  )}`
                : "No purchase cost recorded."
            }
          />

          <FinancialCard
            label="Effective selling price"
            value={formatMoney(
              variant.effective_price
            )}
            description={`Retail price: ${formatMoney(
              variant.retail_price
            )}`}
          />

          <FinancialCard
            label="Gross profit per unit"
            value={formatMoney(
              variant.gross_profit_per_unit
            )}
            tone={getProfitTone(
              variant.gross_profit_per_unit
            )}
            description="Effective selling price less purchase cost."
          />

          <FinancialCard
            label="Gross profit margin"
            value={formatPercentage(
              variant.gross_margin_pct
            )}
            tone={getProfitTone(
              variant.gross_margin_pct
            )}
            description="Gross profit as a percentage of selling price."
          />
        </section>

        {!hasCost && (
          <section className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
            <h2 className="font-bold">
              Purchase cost not recorded
            </h2>

            <p className="mt-2 text-sm leading-6">
              Record the initial purchase cost to
              establish inventory valuation and
              estimated gross profitability.
            </p>
          </section>
        )}

        {belowCost && (
          <section
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-900"
          >
            <h2 className="font-bold">
              Product is priced below cost
            </h2>

            <p className="mt-2 text-sm leading-6">
              The current effective selling price
              is lower than the recorded purchase
              cost. Review the product pricing and
              supplier costs.
            </p>
          </section>
        )}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-bold text-slate-900">
            Inventory position
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            Current physical, reserved and
            available stock.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StockCard
              label="Physical stock"
              value={variant.on_hand}
            />

            <StockCard
              label="Reserved stock"
              value={variant.reserved}
            />

            <StockCard
              label="Available stock"
              value={variant.available}
            />
          </div>
        </section>

        <section
          aria-label="Inventory financial projections"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <FinancialCard
            label="Physical inventory value"
            value={formatMoney(
              variant.physical_cost_value
            )}
            description="Recorded purchase value of physical stock."
          />

          <FinancialCard
            label="Potential sales revenue"
            value={formatMoney(
              variant.potential_revenue
            )}
            description="Database-calculated available-stock revenue."
          />

          <FinancialCard
            label="Potential gross profit"
            value={formatMoney(
              variant.potential_gross_profit
            )}
            tone={getProfitTone(
              variant.potential_gross_profit
            )}
            description="Database-calculated available-stock gross profit."
          />

          <FinancialCard
            label="Markup"
            value={formatPercentage(
              variant.markup_pct
            )}
            description="Gross profit as a percentage of purchase cost."
          />
        </section>

        {isArchived ? (
          <section className="rounded-xl border border-slate-300 bg-white p-6">
            <h2 className="font-bold text-slate-900">
              Archived product — read-only access
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Purchase costs cannot be edited
              while this product is archived.
              Existing financial history remains
              available for auditing.
            </p>
          </section>
        ) : (
          <CostForm
            key={variant.variant_id}
            variantId={variant.variant_id}
            productName={variant.product_name}
            variantName={variant.variant_name}
            sku={variant.sku}
            currentCost={variant.unit_cost}
            retailPrice={variant.effective_price}
            expectedUpdatedAt={
              variant.cost_updated_at ?? null
            }
            sellingPriceLabel="Effective selling price"
          />
        )}

        <section
          id="cost-history"
          className="scroll-mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="border-b border-slate-200 p-5 sm:p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Purchase cost audit history
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              {formatQuantity(historyCount)}{" "}
              recorded purchase cost operations.
            </p>

            <p className="mt-1 text-xs text-slate-500">
              History is displayed from newest
              to oldest.
            </p>
          </div>

          {history.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <h3 className="font-bold text-slate-900">
                No cost history recorded
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
                Recorded purchase cost changes
                will appear here automatically.
              </p>
            </div>
          ) : (
            <>
              <div className="lg:hidden">
                {history.map((record) => (
                  <HistoryMobileCard
                    key={record.id}
                    record={record}
                  />
                ))}
              </div>

              <HistoryDesktopTable
                history={history}
              />
            </>
          )}

          <HistoryPagination
            variantId={variant.variant_id}
            page={historyPage}
            totalPages={historyTotalPages}
            totalCount={historyCount}
          />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">
            Financial reporting notes
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            Profitability is estimated using the
            effective selling price and recorded
            purchase cost. Gross profit excludes
            operating expenses, delivery expenses
            and transaction fees.
          </p>

          <p className="mt-3 text-xs text-slate-500">
            Purchase cost information is
            confidential. Historical changes
            are retained for accountability.
          </p>
        </section>
      </div>
    </main>
  );
}
