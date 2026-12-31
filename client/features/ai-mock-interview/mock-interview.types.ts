export type MockInterviewMode = "TEXT" | "VOICE";
export type MockInterviewStatus = "PREPARING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
export type MockInterviewVoiceStatus =
  | "NOT_REQUIRED"
  | "UPLOAD_PENDING"
  | "TRANSCRIBING"
  | "TRANSCRIBED"
  | "EVALUATING"
  | "COMPLETED"
  | "FAILED";

export interface MockInterviewRubricItem {
  criterion: string;
  score: number;
  feedback: string;
}

export interface MockInterviewTurn {
  id: string;
  position: number;
  topic: string;
  difficulty: "EASY" | "MEDIUM" | "HARD";
  question: string;
  isFollowUp: boolean;
  candidateAnswer: string | null;
  rawTranscript: string | null;
  voiceStatus: MockInterviewVoiceStatus;
  audioContentType: string | null;
  audioSizeBytes: number | null;
  audioDurationMs: number | null;
  transcriptionError: string | null;
  wordsPerMinute: number | null;
  fillerWordCount: number | null;
  pauseCount: number | null;
  longPauseCount: number | null;
  feedback: string | null;
  score: number | null;
  rubric: MockInterviewRubricItem[] | null;
  communicationScore: number | null;
  communicationFeedback: string | null;
  communicationRubric: MockInterviewRubricItem[] | null;
  createdAt: string;
  answeredAt: string | null;
}

export interface MockInterviewSession {
  id: string;
  resumeId: string | null;
  resumeName: string | null;
  targetRole: string | null;
  jobDescription: string;
  mode: MockInterviewMode;
  status: MockInterviewStatus;
  questionCount: number;
  overallScore: number | null;
  communicationScore: number | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  turns: MockInterviewTurn[];
}

export interface MyMockInterviewSessionsData {
  myMockInterviewSessions: MockInterviewSession[];
}

export interface MyMockInterviewSessionsVariables {
  limit?: number;
}

export interface StartMockInterviewData {
  startMockInterview: MockInterviewSession;
}

export interface StartMockInterviewVariables {
  input: {
    resumeId?: string | null;
    jobDescription: string;
    questionCount: number;
    mode: MockInterviewMode;
  };
}

export interface MockInterviewAnswerResult {
  sessionId: string;
  status: MockInterviewStatus;
  overallScore: number | null;
  communicationScore: number | null;
  answeredTurn: MockInterviewTurn;
  nextTurn: MockInterviewTurn | null;
}

export interface SubmitMockInterviewAnswerData {
  submitMockInterviewAnswer: MockInterviewAnswerResult;
}

export interface SubmitMockInterviewAnswerVariables {
  input: {
    sessionId: string;
    turnId: string;
    answer: string;
  };
}

export interface CreateMockInterviewAudioUploadData {
  createMockInterviewAudioUpload: {
    sessionId: string;
    turnId: string;
    uploadUrl: string;
    fields: Array<{ name: string; value: string }>;
    voiceStatus: MockInterviewVoiceStatus;
  };
}

export interface CreateMockInterviewAudioUploadVariables {
  input: {
    sessionId: string;
    turnId: string;
    contentType: string;
    fileSizeBytes: number;
    audioDurationMs: number;
  };
}

export interface CompleteMockInterviewAudioUploadData {
  completeMockInterviewAudioUpload: MockInterviewTurn;
}

export interface CompleteMockInterviewAudioUploadVariables {
  input: { sessionId: string; turnId: string };
}

export interface SubmitMockInterviewVoiceAnswerData {
  submitMockInterviewVoiceAnswer: MockInterviewAnswerResult;
}

export interface SubmitMockInterviewVoiceAnswerVariables {
  input: {
    sessionId: string;
    turnId: string;
    editedTranscript: string;
  };
}
