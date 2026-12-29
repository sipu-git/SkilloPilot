import { GraphQLError } from "graphql/error";
import { z } from "zod";
import { GraphQLContext } from "../../../core/graphql/schema.js";
import { requireUserId } from "../../agents/agent.util.js";
import { careerPraticeGraph } from "../../agents/graphs/career-pratice.graph.js";
import { dbDate, localDateForTimezone, toPublicSession } from "../utils/career-pratice.utils.js";

export const DailyPracticeResolver = {
    Mutation: {
        startDailyPractice: async (_parent: unknown, args: { timezone: string }, context: GraphQLContext,
        ) => {
            const userId = requireUserId(context);
            const dateKey = localDateForTimezone(args.timezone);
            const localDate = dbDate(dateKey);

            const findSession = () =>
                context.prisma.careerPracticeSession.findUnique({
                    where: {
                        userId_localDate: { userId, localDate },
                    },
                    include: {
                        questions: { orderBy: { position: "asc" } },
                    },
                });

            let session = await findSession();

            if (session?.status === "READY" || session?.status === "PENDING") {
                return toPublicSession(session);
            }

            if (!session) {
                try {
                    session = await context.prisma.careerPracticeSession.create({
                        data: {
                            userId,
                            localDate,
                            status: "PENDING",
                        },
                        include: {
                            questions: { orderBy: { position: "asc" } },
                        },
                    });
                } catch (error) {
                    session = await findSession();
                    if (!session) throw error;
                    return toPublicSession(session);
                }
            } else {
                // Allow a user to retry a previous failed generation.
                await context.prisma.$transaction([
                    context.prisma.careerPracticeQuestion.deleteMany({
                        where: { sessionId: session.id },
                    }),
                    context.prisma.careerPracticeSession.update({
                        where: { id: session.id },
                        data: {
                            status: "PENDING",
                            topics: [],
                            score: null,
                            completedAt: null,
                        },
                    }),
                ]);
            }

            try {
                await careerPraticeGraph.invoke({
                    userId, sessionId: session.id, localDate: dateKey,
                },
                    { signal: context.signal },
                );
            } catch {
                await context.prisma.careerPracticeSession.updateMany({
                    where: { id: session.id, userId },
                    data: { status: "FAILED" },
                });

                throw new GraphQLError("Daily practice could not be generated. Please try again.",
                    { extensions: { code: "INTERNAL_SERVER_ERROR" } },
                );
            }

            const readySession = await findSession();
            if (!readySession) {
                throw new GraphQLError("The practice session could not be loaded.", {
                    extensions: { code: "INTERNAL_SERVER_ERROR" },
                });
            }

            return toPublicSession(readySession);
        },

        submitDailyPractice: async (
            _parent: unknown,
            args: {
                sessionId: string;
                answers: Array<{ questionId: string; selectedOptionIndex: number }>;
            },
            context: GraphQLContext,
        ) => {
            const userId = requireUserId(context);
            const inputSchema = z.object({
                sessionId: z.string().uuid(),
                answers: z.array(z.object({
                    questionId: z.string().uuid(),
                    selectedOptionIndex: z.number().int().min(0).max(3),
                })).min(1).max(20),
            });
            const parsed = inputSchema.safeParse(args);
            if (!parsed.success) {
                throw new GraphQLError("Submit one valid answer for every question.", {
                    extensions: { code: "BAD_USER_INPUT" },
                });
            }

            const result = await context.prisma.$transaction(async (tx) => {
                const session = await tx.careerPracticeSession.findFirst({
                    where: { id: parsed.data.sessionId, userId },
                    include: {
                        questions: {
                            orderBy: { position: "asc" },
                            include: { answer: true },
                        },
                    },
                });

                if (!session) {
                    throw new GraphQLError("Practice session was not found for this user.", {
                        extensions: { code: "NOT_FOUND" },
                    });
                }
                if (session.status !== "READY" || session.questions.length === 0) {
                    throw new GraphQLError("This practice session is not ready to submit.", {
                        extensions: { code: "BAD_USER_INPUT" },
                    });
                }

                // Return the saved result if the client retries after a network timeout.
                if (session.completedAt) {
                    const savedAnswers = session.questions.flatMap((question) =>
                        question.answer ? [{
                            questionId: question.id,
                            selectedOptionIndex: question.answer.selectedOptionIndex,
                            correctOptionIndex: question.correctOptionIndex,
                            isCorrect: question.answer.isCorrect,
                            explanation: question.explanation,
                            topic: question.topic,
                        }] : [],
                    );
                    return {
                        sessionId: session.id,
                        score: session.score ?? 0,
                        correctCount: savedAnswers.filter((answer) => answer.isCorrect).length,
                        questionCount: session.questions.length,
                        completedAt: session.completedAt.toISOString(),
                        answers: savedAnswers,
                    };
                }

                const answerByQuestionId = new Map(
                    parsed.data.answers.map((answer) => [answer.questionId, answer]),
                );
                if (answerByQuestionId.size !== session.questions.length ||
                    session.questions.some((question) => !answerByQuestionId.has(question.id))) {
                    throw new GraphQLError("Answer every question once before submitting.", {
                        extensions: { code: "BAD_USER_INPUT" },
                    });
                }

                const answers = session.questions.map((question) => {
                    const submitted = answerByQuestionId.get(question.id);
                    if (!submitted || submitted.selectedOptionIndex >= question.options.length) {
                        throw new GraphQLError("One of the selected options is invalid.", {
                            extensions: { code: "BAD_USER_INPUT" },
                        });
                    }
                    return {
                        questionId: question.id,
                        selectedOptionIndex: submitted.selectedOptionIndex,
                        correctOptionIndex: question.correctOptionIndex,
                        isCorrect: submitted.selectedOptionIndex === question.correctOptionIndex,
                        explanation: question.explanation,
                        topic: question.topic,
                    };
                });
                const correctCount = answers.filter((answer) => answer.isCorrect).length;
                const score = Math.round((correctCount / session.questions.length) * 100);
                const completedAt = new Date();

                await tx.careerPracticeAnswer.createMany({
                    data: answers.map((answer) => ({
                        questionId: answer.questionId,
                        selectedOptionIndex: answer.selectedOptionIndex,
                        isCorrect: answer.isCorrect,
                    })),
                });
                await tx.careerPracticeSession.update({
                    where: { id: session.id },
                    data: { score, completedAt },
                });

                return {
                    sessionId: session.id,
                    score,
                    correctCount,
                    questionCount: session.questions.length,
                    completedAt: completedAt.toISOString(),
                    answers,
                };
            });

            return result;
        },
    },
};
