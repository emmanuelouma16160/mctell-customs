
import { createHash } from "node:crypto";
import { z } from "zod";
import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createPrivilegedClient } from "@/lib/supabase/privileged";
import { getCloudinary } from "@/lib/cloudinary/server";

export const runtime = "nodejs";

const MAX_BYTES = 3 * 1024 * 1024;

const uuid = z.string().uuid();
const alt = z.string().trim().min(1).max(250);

const types = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);


// Standard API errors

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(value, status = 200) {
  return Response.json(value, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function fail(error) {
  if (error instanceof HttpError) {
    return json(
      { error: error.message },
      error.status
    );
  }

  console.error(
    "Product photo operation failed:",
    error?.code || error?.name || "unknown"
  );

  return json({
    error: "Photo operation could not be confirmed. Retry or reload the gallery.",
  }, 500);
}


// Verify the current administrator

async function context(request, write = false) {
  const url = new URL(request.url);

  if (
    write &&
    request.headers.get("origin") !== url.origin
  ) {
    throw new HttpError(
      403,
      "Cross-origin photo requests are not allowed."
    );
  }

  const parsed = uuid.safeParse(
    url.searchParams.get("productId")
  );

  if (!parsed.success) {
    throw new HttpError(
      400,
      "Invalid product identifier."
    );
  }

  const supabase = await createClient();

  const {
    data: userData,
    error: userError,
  } = await supabase.auth.getUser();

  const user = userData?.user;

  if (userError || !user) {
    throw new HttpError(
      401,
      "Sign in again to manage photos."
    );
  }

  const {
    data: membership,
    error: membershipError,
  } = await supabase
    .from("staff_members")
    .select("role,is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (
    membershipError ||
    membership?.role !== "owner" ||
    membership.is_active !== true
  ) {
    throw new HttpError(
      403,
      "Catalogue access denied."
    );
  }

  const privileged = createPrivilegedClient();

  return {
    privileged,
    actor: user.id,
    productId: parsed.data,
  };
}


// Execute protected database functions

async function rpc(ctx, name, args = {}) {
  const { data, error } = await ctx.privileged.rpc(
    name,
    {
      p_actor: ctx.actor,
      p_product_id: ctx.productId,
      ...args,
    }
  );

  if (error) {
    console.error(
      "Photo database operation failed:",
      name,
      error.code
    );

    if (error.code === "42501") {
      throw new HttpError(
        403,
        "Catalogue access denied."
      );
    }

    if (
      error.code === "P0001" &&
      error.message === "GALLERY_VERSION_CONFLICT"
    ) {
      throw new HttpError(
        409,
        "The gallery changed in another tab. Reload it before saving."
      );
    }

    if (error.code === "22023") {
      throw new HttpError(400, error.message);
    }

    throw new HttpError(
      500,
      "Database operation could not be confirmed. Retry or reload the gallery."
    );
  }

  return data;
}

function refresh(productId) {
  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}`);
}


// Check the actual file signature

function validSignature(bytes, mime) {
  if (mime === "image/jpeg") {
    return bytes.length >= 3
      && bytes[0] === 255
      && bytes[1] === 216
      && bytes[2] === 255;
  }

  if (mime === "image/png") {
    return bytes.length >= 8
      && bytes.subarray(0, 8).equals(
        Buffer.from([
          137, 80, 78, 71, 13, 10, 26, 10,
        ])
      );
  }

  if (mime === "image/webp") {
    return bytes.length >= 12
      && bytes.toString("ascii", 0, 4) === "RIFF"
      && bytes.toString("ascii", 8, 12) === "WEBP";
  }

  return false;
}


// Upload an actual photograph to Cloudinary

function uploadStream(
  cloudinary,
  bytes,
  publicId
) {
  return new Promise((resolve, reject) => {

    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "image",
        type: "upload",
        public_id: publicId,
        overwrite: false,

        allowed_formats: [
          "jpg",
          "jpeg",
          "png",
          "webp",
        ],

        tags: [
          "mctell-customs-product-photo",
        ],
      },

      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    stream.on("error", reject);
    stream.end(bytes);
  });
}


// Verify Cloudinary metadata before saving it

function verifiedMetadata(result, publicId) {
  if (
    !result ||
    result.public_id !== publicId ||
    result.resource_type !== "image" ||
    result.type !== "upload" ||
    typeof result.asset_id !== "string" ||
    !result.asset_id ||
    !["jpg", "jpeg", "png", "webp"].includes(
      result.format
    ) ||
    ![
      result.version,
      result.width,
      result.height,
      result.bytes,
    ].every(
      n => Number.isSafeInteger(n) && n > 0
    )
  ) {
    return null;
  }

  return {
    public_id: publicId,
    asset_id: result.asset_id,
    version: result.version,
    width: result.width,
    height: result.height,
    bytes: result.bytes,
    format: result.format,
  };
}


// GET: retrieve existing product photographs

export async function GET(request) {
  try {
    const ctx = await context(request);

    const data = await rpc(
      ctx,
      "get_product_photo_gallery"
    );

    const cloudinary = getCloudinary();

    const images = data.images.map(image => ({
      ...image,

      url: cloudinary.url(
        image.cloudinary_public_id,
        {
          secure: true,
          version: image.cloudinary_version,
          resource_type: "image",
          type: "upload",
          width: 640,
          height: 640,
          crop: "limit",
          quality: "auto",
          fetch_format: "auto",
        }
      ),
    }));

    return json({
      images,
      pending: data.pending,
    });

  } catch (error) {
    return fail(error);
  }
}


// POST: upload a new photograph

export async function POST(request) {
  try {
    const ctx = await context(request, true);

    const contentLength = Number(
      request.headers.get("content-length") || 0
    );

    if (contentLength > MAX_BYTES + 65536) {
      throw new HttpError(
        413,
        "Choose an image no larger than 3 MB."
      );
    }

    if (
      !request.headers
        .get("content-type")
        ?.startsWith("multipart/form-data")
    ) {
      throw new HttpError(
        400,
        "A multipart photo upload is required."
      );
    }

    const form = await request.formData();

    const file = form.get("file");

    const description = alt.safeParse(
      form.get("altText")
    );

    if (
      !(file instanceof File) ||
      !types.has(file.type) ||
      file.size < 1 ||
      file.size > MAX_BYTES
    ) {
      throw new HttpError(
        400,
        "Choose a JPEG, PNG or WebP photo up to 3 MB."
      );
    }

    if (!description.success) {
      throw new HttpError(
        400,
        "Enter alternative text of 1 to 250 characters."
      );
    }

    const bytes = Buffer.from(
      await file.arrayBuffer()
    );

    if (!validSignature(bytes, file.type)) {
      throw new HttpError(
        400,
        "File contents do not match the selected image format."
      );
    }

    const hash = createHash("sha256")
      .update(bytes)
      .digest("hex");

    const job = await rpc(
      ctx,
      "reserve_product_photo",
      {
        p_content_hash: hash,
        p_alt_text: description.data,
      }
    );

    if (job.status === "attached") {
      return json({
        id: job.id,
        alreadyAttached: true,
      });
    }

    const cloudinary = getCloudinary();

    let result;

    try {
      result = await uploadStream(
        cloudinary,
        bytes,
        job.public_id
      );
    } catch {
      // Recover ambiguous uploads through a trusted lookup.
    }

    let metadata = verifiedMetadata(
      result,
      job.public_id
    );

    if (!metadata) {
      try {
        const existing =
          await cloudinary.api.resource(
            job.public_id,
            {
              resource_type: "image",
              type: "upload",
            }
          );

        metadata = verifiedMetadata(
          existing,
          job.public_id
        );

      } catch {
        // Preserve the pending upload for retry.
      }
    }

    if (!metadata) {
      throw new HttpError(
        502,
        "Cloudinary did not confirm the upload. Retry the same photo or cancel its pending upload on the Edit Product page."
      );
    }

    const id = await rpc(
      ctx,
      "attach_product_photo",
      {
        p_job_id: job.id,
        p_metadata: metadata,
      }
    );

    refresh(ctx.productId);

    return json({ id });

  } catch (error) {
    return fail(error);
  }
}


// PATCH: update gallery order and alternative text

const gallerySchema = z.object({

  expected: z.array(
    z.object({
      id: uuid,
      updated_at: z.string().max(64),
    })
  ).max(5),

  items: z.array(
    z.object({
      id: uuid,
      alt_text: alt,
    })
  ).max(5),

});

export async function PATCH(request) {
  try {
    const ctx = await context(request, true);

    const result = gallerySchema.safeParse(
      await request.json()
    );

    if (!result.success) {
      throw new HttpError(
        400,
        "Invalid gallery order or alternative text."
      );
    }

    await rpc(
      ctx,
      "save_product_photo_gallery",
      {
        p_expected: result.data.expected,
        p_items: result.data.items,
      }
    );

    refresh(ctx.productId);

    return json({
      success: true,
    });

  } catch (error) {
    return fail(error);
  }
}


// DELETE: remove a photograph or cancel pending upload

export async function DELETE(request) {
  try {
    const ctx = await context(request, true);

    const result = z.object({
      id: uuid,
    }).safeParse(
      await request.json()
    );

    if (!result.success) {
      throw new HttpError(
        400,
        "Invalid photo identifier."
      );
    }

    const publicId = await rpc(
      ctx,
      "remove_product_photo",
      {
        p_job_id: result.data.id,
      }
    );

    let warning = "";

    try {
      const removed =
        await getCloudinary().uploader.destroy(
          publicId,
          {
            resource_type: "image",
            type: "upload",
            invalidate: true,
          }
        );

      if (
        !["ok", "not found"].includes(
          removed?.result
        )
      ) {
        throw new Error(
          "Cloudinary removal not confirmed."
        );
      }

    } catch {
      warning =
        "Removed from the catalogue. Cloudinary cleanup still needs reconciliation.";
    }

    refresh(ctx.productId);

    return json({
      success: true,
      warning,
    });

  } catch (error) {
    return fail(error);
  }
}
