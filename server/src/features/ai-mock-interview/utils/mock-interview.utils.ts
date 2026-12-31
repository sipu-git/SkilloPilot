import { randomUUID } from "node:crypto";
import { GraphQLContext } from "../../../core/graphql/schema.js";
import { badInput, notFound } from "../../../core/middleware/error-middleware.js";
import { Prisma } from "../../../generated/prisma/client.js";

export const sessionInclude = {
    turns: {
        orderBy: { position: "asc" as const },
    },
}

export const additionalUtils = {
    publicTurn(turn: {
        id: string;
        position: number; topic: string; difficulty: string; question: string;
        isFollowUp: boolean; candidateAnswer: string | null; feedback: string | null; score: number | null;
        rubric: Prisma.JsonValue | null; createdAt: Date; answeredAt: Date | null;
    }) {
        return {
            ...turn,
            rubric: Array.isArray(turn.rubric) ? turn.rubric : null,
            createdAt: turn.createdAt.toISOString(),
            answeredAt: turn.answeredAt?.toISOString() ?? null,
        };
    },

    async getOwnedActiveSession(context: GraphQLContext, userId: string, sessionId: string,) {
        const session = await context.prisma.mockInterviewSession.findFirst({
            where: { id: sessionId, userId },
            include: sessionInclude,
        });

        if (!session || session.status !== "IN_PROGRESS" || !session.resumeId) {
            throw notFound("An active interview session was not found.");
        }

        return session;
    },

}

export const mockInterviewUtils = {
    publicSession(session: {
        id: string;
        resumeId: string | null;
        resumeName: string | null;
        targetRole: string | null;
        jobDescription: string;
        status: string;
        questionCount: number;
        overallScore: number | null;
        createdAt: Date;
        updatedAt: Date;
        completedAt: Date | null;
        turns: Parameters<typeof additionalUtils.publicTurn>[0][];
    },
    ) {
        return {
            ...session,
            createdAt: session.createdAt.toISOString(),
            updatedAt: session.updatedAt.toISOString(),
            completedAt: session.completedAt?.toISOString() ?? null,
            turns: session.turns.map(additionalUtils.publicTurn),
        };
    },


    getCurrentTurn(session: Awaited<ReturnType<typeof additionalUtils.getOwnedActiveSession>>,
        turnId: string,
    ) {
        // Voice transcription fills candidateAnswer before evaluation. answeredAt
        // is the authoritative marker that the user has submitted this turn.
        const currentTurn = session.turns.find((turn) => turn.answeredAt === null);

        if (!currentTurn || currentTurn.id !== turnId) {
            throw badInput("Answer the current unanswered question first.");
        }

        return currentTurn;
    },
    isLastQuestion(session: Awaited<ReturnType<typeof additionalUtils.getOwnedActiveSession>>,
        currentTurnId: string,
    ) {
        return session.turns.every(
            (turn) => turn.id === currentTurnId || turn.answeredAt !== null,
        );
    },
    calculateOverallScore(previousScores: number[], currentScore: number) {
        const scores = [...previousScores, currentScore];

        return Math.round(
            (scores.reduce((sum, score) => sum + score, 0) / (scores.length * 5)) * 100,
        );
    },
    makeAudioObjectKey(input: {
        userId: string; sessionId: string;
        turnId: string; extension: string;
    }) {
        return [
            "mock-interviews", input.userId, input.sessionId, input.turnId,
            `${randomUUID()}.${input.extension}`,
        ].join("/");
    }

}
