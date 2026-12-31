/*
  Warnings:

  - A unique constraint covering the columns `[audio_object_key]` on the table `mock_interview_turns` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "MockInterviewMode" AS ENUM ('TEXT', 'VOICE');

-- CreateEnum
CREATE TYPE "MockInterviewVoiceStatus" AS ENUM ('NOT_REQUIRED', 'UPLOAD_PENDING', 'TRANSCRIBING', 'TRANSCRIBED', 'EVALUATING', 'COMPLETED', 'FAILED');

-- AlterTable
ALTER TABLE "mock_interview_sessions" ADD COLUMN     "communication_report" JSONB,
ADD COLUMN     "communication_score" INTEGER,
ADD COLUMN     "mode" "MockInterviewMode" NOT NULL DEFAULT 'TEXT';

-- AlterTable
ALTER TABLE "mock_interview_turns" ADD COLUMN     "audio_content_type" VARCHAR(100),
ADD COLUMN     "audio_duration_ms" INTEGER,
ADD COLUMN     "audio_object_key" VARCHAR(512),
ADD COLUMN     "audio_size_bytes" INTEGER,
ADD COLUMN     "communication_feedback" TEXT,
ADD COLUMN     "communication_rubric" JSONB,
ADD COLUMN     "communication_score" INTEGER,
ADD COLUMN     "filler_word_count" INTEGER,
ADD COLUMN     "long_pause_count" INTEGER,
ADD COLUMN     "pause_count" INTEGER,
ADD COLUMN     "raw_transcript" TEXT,
ADD COLUMN     "transcription_error" VARCHAR(300),
ADD COLUMN     "voice_status" "MockInterviewVoiceStatus" NOT NULL DEFAULT 'NOT_REQUIRED',
ADD COLUMN     "words_per_minute" INTEGER;

-- CreateIndex
CREATE UNIQUE INDEX "mock_interview_turns_audio_object_key_key" ON "mock_interview_turns"("audio_object_key");
