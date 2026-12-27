import { END, START, StateGraph } from "@langchain/langgraph";
import { CareerAssistantState } from "../states/embed-chunks.state.js";
import { retrieveChunks } from "../nodes/retrieve-chunks.js";
import { generateAnswer } from "../nodes/answer-generation.js";

export const careerAssistantGraph = new StateGraph(CareerAssistantState)
    .addNode("retrieve", retrieveChunks)
    .addNode("generate_answer", generateAnswer)
    .addEdge(START, "retrieve")
    .addEdge("retrieve", "generate_answer")
    .addEdge("generate_answer", END)
    .compile();
