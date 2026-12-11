import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  MIGRATION_DATABASE_URL: z.string().min(1).optional(),
  APP_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  APP_URL: z.string().url().default('http://localhost:3000'),
  AUTH_SECRET: z.string().min(32),
  PRIVATE_STORAGE_ROOT: z.string().default('.storage/documents'),
  ALLOW_PREVIEW_DEMO_MFA_BYPASS: z.enum(['true','false']).default('false')
});

export type AppEnv = z.infer<typeof envSchema>;

export function getEnv(): AppEnv {
  return envSchema.parse({
    DATABASE_URL: process.env.DATABASE_URL,
    MIGRATION_DATABASE_URL: process.env.MIGRATION_DATABASE_URL,
    APP_ENV: process.env.APP_ENV ?? 'development',
    APP_URL: process.env.APP_URL ?? 'http://localhost:3000',
    AUTH_SECRET: process.env.AUTH_SECRET,
    PRIVATE_STORAGE_ROOT: process.env.PRIVATE_STORAGE_ROOT ?? '.storage/documents',
    ALLOW_PREVIEW_DEMO_MFA_BYPASS: process.env.ALLOW_PREVIEW_DEMO_MFA_BYPASS ?? 'false'
  });
}
