import "server-only";

export const CUSTOMER_DESTINATION = "/";

export const OWNER_DESTINATION = "/admin";

export async function getPostAuthDestination(
  supabase,
  userId
) {
  if (
    typeof userId !== "string" ||
    !userId.trim()
  ) {
    return CUSTOMER_DESTINATION;
  }

  try {
    const {
      data: membership,
      error,
    } = await supabase

      .from("staff_members")

      .select("role, is_active")

      .eq("user_id", userId)

      .eq("is_active", true)

      .eq("role", "owner")

      .maybeSingle();

    if (error) {
      console.error(
        "Unable to resolve post-authentication destination.",
        error.code
      );

      return CUSTOMER_DESTINATION;
    }

    if (
      membership?.role === "owner" &&
      membership.is_active === true
    ) {
      return OWNER_DESTINATION;
    }

    return CUSTOMER_DESTINATION;

  } catch {
    console.error(
      "Post-authentication destination lookup failed."
    );

    return CUSTOMER_DESTINATION;
  }
}