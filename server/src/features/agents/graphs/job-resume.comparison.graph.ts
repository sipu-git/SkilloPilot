import { END, START, StateGraph } from "@langchain/langgraph";
import { JobResumeMatchState } from "../states/job-resume-match.state.js";
import { analyzeJobDescriptionNode } from "../nodes/analyze-job-desc.js";
import { loadResumeEvidenceNode } from "../nodes/load-resume-evidence.js";
import { compareRequirementsNode } from "../nodes/compare-requirement.js";
import { readCareerProfileNode } from "../nodes/read-career-profile.node.js";

export const jobResumeMatchGraph = new StateGraph(JobResumeMatchState)
    .addNode("read_career_profile", readCareerProfileNode)
    .addNode("analyze_job_description", analyzeJobDescriptionNode)
    .addNode("load_resume_evidence", loadResumeEvidenceNode)
    .addNode("compare_requirements", compareRequirementsNode)
    .addEdge(START, "read_career_profile")
    .addEdge("read_career_profile", "analyze_job_description")
    .addEdge("analyze_job_description", "load_resume_evidence")
    .addEdge("load_resume_evidence", "compare_requirements")
    .addEdge("compare_requirements", END)
    .compile();
