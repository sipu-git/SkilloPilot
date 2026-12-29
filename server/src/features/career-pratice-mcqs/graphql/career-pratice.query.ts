export const DailyPracticeTypesDef = `#graphql
  type DailyPracticeQuestion {
    id: ID!
    position: Int!
    topic: String!
    difficulty: String!
    prompt: String!
    options: [String!]!
  }

  type DailyPracticeSession {
    id: ID!
    localDate: String!
    status: String!
    topics: [String!]!
    score: Int
    completedAt: String
    questions: [DailyPracticeQuestion!]!
  }

  type DailyPracticeAnswerResult {
    questionId: ID!
    selectedOptionIndex: Int!
    correctOptionIndex: Int!
    isCorrect: Boolean!
    explanation: String!
    topic: String!
  }

  type DailyPracticeResult {
    sessionId: ID!
    score: Int!
    correctCount: Int!
    questionCount: Int!
    completedAt: String!
    answers: [DailyPracticeAnswerResult!]!
  }

  input SubmitDailyPracticeAnswerInput {
    questionId: ID!
    selectedOptionIndex: Int!
  }

  extend type Mutation {
    startDailyPractice(timezone: String!): DailyPracticeSession!
    submitDailyPractice(sessionId: ID!, answers: [SubmitDailyPracticeAnswerInput!]!): DailyPracticeResult!
  }
`;
