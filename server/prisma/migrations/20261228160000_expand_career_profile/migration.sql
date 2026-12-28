ALTER TABLE "career_profiles"
  ADD COLUMN "headline" VARCHAR(180),
  ADD COLUMN "professional_summary" TEXT,
  ADD COLUMN "current_title" VARCHAR(160),
  ADD COLUMN "industry" VARCHAR(120),
  ADD COLUMN "preferred_work_modes" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "employment_types" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN "linkedin_url" VARCHAR(512),
  ADD COLUMN "github_url" VARCHAR(512),
  ADD COLUMN "portfolio_url" VARCHAR(512);

CREATE TABLE "career_experiences" (
  "id" UUID NOT NULL,
  "career_profile_id" UUID NOT NULL,
  "company_name" VARCHAR(160) NOT NULL,
  "job_title" VARCHAR(160) NOT NULL,
  "location" VARCHAR(120),
  "employment_type" VARCHAR(40),
  "start_date" DATE,
  "end_date" DATE,
  "is_current" BOOLEAN NOT NULL DEFAULT false,
  "description" TEXT,
  "achievements" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "career_experiences_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "career_education" (
  "id" UUID NOT NULL,
  "career_profile_id" UUID NOT NULL,
  "institution" VARCHAR(180) NOT NULL,
  "degree" VARCHAR(160),
  "field_of_study" VARCHAR(160),
  "start_date" DATE,
  "end_date" DATE,
  "grade" VARCHAR(80),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "career_education_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "career_experiences_career_profile_id_start_date_idx" ON "career_experiences"("career_profile_id", "start_date");
CREATE INDEX "career_education_career_profile_id_end_date_idx" ON "career_education"("career_profile_id", "end_date");

ALTER TABLE "career_experiences"
  ADD CONSTRAINT "career_experiences_career_profile_id_fkey"
  FOREIGN KEY ("career_profile_id") REFERENCES "career_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "career_education"
  ADD CONSTRAINT "career_education_career_profile_id_fkey"
  FOREIGN KEY ("career_profile_id") REFERENCES "career_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
