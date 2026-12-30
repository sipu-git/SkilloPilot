import { GraphQLError } from "graphql/error";
import { z } from "zod";
import { GraphQLContext } from "../../../core/graphql/schema.js";
import { requireUserId } from "../../agents/agent.util.js";
import { publicSession, publicTurn } from "../mock-interview.utils.js";
import { resolveCareerContext } from "../../agents/career-context.service.js";
import { mockInterviewAnswerGraph, mockInterviewPlanGraph } from "../mock-interview.graph.js";
import { Prisma } from "../../../generated/prisma/client.js";


const sessionInclude = {
  turns: { orderBy: { position: "asc" as const } },
};

export const MockInterviewResolver = {
  Query: {
    myMockInterviewSessions: async (_parent: unknown,args: { limit?: number | null },context: GraphQLContext) => {
      const userId = requireUserId(context);
      const limit = Math.min(Math.max(args.limit ?? 20, 1), 50);

      const sessions = await context.prisma.mockInterviewSession.findMany({
        where: { userId },
        orderBy: { updatedAt: "desc" },
        take: limit,
        include: sessionInclude,
      });

      return sessions.map(publicSession);
    },

    mockInterviewSession: async (_parent: unknown,args: { id: string },context: GraphQLContext) => {
      const userId = requireUserId(context);
      const session = await context.prisma.mockInterviewSession.findFirst({
        where: { id: args.id, userId },
        include: sessionInclude,
      });

      if (!session) {
        throw new GraphQLError("Interview session was not found.", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      return publicSession(session);
    },
  },

  Mutation: {
    startMockInterview: async (_parent: unknown,args: {
        input: {
          resumeId?: string | null;
          jobDescription: string;
          questionCount?: number | null;
        };
      },
      context: GraphQLContext) => {
      const userId = requireUserId(context);
      const parsed = z.object({
        resumeId: z.string().uuid().nullable().optional(),
        jobDescription: z.string().trim().min(80).max(30_000),
        questionCount: z.number().int().min(3).max(12).optional().default(8),
      }).safeParse(args.input);

      if (!parsed.success) {
        throw new GraphQLError("Provide a job description of at least 80 characters and choose 3 to 12 questions.",
          { extensions: { code: "BAD_USER_INPUT" } },
        );
      }

      const careerContext = await resolveCareerContext(context.prisma, userId, {
        requestedResumeId: parsed.data.resumeId,
      });

      if (!careerContext.resumeId) {
        throw new GraphQLError("Select a ready resume in your career profile first.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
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
        throw new GraphQLError("The selected resume is not ready.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const session = await context.prisma.mockInterviewSession.create({
        data: {
          userId,
          resumeId: careerContext.resumeId,
          resumeName: resume.originalName,
          jobDescription: parsed.data.jobDescription,
          questionCount: parsed.data.questionCount,
          status: "PREPARING",
        },
      });

      try {
        const plan = await mockInterviewPlanGraph.invoke({
            userId,
            resumeId: careerContext.resumeId,
            jobDescription: parsed.data.jobDescription,
            questionCount: parsed.data.questionCount,
          },
          { signal: context.signal },
        );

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

        const readySession =
          await context.prisma.mockInterviewSession.findUniqueOrThrow({
            where: { id: session.id },
            include: sessionInclude,
          });

        return publicSession(readySession);
      } catch {
        await context.prisma.mockInterviewSession.update({
          where: { id: session.id },
          data: { status: "FAILED" },
        });

        throw new GraphQLError("Could not prepare this mock interview. Please try again.", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }
    },

    submitMockInterviewAnswer: async (
      _parent: unknown,
      args: {
        input: { sessionId: string; turnId: string; answer: string };
      },
      context: GraphQLContext,
    ) => {
      const userId = requireUserId(context);
      const parsed = z.object({
        sessionId: z.string().uuid(),
        turnId: z.string().uuid(),
        answer: z.string().trim().min(5).max(8_000),
      }).safeParse(args.input);

      if (!parsed.success) {
        throw new GraphQLError("Submit an answer between 5 and 8,000 characters.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const session = await context.prisma.mockInterviewSession.findFirst({
        where: { id: parsed.data.sessionId, userId },
        include: sessionInclude,
      });

      if (!session || session.status !== "IN_PROGRESS" || !session.resumeId) {
        throw new GraphQLError("An active interview session was not found.", {
          extensions: { code: "NOT_FOUND" },
        });
      }

      const currentTurn = session.turns.find((turn) => !turn.candidateAnswer);
      if (!currentTurn || currentTurn.id !== parsed.data.turnId) {
        throw new GraphQLError("Answer the current unanswered question first.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const evaluation = await mockInterviewAnswerGraph.invoke(
        {
          userId,
          resumeId: session.resumeId,
          jobDescription: session.jobDescription,
          questionCount: session.questionCount,
          currentQuestion: currentTurn.question,
          currentTopic: currentTurn.topic,
          candidateAnswer: parsed.data.answer,
        },
        { signal: context.signal },
      );

      if (!evaluation.evaluation) {
        throw new GraphQLError("Could not evaluate the answer.", {
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        });
      }

      const isLastQuestion = session.turns.every(
        (turn) => turn.id === currentTurn.id || turn.candidateAnswer !== null,
      );
      const answeredScores = session.turns
        .filter((turn) => turn.id !== currentTurn.id && turn.score !== null)
        .map((turn) => turn.score as number);
      answeredScores.push(evaluation.evaluation.score);

      const overallScore = Math.round(
        answeredScores.reduce((sum, score) => sum + score, 0) /
          (answeredScores.length * 5) *
          100,
      );

      const saved = await context.prisma.$transaction(async (tx) => {
        const update = await tx.mockInterviewTurn.updateMany({
          where: {
            id: currentTurn.id,
            sessionId: session.id,
            candidateAnswer: null,
          },
          data: {
            candidateAnswer: parsed.data.answer,
            feedback: evaluation.evaluation.feedback,
            score: evaluation.evaluation.score,
            rubric: evaluation.evaluation.rubric as Prisma.InputJsonValue,
            answeredAt: new Date(),
          },
        });

        if (update.count !== 1) {
          throw new GraphQLError("This answer was already submitted.", {
            extensions: { code: "CONFLICT" },
          });
        }

        await tx.mockInterviewSession.update({
          where: { id: session.id },
          data: isLastQuestion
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

        return {
          answeredTurn,
          nextTurn: isLastQuestion
            ? null
            : session.turns.find((turn) => turn.position > currentTurn.position) ?? null,
        };
      });

      return {
        sessionId: session.id,
        status: isLastQuestion ? "COMPLETED" : "IN_PROGRESS",
        answeredTurn: publicTurn(saved.answeredTurn),
        nextTurn: saved.nextTurn ? publicTurn(saved.nextTurn) : null,
        overallScore: isLastQuestion ? overallScore : null,
      };
    },
  },
};