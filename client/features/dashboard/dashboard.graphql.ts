import { gql } from "@apollo/client";

export const DASHBOARD_SUMMARY_QUERY = gql`
  query DashboardSummary {
    dashboardSummary {
      profile {
        fullName
        displayName
        targetRole
        experienceYears
      }
      resumeCount
      readyResumeCount
      conversationCount
      latestResume {
        id
        originalName
        status
        updatedAt
      }
      recentConversations {
        id
        title
        updatedAt
      }
    }
  }
`;

export const UPDATE_CAREER_PROFILE_MUTATION = gql`
  mutation UpdateCareerProfile($input: UpdateCareerProfileInput!) {
    updateCareerProfile(input: $input) {
      fullName
      displayName
      targetRole
      experienceYears
    }
  }
`;

export interface DashboardSummary {
  profile: {
    fullName: string | null;
    displayName: string | null;
    targetRole: string | null;
    experienceYears: number | null;
  };
  resumeCount: number;
  readyResumeCount: number;
  conversationCount: number;
  latestResume: {
    id: string;
    originalName: string;
    status: string;
    updatedAt: string;
  } | null;
  recentConversations: Array<{ id: string; title: string; updatedAt: string }>;
}

export interface DashboardSummaryData {
  dashboardSummary: DashboardSummary;
}

export interface UpdateCareerProfileData {
  updateCareerProfile: DashboardSummary["profile"];
}
