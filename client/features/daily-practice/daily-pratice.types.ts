export interface DailyPracticeQuestion {
    id: string;
    position: number;
    topic: string;
    difficulty: "EASY" | "MEDIUM" | "HARD";
    prompt: string;
    options: string[];
}

export interface DailyPracticeSession {
    id: string;
    localDate: string;
    status: "PENDING" | "READY" | "FAILED";
    topics: string[];
    score: number | null;
    completedAt: string | null;
    questions: DailyPracticeQuestion[];
}

export interface StartDailyPracticeData {
    startDailyPractice: DailyPracticeSession;
}

export interface StartDailyPracticeVariables {
    timezone: string;
}

export interface SubmitDailyPracticeData {
    submitDailyPractice: {
        sessionId: string;
        score: number;
        correctCount: number;
        questionCount: number;
        completedAt: string;
        answers: Array<{
            questionId: string;
            selectedOptionIndex: number;
            correctOptionIndex: number;
            isCorrect: boolean;
            explanation: string;
            topic: string;
        }>;
    };
}

export interface SubmitDailyPracticeVariables {
    sessionId: string;
    answers: Array<{ questionId: string; selectedOptionIndex: number }>;
}
