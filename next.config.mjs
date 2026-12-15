
/** @type {import('next').NextConfig} */

const cloudName =
  process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

const validCloudName =
  typeof cloudName === "string" &&
  /^[a-zA-Z0-9_-]{1,100}$/.test(
    cloudName
  );

const nextConfig = {
  experimental: {
    agentFeedback: true,
  },

  reactCompiler: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: [
          "@tailwindcss/turbopack",
        ],

        as: "*.css",
      },
    },
  },

  images: {
    remotePatterns: validCloudName
      ? [
          {
            protocol: "https",

            hostname:
              "res.cloudinary.com",

            port: "",

            pathname:
              `/${cloudName}/image/upload/**`,

            search: "",
          },
        ]
      : [],
  },
};

export default nextConfig;
