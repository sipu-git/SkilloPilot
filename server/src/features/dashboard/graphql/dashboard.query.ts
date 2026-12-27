export const DashboardTypesDef = `#graphql
  type DashboardProfile {
    fullName: String
    displayName: String
    targetRole: String
    experienceYears: Int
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
    targetRole: String
    experienceYears: Int
  }

  extend type Query {
    dashboardSummary: DashboardSummary!
  }

  extend type Mutation {
    updateCareerProfile(input: UpdateCareerProfileInput!): DashboardProfile!
  }
`;
