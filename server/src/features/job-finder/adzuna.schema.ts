import z from "zod/v3";

export const adzunaJobSchema = z.object({
    id: z.union([z.string(), z.number()]).transform(String),
    title: z.string(),
    redirect_url: z.string().url(),
    created: z.string().optional(),
    description: z.string().optional(),

    company: z
        .object({
            display_name: z.string().optional(),
        })
        .optional(),

    location: z
        .object({
            display_name: z.string().optional(),
        })
        .optional(),

    salary_min: z.number().nullable().optional(),
    salary_max: z.number().nullable().optional(),
    contract_type: z.string().nullable().optional(),
    contract_time: z.string().nullable().optional(),
});

export const adzunaResponseSchema = z.object({
    count: z.number().int().nonnegative().nullish(),
    results: z.array(adzunaJobSchema),
});

export const searchJobsInputSchema = z.object({
  what: z.string().trim().min(2).max(160),
  where: z.string().trim().max(120).nullish(),
  page: z.number().int().min(1).max(100).optional(),
  resultsPerPage: z.number().int().min(1).max(20).optional(),
});