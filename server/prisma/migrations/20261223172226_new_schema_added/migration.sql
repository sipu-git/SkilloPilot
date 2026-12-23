-- CreateEnum
CREATE TYPE "ResumeStatus" AS ENUM ('UPLOAD_PENDING', 'PROCESSING', 'READY', 'FAILED');

-- CreateTable
CREATE TABLE "resume_chunks" (
    "id" UUID NOT NULL,
    "resume_id" UUID NOT NULL,
    "chunk_index" INTEGER NOT NULL,
    "page_number" INTEGER,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resume_chunks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resumes" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "object_key" VARCHAR(512) NOT NULL,
    "original_name" VARCHAR(255) NOT NULL,
    "content_type" VARCHAR(100) NOT NULL DEFAULT 'application/pdf',
    "file_size_bytes" INTEGER NOT NULL,
    "status" "ResumeStatus" NOT NULL DEFAULT 'UPLOAD_PENDING',
    "extracted_text" TEXT,
    "processing_error" VARCHAR(200),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "resumes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "resume_chunks_resume_id_page_number_idx" ON "resume_chunks"("resume_id", "page_number");

-- CreateIndex
CREATE UNIQUE INDEX "resume_chunks_resume_id_chunk_index_key" ON "resume_chunks"("resume_id", "chunk_index");

-- CreateIndex
CREATE UNIQUE INDEX "resumes_object_key_key" ON "resumes"("object_key");

-- CreateIndex
CREATE INDEX "resumes_user_id_created_at_idx" ON "resumes"("user_id", "created_at");

-- AddForeignKey
ALTER TABLE "resume_chunks" ADD CONSTRAINT "resume_chunks_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resumes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resumes" ADD CONSTRAINT "resumes_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
