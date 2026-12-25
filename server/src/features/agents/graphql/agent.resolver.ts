import { GraphQLError } from "graphql/error";
import { GraphQLContext } from "../../../core/graphql/schema.js";
import { careerAssistantGraph } from "../assistant.graph.js";
import { jobResumeMatchGraph } from "../job-resume.comparison.graph.js";
import { completeResumeUpload, createResumeUpload } from "./resume-upload.service.js";
import { answerGeneralQuestion } from "../general-chat.service.js";

function requireUserId(context: GraphQLContext): string {
    if (!context.user) {
        throw new GraphQLError("You must sign in first.", {
            extensions: { code: "UNAUTHENTICATED" },
        });
    }

    return context.user.id;
}

export const agentResolver = {
    Query: {
        askResumeQuestion: async (_parent: unknown, args: { resumeId?: string | null; question: string },
            context: GraphQLContext,
        ) => {
            const userId = requireUserId(context);
            if (!args.resumeId) {
                return {
                    answer: await answerGeneralQuestion(args.question),
                    sources: [],
                };
            }
            const result = await careerAssistantGraph.invoke({
                resumeId: args.resumeId,
                userId,
                question: args.question,
            });

            return {
                answer: result.answer,
                sources: result.sources,
            };
        },

        compareResumeToJob: async (_parent: unknown, args: { resumeId: string; jobDescription: string },
            context: GraphQLContext,
        ) => {
            const result = await jobResumeMatchGraph.invoke({
                resumeId: args.resumeId,
                userId: requireUserId(context),
                jobDescription: args.jobDescription,
            });
            return {
                comparison: result.comparison,
            }
        },

    },
    Mutation: {
        createResumeUpload: async (_parent: unknown, args: { input: { originalName: string; fileSizeBytes: number } }, context: GraphQLContext) => {
            return createResumeUpload(requireUserId(context), args.input);
        },
        completeResumeUpload: async (_parent: unknown, args: { resumeId: string }, context: GraphQLContext) => {
            return completeResumeUpload(requireUserId(context), args.resumeId);
        },
    },
}
