import { GraphQLError } from "graphql/error";
import type { GraphQLContext } from "../../../core/graphql/schema.js";
import { requireUserId } from "../../agents/agent.util.js";

interface UpdateCareerProfileInput {
  displayName?: string | null;
  targetRole?: string | null;
  experienceYears?: number | null;
}

function cleanOptional(value: string | null | undefined, maxLength: number, label: string) {
  if (value == null) return value;
  const clean = value.trim();
  if (clean.length > maxLength) {
    throw new GraphQLError(`${label} must be ${maxLength} characters or fewer.`, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
  return clean || null;
}

export const DashboardResolver = {
  Query: {
    dashboardSummary: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const [user, profile, resumeCount, readyResumeCount, conversationCount, latestResume, recentConversations] =
        await Promise.all([
          context.prisma.authUser.findUnique({
            where: { id: userId },
            select: { fullname: true },
          }),
          context.prisma.careerProfile.findUnique({ where: { userId } }),
          context.prisma.resume.count({ where: { userId } }),
          context.prisma.resume.count({ where: { userId, status: "READY" } }),
          context.prisma.careerConversation.count({ where: { userId } }),
          context.prisma.resume.findFirst({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            select: { id: true, originalName: true, status: true, updatedAt: true },
          }),
          context.prisma.careerConversation.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            take: 4,
            select: { id: true, title: true, updatedAt: true },
          }),
        ]);

      return {
        profile: {
          fullName: user?.fullname ?? null,
          displayName: profile?.displayName ?? null,
          targetRole: profile?.targetRole ?? null,
          experienceYears: profile?.experienceYears ?? null,
        },
        resumeCount,
        readyResumeCount,
        conversationCount,
        latestResume: latestResume
          ? { ...latestResume, updatedAt: latestResume.updatedAt.toISOString() }
          : null,
        recentConversations: recentConversations.map((conversation) => ({
          ...conversation,
          updatedAt: conversation.updatedAt.toISOString(),
        })),
      };
    },
  },
  Mutation: {
    updateCareerProfile: async (
      _parent: unknown,
      args: { input: UpdateCareerProfileInput },
      context: GraphQLContext
    ) => {
      const userId = requireUserId(context);
      const { input } = args;
      const displayName = cleanOptional(input.displayName, 120, "Display name");
      const targetRole = cleanOptional(input.targetRole, 160, "Target role");
      const experienceYears = input.experienceYears;

      if (
        experienceYears !== undefined &&
        experienceYears !== null &&
        (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 80)
      ) {
        throw new GraphQLError("Experience years must be a whole number from 0 to 80.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      const update: UpdateCareerProfileInput = {};
      if (displayName !== undefined) update.displayName = displayName;
      if (targetRole !== undefined) update.targetRole = targetRole;
      if (experienceYears !== undefined) update.experienceYears = experienceYears;

      const profile = await context.prisma.careerProfile.upsert({
        where: { userId },
        create: {
          userId,
          displayName: displayName ?? null,
          targetRole: targetRole ?? null,
          experienceYears: experienceYears ?? null,
        },
        update,
      });
      const user = await context.prisma.authUser.findUnique({
        where: { id: userId },
        select: { fullname: true },
      });
      return {
        fullName: user?.fullname ?? null,
        displayName: profile.displayName,
        targetRole: profile.targetRole,
        experienceYears: profile.experienceYears,
      };
    },
  },
};
