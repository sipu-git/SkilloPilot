import { prisma } from "../src/core/db/prisma.js";
import { careerAssistantGraph } from "../src/features/agents/graphs/assistant.graph.js";

const [resumeId, userId, ...questionParts] = process.argv.slice(2);
const question = questionParts.join(" ").trim();

async function main(): Promise<void> {
    if (!resumeId || !userId || !question) {
        throw new Error(
            'Usage: npx.cmd tsx .\\scripts\\test-career-assistant-graph.ts "<resume-id>" "<user-id>" "Your question"',
        );
    }

    const result = await careerAssistantGraph.invoke({
        resumeId,
        userId,
        question,
    });

    console.log("\nAnswer:\n");
    console.log(result.answer);

    console.log("\nSources:\n");
    console.dir(result.sources, { depth: null });
}

try {
    await main();
} catch (error) {
    console.error("Career assistant graph failed:", error);
    process.exitCode = 1;
} finally {
    await prisma.$disconnect();
}
