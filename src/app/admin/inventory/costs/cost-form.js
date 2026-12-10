
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { savePurchaseCost } from "./actions";

const currencyFormatter = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function formatMoney(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return "Not recorded";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Unavailable";
  }

  return currencyFormatter.format(amount);
}

function isValidCost(value) {
  const normalized = value.trim();

  return (
    /^\d{1,10}(\.\d{1,2})?$/.test(normalized) &&
    Number(normalized) >= 0.01 &&
    Number(normalized) <= 9999999999.99
  );
}

export default function CostForm({
  variantId,
  productName,
  variantName,
  sku,
  currentCost,
  retailPrice,
  expectedUpdatedAt,
  sellingPriceLabel = "Retail selling price",
}) {
  const router = useRouter();

  const submissionLock = useRef(false);
  const pendingRequest = useRef(null);

  const [unitCost, setUnitCost] = useState(
    currentCost == null ? "" : String(currentCost)
  );

  const [note, setNote] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [retryRequired, setRetryRequired] = useState(false);
  const [saved, setSaved] = useState(false);
  const [refreshRequired, setRefreshRequired] =
    useState(false);

  const validCost = isValidCost(unitCost);

  const sellingPrice =
    retailPrice == null ? NaN : Number(retailPrice);

  const proposedCost = validCost
    ? Number(unitCost)
    : null;

  const canCalculate =
    proposedCost !== null &&
    Number.isFinite(sellingPrice) &&
    sellingPrice >= 0;

  const estimatedProfit = canCalculate
    ? sellingPrice - proposedCost
    : null;

  const estimatedMargin =
    canCalculate && sellingPrice > 0
      ? (estimatedProfit / sellingPrice) * 100
      : null;

  const sellingAtLoss =
    canCalculate && estimatedProfit < 0;

  const fieldsDisabled =
    isSaving ||
    retryRequired ||
    saved ||
    refreshRequired;

  async function submitCost(event) {
    event.preventDefault();

    if (
      submissionLock.current ||
      saved ||
      refreshRequired
    ) {
      return;
    }

    if (
      !pendingRequest.current &&
      (!validCost ||
        !note.trim() ||
        note.trim().length > 500)
    ) {
      setFeedback({
        type: "error",
        message:
          "Enter a valid purchase cost and a reason.",
      });

      return;
    }

    submissionLock.current = true;
    setIsSaving(true);
    setFeedback(null);

    try {
      if (!pendingRequest.current) {
        pendingRequest.current = {
          variantId,
          requestId: crypto.randomUUID(),
          expectedUpdatedAt:
            expectedUpdatedAt ?? null,
          unitCost: unitCost.trim(),
          note: note.trim(),
        };
      }

      const result = await savePurchaseCost(
        pendingRequest.current
      );

      if (result.ok) {
        pendingRequest.current = null;

        setSaved(true);
        setRetryRequired(false);

        setFeedback({
          type: "success",
          message:
            result.message ||
            "Purchase cost saved successfully.",
        });

        router.refresh();

        return;
      }

      if (result.retry) {
        setRetryRequired(true);

        setFeedback({
          type: "error",
          message:
            result.message ||
            "The result could not be confirmed. Retry the same request.",
        });
      } else {
        pendingRequest.current = null;

        setRetryRequired(false);
        setRefreshRequired(true);

        setFeedback({
          type: "error",
          message:
            result.message ||
            "The purchase cost could not be saved.",
        });
      }
    } catch {
      setRetryRequired(
        pendingRequest.current !== null
      );

      setFeedback({
        type: "error",
        message:
          "The request could not be confirmed. Please try again.",
      });
    } finally {
      submissionLock.current = false;
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">
            Manage purchase cost
          </h2>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            Owner only
          </span>
        </div>

        <p className="mt-2 text-sm text-slate-600">
          Record confidential purchase costs and
          monitor estimated product profitability.
        </p>
      </div>

      <form
        onSubmit={submitCost}
        aria-busy={isSaving}
        className="space-y-6 p-5 sm:p-6"
      >
        <div>
          <p className="text-sm font-medium text-slate-500">
            Product variant
          </p>

          <h3 className="mt-1 text-lg font-bold text-slate-900">
            {productName}
          </h3>

          <p className="text-sm text-slate-600">
            {variantName || "Standard variant"}
          </p>

          {sku && (
            <p className="mt-1 text-xs font-medium text-slate-500">
              SKU: {sku}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-600">
              Current purchase cost
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {formatMoney(currentCost)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm text-slate-600">
              {sellingPriceLabel}
            </p>

            <p className="mt-2 text-xl font-bold text-slate-900">
              {formatMoney(retailPrice)}
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="purchase-cost"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            New purchase cost (KSh)
          </label>

          <input
            id="purchase-cost"
            name="purchase-cost"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            maxLength={13}
            required
            disabled={fieldsDisabled}
            value={unitCost}
            onChange={(event) =>
              setUnitCost(event.target.value)
            }
            placeholder="0.00"
            aria-describedby="purchase-cost-help"
            aria-invalid={
              unitCost !== "" && !validCost
            }
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
          />

          <p
            id="purchase-cost-help"
            className="mt-2 text-xs text-slate-500"
          >
            Enter the purchase cost per unit, with
            a maximum of two decimal places.
          </p>
        </div>

        <div>
          <label
            htmlFor="cost-change-note"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            Reason for cost change
          </label>

          <textarea
            id="cost-change-note"
            name="cost-change-note"
            rows={4}
            maxLength={500}
            required
            disabled={fieldsDisabled}
            value={note}
            onChange={(event) =>
              setNote(event.target.value)
            }
            placeholder="Example: Supplier price adjustment."
            aria-describedby="cost-note-help"
            className="w-full resize-y rounded-lg border border-slate-300 px-4 py-3 text-base text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
          />

          <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
            <span id="cost-note-help">
              This reason will be recorded in the
              cost history.
            </span>

            <span>{note.length}/500</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="font-semibold text-slate-900">
            Estimated profitability
          </h3>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-600">
                Gross profit per unit
              </p>

              <p
                className={`mt-1 text-xl font-bold ${
                  sellingAtLoss
                    ? "text-red-700"
                    : "text-slate-900"
                }`}
              >
                {estimatedProfit === null
                  ? "—"
                  : formatMoney(estimatedProfit)}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-600">
                Gross profit margin
              </p>

              <p
                className={`mt-1 text-xl font-bold ${
                  sellingAtLoss
                    ? "text-red-700"
                    : "text-slate-900"
                }`}
              >
                {estimatedMargin === null
                  ? "—"
                  : `${estimatedMargin.toFixed(2)}%`}
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Preview only. Final financial values are
            calculated by the database. Operating
            expenses are excluded.
          </p>
        </div>

        {sellingAtLoss && (
          <div
            role="alert"
            className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"
          >
            <p className="font-bold">
              Negative gross profit warning
            </p>

            <p className="mt-1">
              The proposed purchase cost exceeds the
              selling price. Review your pricing
              before saving.
            </p>
          </div>
        )}

        {feedback && (
          <div
            role={
              feedback.type === "error"
                ? "alert"
                : "status"
            }
            className={`rounded-lg border p-4 text-sm ${
              feedback.type === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {feedback.message}
          </div>
        )}

        {retryRequired && (
          <p className="text-sm font-medium text-amber-800">
            Retry the original request before entering
            another purchase cost. This helps prevent
            duplicate financial records.
          </p>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          {!retryRequired && (
            <button
              type="button"
              disabled={isSaving}
              onClick={() => window.location.reload()}
              className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Reload current values
            </button>
          )}

          {!saved && !refreshRequired && (
            <button
              type="submit"
              disabled={
                isSaving ||
                (!retryRequired &&
                  (!validCost || !note.trim()))
              }
              className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSaving
                ? "Saving purchase cost..."
                : retryRequired
                  ? "Retry original request"
                  : "Save purchase cost"}
            </button>
          )}
        </div>

        <p className="border-t border-slate-200 pt-4 text-xs text-slate-500">
          Purchase costs are confidential business
          information. Authorized changes are recorded
          in the financial audit history.
        </p>
      </form>
    </section>
  );
}
