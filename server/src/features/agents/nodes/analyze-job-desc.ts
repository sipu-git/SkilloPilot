import { analyzeJobDescription } from "../../job-analysis/analysis.service.js";
import { JobResumeMatchState } from "../states/job-resume-match.state.js";

export async function analyzeJobDescriptionNode(
  state: typeof JobResumeMatchState.State,
) {
  const startedAt = performance.now();
  const jobAnalysis = await analyzeJobDescription(state.jobDescription);

  console.info("ai_latency", {
    stage: "job_resume_graph_job_analysis",
    durationMs: Math.round(performance.now() - startedAt),
    requiredSkillCount: jobAnalysis.requiredSkills.length,
    preferredSkillCount: jobAnalysis.preferredSkills.length,
    responsibilityCount: jobAnalysis.responsibilities.length,
  });

  return { jobAnalysis };
}
