
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createDraftForPhotos } from "./create-draft";

import PhotoPicker, {
  uploadPhoto,
} from "../photo-picker";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-100 disabled:bg-slate-100";

const sectionClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7";


// Generate a product slug

function slugify(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 250)
    .replace(/-+$/g, "");
}


// Reusable input component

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


// Complete Add New Product form

export default function ProductForm({
  categories,
  brands,
}) {

  const router = useRouter();

  const [values, setValues] = useState({
    name: "",
    slug: "",
    categoryId: "",
    brandId: "",
    shortDescription: "",
    sku: "",
    variantName: "Standard",
    retailPrice: "",
  });

  const [manualSlug, setManualSlug] =
    useState(false);

  const [photos, setPhotos] =
    useState([]);

  const [draftId, setDraftId] =
    useState(null);

  const [completed, setCompleted] =
    useState(0);

  const [busy, setBusy] =
    useState(false);

  const [error, setError] =
    useState("");

  const [progress, setProgress] =
    useState("");

  const requestId = useRef(null);

  const lock = useRef(false);

  const frozen = busy || Boolean(draftId);


  // Handle product details

  function change(event) {
    const { name, value } = event.target;

    if (name === "slug") {
      setManualSlug(true);
    }

    setValues(current => ({
      ...current,
      [name]: value,

      ...(
        name === "name" && !manualSlug
          ? { slug: slugify(value) }
          : {}
      ),
    }));
  }


  // Save product and photographs

  async function submit(event) {

    event.preventDefault();

    if (lock.current) return;

    setError("");

    if (
      photos.some(photo =>
        !photo.altText.trim() ||
        photo.altText.trim().length > 250
      )
    ) {
      setError(
        "Enter meaningful alternative text for every selected photo."
      );
      return;
    }

    const form = new FormData(
      event.currentTarget
    );

    lock.current = true;

    setBusy(true);

    let productId = draftId;

    try {

      // Create the product only once

      if (!productId) {

        requestId.current ||=
          crypto.randomUUID();

        form.set(
          "requestId",
          requestId.current
        );

        setProgress(
          "Creating your product draft..."
        );

        const result =
          await createDraftForPhotos(form);

        if (result.error || !result.productId) {
          throw new Error(
            result.error ||
            "Draft creation was not confirmed."
          );
        }

        productId = result.productId;

        setDraftId(productId);
      }


      // Upload selected photos individually

      for (
        let i = completed;
        i < photos.length;
        i++
      ) {

        const label =
          `Photo ${i + 1} of ${photos.length}`;

        setProgress(
          `${label}: preparing upload...`
        );

        await uploadPhoto(
          productId,
          photos[i],
          text =>
            setProgress(`${label}: ${text}`)
        );

        setCompleted(i + 1);
      }


      setProgress(
        "Product draft and selected photographs saved."
      );

      router.push(
        `/admin/products/${productId}#product-photographs`
      );

      router.refresh();

    } catch (failure) {

      setError(
        failure instanceof Error
          ? failure.message
          : "The operation could not be confirmed."
      );

      setProgress("");

    } finally {

      lock.current = false;

      setBusy(false);

    }
  }


  return (

    <form
      onSubmit={submit}
      className="space-y-6"
    >

      <fieldset
        disabled={frozen}
        className="min-w-0 space-y-6"
      >

        {/* SECTION 1: GENERAL INFORMATION */}

        <section className={sectionClass}>

          <h2 className="text-xl font-bold text-slate-900">
            General information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Fields marked * are required.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">

            <Field
              label="Product name *"
              name="name"
              value={values.name}
              onChange={change}
              maxLength={250}
              required
            />


            <div>

              <Field
                label="Product slug *"
                name="slug"
                value={values.slug}
                onChange={change}
                maxLength={250}
                required
                hint="Lowercase words separated by hyphens."
              />

              <button
                type="button"

                onClick={() => {
                  setManualSlug(false);

                  setValues(current => ({
                    ...current,
                    slug: slugify(current.name),
                  }));
                }}

                className="mt-2 text-sm font-semibold text-sky-700"
              >
                Regenerate slug
              </button>

            </div>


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
                onChange={change}
                className={inputClass}
                required
              >

                <option value="">
                  Select a category
                </option>

                {categories.map(category => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ))}

              </select>

              {categories.length === 0 && (
                <p className="mt-2 text-sm text-amber-800">
                  Use the quick category creation form above first.
                </p>
              )}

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
                onChange={change}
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
                  </option>
                ))}

              </select>

            </div>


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
                onChange={change}
                maxLength={500}
                rows={4}
                className={inputClass}
              />

              <p className="mt-1 text-xs text-slate-500">
                {values.shortDescription.length}/500 characters
              </p>

            </div>

          </div>

        </section>


        {/* SECTION 2: FIRST VARIANT AND PRICING */}

        <section className={sectionClass}>

          <h2 className="text-xl font-bold text-slate-900">
            First variant and pricing
          </h2>

          <div className="mt-6 grid gap-5 md:grid-cols-2">

            <Field
              label="SKU *"
              name="sku"
              value={values.sku}
              onChange={change}
              maxLength={100}
              required
              hint="A unique identifier without spaces."
            />

            <Field
              label="Variant name *"
              name="variantName"
              value={values.variantName}
              onChange={change}
              maxLength={150}
              required
            />

            <Field
              label="Retail price (KSh) *"
              name="retailPrice"
              value={values.retailPrice}
              onChange={change}
              inputMode="decimal"
              placeholder="0.00"
              required
            />


            <div className="rounded-xl bg-sky-50 p-4 text-sm text-sky-900">

              <p className="font-semibold">
                Initial inventory: 0 units
              </p>

              <p className="mt-1">
                Stock, additional variants and detailed information are managed after draft creation.
              </p>

            </div>

          </div>

        </section>

      </fieldset>


      {/* SECTION 3: PUBLICATION STATUS */}

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">

        <p className="font-semibold">
          Publication status: Draft
        </p>

        <p className="mt-1">
          Saving a draft or its photographs does not publish the product.
        </p>

      </div>


      {/* SECTION 4: INTEGRATED PRODUCT PHOTOGRAPHS */}

      <section className={sectionClass}>

        <h2 className="text-xl font-bold text-slate-900">
          Product photographs
        </h2>

        <p className="mb-5 mt-2 text-sm text-slate-500">
          Choose up to five photos. The first becomes
          the cover. Images are saved to Cloudinary
          when you save this form.
        </p>


        <PhotoPicker
          photos={photos}
          setPhotos={setPhotos}
          disabled={frozen}
        />


        {draftId && (

          <p className="mt-4 rounded-lg bg-sky-50 p-3 text-sm text-sky-900">

            Your draft exists.

            {" "}

            {completed} of {photos.length} selected
            photos confirmed.

            {" "}

            Retry any interrupted upload here, or
            open the saved product to manage the gallery.

          </p>

        )}

      </section>


      {/* UPLOAD PROGRESS */}

      {progress && (

        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm font-medium text-sky-900"
        >
          {progress}
        </div>

      )}


      {/* ERROR MESSAGES */}

      {error && (

        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </div>

      )}


      {/* SAVE AND CANCEL BUTTONS */}

      <div className="flex flex-wrap items-center justify-end gap-3">

        <Link
          href={
            draftId
              ? `/admin/products/${draftId}#product-photographs`
              : "/admin/products"
          }

          className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700"
        >
          {draftId ? "Open saved draft" : "Cancel"}
        </Link>


        <button
          type="submit"

          disabled={
            busy ||
            (!draftId && categories.length === 0)
          }

          className="rounded-lg bg-slate-900 px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
        >

          {busy
            ? "Saving..."
            : draftId
              ? "Retry / finish photos"
              : "Save as draft"}

        </button>

      </div>

    </form>

  );
}
