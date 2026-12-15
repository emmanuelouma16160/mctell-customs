
import { Search } from "lucide-react";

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
      className={[
        "flex",
        "min-w-0",
        "items-center",
        "overflow-hidden",
        "rounded-full",
        "border",
        "border-slate-200",
        "bg-[#F8F6F2]",
        "focus-within:border-orange-500",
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
        className="min-h-12 w-full min-w-0 flex-1 bg-transparent px-4 text-sm text-[#10243A] outline-none placeholder:text-slate-500"
      />

      <button
        type="submit"
        aria-label="Search products"
        className="m-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF6B00] text-[#10243A] transition-colors hover:bg-[#10243A] hover:text-white"
      >
        <Search
          size={19}
          aria-hidden="true"
        />
      </button>
    </form>
  );
}
