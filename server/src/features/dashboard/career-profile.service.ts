import { GraphQLError } from "graphql/error";
import { z } from "zod";
import type { GraphQLContext } from "../../core/graphql/schema.js";
import { badInput, CareerProfileUtils } from "./utils/dashboard.util.js";

type PrismaClient = GraphQLContext["prisma"];

export interface UpdateCareerProfileInput {
  displayName?: string | null;
  headline?: string | null;
  professionalSummary?: string | null;
  currentTitle?: string | null;
  industry?: string | null;
  targetRole?: string | null;
  experienceYears?: number | null;
  skills?: string[] | null;
  preferredLocations?: string[] | null;
  preferredWorkModes?: string[] | null;
  employmentTypes?: string[] | null;
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  activeResumeId?: string | null;
  experiences?: CareerExperienceInput[] | null;
  education?: CareerEducationInput[] | null;
}

interface CareerExperienceInput {
  companyName: string;
  jobTitle: string;
  location?: string | null;
  employmentType?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  isCurrent?: boolean | null;
  description?: string | null;
  achievements?: string[] | null;
}

interface CareerEducationInput {
  institution: string;
  degree?: string | null;
  fieldOfStudy?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  grade?: string | null;
}

function cleanDate(value: string | null | undefined, label: string) {
  if (value == null || value.trim() === "") return null;
  const dateOnly = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) badInput(`${label} must use YYYY-MM-DD format.`);
  const parsed = new Date(`${dateOnly}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== dateOnly) badInput(`${label} is not a valid date.`);
  return parsed;
}

function cleanExperiences(values: CareerExperienceInput[]) {
  if (values.length > 30) badInput("A profile can contain at most 30 experience entries.");
  return values.map((value) => {
    const companyName = CareerProfileUtils.cleanOptionalText(value.companyName, 160, "Company name");
    const jobTitle = CareerProfileUtils.cleanOptionalText(value.jobTitle, 160, "Job title");
    if (!companyName || !jobTitle) badInput("Every experience entry needs a company and job title.");
    const startDate = cleanDate(value.startDate, "Experience start date");
    const endDate = cleanDate(value.endDate, "Experience end date");
    if (startDate && endDate && endDate < startDate) badInput("Experience end date cannot be before its start date.");
    return {
      companyName,
      jobTitle,
      location: CareerProfileUtils.cleanOptionalText(value.location, 120, "Experience location") ?? null,
      employmentType: CareerProfileUtils.cleanOptionalText(value.employmentType, 40, "Employment type") ?? null,
      startDate,
      endDate: value.isCurrent ? null : endDate,
      isCurrent: value.isCurrent ?? false,
      description: CareerProfileUtils.cleanOptionalText(value.description, 5_000, "Experience description") ?? null,
      achievements: CareerProfileUtils.cleanStringList(value.achievements, 20, 500, "Achievements") ?? [],
    };
  });
}

function cleanEducation(values: CareerEducationInput[]) {
  if (values.length > 20) badInput("A profile can contain at most 20 education entries.");
  return values.map((value) => {
    const institution = CareerProfileUtils.cleanOptionalText(value.institution, 180, "Institution");
    if (!institution) badInput("Every education entry needs an institution.");
    const startDate = cleanDate(value.startDate, "Education start date");
    const endDate = cleanDate(value.endDate, "Education end date");
    if (startDate && endDate && endDate < startDate) badInput("Education end date cannot be before its start date.");
    return {
      institution,
      degree: CareerProfileUtils.cleanOptionalText(value.degree, 160, "Degree") ?? null,
      fieldOfStudy: CareerProfileUtils.cleanOptionalText(value.fieldOfStudy, 160, "Field of study") ?? null,
      startDate,
      endDate,
      grade: CareerProfileUtils.cleanOptionalText(value.grade, 80, "Grade") ?? null,
    };
  });
}

export async function readCareerProfile(prisma: PrismaClient, userId: string) {
  const [user, profile] = await Promise.all([
    prisma.authUser.findUnique({
      where: { id: userId },
      select: { fullname: true },
    }),
    prisma.careerProfile.findUnique({
      where: { userId },
      include: {
        activeResume: true,
        experiences: { orderBy: [{ isCurrent: "desc" }, { startDate: "desc" }] },
        education: { orderBy: { endDate: "desc" } },
      },
    }),
  ]);

  if (!profile) {
    return {
      fullName: user?.fullname ?? null,
      displayName: null,
      headline: null,
      professionalSummary: null,
      currentTitle: null,
      industry: null,
      targetRole: null,
      experienceYears: null,
      skills: [],
      preferredLocations: [],
      preferredWorkModes: [],
      employmentTypes: [],
      linkedinUrl: null,
      githubUrl: null,
      portfolioUrl: null,
      activeResumeId: null,
      activeResume: null,
      experiences: [],
      education: [],
      updatedAt: null,
    };
  }

  return {
    fullName: user?.fullname ?? null,
    displayName: profile.displayName,
    headline: profile.headline,
    professionalSummary: profile.professionalSummary,
    currentTitle: profile.currentTitle,
    industry: profile.industry,
    targetRole: profile.targetRole,
    experienceYears: profile.experienceYears,
    skills: profile.skills,
    preferredLocations: profile.preferredLocations,
    preferredWorkModes: profile.preferredWorkModes,
    employmentTypes: profile.employmentTypes,
    linkedinUrl: profile.linkedinUrl,
    githubUrl: profile.githubUrl,
    portfolioUrl: profile.portfolioUrl,
    activeResumeId: profile.activeResumeId,
    activeResume: profile.activeResume
      ? {
        id: profile.activeResume.id,
        originalName: profile.activeResume.originalName,
        status: profile.activeResume.status,
        updatedAt: profile.activeResume.updatedAt.toISOString(),
      }
      : null,
    experiences: profile.experiences.map((experience) => ({
      id: experience.id,
      companyName: experience.companyName,
      jobTitle: experience.jobTitle,
      location: experience.location,
      employmentType: experience.employmentType,
      startDate: experience.startDate?.toISOString().slice(0, 10) ?? null,
      endDate: experience.endDate?.toISOString().slice(0, 10) ?? null,
      isCurrent: experience.isCurrent,
      description: experience.description,
      achievements: experience.achievements,
    })),
    education: profile.education.map((item) => ({
      id: item.id,
      institution: item.institution,
      degree: item.degree,
      fieldOfStudy: item.fieldOfStudy,
      startDate: item.startDate?.toISOString().slice(0, 10) ?? null,
      endDate: item.endDate?.toISOString().slice(0, 10) ?? null,
      grade: item.grade,
    })),
    updatedAt: profile.updatedAt.toISOString(),
  };
}

export async function updateCareerProfile(
  prisma: PrismaClient,
  userId: string,
  input: UpdateCareerProfileInput,
) {
  const displayName = CareerProfileUtils.cleanOptionalText(input.displayName, 120, "Display name");
  const headline = CareerProfileUtils.cleanOptionalText(input.headline, 180, "Professional headline");
  const professionalSummary = CareerProfileUtils.cleanOptionalText(input.professionalSummary, 5_000, "Professional summary");
  const currentTitle = CareerProfileUtils.cleanOptionalText(input.currentTitle, 160, "Current title");
  const industry = CareerProfileUtils.cleanOptionalText(input.industry, 120, "Industry");
  const targetRole = CareerProfileUtils.cleanOptionalText(input.targetRole, 160, "Target role");
  const skills = CareerProfileUtils.cleanStringList(input.skills, 60, 80, "Skills");
  const preferredLocations = CareerProfileUtils.cleanStringList(input.preferredLocations, 10, 120, "Preferred locations",);
  const preferredWorkModes = CareerProfileUtils.cleanStringList(input.preferredWorkModes, 3, 24, "Preferred work modes");
  const employmentTypes = CareerProfileUtils.cleanStringList(input.employmentTypes, 6, 40, "Employment types");
  const linkedinUrl = CareerProfileUtils.cleanOptionalText(input.linkedinUrl, 512, "LinkedIn URL");
  const githubUrl = CareerProfileUtils.cleanOptionalText(input.githubUrl, 512, "GitHub URL");
  const portfolioUrl = CareerProfileUtils.cleanOptionalText(input.portfolioUrl, 512, "Portfolio URL");
  const experiences = input.experiences == null ? undefined : cleanExperiences(input.experiences);
  const education = input.education == null ? undefined : cleanEducation(input.education);

  for (const [label, value] of [["LinkedIn URL", linkedinUrl], ["GitHub URL", githubUrl], ["Portfolio URL", portfolioUrl]] as const) {
    if (value && !z.string().url().safeParse(value).success) badInput(`${label} must be a valid URL.`);
  }

  if (input.experienceYears != null && (!Number.isInteger(input.experienceYears) || input.experienceYears < 0 || input.experienceYears > 80)
  ) {
    badInput("Experience years must be a whole number from 0 to 80.");
  }

  let activeResumeId = input.activeResumeId;
  if (activeResumeId != null) {
    const parsedId = z.string().uuid().safeParse(activeResumeId);
    if (!parsedId.success) badInput("Choose a valid resume.");

    const ownedReadyResume = await prisma.resume.findFirst({
      where: {
        id: activeResumeId,
        userId,
        status: "READY",
      },
      select: { id: true },
    });

    if (!ownedReadyResume) {
      badInput("Choose a ready resume from your account.");
    }
  }

  const update: {
    displayName?: string | null; headline?: string | null; professionalSummary?: string | null;
    currentTitle?: string | null; industry?: string | null; targetRole?: string | null; experienceYears?: number | null;
    skills?: string[]; preferredLocations?: string[]; preferredWorkModes?: string[]; employmentTypes?: string[];
    linkedinUrl?: string | null; githubUrl?: string | null; portfolioUrl?: string | null; activeResumeId?: string | null;
    experiences?: { deleteMany: Record<string, never>; create: ReturnType<typeof cleanExperiences> };
    education?: { deleteMany: Record<string, never>; create: ReturnType<typeof cleanEducation> };
  } = {};

  if (displayName !== undefined) update.displayName = displayName;
  if (headline !== undefined) update.headline = headline;
  if (professionalSummary !== undefined) update.professionalSummary = professionalSummary;
  if (currentTitle !== undefined) update.currentTitle = currentTitle;
  if (industry !== undefined) update.industry = industry;
  if (targetRole !== undefined) update.targetRole = targetRole;
  if (input.experienceYears !== undefined) {
    update.experienceYears = input.experienceYears;
  }
  if (skills !== undefined) update.skills = skills;
  if (preferredLocations !== undefined) {
    update.preferredLocations = preferredLocations;
  }
  if (preferredWorkModes !== undefined) update.preferredWorkModes = preferredWorkModes;
  if (employmentTypes !== undefined) update.employmentTypes = employmentTypes;
  if (linkedinUrl !== undefined) update.linkedinUrl = linkedinUrl;
  if (githubUrl !== undefined) update.githubUrl = githubUrl;
  if (portfolioUrl !== undefined) update.portfolioUrl = portfolioUrl;
  if (experiences !== undefined) update.experiences = { deleteMany: {}, create: experiences };
  if (education !== undefined) update.education = { deleteMany: {}, create: education };
  if (input.activeResumeId !== undefined) {
    activeResumeId = input.activeResumeId;
    update.activeResumeId = activeResumeId;
  }

  await prisma.careerProfile.upsert({
    where: { userId },
    create: {
      userId,
      displayName: displayName ?? null,
      headline: headline ?? null,
      professionalSummary: professionalSummary ?? null,
      currentTitle: currentTitle ?? null,
      industry: industry ?? null,
      targetRole: targetRole ?? null,
      experienceYears: input.experienceYears ?? null,
      skills: skills ?? [],
      preferredLocations: preferredLocations ?? [],
      preferredWorkModes: preferredWorkModes ?? [],
      employmentTypes: employmentTypes ?? [],
      linkedinUrl: linkedinUrl ?? null,
      githubUrl: githubUrl ?? null,
      portfolioUrl: portfolioUrl ?? null,
      activeResumeId: activeResumeId ?? null,
      ...(experiences === undefined ? {} : { experiences: { create: experiences } }),
      ...(education === undefined ? {} : { education: { create: education } }),
    },
    update,
  });

  const profile = await readCareerProfile(prisma, userId);
  if (!profile) {
    throw new GraphQLError("Career profile could not be loaded after saving.", {
      extensions: { code: "INTERNAL_SERVER_ERROR" },
    });
  }

  return profile;
}
