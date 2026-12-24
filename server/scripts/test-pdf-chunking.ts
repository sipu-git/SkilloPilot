import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadAndChunkResume } from "../src/features/rag-integration/load-chunking/pdf-ingestion.service.js";
import { embedTexts } from "../src/features/rag-integration/embeddings/genai-embedding.service.js";
import { persistResumeChunks } from "../src/features/rag-integration/embeddings/persist-resume-chunks.service.js";
import { prisma } from "../src/core/db/prisma.js";

const filePath = process.argv[2];
const resumeId = process.argv[3];
const userId = process.argv[4];

if (!filePath) {
  throw new Error("Pass a PDF file path as the first argument.");
}

if (Boolean(resumeId) !== Boolean(userId)) {
  throw new Error("To persist vectors, pass both resumeId and userId after the PDF path.");
}

const bytes = await readFile(resolve(filePath));
const pdfBytes = new Uint8Array(bytes.byteLength);
pdfBytes.set(bytes);

const pdf = new Blob([pdfBytes.buffer], { type: "application/pdf" });
const result = await loadAndChunkResume(pdf);

const vectors = await embedTexts(result.chunks.map((chunk) => chunk.content));

if (resumeId && userId) {
  await persistResumeChunks({ resumeId, userId, ingestion: result, vectors });
  console.log(`Saved ${result.chunks.length} chunks and vectors for the resume.`);
} else {
  console.log("Not saved to PostgreSQL. Pass resumeId and userId to persist the vectors.");
}

console.log(`Chunks: ${result.chunks.length}`);
console.log(`Vectors: ${vectors.length}`);
console.log(`Dimensions per vector: ${vectors[0]?.length}`);
console.log(`Pages with text: ${result.pageCount}`);
console.log(`Chunks created: ${result.chunks.length}`);

for (const chunk of result.chunks) {
  console.log(`\n--- Chunk ${chunk.chunkIndex + 1} (page ${chunk.pageNumber ?? "unknown"}, ${chunk.content.length} characters) ---`,);
  const preview = chunk.content.slice(0, 200);
  console.log(preview);
  if (chunk.content.length > preview.length) {
    console.log("[preview truncated]");
  }
}

await prisma.$disconnect();
