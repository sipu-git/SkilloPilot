import { analyzeJobDescription } from "../../job-analysis/analysis.service.js";
import { JobResumeMatchState } from "../states/job-resume-match.state.js";

export async function analyzeJobDescriptionNode(
  state: typeof JobResumeMatchState.State,
) {
  const jobAnalysis = await analyzeJobDescription(state.jobDescription);

  return { jobAnalysis };
}