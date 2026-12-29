// Explicit TypeScript types matching the verified SkillPilot backend GraphQL schema.

export interface ResumeSource {
  chunkIndex: number;
  pageNumber: number | null;
  similarity: number | null;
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
  conversationId: string;
  resumeId?: string | null;
  jobDescription: string;
  regenerate?: boolean;
}

export interface CareerConversationSummary {
  id: string;
  title: string;
  resumeId: string | null;
  resumeOriginalName: string | null;
  resumeFileSizeBytes: number | null;
  jobDescription?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MyCareerConversationsData {
  myCareerConversations: CareerConversationSummary[];
}

export interface CareerConversationMessageData {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
}

export interface CareerConversationPageData {
  conversation: CareerConversationSummary;
  messages: CareerConversationMessageData[];
  hasMore: boolean;
  nextCursor: string | null;
}

export interface CareerConversationData {
  careerConversation: CareerConversationPageData;
}

export interface CareerConversationVariables {
  id: string;
  beforeMessageId?: string | null;
  limit?: number;
}

export interface CreateCareerConversationData {
  createCareerConversation: CareerConversationSummary;
}

export interface CreateCareerConversationVariables {
  input: {
    resumeId: string | null;
    jobDescription: string | null;
    title: string;
  };
}

export interface SendCareerMessageData {
  sendCareerMessage: {
    conversationId: string;
    answer: string;
    sources: ResumeSource[];
  };
}

export interface SendCareerMessageVariables {
  input: {
    conversationId: string;
    question: string;
    regenerate?: boolean;
    resumeId?: string | null;
  };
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
