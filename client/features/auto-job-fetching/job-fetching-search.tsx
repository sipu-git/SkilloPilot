// "use client";

// import { useState, type FormEvent } from "react";
// import { useLazyQuery } from "@apollo/client/react";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { parseApolloError } from "@/lib/graphql-errors";
// import { SearchJobsData, SearchJobsVariables } from "./job-fetching.types";
// import { SEARCH_JOBS_QUERY } from "./job-fetching.query";


// const RESULTS_PER_PAGE = 10;

// function formatPostedDate(value: string | null): string {
//     if (!value) return "Posting date unavailable";

//     const date = new Date(value);
//     if (Number.isNaN(date.getTime())) return "Posting date unavailable";

//     return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
// }

// export function JobFinderSearch() {
//     const [what, setWhat] = useState("");
//     const [where, setWhere] = useState("");
//     const [page, setPage] = useState(1);

//     const [searchJobs, { data, loading, error, called }] = useLazyQuery<SearchJobsData,
//         SearchJobsVariables>(SEARCH_JOBS_QUERY, {
//             fetchPolicy: "network-only",
//         });

//     const results = data?.searchJobs.results ?? [];
//     const totalCount = data?.searchJobs.count ?? 0;
//     const totalPages = Math.max(1, Math.ceil(totalCount / RESULTS_PER_PAGE));

//     function runSearch(nextPage: number) {
//         const searchTerm = what.trim();
//         if (searchTerm.length < 2) return;

//         setPage(nextPage);

//         void searchJobs({
//             variables: {
//                 input: {
//                     what: searchTerm,
//                     where: where.trim() || undefined,
//                     page: nextPage,
//                     resultsPerPage: RESULTS_PER_PAGE,
//                 },
//             },
//         }).catch(() => {
//             // Apollo exposes the error through the hook's `error` value.
//         });
//     }

//     function handleSubmit(event: FormEvent<HTMLFormElement>) {
//         event.preventDefault();
//         runSearch(1);
//     }

//     const parsedError = error
//         ? parseApolloError(error, "Could not search for jobs.")
//         : null;

//     return (
//         <main className="mx-auto flex h-full w-full max-w-5xl flex-col gap-6 overflow-y-auto px-4 py-8 sm:px-6">
//             <header>
//                 <p className="text-sm font-medium text-primary">SkillPilot job finder</p>
//                 <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
//                     Find your next role
//                 </h1>
//                 <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
//                     Search current listings by role and location. Open the listing to review
//                     its details and application link.
//                 </p>
//             </header>

//             <Card>
//                 <CardContent className="p-4 sm:p-5">
//                     <form
//                         onSubmit={handleSubmit}
//                         className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]"
//                     >
//                         <label className="grid gap-1.5 text-sm font-medium">
//                             Role or keywords
//                             <Input
//                                 value={what}
//                                 onChange={(event) => setWhat(event.target.value)}
//                                 placeholder="React developer"
//                                 minLength={2}
//                                 maxLength={160}
//                                 required
//                             />
//                         </label>

//                         <label className="grid gap-1.5 text-sm font-medium">
//                             Location
//                             <Input
//                                 value={where}
//                                 onChange={(event) => setWhere(event.target.value)}
//                                 placeholder="Bengaluru"
//                                 maxLength={120}
//                             />
//                         </label>

//                         <div className="flex items-end">
//                             <Button type="submit" disabled={loading || what.trim().length < 2}>
//                                 {loading ? "Searching…" : "Search jobs"}
//                             </Button>
//                         </div>
//                     </form>
//                 </CardContent>
//             </Card>

//             {parsedError ? (
//                 <div
//                     role="alert"
//                     className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
//                 >
//                     {parsedError.message}
//                 </div>
//             ) : null}

//             {loading ? (
//                 <div
//                     role="status"
//                     aria-live="polite"
//                     className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground"
//                 >
//                     Searching job listings…
//                 </div>
//             ) : null}

//             {!loading && called && results.length === 0 && !error ? (
//                 <div className="rounded-xl border border-border bg-surface p-6 text-sm text-muted-foreground">
//                     No listings matched that search. Try a broader role name or location.
//                 </div>
//             ) : null}

//             {results.length > 0 ? (
//                 <>
//                     <div className="flex flex-wrap items-center justify-between gap-2">
//                         <p className="text-sm text-muted-foreground">
//                             {totalCount.toLocaleString()} listings found
//                         </p>
//                         <p className="text-xs text-muted-foreground">
//                             Page {page} of {totalPages}
//                         </p>
//                     </div>

//                     <section aria-label="Job listings" className="grid gap-4">
//                         {results.map((job) => (
//                             <Card key={job.id}>
//                                 <CardContent className="grid gap-4 p-4 sm:p-5 md:grid-cols-[minmax(0,1fr)_auto]">
//                                     <div className="min-w-0">
//                                         <h2 className="text-lg font-semibold">{job.title}</h2>

//                                         <p className="mt-1 text-sm text-muted-foreground">
//                                             {[job.company, job.location].filter(Boolean).join(" · ") ||
//                                                 "Company or location unavailable"}
//                                         </p>

//                                         <p className="mt-3 text-sm leading-6 text-foreground/80">
//                                             {job.descriptionSnippet || "No description snippet provided."}
//                                         </p>

//                                         <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
//                                             <span>{formatPostedDate(job.postedAt)}</span>
//                                             {job.contractType ? <span>{job.contractType}</span> : null}
//                                             {job.contractTime ? <span>{job.contractTime}</span> : null}
//                                             {job.salaryMin != null || job.salaryMax != null ? (
//                                                 <span>
//                                                     Salary listed: {job.salaryMin ?? "—"}–{job.salaryMax ?? "—"}
//                                                 </span>
//                                             ) : null}
//                                         </div>
//                                     </div>

//                                     <div className="flex flex-row items-center gap-3 md:flex-col md:items-end md:justify-between">
//                                         <a
//                                             href={job.applyUrl}
//                                             target="_blank"
//                                             rel="noopener noreferrer"
//                                             className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-[#0d655e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
//                                         >
//                                             View listing
//                                         </a>

//                                         <a
//                                             href="https://www.adzuna.com/"
//                                             target="_blank"
//                                             rel="noopener noreferrer"
//                                             className="inline-flex min-h-[23px] min-w-[116px] items-center justify-center text-xs text-muted-foreground underline underline-offset-4"
//                                             aria-label="Jobs by Adzuna"
//                                         >
//                                             Jobs by Adzuna
//                                         </a>
//                                     </div>
//                                 </CardContent>
//                             </Card>
//                         ))}
//                     </section>

//                     <nav aria-label="Job result pages" className="flex justify-center gap-2 pb-4">
//                         <Button
//                             type="button"
//                             variant="outline"
//                             disabled={loading || page <= 1}
//                             onClick={() => runSearch(page - 1)}
//                         >
//                             Previous
//                         </Button>
//                         <Button
//                             type="button"
//                             variant="outline"
//                             disabled={loading || page >= totalPages}
//                             onClick={() => runSearch(page + 1)}
//                         >
//                             Next
//                         </Button>
//                     </nav>
//                 </>
//             ) : null}
//         </main>
//     );
// }