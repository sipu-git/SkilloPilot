import { gql } from "@apollo/client";

export const CAREER_PROFILE_PAGE_QUERY = gql`
  query CareerProfile {
    careerProfile {
      fullName
      displayName
      headline
      professionalSummary
      currentTitle
      industry
      targetRole
      experienceYears
      skills
      preferredLocations
      preferredWorkModes
      employmentTypes
      linkedinUrl
      githubUrl
      portfolioUrl
      activeResumeId
      activeResume {
        id
        originalName
        status
        updatedAt
      }
      experiences {
        id
        companyName
        jobTitle
        location
        employmentType
        startDate
        endDate
        isCurrent
        description
        achievements
      }
      education {
        id
        institution
        degree
        fieldOfStudy
        startDate
        endDate
        grade
      }
      updatedAt
    }
  }
`;

export const CAREER_RESUMES_QUERY = gql`
  query CareerResumes {
    careerResumes {
      id
      originalName
      status
      fileSizeBytes
      createdAt
      updatedAt
      isActive
    }
  }
`;

export const DELETE_CAREER_RESUME_MUTATION = gql`
  mutation DeleteCareerResume($resumeId: ID!) {
    deleteCareerResume(resumeId: $resumeId)
  }
`;

export const UPDATE_CAREER_PROFILE_MUTATION = gql`
  mutation UpdateCareerProfile($input: UpdateCareerProfileInput!) {
    updateCareerProfile(input: $input) {
      fullName
      displayName
      headline
      professionalSummary
      currentTitle
      industry
      targetRole
      experienceYears
      skills
      preferredLocations
      preferredWorkModes
      employmentTypes
      linkedinUrl
      githubUrl
      portfolioUrl
      activeResumeId
      activeResume {
        id
        originalName
        status
        updatedAt
      }
      experiences {
        id
        companyName
        jobTitle
        location
        employmentType
        startDate
        endDate
        isCurrent
        description
        achievements
      }
      education {
        id
        institution
        degree
        fieldOfStudy
        startDate
        endDate
        grade
      }
      updatedAt
    }
  }
`;

export interface ProfileResume {
  id: string;
  originalName: string;
  status: string;
  updatedAt: string;
}

export interface CareerProfile {
  fullName: string | null;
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
  linkedinUrl: string | null;
  githubUrl: string | null;
  portfolioUrl: string | null;
  activeResumeId: string | null;
  activeResume: ProfileResume | null;
  experiences: CareerExperience[];
  education: CareerEducation[];
  updatedAt: string | null;
}

export interface CareerExperience {
  id: string;
  companyName: string;
  jobTitle: string;
  location: string | null;
  employmentType: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  achievements: string[];
}

export interface CareerEducation {
  id: string;
  institution: string;
  degree: string | null;
  fieldOfStudy: string | null;
  startDate: string | null;
  endDate: string | null;
  grade: string | null;
}

export interface CareerEducationInput {
  institution: string;
  degree?: string | null;
  fieldOfStudy?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  grade?: string | null;
}

export interface CareerProfilePageData {
  careerProfile: CareerProfile;
}

export interface CareerResumesData {
  careerResumes: (ProfileResume & { fileSizeBytes: number; createdAt: string | null; isActive: boolean })[];
}

export interface UpdateCareerProfileInput {
  displayName?: string | null;
  headline?: string | null;
  professionalSummary?: string | null;
  currentTitle?: string | null;
  industry?: string | null;
  targetRole?: string | null;
  experienceYears?: number | null;
  skills?: string[];
  preferredLocations?: string[];
  preferredWorkModes?: string[];
  employmentTypes?: string[];
  linkedinUrl?: string | null;
  githubUrl?: string | null;
  portfolioUrl?: string | null;
  activeResumeId?: string | null;
  experiences?: Omit<CareerExperience, "id">[];
  education?: CareerEducationInput[];
}

export interface UpdateCareerProfileData {
  updateCareerProfile: CareerProfile;
}
