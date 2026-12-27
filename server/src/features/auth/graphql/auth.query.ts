export const AuthTypesDef = `
  type AuthUser {
    id: ID!
    email: String!
    fullName: String
    mobileNumber: String
  }

  type AuthPayload {
    user: AuthUser!
  }

  input SignUpInput {
    fullName: String!
    mobileNumber: String!
    email: String!
    password: String!
  }

  input SignInInput {
    email: String!
    password: String!
  }

  extend type Query {
    me: AuthUser
  }

  type Mutation {
    signUp(input: SignUpInput!): AuthPayload!
    signIn(input: SignInInput!): AuthPayload!
    signOut: Boolean!
  }
`;
