import { defineConfig } from "@neon/config/v1";

export default defineConfig({
  // Declare your Neon services here
  auth: true,
  functions: {
    api: {
      name: "Portfolio API",
      source: "./api/src/index.ts",
      // The bucket this Function reads and writes. Declared as a literal so the
      // value lives in version control alongside the `buckets` block below.
      env: {
        STORAGE_BUCKET: "vijaykumardvk",
        ...(process.env.ADMIN_JWT_SECRET ? { ADMIN_JWT_SECRET: process.env.ADMIN_JWT_SECRET } : {}),
        ...(process.env.RESEND_API_KEY ? { RESEND_API_KEY: process.env.RESEND_API_KEY } : {}),
        ...(process.env.RESEND_FROM_EMAIL ? { RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL } : {}),
        ...(process.env.RESEND_TO_EMAIL ? { RESEND_TO_EMAIL: process.env.RESEND_TO_EMAIL } : {}),
      },
    },
  },
  buckets: {
    // "public_read" allows anonymous public reads without expiring presigned URLs
    vijaykumardvk: { access: "public_read" },
  },
  // Branch policy: per-branch tuning
  branch: (branch) => {
    if (branch.isDefault) {
      // Default branch: no overrides, uses project defaults
      return {};
    }
    if (!branch.exists) {
      // New non-default branches: auto-expire
      // Run `neon checkout <name>` to create a new branch with these settings
      return { ttl: "7d" };
    }
    // Existing branch: no changes
    return {};
  },
});
