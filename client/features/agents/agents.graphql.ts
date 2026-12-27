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

export const COMPARE_RESUME_TO_JOB_MUTATION = gql`
  mutation CompareResumeToJob($conversationId: ID!, $resumeId: ID!, $jobDescription: String!, $regenerate: Boolean) {
    compareResumeToJob(conversationId: $conversationId, resumeId: $resumeId, jobDescription: $jobDescription, regenerate: $regenerate) {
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

export const MY_CAREER_CONVERSATIONS = gql`
  query MyCareerConversations($limit: Int) {
    myCareerConversations(limit: $limit) {
      id
      title
      resumeId
      resumeOriginalName
      resumeFileSizeBytes
      createdAt
      updatedAt
    }
  }
`;

export const CAREER_CONVERSATION = gql`
  query CareerConversation(
    $id: ID!
    $beforeMessageId: ID
    $limit: Int
  ) {
    careerConversation(
      id: $id
      beforeMessageId: $beforeMessageId
      limit: $limit
    ) {
      conversation {
        id
        title
        resumeId
        jobDescription
        resumeOriginalName
        resumeFileSizeBytes
        createdAt
        updatedAt
      }
      messages {
        id
        role
        content
        createdAt
      }
      hasMore
      nextCursor
    }
  }
`;

export const CREATE_CAREER_CONVERSATION = gql`
  mutation CreateCareerConversation(
    $input: CreateCareerConversationInput!
  ) {
    createCareerConversation(input: $input) {
      id
      title
      resumeId
      resumeOriginalName
      resumeFileSizeBytes
      createdAt
      updatedAt
    }
  }
`;

export const SEND_CAREER_MESSAGE = gql`
  mutation SendCareerMessage($input: SendCareerMessageInput!) {
    sendCareerMessage(input: $input) {
      conversationId
      answer
      sources {
        chunkIndex
        pageNumber
        similarity
      }
    }
  }
`;

export const DELETE_CAREER_CONVERSATION = gql`
  mutation DeleteCareerConversation($id: ID!) {
    deleteCareerConversation(id: $id)
  }
`;
