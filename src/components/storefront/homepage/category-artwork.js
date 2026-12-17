"use client";

import Image from "next/image";

import { useState } from "react";

import {
  Lightbulb,
  Plug,
  Sun,
  Monitor,
  Boxes,
} from "lucide-react";

import styles from "./category-section.module.css";


// ==================================================
// CATEGORY ICON CONFIGURATION
// ==================================================

const CATEGORY_ICONS = {
  lighting: Lightbulb,

  accessories: Plug,

  solar: Sun,

  electronics: Monitor,

  generic: Boxes,
};


// ==================================================
// CATEGORY ARTWORK
// ==================================================

export default function CategoryArtwork({
  src = null,

  kind = "generic",

  imageType = "category",
}) {
  const [imageFailed, setImageFailed] =
    useState(false);


  const Icon =
    CATEGORY_ICONS[kind] ||
    CATEGORY_ICONS.generic;


  const showImage =
    Boolean(src) && !imageFailed;


  const toneClass =
    styles[kind] || styles.generic;


  return (
    <div
      className={[
        styles.artwork,
        toneClass,
      ].join(" ")}
    >

      {showImage ? (

        <Image
          src={src}
          alt=""
          fill
          unoptimized
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          onError={() => setImageFailed(true)}
          className={[
            styles.photo,
            imageType === "product"
              ? styles.productPhoto
              : styles.categoryPhoto,
          ].join(" ")}
        />

      ) : (

        <div
          aria-hidden="true"
          className={styles.placeholder}
        >

          <div className={styles.iconFrame}>

            <Icon
              strokeWidth={1.5}
              className={styles.categoryIcon}
            />

          </div>

        </div>

      )}

    </div>
  );
}