import { Annotation } from "@langchain/langgraph";
import { RetrievedResumeChunk } from "../../rag-integration/retrieval/resume-retrieval.service.js";

export const CareerAssistantState = Annotation.Root({
    resumeId: Annotation<string>,
    userId: Annotation<string>,
    question: Annotation<string>,

    chunks: Annotation<RetrievedResumeChunk[]>({
        reducer: (_current, update) => update,
        default: () => [],
    }),

    answer: Annotation<string>({
        reducer: (_current, update) => update,
        default: () => "",
    }),

    sources: Annotation<Array<{ chunkIndex: number; pageNumber: number | null; similarity: number; }>>({
        reducer: (_current, update) => update,
        default: () => [],
    }),

    hasRelevantEvidence: Annotation<boolean>({
        reducer: (_current, update) => update,
        default: () => false,
    }),
});