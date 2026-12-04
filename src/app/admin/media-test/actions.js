
"use server";

import { randomUUID } from "node:crypto";

import { requireStaff } from "@/lib/auth/require-staff";
import { getCloudinary } from "@/lib/cloudinary/server";

const MAX_FILE_SIZE = 750 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function uploadTestImage(
  previousState,
  formData
) {
  // Development-only functionality
  if (process.env.NODE_ENV !== "development") {
    return {
      error: "Test uploads are disabled.",
      image: null,
    };
  }

  // Verify administrative permission
  await requireStaff(["owner"]);

  const file = formData.get("image");

  if (!(file instanceof File) || file.size === 0) {
    return {
      error: "Please select an image.",
      image: null,
    };
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return {
      error: "Only JPEG, PNG and WebP are supported.",
      image: null,
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      error: "The test image must be below 750 KB.",
      image: null,
    };
  }

  try {
    const cloudinary = getCloudinary();

    const buffer = Buffer.from(
      await file.arrayBuffer()
    );

    const publicId =
      `mctell-customs/dev-tests/${randomUUID()}`;

    const result = await new Promise(
      (resolve, reject) => {
        const stream =
          cloudinary.uploader.upload_stream(
            {
              public_id: publicId,
              resource_type: "image",
              type: "upload",
              overwrite: false,
              allowed_formats: [
                "jpg",
                "jpeg",
                "png",
                "webp",
              ],
            },
            (error, result) => {
              if (error || !result) {
                reject(
                  error || new Error("Upload failed")
                );
              } else {
                resolve(result);
              }
            }
          );

        stream.on("error", reject);
        stream.end(buffer);
      }
    );

    return {
      error: "",
      image: {
        assetId: result.asset_id,
        publicId: result.public_id,
        secureUrl: result.secure_url,
        version: result.version,
        width: result.width,
        height: result.height,
        format: result.format,
        bytes: result.bytes,
      },
    };

  } catch (error) {
    console.error(
      "Cloudinary upload failed:",
      error?.http_code || "Upload error"
    );

    return {
      error:
        "Image upload failed. Check your configuration and try again.",
      image: null,
    };
  }
}
