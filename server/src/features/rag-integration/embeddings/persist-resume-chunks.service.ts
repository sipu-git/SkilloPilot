import { prisma } from "../../../core/db/prisma.js";
import type { IngestedResume, IngestedResumeChunk } from "../load-chunking/pdf-ingestion.service.js";

const EMBEDDING_DIMENSIONS = 1536;

interface PersistResumeChunksInput {
  resumeId: string;
  userId: string;
  ingestion: IngestedResume;
  vectors: number[][];
}

export async function persistResumeChunks({resumeId,userId,ingestion,vectors,
}: PersistResumeChunksInput): Promise<void> {
  const chunks: IngestedResumeChunk[] = ingestion.chunks;

  if (chunks.length !== vectors.length) {
    throw new Error("Chunk count does not match embedding count.");
  }

  if (vectors.some((vector) =>
        vector.length !== EMBEDDING_DIMENSIONS ||
        vector.some((value) => !Number.isFinite(value)),
    )
  ) {
    throw new Error(`Every embedding must contain ${EMBEDDING_DIMENSIONS} finite values.`);
  }

  await prisma.$transaction(async (tx) => {
    const ownedResume = await tx.resume.findFirst({
      where: { id: resumeId, userId },
      select: { id: true },
    });

    if (!ownedResume) {
      throw new Error("Resume not found for this user.");
    }

    // Reprocessing replaces old chunks and embeddings atomically.
    await tx.resumeChunk.deleteMany({ where: { resumeId } });

    for (let index = 0; index < chunks.length; index += 1) {
      const chunk = chunks[index];
      const vector = vectors[index];

      if (!chunk || !vector) {
        throw new Error(`Missing chunk or embedding at index ${index}.`);
      }

      // Prisma ORM creates the row and its ordinary fields.
      const createdChunk = await tx.resumeChunk.create({
        data: {
          resumeId,
          chunkIndex: chunk.chunkIndex,
          pageNumber: chunk.pageNumber,
          content: chunk.content,
        },
        select: { id: true },
      });

      const vectorLiteral = `[${vector.join(",")}]`;
      const updatedRows = await tx.$executeRaw`UPDATE "resume_chunks"
        SET "embedding" = ${vectorLiteral}::vector(1536)
        WHERE "id" = ${createdChunk.id}::uuid
          AND "resume_id" = ${resumeId}::uuid
      `;

      if (updatedRows !== 1) {
        throw new Error(`Could not store embedding for chunk ${chunk.chunkIndex}.`);
      }
    }

    await tx.resume.update({
      where: { id: resumeId },
      data: {
        extractedText: ingestion.extractedText,
        status: "READY",
        processingError: null,
      },
    });
  });
}
