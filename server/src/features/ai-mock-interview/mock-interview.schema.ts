import z from "zod/v3";

export const questionSchema = z.object({
    topic: z.string().min(2).max(120),
    difficulty: z.enum(["EASY", "MEDIUM", "HARD"]),
    question: z.string().min(10).max(1200),
});

export const interviewPlanSchema = z.object({
    targetRole: z.string().min(2).max(160),
    questions: z.array(questionSchema).min(3).max(12),
});

export const evaluationSchema = z.object({
    score: z.number().int().min(0).max(5),
    feedback: z.string().min(1).max(1800),
    strengths: z.array(z.string().min(1).max(300)).max(4),
    improvements: z.array(z.string().min(1).max(300)).max(4),
    rubric: z.array(
        z.object({
            criterion: z.string().min(1).max(100),
            score: z.number().int().min(0).max(5),
            feedback: z.string().min(1).max(300),
        }),
    ).min(2).max(5),
});

export const communicationEvaluationSchema = z.object({
    overallScore: z.number().int().min(0).max(100),
    fluencyScore: z.number().int().min(0).max(100),
    grammarScore: z.number().int().min(0).max(100),
    vocabularyScore: z.number().int().min(0).max(100),
    clarityScore: z.number().int().min(0).max(100),
    structureScore: z.number().int().min(0).max(100),
    fillerControlScore: z.number().int().min(0).max(100),
    paceScore: z.number().int().min(0).max(100),
    feedback: z.string().min(1).max(1800),
    strengths: z.array(z.string().min(1).max(300)).max(5),
    improvements: z.array(z.string().min(1).max(300)).max(5),
    rubric: z.array(
        z.object({
            criterion: z.string().min(1).max(100),
            score: z.number().int().min(0).max(100),
            feedback: z.string().min(1).max(300),
        }),
    ).min(4).max(7),
});

export type CommunicationEvaluation = z.infer<typeof communicationEvaluationSchema>;
export type InterviewQuestionDraft = z.infer<typeof questionSchema>;
export type InterviewEvaluation = z.infer<typeof evaluationSchema>;

