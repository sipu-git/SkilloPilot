import { z } from 'zod';
export const evidenceItemSchema = z.object({
    value: z.string().describe("The skill, requirement, or responsibility."),
    evidence: z.string().describe("An exact short quote copied from the job description that supports this item."),
})

export const jobAnalysisSchema = z.object({
    roleTitle: evidenceItemSchema.nullable(),
    seniority: evidenceItemSchema.nullable(),
    requiredSkills: z.array(evidenceItemSchema),
    preferredSkills: z.array(evidenceItemSchema),
    responsibilities: z.array(evidenceItemSchema),
    experienceRequirements: z.array(evidenceItemSchema),
    educationRequirements: z.array(evidenceItemSchema),
})

export type EvidenceItem = z.infer<typeof evidenceItemSchema>;
export type JobAnalysis = z.infer<typeof jobAnalysisSchema>;