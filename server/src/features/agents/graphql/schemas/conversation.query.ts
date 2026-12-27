export const ConversationTypesDef = `#graphql
type CareerConversationSummary {
  id: ID!
  title: String!
  resumeId: ID
  resumeOriginalName: String
  resumeFileSizeBytes: Int
  jobDescription: String
  createdAt: String!
  updatedAt: String!
}
type CareerConversationMessage {
  id: ID!
  role: String!
  content: String!
  createdAt: String!
}

type CareerConversationPage {
  conversation: CareerConversationSummary!
  messages: [CareerConversationMessage!]!
  hasMore: Boolean!
  nextCursor: ID
}

type CareerChatAnswer {
  conversationId: ID!
  answer: String!
  sources: [ResumeSource!]!
}

input CreateCareerConversationInput {
  resumeId: ID
  jobDescription: String
  title: String
}

input SendCareerMessageInput {
  resumeId:ID
  conversationId: ID!
  question: String!
  regenerate: Boolean
}
extend type Query {
  myCareerConversations(limit: Int): [CareerConversationSummary!]!

  careerConversation(
    id: ID!
    beforeMessageId: ID
    limit: Int
  ): CareerConversationPage!
}

extend type Mutation {
  createCareerConversation(
    input: CreateCareerConversationInput!
  ): CareerConversationSummary!

  sendCareerMessage(
    input: SendCareerMessageInput!
  ): CareerChatAnswer!
  deleteCareerConversation(id: ID!): Boolean!
}
`
