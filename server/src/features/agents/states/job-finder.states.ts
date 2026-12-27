import { Annotation } from "@langchain/langgraph";
import { JobListing } from "../../job-finder/adzuna-job-listing.types.js";

export type RankedJob = JobListing & {
    estimatedMatchScore: number;
    matchSummary: string;
    resumeEvidence: string[];
    preparationGaps: string[];
};

export const JobFinderState = Annotation.Root({
    userId: Annotation<string>,
    resumeId: Annotation<string>,
    what: Annotation<string>,
    where: Annotation<string | null>,

    resumeText: Annotation<string>({
        reducer: (_current, update) => update,
        default: () => "",
    }),

    totalCount: Annotation<number>({
        reducer: (_current, update) => update,
        default: () => 0,
    }),

    jobs: Annotation<JobListing[]>({
        reducer: (_current, update) => update,
        default: () => [],
    }),

    rankedJobs: Annotation<RankedJob[]>({
        reducer: (_current, update) => update,
        default: () => [],
    }),
});