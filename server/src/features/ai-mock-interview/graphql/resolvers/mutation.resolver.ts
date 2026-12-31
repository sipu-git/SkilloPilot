import { GraphQLError } from "graphql/error";
import { z } from "zod/v3";
import { GraphQLContext } from "../../../../core/graphql/schema.js";
import { requireUserId } from "../../../agents/agent.util.js";
import { badInput, conflict } from "../../../../core/middleware/error-middleware.js";
import { resolveCareerContext } from "../../../agents/career-context.service.js";
import { mockInterviewPlanGraph, mockInterviewTextAnswerGraph, mockInterviewVoiceAnswerGraph } from "../../mock-interview.graph.js";
import { additionalUtils, mockInterviewUtils, sessionInclude } from "../../utils/mock-interview.utils.js";

export const MockInterviewMutationResolver = {
    startMockInterview: async (_parent: unknown, args: {
        input: {
            resumeId?: string | null; jobDescription: string; questionCount?: number | null;
            mode?: "TEXT" | "VOICE" | null;
        };
    },
        context: GraphQLContext) => {
        const userId = requireUserId(context);

        const parsed = z.object({
            resumeId: z.string().uuid().nullable().optional(),
            jobDescription: z.string().trim().min(80).max(30_000),
            questionCount: z.number().int().min(3).max(12).default(8),
            mode: z.enum(["TEXT", "VOICE"]).default("TEXT"),
        })
            .safeParse(args.input);

        if (!parsed.success) {
            throw badInput("Provide a job description of at least 80 characters and choose 3 to 12 questions.");
        }

        const careerContext = await resolveCareerContext(
            context.prisma,
            userId,
            { requestedResumeId: parsed.data.resumeId },
        );

        if (!careerContext.resumeId) {
            throw badInput("Select a ready resume in your career profile first.");
        }

        const resume = await context.prisma.resume.findFirst({
            where: {
                id: careerContext.resumeId,
                userId,
                status: "READY",
            },
            select: { originalName: true },
        });

        if (!resume) {
            throw badInput("The selected resume is not ready.");
        }

        const session = await context.prisma.mockInterviewSession.create({
            data: {
                userId,
                resumeId: careerContext.resumeId,
                resumeName: resume.originalName,
                jobDescription: parsed.data.jobDescription,
                questionCount: parsed.data.questionCount,
                mode: parsed.data.mode,
                status: "PREPARING",
            },
        });

        try {
            const plan = await mockInterviewPlanGraph.invoke(
                {
                    userId,
                    resumeId: careerContext.resumeId,
                    jobDescription: parsed.data.jobDescription,
                    questionCount: parsed.data.questionCount,
                    mode: parsed.data.mode,
                },
                { signal: context.signal },
            );

            if (plan.questions.length !== parsed.data.questionCount) {
                throw new Error("The interview plan returned the wrong question count.");
            }

            await context.prisma.$transaction([
                context.prisma.mockInterviewTurn.createMany({
                    data: plan.questions.map((question, index) => ({
                        sessionId: session.id,
                        position: index + 1,
                        topic: question.topic,
                        difficulty: question.difficulty,
                        question: question.question,
                    })),
                }),
                context.prisma.mockInterviewSession.update({
                    where: { id: session.id },
                    data: {
                        targetRole: plan.targetRole,
                        status: "IN_PROGRESS",
                    },
                }),
            ]);

            const readySession = await context.prisma.mockInterviewSession.findUniqueOrThrow({
                where: { id: session.id },
                include: sessionInclude,
            });

            return mockInterviewUtils.publicSession(readySession);
        } catch (error) {
            await context.prisma.mockInterviewSession.update({
                where: { id: session.id },
                data: { status: "FAILED" },
            });

            console.error("mock_interview_plan_failed", {
                sessionId: session.id,
                error,
            });

            throw new GraphQLError(
                "Could not prepare this mock interview. Please try again.",
                { extensions: { code: "INTERNAL_SERVER_ERROR" } },
            );
        }
    },

    submitMockInterviewAnswer: async (_parent: unknown, args: {
        input: {
            sessionId: string;
            turnId: string;
            answer: string;
        };
    }, context: GraphQLContext) => {
        const userId = requireUserId(context);

        const parsed = z.object({
            sessionId: z.string().uuid(),
            turnId: z.string().uuid(),
            answer: z.string().trim().min(5).max(8_000),
        }).safeParse(args.input);

        if (!parsed.success) {
            throw badInput("Submit an answer between 5 and 8,000 characters.");
        }

        const session = await additionalUtils.getOwnedActiveSession(
            context,
            userId,
            parsed.data.sessionId,
        );

        if (session.mode !== "TEXT") {
            throw badInput("This session is configured for voice answers.");
        }

        const currentTurn = mockInterviewUtils.getCurrentTurn(session, parsed.data.turnId);

        const result = await mockInterviewTextAnswerGraph.invoke(
            {
                userId,
                resumeId: session.resumeId!,
                jobDescription: session.jobDescription,
                questionCount: session.questionCount,
                currentQuestion: currentTurn.question,
                currentTopic: currentTurn.topic,
                candidateAnswer: parsed.data.answer,
                mode: "TEXT",
            },
            { signal: context.signal },
        );

        if (!result.evaluation) {
            throw new GraphQLError("Could not evaluate the answer.", {
                extensions: { code: "INTERNAL_SERVER_ERROR" },
            });
        }

        const lastQuestion = mockInterviewUtils.isLastQuestion(session, currentTurn.id);
        const previousScores = session.turns.filter((turn) => turn.id !== currentTurn.id && turn.score !== null)
            .map((turn) => turn.score!);
        const overallScore = mockInterviewUtils.calculateOverallScore(previousScores, result.evaluation.score);

        const saved = await context.prisma.$transaction(async (tx) => {
            const updated = await tx.mockInterviewTurn.updateMany({
                where: {
                    id: currentTurn.id,
                    sessionId: session.id,
                    candidateAnswer: null,
                },
                data: {
                    candidateAnswer: parsed.data.answer,
                    feedback: result.evaluation!.feedback,
                    score: result.evaluation!.score,
                    rubric: result.evaluation!.rubric,
                    answeredAt: new Date(),
                },
            });

            if (updated.count !== 1) {
                throw conflict("This answer was already submitted.");
            }

            await tx.mockInterviewSession.update({
                where: { id: session.id },
                data: lastQuestion
                    ? {
                        status: "COMPLETED",
                        overallScore,
                        completedAt: new Date(),
                    }
                    : { overallScore },
            });

            const answeredTurn = await tx.mockInterviewTurn.findUniqueOrThrow({
                where: { id: currentTurn.id },
            });

            const nextTurn = lastQuestion
                ? null
                : session.turns.find(
                    (turn) =>
                        turn.position > currentTurn.position &&
                        turn.candidateAnswer === null,
                ) ?? null;

            return { answeredTurn, nextTurn };
        });

        return {
            sessionId: session.id,
            status: lastQuestion ? "COMPLETED" : "IN_PROGRESS",
            answeredTurn: additionalUtils.publicTurn(saved.answeredTurn),
            nextTurn: saved.nextTurn ? additionalUtils.publicTurn(saved.nextTurn) : null,
            overallScore,
            communicationScore: null,
        };
    },

    submitMockInterviewVoiceAnswer: async (_parent: unknown, args: {
        input: {
            sessionId: string;
            turnId: string;
            editedTranscript: string;
        };
    }, context: GraphQLContext) => {
        const userId = requireUserId(context);

        const parsed = z.object({
            sessionId: z.string().uuid(),
            turnId: z.string().uuid(),
            editedTranscript: z.string().trim().min(5).max(8_000),
        }).safeParse(args.input);

        if (!parsed.success) {
            throw badInput("The transcript must contain 5 to 8,000 characters.");
        }

        const session = await additionalUtils.getOwnedActiveSession(
            context,
            userId,
            parsed.data.sessionId,
        );

        if (session.mode !== "VOICE") {
            throw badInput("This session is configured for text answers.");
        }

        const currentTurn = mockInterviewUtils.getCurrentTurn(session, parsed.data.turnId);

        if (currentTurn.voiceStatus !== "TRANSCRIBED" || !currentTurn.rawTranscript ||
            currentTurn.wordsPerMinute === null || currentTurn.fillerWordCount === null ||
            currentTurn.pauseCount === null || currentTurn.longPauseCount === null
        ) {
            throw badInput("Transcribe the audio before submitting the answer.");
        }

        const result = await mockInterviewVoiceAnswerGraph.invoke({
            userId,
            resumeId: session.resumeId!,
            jobDescription: session.jobDescription,
            questionCount: session.questionCount,
            currentQuestion: currentTurn.question,
            currentTopic: currentTurn.topic,
            candidateAnswer: parsed.data.editedTranscript,
            rawTranscript: currentTurn.rawTranscript,
            mode: "VOICE",
            speechMetrics: {
                wordsPerMinute: currentTurn.wordsPerMinute,
                fillerWordCount: currentTurn.fillerWordCount,
                pauseCount: currentTurn.pauseCount,
                longPauseCount: currentTurn.longPauseCount,
            },
        },
            { signal: context.signal },
        );

        if (!result.evaluation || !result.communicationEvaluation) {
            throw new GraphQLError("Could not evaluate this voice answer.", {
                extensions: { code: "INTERNAL_SERVER_ERROR" },
            });
        }

        const lastQuestion = mockInterviewUtils.isLastQuestion(session, currentTurn.id);

        const previousScores = session.turns.filter((turn) => turn.id !== currentTurn.id && turn.score !== null)
            .map((turn) => turn.score!);

        const overallScore = mockInterviewUtils.calculateOverallScore(previousScores, result.evaluation.score,);

        const previousCommunicationScores = session.turns.filter((turn) =>
            turn.id !== currentTurn.id && turn.communicationScore !== null)
            .map((turn) => turn.communicationScore!);

        const communicationScores = [
            ...previousCommunicationScores,
            result.communicationEvaluation.overallScore,
        ];

        const communicationScore = Math.round(
            communicationScores.reduce((sum, score) => sum + score, 0) /
            communicationScores.length,
        );

        const saved = await context.prisma.$transaction(async (tx) => {
            const updated = await tx.mockInterviewTurn.updateMany({
                where: {
                    id: currentTurn.id,
                    sessionId: session.id,
                    candidateAnswer: currentTurn.rawTranscript,
                    voiceStatus: "TRANSCRIBED",
                },
                data: {
                    candidateAnswer: parsed.data.editedTranscript,
                    feedback: result.evaluation!.feedback,
                    score: result.evaluation!.score,
                    rubric: result.evaluation!.rubric,
                    communicationScore:
                        result.communicationEvaluation!.overallScore,
                    communicationFeedback:
                        result.communicationEvaluation!.feedback,
                    communicationRubric:
                        result.communicationEvaluation!.rubric,
                    voiceStatus: "COMPLETED",
                    answeredAt: new Date(),
                },
            });

            if (updated.count !== 1) {
                throw conflict("This answer was already submitted.");
            }

            await tx.mockInterviewSession.update({
                where: { id: session.id },
                data: {
                    overallScore,
                    communicationScore,
                    ...(lastQuestion
                        ? {
                            status: "COMPLETED" as const,
                            completedAt: new Date(),
                        }
                        : {}),
                },
            });

            const answeredTurn = await tx.mockInterviewTurn.findUniqueOrThrow({
                where: { id: currentTurn.id },
            });

            const nextTurn = lastQuestion ? null : session.turns.find((turn) =>
                turn.position > currentTurn.position &&
                turn.candidateAnswer === null,
            ) ?? null;

            return { answeredTurn, nextTurn };
        });

        return {
            sessionId: session.id,
            status: lastQuestion ? "COMPLETED" : "IN_PROGRESS",
            answeredTurn: additionalUtils.publicTurn(saved.answeredTurn),
            nextTurn: saved.nextTurn ? additionalUtils.publicTurn(saved.nextTurn) : null,
            overallScore,
            communicationScore,
        };
    },
};