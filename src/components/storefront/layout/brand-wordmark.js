
import Link from "next/link";

export default function BrandWordmark({
  dark = false,
}) {
  return (
    <Link
      href="/"
      aria-label="Mctell Customs homepage"
      className="inline-flex shrink-0 items-center gap-3"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FF6B00] text-lg font-black tracking-tight text-[#10243A]">
        MC
      </span>

      <span className="flex flex-col leading-none">
        <span
          className={[
            "text-lg",
            "font-extrabold",
            "tracking-tight",
            dark
              ? "text-white"
              : "text-[#10243A]",
          ].join(" ")}
        >
          MCTELL
        </span>

        <span
          className={[
            "mt-1",
            "text-[10px]",
            "font-bold",
            "tracking-[0.23em]",
            dark
              ? "text-slate-300"
              : "text-slate-600",
          ].join(" ")}
        >
          CUSTOMS
        </span>
      </span>
    </Link>
  );
}
