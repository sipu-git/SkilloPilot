import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { env } from "../config/env.js";

const modelName = env.GEMINI_CHAT_MODEL;
const llmApiKey = env.GOOGLE_API_KEY;
if (!llmApiKey) {
    throw new Error("GOOGLE_API_KEY is missing.");
}

if (!modelName) {
    throw new Error("GEMINI_CHAT_MODEL is missing.");
}

export const geminiModel = new ChatGoogleGenerativeAI({
    model: modelName,
    apiKey: llmApiKey,
    temperature: 0,
    maxRetries: 2,
    thinkingConfig: {
        thinkingLevel: "LOW",
    }
});