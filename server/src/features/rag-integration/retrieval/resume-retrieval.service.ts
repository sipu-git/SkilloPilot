import { embedQueryText } from "../embeddings/genai-embedding.service.js";
import { prisma } from "../../../core/db/prisma.js";

export interface RetrievedResumeChunk {
  id: string;
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
  similarity: number;
}

interface SearchResumeChunksInput {
  resumeId: string;
  userId: string;
  query: string;
  limit?: number;
}

export async function searchResumeChunks({ resumeId, userId, query, limit = 2 }: SearchResumeChunksInput): Promise<RetrievedResumeChunk[]> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 10) {
    throw new Error("Search limit must be between 1 and 10.");
  }
  const embeddingStart = performance.now();
  const queryVector = await embedQueryText(query);
  console.info("ai_latency", {
    stage: "query_embedding",
    durationMs: Math.round(performance.now() - embeddingStart),
  });

  const vectorLiteral = `[${queryVector.join(",")}]`;

  const searchStart = performance.now();
  const chunks = await prisma.$queryRaw<RetrievedResumeChunk[]>`
    SELECT
      rc.id,
      rc.chunk_index AS "chunkIndex",
      rc.page_number AS "pageNumber",
      rc.content,
      1 - (rc.embedding <=> ${vectorLiteral}::vector(1536)) AS similarity
    FROM "resume_chunks" AS rc
    INNER JOIN "resumes" AS r ON r.id = rc.resume_id
    WHERE rc.resume_id = ${resumeId}::uuid
      AND r.user_id = ${userId}::uuid
      AND rc.embedding IS NOT NULL
    ORDER BY rc.embedding <=> ${vectorLiteral}::vector(1536)
    LIMIT ${limit}
  `;

  console.info("ai_latency", {
    stage: "vector_search",
    durationMs: Math.round(performance.now() - searchStart),
    resultCount: chunks.length,
  });

  return chunks;
}
