export const MockInterviewTypesDef = `#graphql
  type MockInterviewRubricItem {
    criterion: String!
    score: Int!
    feedback: String!
  }

  type MockInterviewTurn {
    id: ID!
    position: Int!
    topic: String!
    difficulty: String!
    question: String!
    isFollowUp: Boolean!
    candidateAnswer: String
    feedback: String
    score: Int
    rubric: [MockInterviewRubricItem!]
    createdAt: String!
    answeredAt: String
  }

  type MockInterviewSession {
    id: ID!
    resumeId: ID
    resumeName: String
    targetRole: String
    jobDescription: String!
    status: String!
    questionCount: Int!
    overallScore: Int
    createdAt: String!
    updatedAt: String!
    completedAt: String
    turns: [MockInterviewTurn!]!
  }

  type MockInterviewAnswerResult {
    sessionId: ID!
    status: String!
    answeredTurn: MockInterviewTurn!
    nextTurn: MockInterviewTurn
    overallScore: Int
  }

  input StartMockInterviewInput {
    resumeId: ID
    jobDescription: String!
    questionCount: Int
  }

  input SubmitMockInterviewAnswerInput {
    sessionId: ID!
    turnId: ID!
    answer: String!
  }

  extend type Query {
    myMockInterviewSessions(limit: Int): [MockInterviewSession!]!
    mockInterviewSession(id: ID!): MockInterviewSession!
  }

  extend type Mutation {
    startMockInterview(input: StartMockInterviewInput!): MockInterviewSession!
    submitMockInterviewAnswer(
      input: SubmitMockInterviewAnswerInput!
    ): MockInterviewAnswerResult!
  }
`;