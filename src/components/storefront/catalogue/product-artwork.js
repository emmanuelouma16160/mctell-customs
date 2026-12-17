"use client";

import Image from "next/image";

import { useState } from "react";

import { Package } from "lucide-react";

import styles from "./product-card.module.css";


// ==================================================
// MCTELL CUSTOMS
// PRODUCT ARTWORK COMPONENT
// ==================================================

export default function ProductArtwork({
  src = null,

  alt = "",

  hasImage = false,
}) {
  const [imageFailed, setImageFailed] =
    useState(false);


  const canDisplayImage =
    hasImage &&
    typeof src === "string" &&
    src.length > 0 &&
    !imageFailed;


  return (
    <div className={styles.artwork}>

      {canDisplayImage ? (

        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
          onError={() => setImageFailed(true)}
          className={styles.productImage}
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