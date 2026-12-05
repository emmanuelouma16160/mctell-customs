
"use client";

import { useActionState, useState } from "react";
import Link from "next/link";

import { updateProduct } from "./actions";


const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:bg-slate-100";

const sectionClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7";


// Reusable input field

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


// Reusable textarea

function TextArea({
  label,
  name,
  value,
  maxLength,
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

      <textarea
        id={name}
        name={name}
        value={value}
        maxLength={maxLength}
        className={inputClass}
        {...props}
      />

      <div className="mt-2 flex flex-wrap justify-between gap-2">

        <p className="text-xs text-slate-500">
          {hint}
        </p>

        {maxLength && (

          <p className="text-xs text-slate-500">
            {value.length}/{maxLength} characters
          </p>

        )}

      </div>

    </div>

  );

}


// Main editing form

export default function EditProductForm({

  product,
  categories,
  brands,

}) {


  // Load existing information into the form

  const [values, setValues] = useState({

    name: product.name,

    slug: product.slug,

    categoryId: product.category_id,

    brandId: product.brand_id || "",

    shortDescription:
      product.short_description || "",

    description:
      product.description || "",

    specifications:
      JSON.stringify(
        product.specifications || {},
        null,
        2
      ),

    warrantyMonths:
      product.warranty_months === null
        ? ""
        : String(product.warranty_months),

    seoTitle:
      product.seo_title || "",

    seoDescription:
      product.seo_description || "",

  });


  const [state, formAction, pending] =
    useActionState(
      updateProduct,
      { error: "" }
    );


  const readOnly = product.is_active;


  function handleChange(event) {

    const { name, value } = event.target;

    setValues(current => ({

      ...current,

      [name]: value,

    }));

  }


  function formatSpecifications() {

    try {

      const parsed = JSON.parse(
        values.specifications
      );

      if (
        parsed !== null &&
        typeof parsed === "object" &&
        !Array.isArray(parsed)
      ) {

        setValues(current => ({

          ...current,

          specifications:
            JSON.stringify(parsed, null, 2),

        }));

      }

    } catch {

      // Preserve the administrator's input.
      // Validation feedback is provided on submission.

    }

  }


  return (

    <form action={formAction} className="space-y-6">


      {/* PRODUCT ID AND ORIGINAL VERSION */}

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


      {/* PUBLISHED PRODUCT PROTECTION */}

      {readOnly && (

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">

          This product is published. Editing published
          products will be enabled through the controlled
          publication workflow.

        </div>

      )}


      <fieldset
        disabled={pending || readOnly}
        className="min-w-0 space-y-6"
      >


        {/* SECTION 1: GENERAL INFORMATION */}

        <section className={sectionClass}>

          <h2 className="text-xl font-bold text-slate-900">
            General information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Update the main details of your product.
          </p>


          <div className="mt-6 grid gap-6 md:grid-cols-2">


            <Field
              label="Product name *"
              name="name"
              value={values.name}
              onChange={handleChange}
              maxLength={250}
              required
            />


            <Field
              label="Product slug *"
              name="slug"
              value={values.slug}
              onChange={handleChange}
              maxLength={250}
              required
              hint="Changing the slug changes the future product URL."
            />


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
                  Select category
                </option>

                {categories.map(category => (

                  <option
                    key={category.id}
                    value={category.id}
                  >

                    {category.name}
                    {category.is_active
                      ? ""
                      : " (inactive)"}

                  </option>

                ))}

              </select>

            </div>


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

                {brands.map(brand => (

                  <option
                    key={brand.id}
                    value={brand.id}
                  >

                    {brand.name}
                    {brand.is_active
                      ? ""
                      : " (inactive)"}

                  </option>

                ))}

              </select>

            </div>


            <div className="md:col-span-2">

              <TextArea
                label="Short description"
                name="shortDescription"
                value={values.shortDescription}
                onChange={handleChange}
                maxLength={500}
                rows={4}
                hint="A concise description for product cards and previews."
              />

            </div>


            <div className="md:col-span-2">

              <TextArea
                label="Detailed product description"
                name="description"
                value={values.description}
                onChange={handleChange}
                maxLength={20000}
                rows={10}
                hint="Describe the features, benefits, applications and relevant product information."
              />

            </div>


          </div>

        </section>


        {/* SECTION 2: TECHNICAL INFORMATION */}

        <section className={sectionClass}>

          <h2 className="text-xl font-bold text-slate-900">
            Technical information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Provide accurate specifications and warranty details.
          </p>


          <div className="mt-6 space-y-6">


            <div className="max-w-sm">

              <Field
                label="Warranty period (months)"
                name="warrantyMonths"
                type="number"
                value={values.warrantyMonths}
                onChange={handleChange}
                min="0"
                max="120"
                step="1"
                placeholder="Enter warranty period"
                hint="Leave blank if unspecified, or enter 0 if no warranty applies."
              />

            </div>


            <TextArea
              label="Technical specifications (JSON)"
              name="specifications"
              value={values.specifications}
              onChange={handleChange}
              rows={10}
              maxLength={12000}
              spellCheck={false}
              required
              hint="Enter specifications as a JSON object using double quotes."
            />


            <button
              type="button"
              onClick={formatSpecifications}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Format specifications
            </button>


            <div className="rounded-lg bg-slate-100 p-4">

              <p className="text-sm font-semibold text-slate-800">
                Example format
              </p>

              <pre className="mt-3 overflow-x-auto text-xs leading-6 text-slate-700">

                {JSON.stringify(
                  {
                    "Power": "Enter actual wattage",
                    "Voltage": "Enter actual voltage",
                    "Material": "Enter actual material",
                  },
                  null,
                  2
                )}

              </pre>

              <p className="mt-3 text-xs text-slate-500">
                Replace the example values with actual
                specifications for your product.
              </p>

            </div>


          </div>

        </section>


        {/* SECTION 3: SEO INFORMATION */}

        <section className={sectionClass}>

          <h2 className="text-xl font-bold text-slate-900">
            Search engine optimization
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Configure how the product may appear in search results.
          </p>


          <div className="mt-6 space-y-6">


            <Field
              label="SEO title"
              name="seoTitle"
              value={values.seoTitle}
              onChange={handleChange}
              maxLength={70}
              placeholder="Enter search engine title"
              hint={`${values.seoTitle.length}/70 characters`}
            />


            <TextArea
              label="SEO description"
              name="seoDescription"
              value={values.seoDescription}
              onChange={handleChange}
              rows={4}
              maxLength={160}
              placeholder="Describe this product for search engines."
            />


            {/* SEARCH RESULT PREVIEW */}

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

              <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Search preview
              </p>

              <p className="break-all text-xs text-slate-600">
                Mctells Customs / products / {values.slug}
              </p>

              <h3 className="mt-2 text-lg font-semibold text-blue-800">

                {values.seoTitle ||
                  values.name ||
                  "Product title"}

              </h3>

              <p className="mt-2 break-words text-sm text-slate-600">

                {values.seoDescription ||
                  values.shortDescription ||
                  "Product description will appear here."}

              </p>

              <p className="mt-4 text-xs text-slate-400">
                Illustrative preview, not a guaranteed search result.
              </p>

            </div>


          </div>

        </section>


      </fieldset>


      {/* VALIDATION ERRORS */}

      {state.error && (

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800"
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
          Back to products
        </Link>

        <button
          type="submit"
          disabled={pending || readOnly}
          className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >

          {pending
            ? "Saving changes..."
            : "Save changes"}

        </button>

      </div>


    </form>

  );

}
