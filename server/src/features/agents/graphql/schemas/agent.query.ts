export const AgentTypesDef = `#graphql
  type ResumeSource {
    chunkIndex: Int!
    pageNumber: Int
    similarity: Float!
  }


  type ResumeAnswer {
    answer: String!
    sources: [ResumeSource!]!
  }

  type RequirementResumeEvidence {
    chunkId: ID!
    chunkIndex: Int!
    pageNumber: Int
    quote: String!
  }

  type RequirementMatch {
    requirementId: String!
    category: String!
    requirement: String!
    jobEvidence: String!
    status: String!
    resumeEvidence: [RequirementResumeEvidence!]!
  }

  type JobResumeMatchResult {
    comparison: [RequirementMatch!]!
  }

  input CreateResumeUploadInput {
    originalName: String!
    fileSizeBytes: Int!
  }

  type ResumeUploadField {
    name: String!
    value: String!
  }

  type ResumeUploadTicket {
    resumeId: ID!
    uploadUrl: String!
    fields: [ResumeUploadField!]!
  }

  type UploadedResume {
    id: ID!
    originalName: String!
    fileSizeBytes: Int!
    status: String!
  }

  extend type Query {
    askResumeQuestion(resumeId: ID, question: String!): ResumeAnswer!
  }

  extend type Mutation {
    createResumeUpload(input: CreateResumeUploadInput!): ResumeUploadTicket!
    completeResumeUpload(resumeId: ID!): UploadedResume!
    compareResumeToJob(
      conversationId: ID!
      resumeId: ID!
      jobDescription: String!
      regenerate: Boolean
    ): JobResumeMatchResult!
  }
`;
