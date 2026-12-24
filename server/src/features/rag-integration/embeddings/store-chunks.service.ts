import { randomUUID } from "node:crypto";
import { prisma } from "../../../core/db/prisma.js";
import type { IngestedResumeChunk } from "../load-chunking/pdf-ingestion.service.js";
import { env } from "../../../core/config/env.js";

const embedding_dimensions = env.EMBEDDING_DIMENSION;

interface SaveChunksInput {
    resumeId: string;
    userId: string;
    chunks: IngestedResumeChunk[];
    vectors: number[][];
}

export async function saveResumeChunksWithEmbeddings({ resumeId, userId, chunks, vectors }: SaveChunksInput): Promise<void> {
    if (chunks.length !== vectors.length) {
        throw new Error("Chunk count does not match embedding count.");
    }

    if (vectors.some((vector) => vector.length !== embedding_dimensions)) {
        throw new Error(`Every vector must have ${embedding_dimensions} dimensions.`);
    }

    await prisma.$transaction(async (tx) => {
        const ownedResume = await tx.resume.findFirst({
            where: { id: resumeId, userId },
            select: { id: true },
        });

        if (!ownedResume) {
            throw new Error("Resume not found for this user.");
        }

        await tx.resumeChunk.deleteMany({ where: { resumeId } });

        for (let i = 0; i < chunks.length; i += 1) {
            const chunk = chunks[i];
            const vector = vectors[i];

            if (!chunk || !vector) {
                throw new Error(`Missing chunk or vector at index ${i}.`);
            }

            const vectorLiteral = `[${vector.join(",")}]`;

            await tx.$executeRaw`INSERT INTO "resume_chunks"("id", "resume_id", "chunk_index", "page_number", "content", "embedding", "created_at")
        VALUES(${randomUUID()}::uuid,${resumeId}::uuid,${chunk.chunkIndex},
        ${chunk.pageNumber},${chunk.content},${vectorLiteral}::vector(1536),
           NOW())
      `;
        }
    });
}