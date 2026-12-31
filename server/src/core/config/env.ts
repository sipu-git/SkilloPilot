import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  RDS_CA_CERT_PATH: z.string().min(1).default("./certs/global-bundle.pem"),
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  SESSION_TTL_SECONDS: z.coerce.number().int().min(900).max(604800).default(86400),
  AWS_REGION: z.string().min(1).default("ap-south-1"),
  AWS_ACCESS_KEY_ID: z.string().min(1, "AWS_ACCESS_KEY_ID is required"),
  AWS_SECRET_ACCESS_KEY: z.string().min(1, "AWS_SECRET_ACCESS_KEY is required"),
  S3_BUCKET_NAME: z.string().min(3, "S3_BUCKET_NAME is required"),
  S3_UPLOAD_URL_TTL_SECONDS: z.coerce.number().int().min(60).max(600).default(300),
  MAX_RESUME_SIZE_BYTES: z.coerce.number().int().positive().default(10 * 1024 * 1024),
  GOOGLE_API_KEY: z.string().min(1, "GOOGLE_API_KEY is required"),
  EMBEDDING_DIMENSION: z.coerce.number().int().positive().default(1536),
  GEMINI_CHAT_MODEL: z.string().min(1, "GEMINI_CHAT_MODEL is required"),
  ADZUNA_APP_ID: z.string().min(1, "ADZUNA_APP_ID is required"),
  ADZUNA_APP_KEY: z.string().min(1, "ADZUNA_APP_KEY is required"),
  ADZUNA_COUNTRY: z.string().regex(/^[a-z]{2}$/, "ADZUNA_COUNTRY must be a two-letter lowercase country code").default("in"),
  NVIDIA_API_KEY: z.string().min(1, "NVIDIA_API_KEY is required"),
  GROQ_API_KEY: z.string().min(1, "GROQ_API_KEY is required"),
  NVIDIA_MODEL: z.string().min(1).default("deepseek-ai/deepseek-v4-flash"),
  GROQ_MODEL: z.string().min(1).default("openai/gpt-oss-120b"),
});

export const env = envSchema.parse(process.env);
