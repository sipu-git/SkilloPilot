import { gql } from "@apollo/client";

export const START_DAILY_PRACTICE = gql`
  mutation StartDailyPractice($timezone: String!) {
    startDailyPractice(timezone: $timezone) {
      id
      localDate
      status
      topics
      score
      completedAt
      questions {
        id
        position
        topic
        difficulty
        prompt
        options
      }
    }
  }
`;

export const SUBMIT_DAILY_PRACTICE = gql`
  mutation SubmitDailyPractice(
    $sessionId: ID!
    $answers: [SubmitDailyPracticeAnswerInput!]!
  ) {
    submitDailyPractice(sessionId: $sessionId, answers: $answers) {
      sessionId
      score
      correctCount
      questionCount
      completedAt
      answers {
        questionId
        selectedOptionIndex
        correctOptionIndex
        isCorrect
        explanation
        topic
      }
    }
  }
`;
