import { z } from "zod";

export const generatedQuestionSchema = z.object({
    topic: z.string().trim().min(1).max(120),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
    prompt: z.string().trim().min(10).max(1_200),
    options: z.array(z.string().trim().min(1).max(400)).length(4),
    correctOptionIndex: z.number().int().min(0).max(3),
    explanation: z.string().trim().min(10).max(1_200),
});

export const dailyPracticeOutputSchema = z.object({
    questions: z.array(generatedQuestionSchema).length(5),
});

export type GeneratedPracticeQuestion = z.infer<typeof generatedQuestionSchema>;

export type DailyPracticeOutput = z.infer<typeof dailyPracticeOutputSchema>;