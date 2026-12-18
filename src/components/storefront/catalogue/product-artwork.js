"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";

import { Package } from "lucide-react";

import styles from "./product-card.module.css";


// ==================================================
// MCTELL CUSTOMS
// RESPONSIVE CLOUDINARY PRODUCT ARTWORK
// ==================================================

const DEFAULT_IMAGE_SIZES = [
  "(max-width: 767px) calc(50vw - 22px)",

  "(max-width: 1023px) calc(33vw - 24px)",

  "(max-width: 1535px) calc(25vw - 30px)",

  "350px",
].join(", ");


// ==================================================
// PRODUCT ARTWORK COMPONENT
// ==================================================

export default function ProductArtwork({
  src = null,

  srcSet = null,

  alt = "",

  hasImage = false,

  eager = false,

  sizes = DEFAULT_IMAGE_SIZES,
}) {
  const [imageFailed, setImageFailed] =
    useState(false);


  const canDisplayImage =
    hasImage &&
    typeof src === "string" &&
    src.length > 0 &&
    !imageFailed;


  const responsiveSource =
    typeof srcSet === "string" &&
    srcSet.trim()
      ? srcSet
      : undefined;


  return (
    <div className={styles.artwork}>

      {canDisplayImage ? (

        <img
          src={src}
          srcSet={responsiveSource}
          sizes={
            responsiveSource
              ? sizes
              : undefined
          }
          alt={alt}
          loading={
            eager ? "eager" : "lazy"
          }
          fetchPriority={
            eager ? "high" : "auto"
          }
          decoding="async"
          onError={() => setImageFailed(true)}
          className={[
            styles.productImage,

            "absolute inset-0",

            "h-full w-full",
          ].join(" ")}
        />

      ) : (

        <div
          aria-hidden="true"
          className={styles.imageFallback}
        >

          <div className={styles.fallbackIcon}>

            <Package
              size={48}
              strokeWidth={1.4}
            />

          </div>

        </div>

      )}

    </div>
  );
}