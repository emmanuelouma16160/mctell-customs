import Link from "next/link";

import {
  ArrowUpRight,

  ShoppingCart,
} from "lucide-react";

import {
  getProductCardData,
} from "@/lib/storefront/presentation";

import ProductArtwork from
  "./product-artwork";

import FavoriteButton from
  "@/components/storefront/wishlist/favorite-button";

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
// PRODUCT PURCHASING ACTION
// ==================================================

function ProductAction({
  canPurchase,
}) {
  const ActionIcon =
    canPurchase

      ? ShoppingCart

      : ArrowUpRight;

  return (
    <div className={styles.actionContainer}>

      <span className={styles.actionButton}>

        {canPurchase

          ? "Choose options"

          : "View product"}

        <ActionIcon
          size={16}
          strokeWidth={2}
          aria-hidden="true"
          className={styles.actionArrow}
        />

      </span>

    </div>
  );
}


// ==================================================
// PREMIUM PRODUCT CARD
// ==================================================

export default function ProductCard({
  product,

  eagerImage = false,

  imageSizes,
}) {
  const card =
    getProductCardData(
      product,

      {
        size: "card",

        responsive: true,
      }
    );

  if (!card) {
    return null;
  }

  const classification =
    card.brand ||

    card.category ||

    "Mctell Customs";

  return (
    <article
      className={[
        styles.card,

        "relative",
      ].join(" ")}
    >


      {/* Independent functional favorite button */}

      <FavoriteButton
        productId={product.product_id}
        slug={product.slug}
        productName={card.name}
        className="absolute right-2 top-2 z-10 sm:right-3 sm:top-3"
      />


      {/* Product details navigation */}

      <Link
        href={card.href}
        className={styles.cardLink}
      >


        {/* Responsive product photography */}

        <div className={styles.imageContainer}>

          <ProductArtwork
            key={card.image.src || "fallback"}
            src={card.image.src}
            srcSet={card.image.srcSet}
            alt={card.image.alt || ""}
            hasImage={card.image.hasImage}
            eager={eagerImage}
            sizes={imageSizes}
          />


          <ProductBadges
            badges={card.badges}
          />

        </div>


        {/* Product information */}

        <div className={styles.content}>

          <p className={styles.classification}>
            {classification}
          </p>


          <h3 className={styles.productName}>
            {card.name}
          </h3>


          <p className={styles.price}>
            {card.pricing.label}
          </p>


          <ProductAvailability
            availability={
              card.availability
            }
          />


          <ProductAction
            canPurchase={
              card.canPurchase === true
            }
          />

        </div>

      </Link>

    </article>
  );
}