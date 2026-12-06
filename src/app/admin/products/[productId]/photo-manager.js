
"use client";

import { useEffect, useRef, useState } from "react";

import PhotoPicker, {
  movePhoto,
  photoEndpoint,
  uploadPhoto,
} from "../photo-picker";

const button =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-sky-400 disabled:opacity-40";

const primary =
  "rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40";


// Communicate with the protected photo API

async function request(
  productId,
  method = "GET",
  body,
  signal
) {

  const response = await fetch(
    photoEndpoint(productId),
    {
      method,
      cache: "no-store",
      signal,

      ...(body === undefined
        ? {}
        : {
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          }),
    }
  );

  const data =
    await response.json().catch(() => null);

  if (!response.ok || !data) {

    throw new Error(
      data?.error ||
      "Unable to load or save the gallery."
    );

  }

  return data;
}


// Track gallery versions

const snapshot = images =>
  images.map(({ id, updated_at }) => ({
    id,
    updated_at,
  }));

const changes = images =>
  images.map(({ id, alt_text }) => ({
    id,
    alt_text,
  }));


// Main photograph manager

export default function PhotoManager({
  productId,
  readOnly,
}) {

  const [gallery, setGallery] = useState(null);

  const [images, setImages] = useState([]);

  const [photos, setPhotos] = useState([]);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [status, setStatus] = useState("");

  const lock = useRef(false);


  const dirty =
    gallery &&
    JSON.stringify(changes(images)) !==
      JSON.stringify(changes(gallery.images));


  // Load the saved product gallery

  useEffect(() => {

    const controller = new AbortController();

    request(
      productId,
      "GET",
      undefined,
      controller.signal
    )
      .then(data => {

        if (!controller.signal.aborted) {
          setGallery(data);
          setImages(data.images);
        }

      })
      .catch(failure => {

        if (!controller.signal.aborted) {
          setError(failure.message);
        }

      });

    return () => controller.abort();

  }, [productId]);


  // Refresh gallery

  async function reload() {

    const data = await request(productId);

    setGallery(data);

    setImages(data.images);

  }


  // Prevent overlapping save operations

  async function run(
    task,
    refreshAfterError = false
  ) {

    if (lock.current) return;

    lock.current = true;

    setBusy(true);

    setError("");

    setStatus("");

    try {

      await task();

    } catch (failure) {

      setError(
        failure.message ||
        "Photo operation failed."
      );

      setStatus("");

      if (refreshAfterError) {

        try {
          await reload();
        } catch {
          // The administrator can reload manually.
        }

      }

    } finally {

      lock.current = false;

      setBusy(false);

    }
  }


  // Save image order and alternative text

  function saveOrder() {

    if (
      images.some(
        image => !image.alt_text.trim()
      )
    ) {

      setError(
        "Every photo needs alternative text."
      );

      return;

    }

    run(async () => {

      await request(
        productId,
        "PATCH",
        {
          expected: snapshot(gallery.images),
          items: changes(images),
        }
      );

      await reload();

      setStatus(
        "Gallery order and alternative text saved."
      );

    });
  }


  // Remove photograph or cancel an unfinished upload

  function remove(id, pending = false) {

    const confirmed = window.confirm(
      pending
        ? "Cancel this unfinished photo upload?"
        : "Remove this product photograph?"
    );

    if (!confirmed) return;

    run(async () => {

      const result = await request(
        productId,
        "DELETE",
        { id }
      );

      await reload();

      setStatus(
        result.warning ||
        (
          pending
            ? "Pending upload cancelled."
            : "Photograph removed."
        )
      );

    }, true);
  }


  // Upload additional photographs

  function uploadSelected() {

    if (
      photos.some(
        photo => !photo.altText.trim()
      )
    ) {

      setError(
        "Enter alternative text for every selected photo."
      );

      return;

    }

    run(async () => {

      for (
        const [index, photo]
        of photos.entries()
      ) {

        await uploadPhoto(
          productId,
          photo,
          text =>
            setStatus(
              `Photo ${index + 1} of ${photos.length}: ${text}`
            )
        );

        URL.revokeObjectURL(photo.preview);

        setPhotos(
          current =>
            current.filter(
              item => item.id !== photo.id
            )
        );

      }

      await reload();

      setStatus(
        "Selected photographs saved."
      );

    }, true);
  }


  return (

    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

      <header>

        <h2 className="text-2xl font-bold text-slate-900">
          Product photographs
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Manage the cover image, gallery order,
          alternative text and additional Cloudinary uploads.
        </p>

      </header>


      {readOnly && (

        <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
          Published products are read-only in this workflow.
        </p>

      )}


      <button
        type="button"
        className={button}
        disabled={busy}

        onClick={() => {

          if (
            dirty &&
            !window.confirm(
              "Discard unsaved gallery changes?"
            )
          ) {
            return;
          }

          run(reload);

        }}
      >
        Reload gallery
      </button>


      {!gallery && !error && (

        <p
          role="status"
          className="text-sm text-slate-500"
        >
          Loading saved photographs...
        </p>

      )}


      {gallery && (

        <>

          <p className="text-sm font-semibold text-slate-700">
            {images.length}/5 photographs attached
          </p>


          {images.length === 0 && (

            <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
              No photographs attached yet.
            </p>

          )}


          {/* EXISTING PHOTOGRAPHS */}

          <div className="grid gap-4 sm:grid-cols-2">

            {images.map((image, index) => (

              <article
                key={image.id}
                className="min-w-0 rounded-xl border border-slate-200 p-4"
              >

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image.url}
                  alt={image.alt_text}
                  className="h-44 w-full rounded-lg bg-slate-50 object-contain"
                />


                <p className="mt-3 text-sm font-semibold text-sky-800">

                  {index === 0
                    ? "Cover image"
                    : `Photo ${index + 1}`}

                </p>


                <label
                  htmlFor={`saved-alt-${image.id}`}
                  className="mt-3 block text-sm font-medium"
                >
                  Alternative text *
                </label>

                <input
                  id={`saved-alt-${image.id}`}
                  value={image.alt_text}
                  maxLength={250}
                  disabled={readOnly || busy}

                  onChange={event => {

                    setImages(
                      current =>
                        current.map(item =>
                          item.id === image.id

                            ? {
                                ...item,
                                alt_text: event.target.value,
                              }

                            : item
                        )
                    );

                  }}

                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />


                {!readOnly && (

                  <div className="mt-3 flex flex-wrap gap-2">

                    <button
                      type="button"
                      className={button}
                      disabled={busy || index === 0}

                      onClick={() =>
                        setImages(
                          current =>
                            movePhoto(
                              current,
                              index,
                              0
                            )
                        )
                      }
                    >
                      Set cover
                    </button>


                    <button
                      type="button"
                      className={button}
                      disabled={busy || index === 0}

                      onClick={() =>
                        setImages(
                          current =>
                            movePhoto(
                              current,
                              index,
                              index - 1
                            )
                        )
                      }
                    >
                      Earlier
                    </button>


                    <button
                      type="button"
                      className={button}

                      disabled={
                        busy ||
                        index === images.length - 1
                      }

                      onClick={() =>
                        setImages(
                          current =>
                            movePhoto(
                              current,
                              index,
                              index + 1
                            )
                        )
                      }
                    >
                      Later
                    </button>


                    <button
                      type="button"
                      className={`${button} text-red-700`}
                      disabled={busy || dirty}

                      onClick={() =>
                        remove(image.id)
                      }
                    >
                      Remove
                    </button>

                  </div>

                )}

              </article>

            ))}

          </div>


          {/* SAVE GALLERY CHANGES */}

          {dirty && !readOnly && (

            <div className="flex flex-wrap items-center gap-3">

              <button
                type="button"
                className={primary}
                disabled={busy}
                onClick={saveOrder}
              >
                Save gallery changes
              </button>

              <button
                type="button"
                className={button}
                disabled={busy}

                onClick={() =>
                  setImages(gallery.images)
                }
              >
                Discard unsaved changes
              </button>

              <p className="text-xs text-slate-500">
                Save or discard edits before adding
                or removing photos.
              </p>

            </div>

          )}


          {/* PENDING UPLOADS */}

          {gallery.pending.length > 0 && (

            <section className="rounded-xl border border-amber-200 bg-amber-50 p-4">

              <h3 className="font-semibold text-amber-900">
                Unfinished uploads ({gallery.pending.length})
              </h3>

              <p className="mt-2 text-sm text-amber-900">
                Select the exact same original file below
                to resume an upload, or cancel it to
                release its reserved slot.
              </p>

              {gallery.pending.map(job => (

                <div
                  key={job.id}
                  className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-amber-200 pt-3"
                >

                  <p className="min-w-0 break-words text-sm text-amber-900">
                    {job.alt_text}
                  </p>

                  {!readOnly && (

                    <button
                      type="button"
                      className={button}
                      disabled={busy || dirty}

                      onClick={() =>
                        remove(job.id, true)
                      }
                    >
                      Cancel upload
                    </button>

                  )}

                </div>

              ))}

            </section>

          )}


          {/* ADD ADDITIONAL PHOTOGRAPHS */}

          {!readOnly && (

            <section className="space-y-4 border-t border-slate-200 pt-5">

              <h3 className="text-lg font-bold text-slate-900">
                Add more photographs
              </h3>

              <PhotoPicker
                photos={photos}
                setPhotos={setPhotos}
                existingCount={images.length}
                maxPhotos={
                  Math.max(0, 5 - images.length)
                }
                disabled={busy || dirty}
              />


              <button
                type="button"
                className={primary}

                disabled={
                  busy ||
                  dirty ||
                  photos.length === 0 ||
                  images.length + photos.length > 5
                }

                onClick={uploadSelected}
              >
                Upload selected photographs
              </button>

            </section>

          )}

        </>

      )}


      {status && (

        <p
          role="status"
          aria-live="polite"
          className="rounded-lg bg-sky-50 p-4 text-sm text-sky-900"
        >
          {status}
        </p>

      )}


      {error && (

        <p
          role="alert"
          className="rounded-lg bg-red-50 p-4 text-sm text-red-800"
        >
          {error}
        </p>

      )}

    </div>

  );
}
