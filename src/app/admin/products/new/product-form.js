
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import { createProduct } from "../actions";


// Shared input styling

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100";


// Initial form values

const initialValues = {

  name: "",

  slug: "",

  categoryId: "",

  brandId: "",

  shortDescription: "",

  sku: "",

  variantName: "Standard",

  retailPrice: "",

};


// Convert product names into URL-friendly slugs

function makeSlug(value) {

  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 250)
    .replace(/-+$/, "");

}


// Reusable form field

function Field({
  label,
  name,
  hint,
  ...props
}) {

  return (

    <div>

      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-slate-800"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        className={inputClass}
        {...props}
      />

      {hint && (

        <p className="mt-2 text-xs text-slate-500">
          {hint}
        </p>

      )}

    </div>

  );

}


// Main product form

export default function ProductForm({
  categories,
  brands,
}) {

  const [values, setValues] =
    useState(initialValues);

  const [slugEdited, setSlugEdited] =
    useState(false);

  const [state, formAction, pending] =
    useActionState(
      createProduct,
      { error: "" }
    );


  function handleChange(event) {

    const { name, value } = event.target;

    if (name === "slug") {
      setSlugEdited(true);
    }

    setValues((current) => ({

      ...current,

      [name]: value,

      ...(name === "name" && !slugEdited
        ? { slug: makeSlug(value) }
        : {}),

    }));

  }


  function regenerateSlug() {

    setSlugEdited(false);

    setValues((current) => ({

      ...current,

      slug: makeSlug(current.name),

    }));

  }


  return (

    <form
      action={formAction}
      className="space-y-6"
    >


      {/* GENERAL PRODUCT INFORMATION */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

        <h2 className="text-xl font-bold text-slate-900">
          General information
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Enter the main information about your product.
        </p>


        <div className="mt-6 grid gap-6 md:grid-cols-2">


          <Field
            label="Product name *"
            name="name"
            value={values.name}
            onChange={handleChange}
            placeholder="Enter product name"
            maxLength={250}
            required
          />


          <div>

            <Field
              label="Product slug *"
              name="slug"
              value={values.slug}
              onChange={handleChange}
              placeholder="product-name"
              maxLength={250}
              required
              hint="This will form part of the product URL."
            />

            <button
              type="button"
              onClick={regenerateSlug}
              className="mt-2 text-sm font-semibold text-sky-700 hover:underline"
            >
              Regenerate slug
            </button>

          </div>


          {/* CATEGORY */}

          <div>

            <label
              htmlFor="categoryId"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Category *
            </label>

            <select
              id="categoryId"
              name="categoryId"
              value={values.categoryId}
              onChange={handleChange}
              className={inputClass}
              required
            >

              <option value="">
                Select a category
              </option>

              {categories.map((category) => (

                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>

              ))}

            </select>

          </div>


          {/* BRAND */}

          <div>

            <label
              htmlFor="brandId"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Brand (optional)
            </label>

            <select
              id="brandId"
              name="brandId"
              value={values.brandId}
              onChange={handleChange}
              className={inputClass}
            >

              <option value="">
                No brand selected
              </option>

              {brands.map((brand) => (

                <option
                  key={brand.id}
                  value={brand.id}
                >
                  {brand.name}
                </option>

              ))}

            </select>

          </div>


          {/* SHORT DESCRIPTION */}

          <div className="md:col-span-2">

            <label
              htmlFor="shortDescription"
              className="mb-2 block text-sm font-semibold text-slate-800"
            >
              Short description
            </label>

            <textarea
              id="shortDescription"
              name="shortDescription"
              value={values.shortDescription}
              onChange={handleChange}
              rows={5}
              maxLength={500}
              placeholder="Briefly describe the product, its purpose and important features..."
              className={inputClass}
            />

            <p className="mt-2 text-right text-xs text-slate-500">
              {values.shortDescription.length}/500 characters
            </p>

          </div>


        </div>

      </section>


      {/* PRODUCT VARIANT AND PRICING */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

        <h2 className="text-xl font-bold text-slate-900">
          SKU and pricing
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Configure the first purchasable version of this product.
        </p>


        <div className="mt-6 grid gap-6 md:grid-cols-2">


          <Field
            label="SKU *"
            name="sku"
            value={values.sku}
            onChange={handleChange}
            placeholder="Enter unique SKU"
            maxLength={100}
            required
            hint="A unique code for identifying and tracking this item."
          />


          <Field
            label="Variant name *"
            name="variantName"
            value={values.variantName}
            onChange={handleChange}
            placeholder="Standard, 100W, Warm White..."
            maxLength={150}
            required
          />


          <Field
            label="Retail price (KSh) *"
            name="retailPrice"
            value={values.retailPrice}
            onChange={handleChange}
            type="number"
            min="0.01"
            max="9999999999.99"
            step="0.01"
            placeholder="0.00"
            required
          />


          <div className="rounded-lg border border-sky-100 bg-sky-50 p-4">

            <p className="text-sm font-semibold text-sky-900">
              Initial inventory
            </p>

            <p className="mt-2 text-2xl font-bold text-sky-900">
              0 units
            </p>

            <p className="mt-1 text-xs text-sky-700">
              Stock will be configured through inventory management.
            </p>

          </div>


        </div>

      </section>


      {/* PUBLICATION STATUS */}

      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">

        <h2 className="font-semibold text-amber-900">
          Publication status: Draft
        </h2>

        <p className="mt-2 text-sm text-amber-800">
          This product will remain hidden from customers
          until its details, images, pricing and publication
          requirements have been reviewed.
        </p>

      </section>


      {/* CATEGORY AVAILABILITY */}

      {categories.length === 0 && (

        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          No active categories are available.
          A category is required before creating a product.
        </p>

      )}


      {/* SERVER VALIDATION ERRORS */}

      {state.error && (

        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700"
        >
          {state.error}
        </div>

      )}


      {/* ACTION BUTTONS */}

      <div className="flex flex-wrap justify-end gap-3">


        <Link
          href="/admin/products"
          className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>


        <button
          type="submit"
          disabled={pending || categories.length === 0}
          className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {pending
            ? "Saving product..."
            : "Save as draft"}

        </button>


      </div>


    </form>

  );

}
