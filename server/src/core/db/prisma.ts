import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env.js";
import { PrismaClient } from "../../generated/prisma/client.js";

const ca = readFileSync(resolve(env.RDS_CA_CERT_PATH), "utf8");

// node-postgres replaces its `ssl` config when SSL options are also present
// in the connection URL. Configure TLS here and remove URL SSL options so the
// AWS CA bundle is always used for certificate verification.
const databaseUrl = new URL(env.DATABASE_URL);
for (const parameter of ["sslmode", "sslrootcert", "sslcert", "sslkey"]) {
  databaseUrl.searchParams.delete(parameter);
}

const adapter = new PrismaPg({
  connectionString: databaseUrl.toString(),
  ssl: {
    ca,
    rejectUnauthorized: true,
  },
});

export const prisma = new PrismaClient({ adapter });
