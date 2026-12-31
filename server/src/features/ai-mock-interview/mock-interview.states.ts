import { Annotation } from "@langchain/langgraph";
import { CareerProfileContext } from "../agents/career-context.service.js";
import { RetrievedResumeChunk } from "../rag-integration/retrieval/resume-retrieval.service.js";
import { JobAnalysis } from "../job-analysis/job-analysis.schema.js";
import { CommunicationEvaluation, InterviewEvaluation, InterviewQuestionDraft } from "./mock-interview.schema.js";
import { SpeechMetrics } from "./voice-transcription.service.js";

export const InterviewState = Annotation.Root({
    userId: Annotation<string>(),
    resumeId: Annotation<string>(),
    jobDescription: Annotation<string>(),
    questionCount: Annotation<number>(),

    careerProfile: Annotation<CareerProfileContext | null>({
        reducer: (_current, update) => update,
        default: () => null,
    }),
    resumeEvidence: Annotation<RetrievedResumeChunk[]>({
        reducer: (_current, update) => update,
        default: () => [],
    }),
    jobAnalysis: Annotation<JobAnalysis | null>({
        reducer: (_current, update) => update,
        default: () => null,
    }),
    targetRole: Annotation<string>({
        reducer: (_current, update) => update,
        default: () => "",
    }),
    questions: Annotation<InterviewQuestionDraft[]>({
        reducer: (_current, update) => update,
        default: () => [],
    }),

    currentQuestion: Annotation<string>({
        reducer: (_current, update) => update,
        default: () => "",
    }),
    currentTopic: Annotation<string>({
        reducer: (_current, update) => update,
        default: () => "",
    }),
    candidateAnswer: Annotation<string>({
        reducer: (_current, update) => update,
        default: () => "",
    }),
    evaluation: Annotation<InterviewEvaluation | null>({
        reducer: (_current, update) => update,
        default: () => null,
    }),
    mode: Annotation<"TEXT" | "VOICE">({
        reducer: (_current, update) => update,
        default: () => "TEXT",
    }),
    rawTranscript: Annotation<string>({
        reducer: (_current, update) => update,
        default: () => "",
    }),
    speechMetrics: Annotation<SpeechMetrics | null>({
        reducer: (_current, update) => update,
        default: () => null,
    }),
    communicationEvaluation: Annotation<CommunicationEvaluation | null>({
        reducer: (_current, update) => update,
        default: () => null,
    }),
});