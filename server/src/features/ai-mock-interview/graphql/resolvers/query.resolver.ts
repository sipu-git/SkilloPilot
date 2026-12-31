import { GraphQLError } from "graphql/error";
import { GraphQLContext } from "../../../../core/graphql/schema.js";
import { requireUserId } from "../../../agents/agent.util.js";
import { mockInterviewUtils } from "../../utils/mock-interview.utils.js";

const sessionInclude = {
    turns: {
        orderBy: { position: "asc" as const },
    },
};

export const MockInterviewQueryResolver = {
    myMockInterviewSessions: async (_parent: unknown, args: { limit?: number | null }, context: GraphQLContext) => {
        const userId = requireUserId(context);
        const limit = Math.min(Math.max(args.limit ?? 20, 1), 50);

        const sessions = await context.prisma.mockInterviewSession.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            take: limit,
            include: sessionInclude,
        });

        return sessions.map(mockInterviewUtils.publicSession);
    },

    mockInterviewSession: async (_parent: unknown, args: { id: string }, context: GraphQLContext) => {
        const userId = requireUserId(context);

        const session = await context.prisma.mockInterviewSession.findFirst({
            where: {
                id: args.id,
                userId,
            },
            include: sessionInclude,
        });

        if (!session) {
            throw new GraphQLError("Interview session was not found.", {
                extensions: { code: "NOT_FOUND" },
            });
        }

        return mockInterviewUtils.publicSession(session);
    },
};