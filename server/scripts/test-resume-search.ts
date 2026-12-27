import { prisma } from "../src/core/db/prisma.js";
import { searchResumeChunks } from "../src/features/rag-integration/retrieval/resume-retrieval.service.js";

const [resumeId, userId, ...questionParts] = process.argv.slice(2);
const query = questionParts.join(" ").trim();

if (!resumeId || !userId || !query) {
    throw new Error('Pass resumeId, userId, and a question. Example: "resume-uuid" "user-uuid" "Which backend technologies are listed?"');
}

try {
    const matches = await searchResumeChunks({ resumeId, userId, query, limit: 2 });

    console.log(`Matching chunks: ${matches.length}`);

    for (const match of matches) {
        const similarity = match.similarity === null ? "n/a" : match.similarity.toFixed(3);
        console.log(`\nChunk ${match.chunkIndex + 1}, page ${match.pageNumber ?? "unknown"}, similarity ${similarity}`);

        const preview = match.content.slice(0, 180);
        console.log(preview);

        if (match.content.length > preview.length) {
            console.log("[preview truncated]");
        }
    }
} finally {
    await prisma.$disconnect();
}
