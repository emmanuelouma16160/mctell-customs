
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

import PhotoManager from "./photo-manager";


async function ProtectedProductLayout({
  children,
  params,
}) {

  await requireStaff(["owner"]);

  const { productId } = await params;

  if (
    !z.string().uuid().safeParse(productId).success
  ) {
    notFound();
  }

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select("id, archived_at, is_active")
    .eq("id", productId)
    .maybeSingle();

  if (error) {
    throw new Error(
      "Unable to verify product status."
    );
  }

  if (!data) {
    notFound();
  }

  if (data.archived_at) {
    redirect("/admin/products?archived=1");
  }

  return (

    <>

      {children}

      <section
        id="product-photographs"
        className="scroll-mt-6 bg-slate-50 px-4 pb-10 sm:px-6 lg:px-8"
      >

        <div className="mx-auto max-w-5xl">

          <PhotoManager
            key={productId}
            productId={productId}
            readOnly={data.is_active}
          />

        </div>

      </section>

    </>

  );
}


export default function ProductLayout({
  children,
  params,
}) {

  return (

    <Suspense
      fallback={
        <div className="p-8">
          Checking product status...
        </div>
      }
    >

      <ProtectedProductLayout params={params}>
        {children}
      </ProtectedProductLayout>

    </Suspense>

  );
}
