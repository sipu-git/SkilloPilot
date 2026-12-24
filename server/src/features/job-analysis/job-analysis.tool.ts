import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { analyzeJobDescription } from "./analysis.service.js";

export const analyzeJobDescriptionTool = tool(
  async ({ jobDescription }) => analyzeJobDescription(jobDescription),
  {
    name: "analyze_job_description",
    description:
      "Analyze job description text supplied by the user. Extract the role title, seniority, required and preferred skills, responsibilities, experience requirements, and education requirements. Use this when the user asks to understand or analyze a job description.",
    schema: z.object({
      jobDescription: z.string().trim()
        .min(80, "Job description must contain at least 80 characters.").max(30_000, "Job description must be 30,000 characters or fewer.")
        .describe("The full job description text supplied by the user."),
    }),
  },
);
