
"use client";

import { useActionState } from "react";
import { CldImage } from "next-cloudinary";

import { uploadTestImage } from "./actions";

const initialState = {
  error: "",
  image: null,
};

export default function UploadForm() {
  const [state, formAction, pending] =
    useActionState(
      uploadTestImage,
      initialState
    );

  return (
    <div className="space-y-6">

      <form
        action={formAction}
        className="space-y-5"
      >
        <div>
          <label
            htmlFor="image"
            className="mb-2 block text-sm font-semibold text-slate-800"
          >
            Select an image
          </label>

          <input
            id="image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
            className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-700"
          />

          <p className="mt-2 text-xs text-slate-500">
            JPEG, PNG or WebP.
            Maximum test size: 750 KB.
          </p>
        </div>

        {state.error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-4 text-sm text-red-700"
          >
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-slate-900 px-6 py-3 font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
        >
          {pending
            ? "Uploading image..."
            : "Upload to Cloudinary"}
        </button>

      </form>

      {state.image && (
        <section className="space-y-5 rounded-xl border border-green-200 bg-green-50 p-5">

          <h2 className="font-bold text-green-800">
            Image uploaded successfully
          </h2>

          <CldImage
            src={state.image.publicId}
            width={state.image.width}
            height={state.image.height}
            sizes="(max-width: 640px) 100vw, 384px"
            alt="Development upload test"
            className="h-auto w-full max-w-sm rounded-lg bg-white object-contain"
          />

          <div className="space-y-2 text-sm text-slate-700">

            <p className="break-all">
              Public ID: {state.image.publicId}
            </p>

            <p>
              Dimensions: {state.image.width}
              {" × "}
              {state.image.height}
            </p>

            <p>
              Format: {state.image.format}
            </p>

            <p>
              Size:{" "}
              {(state.image.bytes / 1024).toFixed(1)}
              {" KB"}
            </p>

            <a
              href={state.image.secureUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sky-700 hover:underline"
            >
              Open original image
            </a>

          </div>

        </section>
      )}

    </div>
  );
}
