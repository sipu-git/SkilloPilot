import { HumanMessage } from "@langchain/core/messages";
import { jobAnalysisGraph } from "../src/features/job-analysis/job-analysis.graph.js";

const jobDescription = process.argv.slice(2).join(" ").trim();

async function main(): Promise<void> {
  if (!jobDescription) {
    throw new Error(
      'Pass a job description in quotes after the script path, for example: npx.cmd tsx .\\scripts\\test-job-analysis-graph.ts "We are hiring a backend developer..."',
    );
  }

  const result = await jobAnalysisGraph.invoke(
    {
      messages: [
        new HumanMessage(`Analyze this job description and list its requirements:\n\n${jobDescription}`,
        ),
      ],
    },
    { recursionLimit: 8 },
  );

  const finalMessage = result.messages.at(-1);
  console.log("\nJob analysis result:\n");
  console.log(finalMessage?.content ?? "The graph returned no final message.");
}

main().catch((error) => {
  console.error("Job analysis graph failed:", error);
  process.exitCode = 1;
});
