import { Annotation } from "@langchain/langgraph";
import { JobAnalysis } from "../../job-analysis/job-analysis.schema.js";
import type { CareerProfileContext } from "../career-context.service.js";

export type ResumeEvidenceChunk = {
  id: string;
  chunkIndex: number;
  pageNumber: number | null;
  content: string;
};

export type RequirementCategory =
  | "required_skill"
  | "preferred_skill"
  | "responsibility"
  | "experience"
  | "education";

export type RequirementMatchStatus =
  | "supported"
  | "partially_supported"
  | "not_found_in_resume_text";

export type RequirementMatch = {
  requirementId: string;
  category: RequirementCategory;
  requirement: string;
  jobEvidence: string;
  status: RequirementMatchStatus;
  resumeEvidence: Array<{
    chunkId: string;
    chunkIndex: number;
    pageNumber: number | null;
    quote: string;
  }>;
};

export const JobResumeMatchState = Annotation.Root({
  userId: Annotation<string>,
  resumeId: Annotation<string>,

  jobDescription: Annotation<string>,

  careerProfile: Annotation<CareerProfileContext | null>({
    value: (_current, update) => update,
    default: () => null,
  }),

  jobAnalysis: Annotation<JobAnalysis | null>({
    reducer: (_current, update) => update,
    default: () => null,
  }),

  resumeEvidence: Annotation<ResumeEvidenceChunk[]>({
    reducer: (_current, update) => update,
    default: () => [],
  }),

  comparison: Annotation<RequirementMatch[]>({
    reducer: (_current, update) => update,
    default: () => [],
  }),
});
