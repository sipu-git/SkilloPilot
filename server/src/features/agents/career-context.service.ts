import { GraphQLError } from "graphql/error";
import type { GraphQLContext } from "../../core/graphql/schema.js";

type PrismaClient = GraphQLContext["prisma"];

export type CareerProfileContext = {
  displayName: string | null;
  headline: string | null;
  professionalSummary: string | null;
  currentTitle: string | null;
  industry: string | null;
  targetRole: string | null;
  experienceYears: number | null;
  skills: string[];
  preferredLocations: string[];
  preferredWorkModes: string[];
  employmentTypes: string[];
  experiences: Array<{
    companyName: string;
    jobTitle: string;
    description: string | null;
    achievements: string[];
    isCurrent: boolean;
  }>;
  education: Array<{
    institution: string;
    degree: string | null;
    fieldOfStudy: string | null;
  }>;
};

type ResolveCareerContextOptions = {
  conversationId?: string;
  requestedResumeId?: string | null;
};


export async function resolveCareerContext(
  prisma: PrismaClient,
  userId: string,
  options: ResolveCareerContextOptions = {},
) {
  const [profile, conversation] = await Promise.all([
    prisma.careerProfile.findUnique({
      where: { userId },
      select: { activeResumeId: true },
    }),
    options.conversationId
      ? prisma.careerConversation.findFirst({
          where: { id: options.conversationId, userId },
          select: { id: true, resumeId: true, jobDescription: true },
        })
      : Promise.resolve(null),
  ]);

  if (options.conversationId && !conversation) {
    throw new GraphQLError("Conversation was not found for this user.", {
      extensions: { code: "NOT_FOUND" },
    });
  }

  const requestedResumeId = options.requestedResumeId || null;
  const resumeId = requestedResumeId || conversation?.resumeId || profile?.activeResumeId || null;

  if (resumeId) {
    const resume = await prisma.resume.findFirst({
      where: { id: resumeId, userId, status: "READY" },
      select: { id: true },
    });

    if (!resume) {
      throw new GraphQLError("A ready resume was not found for this user.", {
        extensions: { code: requestedResumeId ? "BAD_USER_INPUT" : "NOT_FOUND" },
      });
    }
  }

  return {
    conversation,
    resumeId,
  };
}

export async function readCareerProfileContext(
  prisma: PrismaClient,
  userId: string,
): Promise<CareerProfileContext | null> {
  const profile = await prisma.careerProfile.findUnique({
    where: { userId },
    select: {
      displayName: true,
      headline: true,
      professionalSummary: true,
      currentTitle: true,
      industry: true,
      targetRole: true,
      experienceYears: true,
      skills: true,
      preferredLocations: true,
      preferredWorkModes: true,
      employmentTypes: true,
      experiences: {
        select: {
          companyName: true,
          jobTitle: true,
          description: true,
          achievements: true,
          isCurrent: true,
        },
        orderBy: [{ isCurrent: "desc" }, { startDate: "desc" }],
        take: 8,
      },
      education: {
        select: { institution: true, degree: true, fieldOfStudy: true },
        orderBy: { endDate: "desc" },
      },
    },
  });

  if (!profile) return null;

  return {
    displayName: profile.displayName,
    headline: profile.headline,
    professionalSummary: profile.professionalSummary?.slice(0, 1_800) ?? null,
    currentTitle: profile.currentTitle,
    industry: profile.industry,
    targetRole: profile.targetRole,
    experienceYears: profile.experienceYears,
    skills: profile.skills,
    preferredLocations: profile.preferredLocations,
    preferredWorkModes: profile.preferredWorkModes,
    employmentTypes: profile.employmentTypes,
    experiences: profile.experiences.map((experience) => ({
      ...experience,
      description: experience.description?.slice(0, 900) ?? null,
      achievements: experience.achievements.slice(0, 5).map((item) => item.slice(0, 300)),
    })),
    education: profile.education,
  };
}
