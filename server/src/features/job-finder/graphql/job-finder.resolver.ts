import { GraphQLError } from "graphql/error";
import { z } from "zod";
import type { GraphQLContext } from "../../../core/graphql/schema.js";
import { requireUserId } from "../../agents/agent.util.js";
import { searchJobsInputSchema } from "../adzuna.schema.js";
import { searchAdzunaJobs } from "../adzuna-job.service.js";

export const JobFinderResolver = {
  Query: {
    searchJobs: async (_parent: unknown,args: { input: unknown },context: GraphQLContext,
    ) => {
      requireUserId(context);

      const parsedInput = searchJobsInputSchema.safeParse(args.input);

      if (!parsedInput.success) {
        throw new GraphQLError(
          "Enter a job title or skill, and check the optional search settings.",
          { extensions: { code: "BAD_USER_INPUT" } },
        );
      }

      try {
        return await searchAdzunaJobs({
          ...parsedInput.data,
          where: parsedInput.data.where ?? undefined,
        });
      } catch {
        throw new GraphQLError(
          "Job search is temporarily unavailable. Please try again shortly.",
          { extensions: { code: "BAD_GATEWAY" } },
        );
      }
    },
  },
};