import { GraphQLError } from "graphql/error";
import { GraphQLContext } from "../../../../core/graphql/schema.js";
import { requireUserId } from "../../agent.util.js";
import { answerGeneralQuestion } from "../../general-chat.service.js";
import { careerAssistantGraph } from "../../graphs/assistant.graph.js";

export const QueryResolver = {
    // agent query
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
            const graphStart = performance.now();
            const result = await careerAssistantGraph.invoke({
                resumeId: args.resumeId,
                userId,
                question: args.question,
            });
            console.info("ai_latency", {
                stage: "resume_assistant_graph_total",
                durationMs: Math.round(performance.now() - graphStart),
            });

            return {
                answer: result.answer,
                sources: result.sources,
            };
        },

        // conversation query 
        
        myCareerConversations: async (_parent: unknown, args: { limit?: number | null }, context: GraphQLContext,
        ) => {
            const userId = requireUserId(context);
            const limit = Math.min(Math.max(args.limit ?? 20, 1), 50);

            const conversations = await context.prisma.careerConversation.findMany({
                where: { userId },
                orderBy: { updatedAt: "desc" },
                take: limit,
                select: {
                    id: true,
                    title: true,
                    resumeId: true,
                    resume: { select: { originalName: true, fileSizeBytes: true } },
                    createdAt: true,
                    updatedAt: true,
                },
            });

            return conversations.map((conversation) => ({
                ...conversation,
                resumeOriginalName: conversation.resume?.originalName ?? null,
                resumeFileSizeBytes: conversation.resume?.fileSizeBytes ?? null,
                resume: undefined,
                createdAt: conversation.createdAt.toISOString(),
                updatedAt: conversation.updatedAt.toISOString(),
            }));
        },

        careerConversation: async (_parent: unknown, args: {
            id: string;
            beforeMessageId?: string | null;
            limit?: number | null;
        }, context: GraphQLContext,
        ) => {
            const userId = requireUserId(context);
            const limit = Math.min(Math.max(args.limit ?? 30, 1), 100);

            const conversation = await context.prisma.careerConversation.findFirst({
                where: { id: args.id, userId },
                select: {
                    id: true,
                    title: true,
                    resumeId: true,
                    jobDescription: true,
                    resume: { select: { originalName: true, fileSizeBytes: true } },
                    createdAt: true,
                    updatedAt: true,
                },
            });

            if (!conversation) {
                throw new GraphQLError("Conversation was not found.", {
                    extensions: { code: "NOT_FOUND" },
                });
            }

            if (args.beforeMessageId) {
                const cursorMessage = await context.prisma.careerConversationMessage.findFirst({
                    where: {
                        id: args.beforeMessageId,
                        conversationId: conversation.id,
                    },
                    select: { id: true },
                });

                if (!cursorMessage) {
                    throw new GraphQLError("Message cursor was not found in this conversation.", {
                        extensions: { code: "BAD_USER_INPUT" },
                    });
                }
            }

            const records = await context.prisma.careerConversationMessage.findMany({
                where: { conversationId: conversation.id },
                ...(args.beforeMessageId
                    ? {
                        cursor: { id: args.beforeMessageId },
                        skip: 1,
                    }
                    : {}),
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                take: limit + 1,
                select: {
                    id: true,
                    role: true,
                    content: true,
                    createdAt: true,
                },
            });

            const hasMore = records.length > limit;
            const page = records.slice(0, limit).reverse();

            return {
                conversation: {
                    ...conversation,
                    resumeOriginalName: conversation.resume?.originalName ?? null,
                    resumeFileSizeBytes: conversation.resume?.fileSizeBytes ?? null,
                    resume: undefined,
                    createdAt: conversation.createdAt.toISOString(),
                    updatedAt: conversation.updatedAt.toISOString(),
                },
                messages: page.map((message) => ({
                    ...message,
                    createdAt: message.createdAt.toISOString(),
                })),
                hasMore,
                nextCursor: hasMore ? page[0]?.id ?? null : null,
            };
        },
    },


}
