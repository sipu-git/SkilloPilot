import { z } from "zod";
import { JobResumeMatchState, RequirementCategory } from "../states/job-resume-match.state.js";
import { chatModel } from "../../rag-integration/generations/chat-model.service.js";
import { EvidenceItem, JobAnalysis } from "../../job-analysis/job-analysis.schema.js";


type JobRequirement = {
  id: string;
  category: RequirementCategory;
  value: string;
  evidence: string;
};

const comparisonOutputSchema = z.object({
  matches: z.array(
    z.object({
      requirementId: z.string(),
      status: z.enum([
        "supported",
        "partially_supported",
        "not_found_in_resume_text",
      ]),
      resumeEvidence: z.array(
        z.object({
          chunkIndex: z.number().int().nonnegative(),
          quote: z.string(),
        }),
      ),
    }),
  ),
});

type ComparisonOutput = z.infer<typeof comparisonOutputSchema>;

export const comparisonModel =chatModel.withStructuredOutput<ComparisonOutput>(comparisonOutputSchema);

export function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, " ").toLowerCase();
}

export function buildRequirements(analysis: JobAnalysis): JobRequirement[] {
  const requirements: JobRequirement[] = [];

  const addItems = (prefix: string,category: RequirementCategory,items: EvidenceItem[]) => {
    items.forEach((item, index) => {
      requirements.push({
        id: `${prefix}-${index + 1}`,
        category,
        value: item.value,
        evidence: item.evidence,
      });
    });
  };

  addItems("required-skill", "required_skill", analysis.requiredSkills);
  addItems("preferred-skill", "preferred_skill", analysis.preferredSkills);
  addItems("responsibility", "responsibility", analysis.responsibilities);
  addItems("experience","experience",  analysis.experienceRequirements);
  addItems("education", "education", analysis.educationRequirements);

  return requirements;
}
