import { embedQueryText } from "../embeddings/genai-embedding.service.js";
import { prisma } from "../../../core/db/prisma.js";

export interface RetrievedResumeChunk {
  id: string;
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
  similarity: number | null;
}

interface SearchResumeChunksInput {
  resumeId: string;
  userId: string;
  query: string;
  limit?: number;
}

interface LoadResumeChunksInput {
  resumeId: string;
  userId: string;
  limit?: number;
}

/** Loads the full resume in document order for broad review requests. */
export async function loadResumeChunks({
  resumeId,
  userId,
  limit = 20,
}: LoadResumeChunksInput): Promise<RetrievedResumeChunk[]> {
  if (!Number.isInteger(limit) || limit < 1 || limit > 20) {
    throw new Error("Resume review chunk limit must be between 1 and 20.");
  }

  const chunks = await prisma.resumeChunk.findMany({
    where: {
      resumeId,
      resume: { is: { userId } },
    },
    orderBy: { chunkIndex: "asc" },
    take: limit,
    select: {
      id: true,
      chunkIndex: true,
      pageNumber: true,
      content: true,
    },
  });

  return chunks.map((chunk) => ({ ...chunk, similarity: null }));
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
