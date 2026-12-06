"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  recordInventoryMovement,
  updateLowStockThreshold,
} from "./actions";


const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:bg-slate-100";


const primaryButton =
  "rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50";


const reasons = [

  {
    value: "opening_stock",
    label: "Opening stock",
    help: "Record the first physical stock quantity for a new SKU.",
  },

  {
    value: "purchase",
    label: "Purchase / received stock",
    help: "Increase stock after receiving goods from a supplier.",
  },

  {
    value: "return",
    label: "Customer return",
    help: "Increase stock when returned goods are accepted back into inventory.",
  },

  {
    value: "damage",
    label: "Damaged stock",
    help: "Deduct damaged or unsellable goods.",
  },

  {
    value: "external_sale",
    label: "External sale",
    help: "Deduct stock sold outside this website.",
  },

  {
    value: "correction",
    label: "Stocktaking correction",
    help: "Correct a discrepancy after checking physical stock.",
  },

];


const initialValues = {

  reason: "purchase",

  quantity: "",

  correctionDirection: "increase",

  note: "",

};


function Feedback({ feedback }) {

  if (!feedback) return null;

  return (

    <div

      role={feedback.ok ? "status" : "alert"}

      aria-live="polite"

      className={

        feedback.ok

          ? "rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"

          : "rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"

      }

    >

      {feedback.message}

    </div>

  );

}


// ==================================================
// STOCK ADJUSTMENT FORM
// ==================================================

function StockMovementForm({

  variantId,

  onHand,

  reserved,

  available,

  hasMovements,

  readOnly,

}) {

  const router = useRouter();

  const [values, setValues] =
    useState(initialValues);

  const [busy, setBusy] =
    useState(false);

  const [feedback, setFeedback] =
    useState(null);

  const [attempt, setAttempt] =
    useState(null);

  const lock = useRef(false);


  const openingAllowed =

    !hasMovements

    && onHand === 0

    && reserved === 0;


  const selectedReason = reasons.find(

    reason => reason.value === values.reason

  );


  const decreasing =

    values.reason === "damage"

    || values.reason === "external_sale"

    || (

      values.reason === "correction"

      && values.correctionDirection === "decrease"

    );


  const quantity = Number(values.quantity || 0);


  const delta = decreasing

    ? -quantity

    : quantity;


  const validQuantity =

    Number.isSafeInteger(quantity)

    && quantity > 0

    && quantity <= 1000000000;


  const exceedsAvailable =

    decreasing

    && validQuantity

    && quantity > available;


  const frozen =

    busy

    || readOnly

    || Boolean(attempt);


  function change(event) {

    const { name, value } = event.target;

    setValues(current => ({

      ...current,

      [name]: value,

    }));

    setFeedback(null);

  }


  async function submit(event) {

    event.preventDefault();

    if (lock.current || readOnly) return;


    if (!attempt) {

      if (!validQuantity) {

        setFeedback({

          ok: false,

          message: "Enter a positive whole-number quantity.",

        });

        return;

      }


      if (exceedsAvailable) {

        setFeedback({

          ok: false,

          message: "You cannot deduct more than the available stock.",

        });

        return;

      }


      if (
        values.reason === "opening_stock"

        && !openingAllowed
      ) {

        setFeedback({

          ok: false,

          message: "Opening stock is no longer available for this SKU.",

        });

        return;

      }


      if (!values.note.trim()) {

        setFeedback({

          ok: false,

          message: "Enter a meaningful stock movement note.",

        });

        return;

      }


      const confirmed = window.confirm(

        `${decreasing ? "Deduct" : "Add"} ${quantity} unit(s)? This movement will be recorded in the permanent stock history.`

      );


      if (!confirmed) return;

    }


    // Keep the same identifier and payload during retries.

    const payload = attempt || {

      ...values,

      variantId,

      requestId: crypto.randomUUID(),

    };


    setAttempt(payload);

    setFeedback(null);

    lock.current = true;

    setBusy(true);


    try {

      const result =
        await recordInventoryMovement(payload);


      setFeedback(result);


      if (result.ok) {

        setAttempt(null);

        setValues(initialValues);

        router.refresh();

      } else if (!result.retry) {

        setAttempt(null);

      }

    } catch {

      // The network may have failed after the database committed.
      // Preserve the same request identifier and details.

      setFeedback({

        ok: false,

        message:
          "The result could not be confirmed. Retry this same request rather than recording a new movement.",

      });

    } finally {

      lock.current = false;

      setBusy(false);

    }

  }


  return (

    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

      <h2 className="text-xl font-bold text-slate-900">
        Record stock movement
      </h2>

      <p className="mb-6 mt-2 text-sm text-slate-500">
        All changes are recorded against this specific SKU.
      </p>


      {readOnly && (

        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">

          This product is archived. Restore it before
          making stock adjustments.

        </p>

      )}


      <form
        onSubmit={submit}
        className="space-y-5"
      >

        <fieldset
          disabled={frozen}
          className="min-w-0 space-y-5"
        >


          {/* ADJUSTMENT REASON */}

          <div>

            <label
              htmlFor="stock-reason"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Movement reason *
            </label>


            <select
              id="stock-reason"
              name="reason"
              value={values.reason}
              onChange={change}
              className={inputClass}
              required
            >

              {reasons.map(reason => (

                <option
                  key={reason.value}
                  value={reason.value}

                  disabled={
                    reason.value === "opening_stock"
                    && !openingAllowed
                  }
                >

                  {reason.label}

                </option>

              ))}

            </select>


            <p className="mt-2 text-xs text-slate-500">

              {selectedReason?.help}

            </p>


            {!openingAllowed && (

              <p className="mt-2 text-xs text-slate-500">
                Opening stock is disabled because this SKU
                already has inventory or movement history.
              </p>

            )}

          </div>


          {/* STOCKTAKING CORRECTION DIRECTION */}

          {values.reason === "correction" && (

            <div>

              <label
                htmlFor="correction-direction"
                className="mb-2 block text-sm font-semibold"
              >
                Correction direction
              </label>

              <select
                id="correction-direction"
                name="correctionDirection"
                value={values.correctionDirection}
                onChange={change}
                className={inputClass}
              >

                <option value="increase">
                  Increase stock
                </option>

                <option value="decrease">
                  Decrease stock
                </option>

              </select>

            </div>

          )}


          {/* STOCK QUANTITY */}

          <div>

            <label
              htmlFor="stock-quantity"
              className="mb-2 block text-sm font-semibold"
            >
              Quantity *
            </label>

            <input
              id="stock-quantity"
              name="quantity"
              type="number"
              min="1"
              max="1000000000"
              step="1"
              value={values.quantity}
              onChange={change}
              className={inputClass}
              required
              placeholder="Enter number of units"
            />

            <p className="mt-2 text-xs text-slate-500">

              {decreasing

                ? "The quantity will be deducted automatically."

                : "The quantity will be added automatically."}

            </p>

          </div>


          {/* EXPLANATORY NOTE */}

          <div>

            <label
              htmlFor="stock-note"
              className="mb-2 block text-sm font-semibold"
            >
              Movement note / reference *
            </label>

            <textarea
              id="stock-note"
              name="note"
              value={values.note}
              onChange={change}
              maxLength={500}
              rows={4}
              className={inputClass}
              placeholder="Supplier invoice, stocktake reference or reason for adjustment"
              required
            />

            <p className="mt-1 text-xs text-slate-500">

              {values.note.length}/500 characters

            </p>

          </div>


        </fieldset>


        {/* EXPECTED STOCK BALANCE */}

        {validQuantity && !attempt && (

          <div className="space-y-3 rounded-xl border border-sky-200 bg-sky-50 p-4">

            <p className="font-semibold text-sky-900">
              Estimated balance after adjustment
            </p>

            <div className="flex justify-between text-sm">

              <span>Current physical stock</span>

              <strong>{onHand}</strong>

            </div>

            <div className="flex justify-between text-sm">

              <span>Stock movement</span>

              <strong>

                {delta > 0 ? "+" : ""}{delta}

              </strong>

            </div>

            <div className="flex justify-between border-t border-sky-200 pt-3 text-sm">

              <span>New physical stock</span>

              <strong>{onHand + delta}</strong>

            </div>

            <div className="flex justify-between text-sm">

              <span>Reserved stock</span>

              <strong>{reserved}</strong>

            </div>

            <div className="flex justify-between text-sm">

              <span>Estimated available stock</span>

              <strong>{available + delta}</strong>

            </div>

            <p className="text-xs text-sky-800">

              Final balances are validated against the
              current database values when saving.

            </p>

          </div>

        )}


        {exceedsAvailable && !attempt && (

          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >

            Insufficient available stock.
            Reserved units cannot be deducted.

          </p>

        )}


        {/* UNCERTAIN NETWORK RESULT */}

        {attempt && !busy && (

          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">

            <p className="font-semibold">
              Unconfirmed stock request
            </p>

            <p className="mt-2">
              Keep this page open and retry the same request.
              Do not create a new adjustment for the same
              physical stock change.
            </p>

            <p className="mt-2 break-all text-xs">

              Request ID: {attempt.requestId}

            </p>

          </div>

        )}


        <Feedback feedback={feedback} />


        <button
          type="submit"

          disabled={
            busy
            || readOnly
            || (!attempt && exceedsAvailable)
          }

          className={primaryButton}
        >

          {busy

            ? "Recording movement..."

            : attempt

              ? "Retry same request"

              : decreasing

                ? "Deduct stock"

                : "Add stock"}

        </button>

      </form>

    </section>

  );

}


// ==================================================
// LOW-STOCK THRESHOLD FORM
// ==================================================

function ThresholdForm({

  variantId,

  threshold,

  readOnly,

}) {

  const router = useRouter();

  const [value, setValue] =
    useState(String(threshold));

  const [expected, setExpected] =
    useState(String(threshold));

  const [busy, setBusy] =
    useState(false);

  const [feedback, setFeedback] =
    useState(null);

  const lock = useRef(false);


  async function submit(event) {

    event.preventDefault();

    if (lock.current || readOnly) return;

    lock.current = true;

    setBusy(true);

    setFeedback(null);


    try {

      const result = await updateLowStockThreshold({

        variantId,

        expectedThreshold: expected,

        newThreshold: value,

      });


      setFeedback(result);


      if (result.ok) {

        const confirmed = String(result.threshold);

        setExpected(confirmed);

        setValue(confirmed);

        router.refresh();

      }

    } catch {

      setFeedback({

        ok: false,

        message:
          "Threshold update could not be confirmed. Refresh and check the saved value.",

      });

    } finally {

      lock.current = false;

      setBusy(false);

    }

  }


  return (

    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

      <h2 className="text-xl font-bold text-slate-900">
        Inventory settings
      </h2>

      <p className="mb-6 mt-2 text-sm text-slate-500">

        Set the quantity at which this SKU should
        receive a low-stock warning.

      </p>


      <form
        onSubmit={submit}
        className="space-y-5"
      >

        <div>

          <label
            htmlFor="low-stock-threshold"
            className="mb-2 block text-sm font-semibold"
          >
            Low-stock threshold
          </label>

          <input
            id="low-stock-threshold"
            type="number"
            min="0"
            max="1000000000"
            step="1"
            value={value}

            onChange={event =>
              setValue(event.target.value)
            }

            disabled={busy || readOnly}
            className={inputClass}
            required
          />

          <p className="mt-2 text-xs text-slate-500">

            A warning appears when available stock
            is at or below this threshold.

          </p>

        </div>


        <Feedback feedback={feedback} />


        <div className="flex flex-wrap gap-3">

          <button
            type="submit"
            className={primaryButton}
            disabled={busy || readOnly}
          >

            {busy ? "Saving..." : "Save threshold"}

          </button>


          <button
            type="button"
            disabled={busy}

            className="rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold"

            onClick={() => {

              setValue(String(threshold));

              setExpected(String(threshold));

              setFeedback(null);

              router.refresh();

            }}
          >
            Reload saved value
          </button>

        </div>

      </form>

    </section>

  );

}


// ==================================================
// EXPORTED INVENTORY CONTROL PANEL
// ==================================================

export default function InventoryControls({

  inventory,

  hasMovements,

}) {

  const readOnly =
    Boolean(inventory.archived_at);


  return (

    <div className="grid items-start gap-6 lg:grid-cols-2">

      <StockMovementForm

        key={inventory.variant_id}

        variantId={inventory.variant_id}

        onHand={inventory.on_hand}

        reserved={inventory.reserved}

        available={inventory.available}

        hasMovements={hasMovements}

        readOnly={readOnly}

      />


      <ThresholdForm

       key={`${inventory.variant_id}:${inventory.low_stock_threshold}`}

        variantId={inventory.variant_id}

        threshold={inventory.low_stock_threshold}

        readOnly={readOnly}

      />

    </div>

  );

}