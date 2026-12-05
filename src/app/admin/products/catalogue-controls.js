
"use client";

import { useActionState, useState } from "react";

import {
  createClassification,
  changeProductArchive,
} from "./catalogue-actions";


const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100";


// Reusable category and brand creation form

export function ClassificationForm({ kind }) {

  const label = kind === "category"
    ? "Category"
    : "Brand";

  const [values, setValues] = useState({
    name: "",
    slug: "",
    description: "",
  });

  const [state, action, pending] = useActionState(
    createClassification,
    { error: "", success: "" }
  );

  function handleChange(event) {
    const { name, value } = event.target;

    setValues(current => ({
      ...current,
      [name]: value,
    }));
  }

  return (

    <form
      action={action}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-5"
    >

      <input
        type="hidden"
        name="kind"
        value={kind}
      />

      <h3 className="text-lg font-bold text-slate-900">
        Add {label.toLowerCase()}
      </h3>

      <fieldset disabled={pending} className="space-y-4">

        <div>

          <label
            htmlFor={`${kind}-name`}
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            {label} name *
          </label>

          <input
            id={`${kind}-name`}
            name="name"
            value={values.name}
            onChange={handleChange}
            className={inputClass}
            maxLength={100}
            required
          />

        </div>

        <div>

          <label
            htmlFor={`${kind}-slug`}
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            URL slug (optional)
          </label>

          <input
            id={`${kind}-slug`}
            name="slug"
            value={values.slug}
            onChange={handleChange}
            className={inputClass}
            maxLength={100}
            placeholder="Generated automatically if blank"
          />

        </div>

        <div>

          <label
            htmlFor={`${kind}-description`}
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Description
          </label>

          <textarea
            id={`${kind}-description`}
            name="description"
            value={values.description}
            onChange={handleChange}
            className={inputClass}
            maxLength={500}
            rows={3}
          />

        </div>

      </fieldset>

      {state.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {state.error}
        </p>
      )}

      {state.success && (
        <p
          role="status"
          className="rounded-lg bg-green-50 p-3 text-sm text-green-800"
        >
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-50"
      >
        {pending
          ? "Saving..."
          : `+ Add ${label.toLowerCase()}`}
      </button>

    </form>

  );
}


// Product archive or restore button

export function ArchiveControl({ product }) {

  const archived = Boolean(product.archived_at);

  const [state, action, pending] = useActionState(
    changeProductArchive,
    { error: "" }
  );

  function confirmOperation(event) {

    const message = archived

      ? `Restore "${product.name}" as a draft?`

      : `Remove "${product.name}" from the catalogue? Its inventory and history will be retained. You can restore it later.`;

    if (!window.confirm(message)) {
      event.preventDefault();
    }
  }

  return (

    <form
      action={action}
      onSubmit={confirmOperation}
      className="min-w-0 flex-1"
    >

      <input
        type="hidden"
        name="productId"
        value={product.id}
      />

      <input
        type="hidden"
        name="updatedAt"
        value={product.updated_at}
      />

      <input
        type="hidden"
        name="operation"
        value={archived ? "restore" : "archive"}
      />

      <button
        type="submit"
        disabled={pending}
        className={
          archived

            ? "w-full rounded-lg border border-green-300 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800 hover:bg-green-100 disabled:opacity-50"

            : "w-full rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
        }
      >

        {pending

          ? "Processing..."

          : archived
            ? "Restore product"
            : "Delete / Archive"}

      </button>

      {state.error && (
        <p
          role="alert"
          className="mt-2 break-words text-xs text-red-700"
        >
          {state.error}
        </p>
      )}

    </form>

  );
}
