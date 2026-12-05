
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";


async function ProtectedProductLayout({
  children,
  params,
}) {

  await requireStaff(["owner"]);

  const { productId } = await params;

  if (!z.string().uuid().safeParse(productId).success) {
    notFound();
  }

  const supabase = await createClient();

  const { data, error } = await supabase

    .from("products")

    .select("id, archived_at")

    .eq("id", productId)

    .maybeSingle();

  if (error) {
    throw new Error("Unable to verify product status.");
  }

  if (!data) {
    notFound();
  }

  if (data.archived_at) {
    redirect("/admin/products?archived=1");
  }

  return children;
}


export default function ProductLayout({
  children,
  params,
}) {

  return (

    <Suspense
      fallback={<div className="p-8">Checking product status...</div>}
    >

      <ProtectedProductLayout params={params}>
        {children}
      </ProtectedProductLayout>

    </Suspense>

  );
}
