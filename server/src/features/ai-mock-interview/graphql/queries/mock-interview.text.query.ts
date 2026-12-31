export const MockInterviewTextTypesDef = `#graphql
  extend type Mutation {
    startMockInterview(input: StartMockInterviewInput!): MockInterviewSession!
    submitMockInterviewAnswer(
      input: SubmitMockInterviewAnswerInput!
    ): MockInterviewAnswerResult!
  }
`;
