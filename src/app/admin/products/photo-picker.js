
"use client";

import { useEffect, useRef, useState } from "react";

const MAX_BYTES = 3 * 1024 * 1024;

const formats = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const button =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-sky-500 disabled:opacity-40";


// Rearrange photographs

export function movePhoto(items, from, to) {
  if (
    to < 0 ||
    to >= items.length ||
    from === to
  ) {
    return items;
  }

  const next = [...items];

  const [item] = next.splice(from, 1);

  next.splice(to, 0, item);

  return next;
}


// Generate the upload API address

export function photoEndpoint(productId) {
  return `/api/admin/product-photos?productId=${encodeURIComponent(productId)}`;
}


// Upload a single photograph with progress

export function uploadPhoto(
  productId,
  photo,
  onProgress
) {
  return new Promise((resolve, reject) => {

    const xhr = new XMLHttpRequest();

    xhr.open(
      "POST",
      photoEndpoint(productId)
    );

    xhr.timeout = 120000;
    xhr.responseType = "json";

    xhr.upload.onprogress = event => {
      if (event.lengthComputable) {
        onProgress(
          `Sending ${Math.round(
            event.loaded / event.total * 100
          )}%`
        );
      }
    };

    xhr.upload.onload = () => {
      onProgress(
        "Saving and verifying in Cloudinary..."
      );
    };

    xhr.onload = () => {
      if (
        xhr.status >= 200 &&
        xhr.status < 300 &&
        xhr.response?.id
      ) {
        resolve(xhr.response);
      } else {
        reject(
          new Error(
            xhr.response?.error ||
            "Upload could not be confirmed. Retry this photo."
          )
        );
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          "Network error. Retry the same photo."
        )
      );
    };

    xhr.ontimeout = () => {
      reject(
        new Error(
          "Upload timed out. Retry the same photo."
        )
      );
    };

    xhr.onabort = () => {
      reject(new Error("Upload interrupted."));
    };

    const body = new FormData();

    body.append("file", photo.file);

    body.append(
      "altText",
      photo.altText.trim()
    );

    xhr.send(body);

  });
}


// Main photograph selection component

export default function PhotoPicker({
  photos,
  setPhotos,
  maxPhotos = 5,
  disabled = false,
  existingCount = 0,
}) {

  const [error, setError] = useState("");

  const urls = useRef(new Set());

  const input = useRef(null);


  useEffect(() => {
    const allocated = urls.current;

    return () => {
      for (const url of allocated) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);


  function addFiles(files) {
    if (disabled) return;

    const next = [...photos];
    const errors = [];

    for (const file of files) {

      if (next.length >= maxPhotos) {
        errors.push(
          `Only ${maxPhotos} new selections are allowed.`
        );
        break;
      }

      if (
        !formats.has(file.type) ||
        file.size < 1 ||
        file.size > MAX_BYTES
      ) {
        errors.push(
          `${file.name}: choose JPEG, PNG or WebP, up to 3 MB.`
        );
        continue;
      }

      if (
        next.some(
          photo =>
            photo.file.name === file.name &&
            photo.file.size === file.size &&
            photo.file.lastModified === file.lastModified
        )
      ) {
        errors.push(
          `${file.name}: already selected.`
        );
        continue;
      }

      const preview = URL.createObjectURL(file);

      urls.current.add(preview);

      next.push({
        id: crypto.randomUUID(),
        file,
        preview,
        altText: "",
      });
    }

    setPhotos(next);

    setError(errors.join(" "));
  }


  function removePhoto(photo) {

    URL.revokeObjectURL(photo.preview);

    urls.current.delete(photo.preview);

    setPhotos(
      current =>
        current.filter(
          item => item.id !== photo.id
        )
    );
  }


  return (
    <div className="space-y-4">

      {/* IMAGE SELECTION AREA */}

      <div
        className="rounded-xl border-2 border-dashed border-sky-300 bg-sky-50 p-6 text-center"

        onDragOver={
          event => event.preventDefault()
        }

        onDrop={event => {
          event.preventDefault();

          addFiles(
            Array.from(event.dataTransfer.files)
          );
        }}
      >

        <p className="font-semibold text-slate-900">
          Drag and drop product photographs
        </p>

        <p className="mt-2 text-sm text-slate-600">
          JPEG, PNG or WebP. Maximum 3 MB each.
          {" "}
          {photos.length} of {maxPhotos} new selections.
        </p>

        <input
          ref={input}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Choose product photographs"
          tabIndex={-1}

          disabled={
            disabled ||
            photos.length >= maxPhotos
          }

          onChange={event => {
            addFiles(
              Array.from(event.target.files || [])
            );

            event.target.value = "";
          }}
        />

        <button
          type="button"
          disabled={
            disabled ||
            photos.length >= maxPhotos
          }

          onClick={
            () => input.current?.click()
          }

          className="mt-4 rounded-lg bg-sky-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40"
        >
          Browse photographs
        </button>

      </div>


      {/* FILE VALIDATION ERRORS */}

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}


      {/* IMAGE PREVIEWS */}

      <div className="grid gap-4 sm:grid-cols-2">

        {photos.map((photo, index) => (

          <div
            key={photo.id}
            className="min-w-0 rounded-xl border border-slate-200 p-3"
          >

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photo.preview}
              alt={
                photo.altText || photo.file.name
              }
              className="h-40 w-full rounded-lg bg-slate-50 object-contain"
            />

            <p className="mt-2 break-all text-xs text-slate-500">
              {photo.file.name}
            </p>

            <p className="mt-1 text-sm font-semibold text-sky-800">

              {index === 0 && existingCount === 0
                ? "Cover image"
                : `Photo ${existingCount + index + 1}`}

            </p>


            <label
              htmlFor={`alt-${photo.id}`}
              className="mt-3 block text-sm font-medium text-slate-800"
            >
              Alternative text *
            </label>

            <input
              id={`alt-${photo.id}`}
              value={photo.altText}
              maxLength={250}
              required
              disabled={disabled}

              onChange={event => {
                setPhotos(
                  current =>
                    current.map(item =>
                      item.id === photo.id
                        ? {
                            ...item,
                            altText: event.target.value,
                          }
                        : item
                    )
                );
              }}

              placeholder="Describe the actual product photo"

              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />


            {/* PHOTOGRAPH ARRANGEMENT CONTROLS */}

            <div className="mt-3 flex flex-wrap gap-2">

              {existingCount === 0 && (
                <button
                  type="button"
                  className={button}
                  disabled={disabled || index === 0}

                  onClick={() =>
                    setPhotos(
                      current =>
                        movePhoto(current, index, 0)
                    )
                  }
                >
                  Set cover
                </button>
              )}


              <button
                type="button"
                className={button}
                disabled={disabled || index === 0}

                onClick={() =>
                  setPhotos(
                    current =>
                      movePhoto(
                        current,
                        index,
                        index - 1
                      )
                  )
                }
              >
                Move earlier
              </button>


              <button
                type="button"
                className={button}

                disabled={
                  disabled ||
                  index === photos.length - 1
                }

                onClick={() =>
                  setPhotos(
                    current =>
                      movePhoto(
                        current,
                        index,
                        index + 1
                      )
                  )
                }
              >
                Move later
              </button>


              <button
                type="button"
                className={`${button} text-red-700`}
                disabled={disabled}

                onClick={() =>
                  removePhoto(photo)
                }
              >
                Remove
              </button>

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}
