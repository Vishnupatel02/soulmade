import { z } from "zod";

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z.string().url().optional(),
  SUPABASE_DATABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SITE_URL: z
    .string()
    .url()
    .default("http://localhost:3000"),
  AUTH_SECRET: z.string().min(32).optional(),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  SUPABASE_STORAGE_BUCKET: z.string().min(1).default("product-images"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().email().optional(),
  ORDER_NOTIFICATION_EMAIL: z.string().email().optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().min(1).optional(),
  WHATSAPP_PHONE_NUMBER_ID: z.string().min(1).optional(),
  WHATSAPP_OWNER_TO: z.string().min(1).optional(),
  WHATSAPP_TEMPLATE_NAME: z.string().min(1).optional(),
  WHATSAPP_TEMPLATE_LANG: z.string().min(1).default("en_US"),
  RAZORPAY_KEY_ID: z.string().min(1).optional(),
  RAZORPAY_KEY_SECRET: z.string().min(1).optional(),
  RAZORPAY_WEBHOOK_SECRET: z.string().min(1).optional(),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedEnv: ServerEnv | null = null;

/**
 * Validates and returns server-side environment variables.
 * Never call this in client components.
 */
export function getEnv(): ServerEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment configuration: ${issues}`);
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}

export function hasDatabaseUrl(): boolean {
  return Boolean(process.env.SUPABASE_DATABASE_URL || process.env.DATABASE_URL);
}

/**
 * Resolves the active PostgreSQL URL cleanly.
 * Prefers the verified Mumbai Supabase PostgreSQL URL (`SUPABASE_DATABASE_URL`)
 * when configured; otherwise reads `DATABASE_URL`.
 */
export function getConfiguredDatabaseUrl(): string | null {
  const env = getEnv();
  return env.SUPABASE_DATABASE_URL || env.DATABASE_URL || null;
}

/**
 * Returns non-secret database provider label for health checks.
 */
export function getDatabaseProviderLabel(): "supabase" | "neon" | "postgres" | "none" {
  const url = getConfiguredDatabaseUrl();
  if (!url) return "none";
  if (url.includes("pooler.supabase.com") || url.includes(".supabase.co")) {
    return "supabase";
  }
  if (url.includes(".neon.tech")) return "neon";
  return "postgres";
}

/**
 * Returns the configured database URL or throws an explicit error when DB access is required.
 */
export function requireDatabaseUrl(): string {
  const url = getConfiguredDatabaseUrl();
  if (!url) {
    throw new Error(
      "Database URL is not configured. Set SUPABASE_DATABASE_URL or DATABASE_URL in environment variables."
    );
  }
  return url;
}
