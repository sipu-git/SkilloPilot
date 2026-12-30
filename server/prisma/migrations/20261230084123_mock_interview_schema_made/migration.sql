-- CreateEnum
CREATE TYPE "MockInterviewSessionStatus" AS ENUM ('PREPARING', 'IN_PROGRESS', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "MockInterviewDifficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateTable
CREATE TABLE "mock_interview_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "resume_id" UUID,
    "resume_name" VARCHAR(255),
    "target_role" VARCHAR(160),
    "job_description" TEXT NOT NULL,
    "status" "MockInterviewSessionStatus" NOT NULL DEFAULT 'PREPARING',
    "question_count" INTEGER NOT NULL DEFAULT 8,
    "overall_score" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "mock_interview_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mock_interview_turns" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "topic" VARCHAR(120) NOT NULL,
    "difficulty" "MockInterviewDifficulty" NOT NULL,
    "question" TEXT NOT NULL,
    "is_follow_up" BOOLEAN NOT NULL DEFAULT false,
    "candidate_answer" TEXT,
    "feedback" TEXT,
    "score" INTEGER,
    "rubric" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "answered_at" TIMESTAMP(3),

    CONSTRAINT "mock_interview_turns_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "mock_interview_sessions_user_id_updated_at_idx" ON "mock_interview_sessions"("user_id", "updated_at");

-- CreateIndex
CREATE INDEX "mock_interview_sessions_user_id_status_idx" ON "mock_interview_sessions"("user_id", "status");

-- CreateIndex
CREATE INDEX "mock_interview_turns_session_id_position_idx" ON "mock_interview_turns"("session_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "mock_interview_turns_session_id_position_key" ON "mock_interview_turns"("session_id", "position");

-- AddForeignKey
ALTER TABLE "mock_interview_sessions" ADD CONSTRAINT "mock_interview_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mock_interview_sessions" ADD CONSTRAINT "mock_interview_sessions_resume_id_fkey" FOREIGN KEY ("resume_id") REFERENCES "resumes"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mock_interview_turns" ADD CONSTRAINT "mock_interview_turns_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "mock_interview_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
