import { searchResumeChunks } from "../../rag-integration/retrieval/resume-retrieval.service.js";
import { CareerAssistantState } from "../states/embed-chunks.state.js";

const minimumSimilarity = Number(process.env.RAG_MIN_SIMILARITY ?? "0.60");

export const retrieveChunks = async (state: typeof CareerAssistantState.State) => {
    const question = state.question.trim();

    if (!question) {
        throw new Error("Question cannot be empty.");
    }

    const retrieved = await searchResumeChunks({
        resumeId: state.resumeId,
        userId: state.userId,
        query: question,
        limit: 2,
    });

    const relevantChunks = retrieved.filter((chunk) => chunk.similarity >= minimumSimilarity);

    return {
        chunks: relevantChunks,
        hasRelevantEvidence: relevantChunks.length > 0,
    };
};