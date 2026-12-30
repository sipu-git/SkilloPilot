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
  feedback: string | null;
  score: number | null;
  rubric: MockInterviewRubricItem[] | null;
  createdAt: string;
  answeredAt: string | null;
}

export interface MockInterviewSession {
  id: string;
  resumeId: string | null;
  resumeName: string | null;
  targetRole: string | null;
  jobDescription: string;
  status: "PREPARING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
  questionCount: number;
  overallScore: number | null;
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
  };
}

export interface SubmitMockInterviewAnswerData {
  submitMockInterviewAnswer: {
    sessionId: string;
    status: MockInterviewSession["status"];
    overallScore: number | null;
    answeredTurn: MockInterviewTurn;
    nextTurn: MockInterviewTurn | null;
  };
}

export interface SubmitMockInterviewAnswerVariables {
  input: {
    sessionId: string;
    turnId: string;
    answer: string;
  };
}
