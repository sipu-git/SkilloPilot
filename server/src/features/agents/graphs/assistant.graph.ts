import { END, START, StateGraph } from "@langchain/langgraph";
import { CareerAssistantState } from "../states/embed-chunks.state.js";
import { retrieveChunks } from "../nodes/retrieve-chunks.js";
import { generateAnswer } from "../nodes/answer-generation.js";
import { readCareerProfileNode } from "../nodes/read-career-profile.node.js";

export const careerAssistantGraph = new StateGraph(CareerAssistantState)
    .addNode("read_career_profile", readCareerProfileNode)
    .addNode("retrieve", retrieveChunks)
    .addNode("generate_answer", generateAnswer)
    .addEdge(START, "read_career_profile")
    .addEdge("read_career_profile", "retrieve")
    .addEdge("retrieve", "generate_answer")
    .addEdge("generate_answer", END)
    .compile();
