export const MockInterviewSharedTypesDef = `#graphql
  enum MockInterviewMode {
    TEXT
    VOICE
  }

  enum MockInterviewSessionStatus {
    PREPARING
    IN_PROGRESS
    COMPLETED
    FAILED
  }

  enum MockInterviewVoiceStatus {
    NOT_REQUIRED
    UPLOAD_PENDING
    TRANSCRIBING
    TRANSCRIBED
    EVALUATING
    COMPLETED
    FAILED
  }

  enum MockInterviewDifficulty {
    EASY
    MEDIUM
    HARD
  }

  type MockInterviewRubricItem {
    criterion: String!
    score: Int!
    feedback: String!
  }

  type MockInterviewCommunicationMetric {
    criterion: String!
    score: Int!
    feedback: String!
  }

  type MockInterviewCommunicationReport {
    overallScore: Int!
    fluencyScore: Int!
    grammarScore: Int!
    vocabularyScore: Int!
    clarityScore: Int!
    structureScore: Int!
    fillerControlScore: Int!
    paceScore: Int!
    summary: String!
    strengths: [String!]!
    focusAreas: [String!]!
    recommendations: [String!]!
  }

  type MockInterviewTurn {
    id: ID!
    position: Int!
    topic: String!
    difficulty: MockInterviewDifficulty!
    question: String!
    isFollowUp: Boolean!
    candidateAnswer: String
    rawTranscript: String
    voiceStatus: MockInterviewVoiceStatus!
    audioContentType: String
    audioSizeBytes: Int
    audioDurationMs: Int
    transcriptionError: String
    wordsPerMinute: Int
    fillerWordCount: Int
    pauseCount: Int
    longPauseCount: Int
    feedback: String
    score: Int
    rubric: [MockInterviewRubricItem!]
    communicationScore: Int
    communicationFeedback: String
    communicationRubric: [MockInterviewCommunicationMetric!]
    createdAt: String!
    answeredAt: String
  }

  type MockInterviewSession {
    id: ID!
    resumeId: ID
    resumeName: String
    targetRole: String
    jobDescription: String!
    mode: MockInterviewMode!
    status: MockInterviewSessionStatus!
    questionCount: Int!
    overallScore: Int
    communicationScore: Int
    communicationReport: MockInterviewCommunicationReport
    createdAt: String!
    updatedAt: String!
    completedAt: String
    turns: [MockInterviewTurn!]!
  }

  type MockInterviewAnswerResult {
    sessionId: ID!
    status: MockInterviewSessionStatus!
    answeredTurn: MockInterviewTurn!
    nextTurn: MockInterviewTurn
    overallScore: Int
    communicationScore: Int
  }

  input StartMockInterviewInput {
    resumeId: ID
    jobDescription: String!
    questionCount: Int
    mode: MockInterviewMode = TEXT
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
`;
