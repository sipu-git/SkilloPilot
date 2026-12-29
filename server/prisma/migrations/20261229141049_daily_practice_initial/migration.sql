-- CreateEnum
CREATE TYPE "DailyPracticeStatus" AS ENUM ('PENDING', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "DailyPracticeDifficulty" AS ENUM ('EASY', 'MEDIUM', 'HARD');

-- CreateTable
CREATE TABLE "career_practice_sessions" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "local_date" DATE NOT NULL,
    "status" "DailyPracticeStatus" NOT NULL DEFAULT 'PENDING',
    "topics" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "score" INTEGER,
    "completed_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "career_practice_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_practice_questions" (
    "id" UUID NOT NULL,
    "session_id" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "topic" VARCHAR(120) NOT NULL,
    "difficulty" "DailyPracticeDifficulty" NOT NULL,
    "prompt" TEXT NOT NULL,
    "options" TEXT[],
    "correct_option_index" INTEGER NOT NULL,
    "explanation" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "career_practice_questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "career_practice_answers" (
    "id" UUID NOT NULL,
    "question_id" UUID NOT NULL,
    "selected_option_index" INTEGER NOT NULL,
    "is_correct" BOOLEAN NOT NULL,
    "answered_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "career_practice_answers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "career_practice_sessions_user_id_local_date_status_idx" ON "career_practice_sessions"("user_id", "local_date", "status");

-- CreateIndex
CREATE UNIQUE INDEX "career_practice_sessions_user_id_local_date_key" ON "career_practice_sessions"("user_id", "local_date");

-- CreateIndex
CREATE INDEX "career_practice_questions_session_id_topic_idx" ON "career_practice_questions"("session_id", "topic");

-- CreateIndex
CREATE UNIQUE INDEX "career_practice_questions_session_id_position_key" ON "career_practice_questions"("session_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "career_practice_answers_question_id_key" ON "career_practice_answers"("question_id");

-- AddForeignKey
ALTER TABLE "career_practice_sessions" ADD CONSTRAINT "career_practice_sessions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth_users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_practice_questions" ADD CONSTRAINT "career_practice_questions_session_id_fkey" FOREIGN KEY ("session_id") REFERENCES "career_practice_sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "career_practice_answers" ADD CONSTRAINT "career_practice_answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "career_practice_questions"("id") ON DELETE CASCADE ON UPDATE CASCADE;
