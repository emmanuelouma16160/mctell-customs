"use server";

import { z } from "zod";

import { redirect } from "next/navigation";

import {
  createClient,
} from "@/lib/supabase/server";

import {
  getPostAuthDestination,
} from "@/lib/auth/post-auth-destination";


// ==================================================
// LOGIN INPUT VALIDATION
// ==================================================

const loginSchema = z.object({
  email: z.string().trim().email().max(254),

  password: z.string().min(1).max(256),
});


// ==================================================
// CUSTOMER AND OWNER LOGIN
// ==================================================

export async function login(
  previousState,
  formData
) {
  const result =
    loginSchema.safeParse({
      email: formData.get("email"),

      password: formData.get("password"),
    });

  if (!result.success) {
    return {
      error:
        "Please enter a valid email and password.",
    };
  }

  const supabase = await createClient();

  const {
    data,
    error,
  } = await supabase.auth.signInWithPassword({
    email: result.data.email,

    password: result.data.password,
  });

  if (
    error ||
    !data?.user?.id ||
    !data?.session
  ) {
    return {
      error:
        "Unable to sign in. Check your credentials and try again.",
    };
  }

  const destination =
    await getPostAuthDestination(
      supabase,
      data.user.id
    );

  redirect(destination);
}


// ==================================================
// SECURE LOGOUT
// ==================================================

export async function logout() {
  const supabase = await createClient();

  const { error } =
    await supabase.auth.signOut();

  if (error) {
    throw new Error(
      "Unable to sign out. Please try again."
    );
  }

  redirect("/login");
}