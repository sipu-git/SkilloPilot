// Explicit TypeScript types matching the verified SkillPilot backend GraphQL schema.

export interface ResumeSource {
  chunkIndex: number;
  pageNumber: number | null;
  similarity: number;
}

export interface ResumeAnswer {
  answer: string;
  sources: ResumeSource[];
}

export interface AskResumeQuestionData {
  askResumeQuestion: ResumeAnswer;
}

export interface AskResumeQuestionVariables {
  resumeId: string | null;
  question: string;
}

export interface RequirementResumeEvidence {
  chunkId: string;
  chunkIndex: number;
  pageNumber: number | null;
  quote: string;
}

export type KnownRequirementMatchStatus =
  | "supported"
  | "partially_supported"
  | "not_found_in_resume_text";

export interface RequirementMatch {
  requirementId: string;
  category: string;
  requirement: string;
  jobEvidence: string;
  status: string;
  resumeEvidence: RequirementResumeEvidence[];
}

export interface JobResumeMatchResult {
  comparison: RequirementMatch[];
}

export interface CompareResumeToJobData {
  compareResumeToJob: JobResumeMatchResult;
}

export interface CompareResumeToJobVariables {
  resumeId: string;
  jobDescription: string;
}

export interface CreateResumeUploadInput {
  originalName: string;
  fileSizeBytes: number;
}

export interface ResumeUploadField {
  name: string;
  value: string;
}

export interface CreateResumeUploadData {
  createResumeUpload: {
    resumeId: string;
    uploadUrl: string;
    fields: ResumeUploadField[];
  };
}

export interface CreateResumeUploadVariables {
  input: CreateResumeUploadInput;
}

export interface CompleteResumeUploadData {
  completeResumeUpload: {
    id: string;
    originalName: string;
    fileSizeBytes: number;
    status: string;
  };
}

export interface CompleteResumeUploadVariables {
  resumeId: string;
}
