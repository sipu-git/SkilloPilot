import { END, START, StateGraph } from "@langchain/langgraph";
import { CareerAssistantState } from "./states/embed-chunks.state.js";
import { retrieveChunks } from "./nodes/retrieve-chunks.js";
import { generateAnswer } from "./nodes/answer-generation.js";

const minimumSimilarity = Number(process.env.RAG_MIN_SIMILARITY ?? "0.60");

if (!Number.isFinite(minimumSimilarity) || minimumSimilarity < 0 || minimumSimilarity > 1) {
    throw new Error("RAG_MIN_SIMILARITY must be between 0 and 1.");
}

const abstain = () => ({
    answer: "I couldn't find enough relevant information in this resume to answer that.",
    sources: [],
});

const routeAfterRetrieval = (state: typeof CareerAssistantState.State) => {
    return state.hasRelevantEvidence ? "generate_answer" : "abstain";
};

export const careerAssistantGraph = new StateGraph(CareerAssistantState)
    .addNode("retrieve", retrieveChunks)
    .addNode("generate_answer", generateAnswer)
    .addNode("abstain", abstain)
    .addEdge(START, "retrieve")
    .addConditionalEdges("retrieve", routeAfterRetrieval, [
        "generate_answer",
        "abstain",
    ])
    .addEdge("generate_answer", END)
    .addEdge("abstain", END)
    .compile();