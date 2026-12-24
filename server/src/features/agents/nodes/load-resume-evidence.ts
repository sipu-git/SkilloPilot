import { prisma } from "../../../core/db/prisma.js";
import { JobResumeMatchState, ResumeEvidenceChunk } from "../states/job-resume-match.state.js";

export async function loadResumeEvidenceNode(state: typeof JobResumeMatchState.State,
) {
  const ownedResume = await prisma.resume.findFirst({
    where: {
      id: state.resumeId,
      userId: state.userId,
    },
    select: {
      id: true,
    },
  });

  if (!ownedResume) {
    throw new Error("Resume was not found for this user.");
  }

  const chunks = await prisma.resumeChunk.findMany({
    where: {
      resumeId: ownedResume.id,
    },
    select: {
      id: true,
      chunkIndex: true,
      pageNumber: true,
      content: true,
    },
    orderBy: {
      chunkIndex: "asc",
    },
  });

  if (chunks.length === 0) {
    throw new Error("This resume has no extracted text chunks.");
  }

  return {
    resumeEvidence: chunks satisfies ResumeEvidenceChunk[],
  };
}