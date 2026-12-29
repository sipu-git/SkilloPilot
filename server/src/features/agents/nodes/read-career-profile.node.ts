import { prisma } from "../../../core/db/prisma.js";
import { readCareerProfileContext } from "../career-context.service.js";
import type { CareerAssistantState } from "../states/embed-chunks.state.js";
import type { JobResumeMatchState } from "../states/job-resume-match.state.js";

type AgentState = typeof CareerAssistantState.State | typeof JobResumeMatchState.State;

/** Loads only the authenticated user's saved career context for the active graph run. */
export async function readCareerProfileNode(state: AgentState) {
  const startedAt = performance.now();
  const careerProfile = await readCareerProfileContext(prisma, state.userId);

  console.info("ai_latency", {
    stage: "career_profile_context_load",
    durationMs: Math.round(performance.now() - startedAt),
    hasProfile: careerProfile !== null,
    skillCount: careerProfile?.skills.length ?? 0,
  });

  return { careerProfile };
}
