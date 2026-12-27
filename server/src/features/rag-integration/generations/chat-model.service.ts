import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { env } from "../../../core/config/env.js";

const modelName = env.GEMINI_CHAT_MODEL;

if (!env.GOOGLE_API_KEY) {
  throw new Error("GOOGLE_API_KEY is missing.");
}

if (!modelName) {
  throw new Error("GEMINI_CHAT_MODEL is missing.");
}

export const chatModel = new ChatGoogleGenerativeAI({
  model: modelName,
  temperature: 0,
  maxRetries: 2,
  thinkingConfig: {
    thinkingLevel: "LOW",
  }
});