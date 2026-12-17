import Link from "next/link";

import {
  ArrowUpRight,
} from "lucide-react";

import {
  getProductCardData,
} from "@/lib/storefront/presentation";

import ProductArtwork from
  "./product-artwork";

import styles from
  "./product-card.module.css";


// ==================================================
// AVAILABILITY PRESENTATION
// ==================================================

const availabilityStyles = {
  success: styles.available,

  warning: styles.limited,

  danger: styles.unavailable,

  neutral: styles.neutral,
};


// ==================================================
// PRODUCT BADGE PRESENTATION
// ==================================================

function getBadgeClass(badge) {
  const label =
    String(badge).toLowerCase();


  if (
    label.includes("offer") ||
    label.includes("sale") ||
    label.includes("discount")
  ) {
    return styles.offerBadge;
  }


  if (label.includes("featured")) {
    return styles.featuredBadge;
  }


  return styles.standardBadge;
}


// ==================================================
// PRODUCT BADGES
// ==================================================

function ProductBadges({
  badges = [],
}) {
  if (badges.length === 0) {
    return null;
  }


  return (
    <div className={styles.badgeContainer}>

      {badges.map((badge) => (

        <span
          key={badge}
          className={[
            styles.badge,
            getBadgeClass(badge),
          ].join(" ")}
        >

          {badge}

        </span>

      ))}

    </div>
  );
}


// ==================================================
// PRODUCT AVAILABILITY
// ==================================================

function ProductAvailability({
  availability,
}) {
  const toneClass =
    availabilityStyles[availability.tone] ||
    availabilityStyles.neutral;


  return (
    <div
      className={[
        styles.availability,
        toneClass,
      ].join(" ")}
    >

      <span
        aria-hidden="true"
        className={styles.availabilityDot}
      />


      <span>

        {availability.label}

      </span>

    </div>
  );
}


// ==================================================
// PREMIUM PRODUCT CARD
// ==================================================

export default function ProductCard({
  product,
}) {
  const card =
    getProductCardData(product);


  if (!card) {
    return null;
  }


  const classification =
    card.brand ||
    card.category ||
    "Mctell Customs";


  return (
    <article className={styles.card}>

      <Link
        href={card.href}
        className={styles.cardLink}
      >

        {/* ==================================================
            PRODUCT PHOTOGRAPH
            ================================================== */}

        <div className={styles.imageContainer}>

          <ProductArtwork
            key={card.image.src || "fallback"}
            src={card.image.src}
            alt={card.image.alt || ""}
            hasImage={card.image.hasImage}
          />


          <ProductBadges
            badges={card.badges}
          />


          <span
            aria-hidden="true"
            className={styles.imageArrow}
          >

            <ArrowUpRight
              size={20}
              strokeWidth={1.9}
            />

          </span>

        </div>


        {/* ==================================================
            PRODUCT INFORMATION
            ================================================== */}

        <div className={styles.content}>

          <p className={styles.classification}>

            {classification}

          </p>


          <h3 className={styles.productName}>

            {card.name}

          </h3>


          {/* Existing secure pricing presentation */}

          <p className={styles.price}>

            {card.pricing.label}

          </p>


          {/* Existing secure availability presentation */}

          <ProductAvailability
            availability={card.availability}
          />


          {/* Product details action */}

          <div className={styles.actionContainer}>

            <span className={styles.actionButton}>

              View product


              <ArrowUpRight
                size={16}
                strokeWidth={2}
                aria-hidden="true"
                className={styles.actionArrow}
              />

            </span>

          </div>

        </div>

      </Link>

    </article>
  );
}