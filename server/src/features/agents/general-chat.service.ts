import { chatModel } from "../rag-integration/generations/chat-model.service.js";

export async function answerGeneralQuestion(question: string): Promise<string> {
  const generationStart = performance.now();
  const response = await chatModel.invoke([
    [
      "system",
      "You are SkillPilot, a helpful career and general-purpose assistant. Answer the user's question directly and concisely. Do not claim to know personal resume details unless they were provided in the current conversation.",
    ],
    ["human", question.trim()],
  ]);
  console.info("ai_latency", {
    stage: "general_answer_generation",
    durationMs: Math.round(performance.now() - generationStart),
  });

  if (typeof response.content !== "string") {
    throw new Error("Gemini returned a non-text response.");
  }
  return response.content.trim();
}
