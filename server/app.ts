import cors from "cors";
import express from "express";
import helmet from "helmet";
import { env } from "./src/core/config/env.js";
import { prisma } from "./src/core/db/prisma.js";
import cookieParser from "cookie-parser";

export const app = express();

const allowedOrigins: string[] = [env.WEB_ORIGIN, ...(process.env.PRODUCTION_URL ? [process.env.PRODUCTION_URL] : []),
...(process.env.RENDER_URL ? [process.env.RENDER_URL] : [])];

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));

app.use(cookieParser());
app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok", service: "skillpilot-api" });
});

app.get("/health/database", async (_request, response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    response.status(200).json({ status: "ok", database: "reachable" });
  } catch {
    response.status(503).json({ status: "error", database: "unavailable" });
  }
});
