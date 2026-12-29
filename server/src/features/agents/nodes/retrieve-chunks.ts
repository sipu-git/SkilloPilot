import {
    loadResumeChunks,
    searchResumeChunks,
} from "../../rag-integration/retrieval/resume-retrieval.service.js";
import { CareerAssistantState } from "../states/embed-chunks.state.js";

const minimumSimilarity = Number(process.env.RAG_MIN_SIMILARITY ?? "0.60");

export const retrieveChunks = async (state: typeof CareerAssistantState.State) => {
    const question = state.question.trim();

    if (!question) {
        throw new Error("Question cannot be empty.");
    }

    if (!state.resumeId) {
        return { chunks: [], hasRelevantEvidence: false };
    }

    const fullResumeReview =
        /\b(analy[sz]e|review|enhance|improve|optimi[sz]e|summari[sz]e|audit|critique|assess|feedback)\b/i.test(question);

    if (fullResumeReview) {
        const chunks = await loadResumeChunks({
            resumeId: state.resumeId,
            userId: state.userId,
        });

        return {
            chunks,
            hasRelevantEvidence: chunks.length > 0,
        };
    }

    const recentContext = state.conversationHistory
        .slice(-6)
        .map((turn) => `${turn.role}: ${turn.content}`)
        .join("\n");

    const boundedQuestion = question.length <= 1_800
        ? question
        : `${question.slice(0, 1_300)}\n\n${question.slice(-500)}`;
    const retrievalQuery = [
        boundedQuestion,
        recentContext,
        state.jobDescription ? `Job description:\n${state.jobDescription}` : "",
    ].filter(Boolean).join("\n\n");

    const retrieved = await searchResumeChunks({
        resumeId: state.resumeId,
        userId: state.userId,
        query: retrievalQuery,
        limit: 3,
    });

    const relevantChunks = retrieved.filter(
        (chunk) => chunk.similarity !== null && chunk.similarity >= minimumSimilarity,
    );

    return {
        chunks: relevantChunks,
        hasRelevantEvidence: relevantChunks.length > 0,
    };
};
