export type SearchAdzunaJobsInput = {
    what: string;
    where?: string | null;
    page?: number;
    resultsPerPage?: number;
};

export type JobListing = {
    id: string;
    title: string;
    company: string | null;
    location: string | null;
    descriptionSnippet: string | null;
    postedAt: string | null;
    applyUrl: string;
    salaryMin: number | null;
    salaryMax: number | null;
    contractType: string | null;
    contractTime: string | null;
    source: "Adzuna";
};