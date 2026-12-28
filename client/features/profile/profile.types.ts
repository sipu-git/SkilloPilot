import type { ProfileResume } from "@/features/profile/profile.graphql";

export interface CareerEducationDraft {
  clientId: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  grade: string;
}

export type ProfileSectionId =
  | "basic-information"
  | "education-details"
  | "skills"
  | "experience"
  | "goals"
  | "preferred-locations"
  | "resumes";

export interface ProfileDraft {
  displayName: string;
  headline: string;
  professionalSummary: string;
  currentTitle: string;
  industry: string;
  targetRole: string;
  experienceYears: string;
  skillsText: string;
  locationsText: string;
  workModesText: string;
  employmentTypesText: string;
  linkedinUrl: string;
  githubUrl: string;
  portfolioUrl: string;
  activeResumeId: string;
  education: CareerEducationDraft[];
}

export interface ProfileFieldChange {
  displayName: (value: string) => void;
  headline: (value: string) => void;
  professionalSummary: (value: string) => void;
  currentTitle: (value: string) => void;
  industry: (value: string) => void;
  targetRole: (value: string) => void;
  experienceYears: (value: string) => void;
  skillsText: (value: string) => void;
  locationsText: (value: string) => void;
  workModesText: (value: string) => void;
  employmentTypesText: (value: string) => void;
  linkedinUrl: (value: string) => void;
  githubUrl: (value: string) => void;
  portfolioUrl: (value: string) => void;
  activeResumeId: (value: string) => void;
  education: (value: CareerEducationDraft[]) => void;
}

export type ProfileResumeOption = ProfileResume;
