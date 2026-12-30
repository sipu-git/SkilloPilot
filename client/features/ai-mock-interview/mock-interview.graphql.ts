import { gql } from "@apollo/client";

const MOCK_INTERVIEW_TURN_FIELDS = gql`
  fragment MockInterviewTurnFields on MockInterviewTurn {
    id
    position
    topic
    difficulty
    question
    isFollowUp
    candidateAnswer
    feedback
    score
    rubric {
      criterion
      score
      feedback
    }
    createdAt
    answeredAt
  }
`;

const MOCK_INTERVIEW_SESSION_FIELDS = gql`
  fragment MockInterviewSessionFields on MockInterviewSession {
    id
    resumeId
    resumeName
    targetRole
    jobDescription
    status
    questionCount
    overallScore
    createdAt
    updatedAt
    completedAt
    turns {
      ...MockInterviewTurnFields
    }
  }
  ${MOCK_INTERVIEW_TURN_FIELDS}
`;

export const MY_MOCK_INTERVIEW_SESSIONS = gql`
  query MyMockInterviewSessions($limit: Int) {
    myMockInterviewSessions(limit: $limit) {
      ...MockInterviewSessionFields
    }
  }
  ${MOCK_INTERVIEW_SESSION_FIELDS}
`;

export const START_MOCK_INTERVIEW = gql`
  mutation StartMockInterview($input: StartMockInterviewInput!) {
    startMockInterview(input: $input) {
      ...MockInterviewSessionFields
    }
  }
  ${MOCK_INTERVIEW_SESSION_FIELDS}
`;

export const SUBMIT_MOCK_INTERVIEW_ANSWER = gql`
  mutation SubmitMockInterviewAnswer($input: SubmitMockInterviewAnswerInput!) {
    submitMockInterviewAnswer(input: $input) {
      sessionId
      status
      overallScore
      answeredTurn {
        ...MockInterviewTurnFields
      }
      nextTurn {
        ...MockInterviewTurnFields
      }
    }
  }
  ${MOCK_INTERVIEW_TURN_FIELDS}
`;
