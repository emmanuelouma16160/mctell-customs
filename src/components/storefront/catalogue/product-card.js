
import Link from "next/link";

import Image from "next/image";

import {
  Package,
  ArrowUpRight,
} from "lucide-react";

import {
  getProductCardData,
} from "@/lib/storefront/presentation";

const availabilityStyles = {
  success: "text-green-700",
  warning: "text-amber-700",
  danger: "text-red-700",
  neutral: "text-slate-600",
};

export default function ProductCard({
  product,
}) {
  const card = getProductCardData(product);

  if (!card) {
    return null;
  }

  return (
    <article className="mc-interactive-card flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">

      <Link
        href={card.href}
        className="relative block aspect-square overflow-hidden bg-[#F5F3EF]"
      >

        {card.image.hasImage ? (
          <Image
            src={card.image.src}
            alt={card.image.alt}
            fill
            unoptimized
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="mc-product-image object-contain p-4"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            <Package
              size={48}
              aria-hidden="true"
            />
          </div>
        )}

        {card.badges.length > 0 && (
          <div className="absolute left-2 top-2 flex flex-wrap gap-1 sm:left-3 sm:top-3">
            {card.badges.map((badge) => (
              <span
                key={badge}
                className="rounded-full bg-[#FF6B00] px-2 py-1 text-[9px] font-bold text-[#10243A] sm:text-[11px]"
              >
                {badge}
              </span>
            ))}
          </div>
        )}

      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-5">

        <p className="truncate text-[10px] font-medium text-slate-500 sm:text-xs">
          {card.brand || card.category || "Mctell Customs"}
        </p>

        <h3 className="mt-2 line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#10243A] sm:text-base">
          <Link
            href={card.href}
            className="hover:text-[#B94700]"
          >
            {card.name}
          </Link>
        </h3>

        <p className="mt-3 text-sm font-extrabold text-[#B94700] sm:text-lg">
          {card.pricing.label}
        </p>

        <p
          className={[
            "mb-4",
            "mt-2",
            "text-[11px]",
            "font-semibold",
            availabilityStyles[
              card.availability.tone
            ] || availabilityStyles.neutral,
          ].join(" ")}
        >
          {card.availability.label}
        </p>

        <Link
          href={card.href}
          className="mc-button-primary mt-auto w-full px-2 text-center text-xs"
        >
          View product

          <ArrowUpRight
            size={15}
            aria-hidden="true"
            className="hidden sm:block"
          />
        </Link>

      </div>

    </article>
  );
}
