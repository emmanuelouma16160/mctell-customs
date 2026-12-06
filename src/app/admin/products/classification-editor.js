
"use client";

import { useActionState, useState } from "react";
import { updateClassification } from "./classification-edit-actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100";

export default function ClassificationEditor({
  record,
  kind,
}) {
  const [values, setValues] = useState({
    name: record.name,
    slug: record.slug,
    description: record.description || "",
  });

  const [state, action, pending] = useActionState(
    updateClassification,
    { error: "", success: "", updatedAt: null }
  );

  const prefix = `${kind}-${record.id}`;

  function handleChange(event) {
    const { name, value } = event.target;

    setValues(current => ({
      ...current,
      [name]: value,
    }));
  }

  return (
    <details className="rounded-xl border border-slate-200 bg-white">
      <summary className="cursor-pointer p-4">
        <span className="flex flex-wrap items-center justify-between gap-3">
          <span className="min-w-0">
            <span className="block break-words font-semibold text-slate-900">
              {record.name}
            </span>

            <span className="block break-all text-xs text-slate-500">
              {record.slug}
            </span>

            <span className="mt-1 block text-xs text-slate-500">
              {record.is_active ? "Active" : "Inactive"}
            </span>
          </span>

          <span className="rounded-lg border border-sky-300 bg-sky-50 px-4 py-2 text-sm font-semibold text-sky-800">
            Edit
          </span>
        </span>
      </summary>

      <form action={action} className="space-y-4 border-t border-slate-100 p-4">
        <input type="hidden" name="id" value={record.id} />
        <input type="hidden" name="kind" value={kind} />
        <input
          type="hidden"
          name="updatedAt"
          value={state.updatedAt || record.updated_at}
        />

        <fieldset disabled={pending} className="space-y-4">
          <div>
            <label
              htmlFor={`${prefix}-name`}
              className="mb-2 block text-sm font-semibold"
            >
              Name *
            </label>
            <input
              id={`${prefix}-name`}
              name="name"
              className={inputClass}
              value={values.name}
              onChange={handleChange}
              maxLength={100}
              required
            />
          </div>

          <div>
            <label
              htmlFor={`${prefix}-slug`}
              className="mb-2 block text-sm font-semibold"
            >
              URL slug *
            </label>
            <input
              id={`${prefix}-slug`}
              name="slug"
              className={inputClass}
              value={values.slug}
              onChange={handleChange}
              maxLength={100}
              required
            />
            <p className="mt-2 text-xs text-slate-500">
              Changing a slug changes its future public URL.
            </p>
          </div>

          <div>
            <label
              htmlFor={`${prefix}-description`}
              className="mb-2 block text-sm font-semibold"
            >
              Description
            </label>
            <textarea
              id={`${prefix}-description`}
              name="description"
              className={inputClass}
              value={values.description}
              onChange={handleChange}
              maxLength={500}
              rows={4}
            />
          </div>
        </fieldset>

        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {state.error}
          </p>
        )}

        {state.success && (
          <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-800">
            {state.success}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save changes"}
        </button>
      </form>
    </details>
  );
}
