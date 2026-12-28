export const DashboardTypesDef = `#graphql
    type DashboardProfile {
    fullName: String
    displayName: String
    headline: String
    professionalSummary: String
    currentTitle: String
    industry: String
    targetRole: String
    experienceYears: Int
    skills: [String!]!
    preferredLocations: [String!]!
    preferredWorkModes: [String!]!
    employmentTypes: [String!]!
    linkedinUrl: String
    githubUrl: String
    portfolioUrl: String
    activeResumeId: ID
    activeResume: DashboardResume
    experiences: [CareerExperienceProfile!]!
    education: [CareerEducationProfile!]!
    updatedAt: String
  }

  type CareerExperienceProfile {
    id: ID!
    companyName: String!
    jobTitle: String!
    location: String
    employmentType: String
    startDate: String
    endDate: String
    isCurrent: Boolean!
    description: String
    achievements: [String!]!
  }

  type CareerEducationProfile {
    id: ID!
    institution: String!
    degree: String
    fieldOfStudy: String
    startDate: String
    endDate: String
    grade: String
  }

  type CareerResumeItem {
    id: ID!
    originalName: String!
    status: String!
    fileSizeBytes: Int!
    createdAt: String!
    updatedAt: String!
    isActive: Boolean!
  }

  type DashboardResume {
    id: ID!
    originalName: String!
    status: String!
    updatedAt: String!
  }

  type DashboardConversation {
    id: ID!
    title: String!
    updatedAt: String!
  }

  type DashboardSummary {
    profile: DashboardProfile!
    resumeCount: Int!
    readyResumeCount: Int!
    conversationCount: Int!
    latestResume: DashboardResume
    recentConversations: [DashboardConversation!]!
  }

  input UpdateCareerProfileInput {
    displayName: String
    headline: String
    professionalSummary: String
    currentTitle: String
    industry: String
    targetRole: String
    experienceYears: Int
    skills: [String!]
    preferredLocations: [String!]
    preferredWorkModes: [String!]
    employmentTypes: [String!]
    linkedinUrl: String
    githubUrl: String
    portfolioUrl: String
    activeResumeId: ID
    experiences: [CareerExperienceInput!]
    education: [CareerEducationInput!]
  }

  input CareerExperienceInput {
    companyName: String!
    jobTitle: String!
    location: String
    employmentType: String
    startDate: String
    endDate: String
    isCurrent: Boolean
    description: String
    achievements: [String!]
  }

  input CareerEducationInput {
    institution: String!
    degree: String
    fieldOfStudy: String
    startDate: String
    endDate: String
    grade: String
  }

  extend type Query {
    dashboardSummary: DashboardSummary!
    careerProfile: DashboardProfile!
    careerResumes: [CareerResumeItem!]!
  }

  extend type Mutation {
    updateCareerProfile(input: UpdateCareerProfileInput!): DashboardProfile!
    deleteCareerResume(resumeId: ID!): Boolean!
  }
`;
