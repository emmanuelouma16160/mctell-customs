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
// REGISTRATION VALIDATION
// ==================================================

const registrationSchema = z
  .object({
    email: z.string().trim().email().max(254),

    password: z
      .string()
      .min(
        12,
        "Use at least 12 characters."
      )
      .refine(
        (value) =>
          new TextEncoder()
            .encode(value)
            .length <= 72,

        "Your password is too long."
      ),

    confirmPassword: z.string(),
  })

  .refine(
    (data) =>
      data.password === data.confirmPassword,

    {
      message:
        "Passwords do not match.",

      path: ["confirmPassword"],
    }
  );


// ==================================================
// CUSTOMER REGISTRATION
// ==================================================

export async function register(
  previousState,
  formData
) {
  const result =
    registrationSchema.safeParse({
      email: formData.get("email"),

      password: formData.get("password"),

      confirmPassword:
        formData.get("confirmPassword"),
    });

  if (!result.success) {
    return {
      error:
        result.error.issues[0].message,

      success: false,
    };
  }

  const supabase = await createClient();

  const {
    data,
    error,
  } = await supabase.auth.signUp({
    email: result.data.email,

    password: result.data.password,
  });

  if (error) {
    if (
      error.code !== "user_already_exists" &&
      error.code !== "email_exists"
    ) {
      return {
        error:
          "Unable to complete registration. Please try again later.",

        success: false,
      };
    }
  }

  // Email confirmation must remain enabled
  // in the hosted Supabase project.

  if (data?.session) {
    await supabase.auth.signOut({
      scope: "local",
    });

    return {
      error:
        "Registration configuration error. Contact support.",

      success: false,
    };
  }

  return {
    error: "",

    success: true,

    message:
      "If your email is eligible for registration, check your inbox for a confirmation link.",
  };
}


// ==================================================
// SECURE EMAIL CONFIRMATION
// ==================================================

export async function confirmEmail(
  formData
) {
  const token = z
    .string()
    .min(1)
    .max(512)
    .safeParse(
      formData.get("token_hash")
    );

  if (!token.success) {
    redirect("/auth/confirm?invalid=1");
  }

  const supabase = await createClient();

  const {
    data,
    error,
  } = await supabase.auth.verifyOtp({
    token_hash: token.data,

    type: "email",
  });

  if (error) {
    redirect("/auth/confirm?invalid=1");
  }

  if (
    !data?.session ||
    !data?.user?.id
  ) {
    redirect("/login");
  }

  const destination =
    await getPostAuthDestination(
      supabase,
      data.user.id
    );

  redirect(destination);
}