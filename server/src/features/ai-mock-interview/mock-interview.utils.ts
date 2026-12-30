import { Prisma } from "../../generated/prisma/client.js";

export function publicTurn(turn: {
    id: string;
    position: number;
    topic: string;
    difficulty: string;
    question: string;
    isFollowUp: boolean;
    candidateAnswer: string | null;
    feedback: string | null;
    score: number | null;
    rubric: Prisma.JsonValue | null;
    createdAt: Date;
    answeredAt: Date | null;
}) {
    return {
        ...turn,
        rubric: Array.isArray(turn.rubric) ? turn.rubric : null,
        createdAt: turn.createdAt.toISOString(),
        answeredAt: turn.answeredAt?.toISOString() ?? null,
    };
}

export function publicSession(
    session: {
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
        turns: Parameters<typeof publicTurn>[0][];
    },
) {
    return {
        ...session,
        createdAt: session.createdAt.toISOString(),
        updatedAt: session.updatedAt.toISOString(),
        completedAt: session.completedAt?.toISOString() ?? null,
        turns: session.turns.map(publicTurn),
    };
}
