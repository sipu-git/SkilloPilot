import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { prisma } from "../src/core/db/prisma.js";

const userId = process.argv[2];
const filePath = process.argv[3];

if (!userId || !filePath) {
  throw new Error("Pass a user UUID and PDF path.");
}

const fileBytes = await readFile(resolve(filePath));
const originalName = basename(filePath);

try {
  const resume = await prisma.resume.create({
    data: {
      userId,
      objectKey: `local-test/${userId}/${randomUUID()}/${originalName}`,
      originalName,
      contentType: "application/pdf",
      fileSizeBytes: fileBytes.byteLength,
      status: "PROCESSING",
    },
    select: { id: true, userId: true },
  });

  console.log(`resumeId=${resume.id}`);
  console.log(`userId=${resume.userId}`);
} finally {
  await prisma.$disconnect();
}