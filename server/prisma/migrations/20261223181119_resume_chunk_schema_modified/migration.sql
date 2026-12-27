-- The vector type must exist before Prisma adds the embedding column.
CREATE EXTENSION IF NOT EXISTS vector;

-- AlterTable
ALTER TABLE "resume_chunks" ADD COLUMN     "embedding" vector(1536);
