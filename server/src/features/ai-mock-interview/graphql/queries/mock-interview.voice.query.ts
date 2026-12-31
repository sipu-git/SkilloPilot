export const MockInterviewVoiceTypesDef = `#graphql
  type MockInterviewUploadField {
    name: String!
    value: String!
  }

  type MockInterviewAudioUpload {
    sessionId: ID!
    turnId: ID!
    uploadUrl: String!
    fields: [MockInterviewUploadField!]!
    voiceStatus: MockInterviewVoiceStatus!
  }

  input CreateMockInterviewAudioUploadInput {
    sessionId: ID!
    turnId: ID!
    contentType: String!
    fileSizeBytes: Int!
    audioDurationMs: Int!
  }

  input CompleteMockInterviewAudioUploadInput {
    sessionId: ID!
    turnId: ID!
  }

  input SubmitMockInterviewVoiceAnswerInput {
    sessionId: ID!
    turnId: ID!
    editedTranscript: String!
  }

  extend type Mutation {
    createMockInterviewAudioUpload(
      input: CreateMockInterviewAudioUploadInput!
    ): MockInterviewAudioUpload!

    completeMockInterviewAudioUpload(
      input: CompleteMockInterviewAudioUploadInput!
    ): MockInterviewTurn!

    submitMockInterviewVoiceAnswer(
      input: SubmitMockInterviewVoiceAnswerInput!
    ): MockInterviewAnswerResult!
  }
`;
