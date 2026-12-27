-- CreateEnum
CREATE TYPE "ConversationMessageRole" AS ENUM ('USER', 'ASSISTANT');

-- CreateTable
CREATE TABLE "career_conversations" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "resume_id" UUID,
    "title" VARCHAR(160) NOT NULL DEFAULT 'New conversation',
    "job_description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "career_conversations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_conversation_messages" (
    "id" UUID NOT NULL,
    "conversation_id" UUID NOT NULL,
    "role" "ConversationMessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "career_conversation_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "career_conversations_user_id_updated_at_idx" ON "career_conversations"("user_id", "updated_at");

-- CreateIndex
CREATE INDEX "career_conversation_messages_conversation_id_created_at_idx" ON "career_conversation_messages"("conversation_id", "created_at");

-- AddForeignKey
ALTER TABLE "career_conversations" ADD CONSTRAINT "career_conversations_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_conversations" ADD CONSTRAINT "career_conversations_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resumes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_conversation_messages" ADD CONSTRAINT "career_conversation_messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "career_conversations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
