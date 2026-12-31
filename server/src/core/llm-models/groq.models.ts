import { env } from "../config/env.js";
import { ChatGroq } from "@langchain/groq";

const modelName = env.GROQ_MODEL;
const llmApiKey = env.GROQ_API_KEY;

if (!llmApiKey) {
    throw new Error("GROQ_API_KEY is missing.");
}

if (!modelName) {
    throw new Error("GROQ_CHAT_MODEL is missing.");
}

export const groqModel = new ChatGroq({
    model: modelName,
    apiKey: llmApiKey,
    temperature: 0,
    maxRetries: 2,
    reasoningEffort: "low",
    reasoningFormat: "hidden"
});