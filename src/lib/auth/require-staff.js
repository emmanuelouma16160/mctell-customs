
import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireStaff(allowedRoles) {
  const supabase = await createClient();

  // 1. Verify the authenticated user's identity
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  // 2. Retrieve the user's current staff membership
  const { data: membership, error: staffError } =
    await supabase
      .from("staff_members")
      .select("role, is_active")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle();

  // 3. Fail securely if the database request fails
  if (staffError) {
    console.error(
      "Staff authorization failed:",
      staffError.code
    );

    throw new Error(
      "Unable to verify administrative access."
    );
  }

  // 4. Reject users without the required role
  if (
    !membership ||
    !allowedRoles.includes(membership.role)
  ) {
    redirect("/account");
  }

  // 5. Return verified staff information
  return {
    userId: user.id,
    email: user.email,
    role: membership.role,
  };
}
