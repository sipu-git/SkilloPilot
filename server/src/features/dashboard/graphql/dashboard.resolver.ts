import type { GraphQLContext } from "../../../core/graphql/schema.js";
import { requireUserId } from "../../agents/agent.util.js";
import { readCareerProfile, updateCareerProfile, type UpdateCareerProfileInput } from "../career-profile.service.js";
import { deleteCareerResume } from "../../job-analysis/delete-resume.service.js";

const emptyProfile = {
  fullName: null,
  displayName: null,
  headline: null,
  professionalSummary: null,
  currentTitle: null,
  industry: null,
  targetRole: null,
  experienceYears: null,
  skills: [] as string[],
  preferredLocations: [] as string[],
  preferredWorkModes: [] as string[],
  employmentTypes: [] as string[],
  linkedinUrl: null,
  githubUrl: null,
  portfolioUrl: null,
  activeResumeId: null,
  activeResume: null,
  experiences: [],
  education: [],
  updatedAt: null,
};

export const DashboardResolver = {
  Query: {
    dashboardSummary: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      const userId = requireUserId(context);

      const [profile, resumeCount, readyResumeCount, conversationCount, latestResume, recentConversations] =
        await Promise.all([
          readCareerProfile(context.prisma, userId),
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
        profile: profile ?? emptyProfile,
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

    careerProfile: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      const userId = requireUserId(context);
      return (await readCareerProfile(context.prisma, userId)) ?? emptyProfile;
    },

    careerResumes: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      const userId = requireUserId(context);
      const [resumes, profile] = await Promise.all([
        context.prisma.resume.findMany({
          where: { userId },
          orderBy: { createdAt: "desc" },
          select: { id: true, originalName: true, status: true, fileSizeBytes: true, createdAt: true, updatedAt: true },
        }),
        context.prisma.careerProfile.findUnique({ where: { userId }, select: { activeResumeId: true } }),
      ]);
      return resumes.map((resume) => ({
        ...resume,
        createdAt: resume.createdAt.toISOString(),
        updatedAt: resume.updatedAt.toISOString(),
        isActive: profile?.activeResumeId === resume.id,
      }));
    },
  },

  Mutation: {
    updateCareerProfile: async (
      _parent: unknown,
      args: { input: UpdateCareerProfileInput },
      context: GraphQLContext,
    ) => {
      const userId = requireUserId(context);
      return updateCareerProfile(context.prisma, userId, args.input);
    },

    deleteCareerResume: async (_parent: unknown, args: { resumeId: string }, context: GraphQLContext) => {
      const userId = requireUserId(context);
      return deleteCareerResume(context.prisma, userId, args.resumeId);
    },
  },
};
