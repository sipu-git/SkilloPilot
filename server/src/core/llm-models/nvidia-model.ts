import { ChatOpenAI } from "@langchain/openai";
import { env } from "../../core/config/env.js";

export const nvidiaChatModel = new ChatOpenAI({
  model: env.NVIDIA_MODEL,
  apiKey: env.NVIDIA_API_KEY,
  temperature: 0,
  maxRetries: 1,
  streamUsage: false,
  configuration: {
    baseURL: "https://integrate.api.nvidia.com/v1",
  },
});