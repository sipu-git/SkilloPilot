import { gql } from "@apollo/client";

export const ASK_RESUME_QUESTION_QUERY = gql`
  query AskResumeQuestion($resumeId: ID, $question: String!) {
    askResumeQuestion(resumeId: $resumeId, question: $question) {
      answer
      sources {
        chunkIndex
        pageNumber
        similarity
      }
    }
  }
`;

export const COMPARE_RESUME_TO_JOB_QUERY = gql`
  query CompareResumeToJob($resumeId: ID!, $jobDescription: String!) {
    compareResumeToJob(resumeId: $resumeId, jobDescription: $jobDescription) {
      comparison {
        requirementId
        category
        requirement
        jobEvidence
        status
        resumeEvidence {
          chunkId
          chunkIndex
          pageNumber
          quote
        }
      }
    }
  }
`;

export const CREATE_RESUME_UPLOAD_MUTATION = gql`
  mutation CreateResumeUpload($input: CreateResumeUploadInput!) {
    createResumeUpload(input: $input) {
      resumeId
      uploadUrl
      fields {
        name
        value
      }
    }
  }
`;

export const COMPLETE_RESUME_UPLOAD_MUTATION = gql`
  mutation CompleteResumeUpload($resumeId: ID!) {
    completeResumeUpload(resumeId: $resumeId) {
      id
      originalName
      fileSizeBytes
      status
    }
  }
`;
