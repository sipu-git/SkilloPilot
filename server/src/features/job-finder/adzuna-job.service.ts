import { env } from "../../core/config/env.js";
import { JobListing, SearchAdzunaJobsInput } from "./adzuna-job-listing.types.js";
import { adzunaResponseSchema } from "./adzuna.schema.js";

export async function searchAdzunaJobs(input: SearchAdzunaJobsInput) {
    const page = input.page ?? 1;
    const resultsPerPage = input.resultsPerPage ?? 10;

    const url = new URL(`https://api.adzuna.com/v1/api/jobs/${env.ADZUNA_COUNTRY}/search/${page}`);

    url.searchParams.set("app_id", env.ADZUNA_APP_ID);
    url.searchParams.set("app_key", env.ADZUNA_APP_KEY);
    url.searchParams.set("results_per_page", String(resultsPerPage));
    url.searchParams.set("what", input.what.trim());
    url.searchParams.set("content-type", "application/json");

    if (input.where?.trim()) {
        url.searchParams.set("where", input.where.trim());
    }

    const startedAt = Date.now();

    let response: Response;

    try {
        response = await fetch(url, {
            headers: { accept: "application/json" },
            signal: AbortSignal.timeout(12_000),
        });
    } catch (error) {
        console.warn("job_search_latency", {
            provider: "adzuna",
            durationMs: Date.now() - startedAt,
            outcome: "network_error",
            errorName: error instanceof Error ? error.name : "unknown",
        });

        throw new Error("Job search is temporarily unavailable.");
    }

    console.info("job_search_latency", {
        provider: "adzuna",
        durationMs: Date.now() - startedAt,
        status: response.status,
    });

    if (!response.ok) {
        throw new Error("Adzuna could not complete this search.");
    }

    let body: unknown;

    try {
        body = await response.json();
    } catch {
        throw new Error("Adzuna returned an unreadable response.");
    }

    const parsed = adzunaResponseSchema.safeParse(body);

    if (!parsed.success) {
        throw new Error("Adzuna returned an unexpected response.");
    }

    const results: JobListing[] = parsed.data.results.map((job) => ({
        id: job.id,
        title: job.title,
        company: job.company?.display_name ?? null,
        location: job.location?.display_name ?? null,
        descriptionSnippet:
            job.description?.replace(/\s+/g, " ").trim().slice(0, 600) ?? null,
        postedAt: job.created ?? null,
        applyUrl: job.redirect_url,
        salaryMin: job.salary_min ?? null,
        salaryMax: job.salary_max ?? null,
        contractType: job.contract_type ?? null,
        contractTime: job.contract_time ?? null,
        source: "Adzuna",
    }));

    return {
        count: parsed.data.count ?? results.length,
        results,
    };
}