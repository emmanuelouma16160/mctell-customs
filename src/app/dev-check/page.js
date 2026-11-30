
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DatabaseTestPage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  const supabase = await createClient();

  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, name, slug, is_active")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Database error:", error);

    return (
      <main className="min-h-screen bg-red-50 p-8">
        <h1 className="text-3xl font-bold text-red-700">
          Database connection failed
        </h1>

        <p className="mt-4 text-slate-700">
          Check your terminal for error details.
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-sky-50 p-8">
      <div className="mx-auto max-w-6xl">

        <h1 className="text-4xl font-bold text-slate-900">
          Mctells Customs
        </h1>

        <p className="mt-4 font-semibold text-green-700">
          Supabase database query successful.
        </p>

        <h2 className="mb-6 mt-10 text-2xl font-bold text-slate-900">
          Product Categories
        </h2>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

          {categories.map((category) => (
            <article
              key={category.id}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-lg font-bold text-slate-900">
                {category.name}
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                {category.slug}
              </p>

              <p className="mt-4 text-sm font-medium text-green-700">
                Active
              </p>
            </article>
          ))}

        </div>

        <p className="mt-8 text-slate-700">
          Total categories retrieved: {categories.length}
        </p>

      </div>
    </main>
  );
}
