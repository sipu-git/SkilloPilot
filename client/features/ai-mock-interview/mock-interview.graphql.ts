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
    rawTranscript
    voiceStatus
    audioContentType
    audioSizeBytes
    audioDurationMs
    transcriptionError
    wordsPerMinute
    fillerWordCount
    pauseCount
    longPauseCount
    feedback
    score
    rubric {
      criterion
      score
      feedback
    }
    communicationScore
    communicationFeedback
    communicationRubric {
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
    mode
    status
    questionCount
    overallScore
    communicationScore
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
      communicationScore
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

export const CREATE_MOCK_INTERVIEW_AUDIO_UPLOAD = gql`
  mutation CreateMockInterviewAudioUpload(
    $input: CreateMockInterviewAudioUploadInput!
  ) {
    createMockInterviewAudioUpload(input: $input) {
      sessionId
      turnId
      uploadUrl
      voiceStatus
      fields {
        name
        value
      }
    }
  }
`;

export const COMPLETE_MOCK_INTERVIEW_AUDIO_UPLOAD = gql`
  mutation CompleteMockInterviewAudioUpload(
    $input: CompleteMockInterviewAudioUploadInput!
  ) {
    completeMockInterviewAudioUpload(input: $input) {
      ...MockInterviewTurnFields
    }
  }
  ${MOCK_INTERVIEW_TURN_FIELDS}
`;

export const SUBMIT_MOCK_INTERVIEW_VOICE_ANSWER = gql`
  mutation SubmitMockInterviewVoiceAnswer(
    $input: SubmitMockInterviewVoiceAnswerInput!
  ) {
    submitMockInterviewVoiceAnswer(input: $input) {
      sessionId
      status
      overallScore
      communicationScore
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
