import { prisma } from "../src/core/db/prisma.js";
import { answerResumeQuestion } from "../src/features/rag-integration/augumentation/career-res.service.js";

const [resumeId, userId, ...questionParts] = process.argv.slice(2);
const question = questionParts.join(" ").trim();

async function main(): Promise<void> {
  if (!resumeId || !userId || !question) {
    throw new Error('Usage: npx.cmd tsx .\\scripts\\test-resume-rag.ts "<resume-id>" "<user-id>" "Your question"');
  }

  const result = await answerResumeQuestion({resumeId,userId,question});

  console.log("\nAnswer:\n");
  console.log(result.answer);

  console.log("\nRetrieved sources:\n");
  console.dir(result.sources, { depth: null });
}

try {
  await main();
} catch (error) {
  console.error("RAG test failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}