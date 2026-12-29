import { Annotation } from "@langchain/langgraph";
import type { RetrievedResumeChunk } from "../../rag-integration/retrieval/resume-retrieval.service.js";
import type { CareerProfileContext } from "../career-context.service.js";

export type ConversationTurn = {
    role: "USER" | "ASSISTANT";
    content: string;
};

export const CareerAssistantState = Annotation.Root({
    resumeId: Annotation<string | null>({
        value: (_current, update) => update,
        default: () => null,
    }),
    userId: Annotation<string>,
    question: Annotation<string>,
    jobDescription: Annotation<string | null>({
        value: (_current, update) => update,
        default: () => null,
    }),
    careerProfile: Annotation<CareerProfileContext | null>({
        value: (_current, update) => update,
        default: () => null,
    }),
    conversationHistory: Annotation<ConversationTurn[]>({
        reducer: (_current, update) => update,
        default: () => [],
    }),

    chunks: Annotation<RetrievedResumeChunk[]>({
        reducer: (_current, update) => update,
        default: () => [],
    }),

    answer: Annotation<string>({
        reducer: (_current, update) => update,
        default: () => "",
    }),

    sources: Annotation<Array<{ chunkIndex: number; pageNumber: number | null; similarity: number | null; }>>({
        reducer: (_current, update) => update,
        default: () => [],
    }),

    hasRelevantEvidence: Annotation<boolean>({
        reducer: (_current, update) => update,
        default: () => false,
    }),
});
