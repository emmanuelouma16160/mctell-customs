import { Search } from "lucide-react";


// ==================================================
// MCTELL CUSTOMS
// RESPONSIVE PRODUCT SEARCH
// ==================================================

export default function StorefrontSearch({
  id = "storefront-search",

  defaultValue = "",

  className = "",
}) {
  return (
    <form
      action="/shop"
      method="get"
      role="search"
      aria-label="Product search"
      className={[
        "flex min-w-0 items-center",
        "rounded-xl border border-slate-300",
        "bg-[#F8F6F2] p-1",
        "transition-colors",
        "focus-within:border-[#B94700]",
        "focus-within:ring-2",
        "focus-within:ring-orange-100",
        className,
      ].join(" ")}
    >

      <label
        htmlFor={id}
        className="sr-only"
      >
        Search Mctell Customs products
      </label>


      <input
        id={id}
        name="q"
        type="search"
        maxLength={100}
        defaultValue={defaultValue}
        placeholder="Search products..."
        autoComplete="off"
        className={[
          "min-h-11 w-full min-w-0 flex-1",
          "rounded-lg bg-transparent",
          "px-3 text-sm",
          "text-[#10243A]",
          "placeholder:text-slate-500",
          "sm:px-4",
        ].join(" ")}
      />


      <button
        type="submit"
        aria-label="Search products"
        className={[
          "inline-flex min-h-11 shrink-0",
          "items-center justify-center",
          "gap-2 rounded-lg",
          "bg-[#FF6B00] px-4",
          "text-sm font-bold",
          "text-[#10243A]",
          "transition-colors",
          "hover:bg-[#10243A]",
          "hover:text-white",
          "lg:px-6",
        ].join(" ")}
      >

        <Search
          size={20}
          strokeWidth={2.2}
          aria-hidden="true"
        />


        <span className="hidden lg:inline">
          Search
        </span>

      </button>

    </form>
  );
}