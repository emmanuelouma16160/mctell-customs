
import Link from "next/link";
import { redirect } from "next/navigation";

import CostFilters from "./cost-filters";

import {
  formatMoney,
  formatQuantity,
  formatPercentage,
  getProfitTone,
} from "./formatters";

import {
  PAGE_SIZE,
  getCostDashboard,
  normalizeCostSearchParams,
} from "./queries";

export const metadata = {
  title: "Cost & Profitability | Mctell Customs",

  robots: {
    index: false,
    follow: false,
  },
};

function SummaryCard({
  label,
  value,
  description,
  tone = "text-slate-900",
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-600">
        {label}
      </p>

      <p
        className={`mt-3 break-words text-2xl font-bold ${tone}`}
      >
        {value}
      </p>

      <p className="mt-3 text-xs leading-5 text-slate-500">
        {description}
      </p>
    </article>
  );
}

function summaryValue(
  summary,
  key,
  formatter
) {
  if (
    !Object.hasOwn(summary, key) ||
    summary[key] === null ||
    summary[key] === undefined
  ) {
    return "Unavailable";
  }

  return formatter(summary[key]);
}

function CostStatus({ product }) {
  if (product.unit_cost == null) {
    return (
      <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
        Missing cost
      </span>
    );
  }

  if (
    product.gross_profit_per_unit != null &&
    Number(product.gross_profit_per_unit) < 0
  ) {
    return (
      <span className="inline-flex rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
        Below cost
      </span>
    );
  }

  return (
    <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
      Cost recorded
    </span>
  );
}

function ProductIdentity({ product }) {
  return (
    <div className="min-w-0">
      <p className="break-words font-bold text-slate-900">
        {product.product_name}
      </p>

      <p className="mt-1 text-sm text-slate-600">
        {product.variant_name ||
          "Standard variant"}
      </p>

      <p className="mt-1 break-all text-xs text-slate-500">
        SKU: {product.sku || "Not assigned"}
      </p>
    </div>
  );
}

function ManageCostLink({ product }) {
  return (
    <Link
      href={`/admin/inventory/costs/${product.variant_id}`}
      prefetch={false}
      className="inline-flex justify-center rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
    >
      {product.unit_cost == null
        ? "Record cost"
        : "Manage cost"}
    </Link>
  );
}

function FinancialValue({
  label,
  value,
  tone = "text-slate-900",
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-slate-500">
        {label}
      </p>

      <p
        className={`mt-1 break-words text-sm font-bold ${tone}`}
      >
        {value}
      </p>
    </div>
  );
}

function MobileProductCard({ product }) {
  return (
    <article className="space-y-4 border-b border-slate-200 p-4 last:border-b-0 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <ProductIdentity product={product} />

        <CostStatus product={product} />
      </div>

      <div className="grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4">
        <FinancialValue
          label="Purchase cost"
          value={formatMoney(
            product.unit_cost
          )}
        />

        <FinancialValue
          label="Effective selling price"
          value={formatMoney(
            product.effective_price
          )}
        />

        <FinancialValue
          label="Gross profit per unit"
          value={formatMoney(
            product.gross_profit_per_unit
          )}
          tone={getProfitTone(
            product.gross_profit_per_unit
          )}
        />

        <FinancialValue
          label="Gross margin"
          value={formatPercentage(
            product.gross_margin_pct
          )}
        />

        <FinancialValue
          label="Physical stock"
          value={formatQuantity(
            product.on_hand
          )}
        />

        <FinancialValue
          label="Available stock"
          value={formatQuantity(
            product.available
          )}
        />
      </div>

      <div className="grid">
        <ManageCostLink product={product} />
      </div>
    </article>
  );
}

function DesktopProductTable({ products }) {
  return (
    <div className="hidden overflow-x-auto xl:block">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">
          Product cost and profitability records
        </caption>

        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
          <tr>
            {[
              "Product / SKU",
              "Stock",
              "Purchase cost",
              "Selling price",
              "Gross profit",
              "Margin",
              "Status",
              "Action",
            ].map((heading) => (
              <th
                key={heading}
                scope="col"
                className="px-4 py-4"
              >
                {heading}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {products.map((product) => (
            <tr
              key={product.variant_id}
              className="align-top hover:bg-slate-50"
            >
              <td className="min-w-44 px-4 py-4">
                <ProductIdentity
                  product={product}
                />
              </td>

              <td className="whitespace-nowrap px-4 py-4 text-slate-700">
                {formatQuantity(
                  product.on_hand
                )}{" "}
                physical

                <p className="mt-1 text-xs text-slate-500">
                  {formatQuantity(
                    product.available
                  )}{" "}
                  available
                </p>
              </td>

              <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-800">
                {formatMoney(
                  product.unit_cost
                )}
              </td>

              <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-800">
                {formatMoney(
                  product.effective_price
                )}
              </td>

              <td
                className={`whitespace-nowrap px-4 py-4 font-bold ${getProfitTone(
                  product.gross_profit_per_unit
                )}`}
              >
                {formatMoney(
                  product.gross_profit_per_unit
                )}
              </td>

              <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-700">
                {formatPercentage(
                  product.gross_margin_pct
                )}
              </td>

              <td className="whitespace-nowrap px-4 py-4">
                <CostStatus product={product} />
              </td>

              <td className="whitespace-nowrap px-4 py-4">
                <ManageCostLink
                  product={product}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function buildPageLink(options, page) {
  const params = new URLSearchParams();

  if (options.search) {
    params.set("q", options.search);
  }

  if (options.filter !== "all") {
    params.set("filter", options.filter);
  }

  if (options.sort !== "name") {
    params.set("sort", options.sort);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  const query = params.toString();

  return query
    ? `/admin/inventory/costs?${query}`
    : "/admin/inventory/costs";
}

function Pagination({
  options,
  page,
  totalPages,
  totalCount,
}) {
  if (totalCount === 0) {
    return null;
  }

  const first =
    (page - 1) * PAGE_SIZE + 1;

  const last = Math.min(
    page * PAGE_SIZE,
    totalCount
  );

  return (
    <nav
      aria-label="Cost records pagination"
      className="flex flex-col gap-4 border-t border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm text-slate-600">
        Showing {first}–{last} of{" "}
        {formatQuantity(totalCount)} variants
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {page > 1 && (
          <Link
            href={buildPageLink(
              options,
              page - 1
            )}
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
            href={buildPageLink(
              options,
              page + 1
            )}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Next
          </Link>
        )}
      </div>
    </nav>
  );
}

export default async function CostDashboardPage({
  searchParams,
}) {
  const params = await searchParams;

  const options =
    normalizeCostSearchParams(params);

  const {
    summary,
    products,
    totalCount,
    totalPages,
    page,
  } = await getCostDashboard(options);

  if (page > totalPages) {
    redirect(
      buildPageLink(options, totalPages)
    );
  }

  const summaryCards = [
    {
      key: "known_physical_cost",
      label: "Known physical inventory cost",
      formatter: formatMoney,
      description:
        "Recorded purchase value of physical stock.",
    },

    {
      key: "potential_revenue",
      label: "Potential sales revenue",
      formatter: formatMoney,
      description:
        "Estimated revenue from eligible available stock.",
    },

    {
      key: "known_potential_profit",
      label: "Known potential gross profit",
      formatter: formatMoney,
      description:
        "Estimated gross profit on stock with recorded costs.",
      tone: getProfitTone(
        summary.known_potential_profit
      ),
    },

    {
      key: "uncosted_physical_units",
      label: "Uncosted physical units",
      formatter: formatQuantity,
      description:
        "Physical stock without recorded purchase costs.",
    },

    {
      key: "missing_cost_skus",
      label: "Variants missing costs",
      formatter: formatQuantity,
      description:
        "Variants requiring purchase cost information.",
    },

    {
      key: "below_cost_skus",
      label: "Variants below cost",
      formatter: formatQuantity,
      description:
        "Variants priced below their purchase cost.",
    },

    {
      key: "uncosted_available_units",
      label: "Uncosted available units",
      formatter: formatQuantity,
      description:
        "Available stock without established purchase costs.",
    },

    {
      key: "archived_known_cost",
      label: "Known archived inventory cost",
      formatter: formatMoney,
      description:
        "Recorded purchase value of archived inventory.",
    },
  ];

  const missingSummaryFields =
    summaryCards.filter(
      (card) =>
        !Object.hasOwn(summary, card.key)
    );

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-6 sm:px-6 lg:px-8">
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

            <span
              aria-current="page"
              className="font-bold text-slate-800"
            >
              Costs
            </span>
          </nav>

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Cost & Profitability
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Manage purchase costs, monitor
                inventory valuation and review
                estimated product profitability.
              </p>
            </div>

            <span className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700">
              Confidential — Owner access
            </span>
          </div>
        </header>

        {missingSummaryFields.length > 0 && (
          <section
            role="alert"
            className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900"
          >
            <h2 className="font-bold">
              Financial summary needs configuration
            </h2>

            <p className="mt-2">
              Some expected financial fields are
              unavailable. Missing values have not
              been treated as zero.
            </p>
          </section>
        )}

        <section
          aria-label="Financial summary"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {summaryCards.map((card) => (
            <SummaryCard
              key={card.key}
              label={card.label}
              value={summaryValue(
                summary,
                card.key,
                card.formatter
              )}
              description={card.description}
              tone={card.tone}
            />
          ))}
        </section>

        {Number(summary.missing_cost_skus) >
          0 && (
          <section className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">
            <h2 className="font-bold">
              Incomplete purchase cost records
            </h2>

            <p className="mt-2 text-sm leading-6">
              Known inventory valuation and
              estimated gross profit are not
              complete business totals when
              purchase costs are missing.
            </p>

            <Link
              href="/admin/inventory/costs?filter=missing"
              className="mt-3 inline-flex text-sm font-bold underline"
            >
              Review missing purchase costs
            </Link>
          </section>
        )}

        {Number(summary.below_cost_skus) >
          0 && (
          <section className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-900">
            <h2 className="font-bold">
              Negative profitability detected
            </h2>

            <p className="mt-2 text-sm leading-6">
              Some variants are currently priced
              below their recorded purchase cost.
            </p>

            <Link
              href="/admin/inventory/costs?filter=loss&sort=profit-low"
              className="mt-3 inline-flex text-sm font-bold underline"
            >
              Review below-cost variants
            </Link>
          </section>
        )}

        <CostFilters
          key={JSON.stringify([
            options.search,
            options.filter,
            options.sort,
          ])}
          initialSearch={options.search}
          initialFilter={options.filter}
          initialSort={options.sort}
        />

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5 sm:p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Product financial records
            </h2>

            <p className="mt-2 text-sm text-slate-600">
              {formatQuantity(totalCount)} matching
              product variants.
            </p>
          </div>

          {products.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <h3 className="text-lg font-bold text-slate-900">
                No matching product variants
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Adjust your search or review the
                product catalogue.
              </p>

              <Link
                href="/admin/inventory/costs"
                className="mt-6 inline-flex rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <>
              <div className="xl:hidden">
                {products.map((product) => (
                  <MobileProductCard
                    key={product.variant_id}
                    product={product}
                  />
                ))}
              </div>

              <DesktopProductTable
                products={products}
              />
            </>
          )}

          <Pagination
            options={options}
            page={page}
            totalPages={totalPages}
            totalCount={totalCount}
          />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold text-slate-900">
            Financial reporting information
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-600">
            These figures are inventory-based
            estimates, not realized sales revenue
            or net business profit. Operating
            expenses and transaction fees are
            excluded. Inventory values use
            recorded purchase costs, not a
            historical accounting ledger.
          </p>

          <p className="mt-3 text-xs text-slate-500">
            Confidential business information.
            Restricted to authorized owners.
          </p>
        </section>
      </div>
    </main>
  );
}
