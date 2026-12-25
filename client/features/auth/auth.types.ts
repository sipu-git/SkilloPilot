// Explicit TypeScript types matching the verified SkillPilot backend GraphQL schema.

export interface AuthUser {
  id: string;
  email: string;
  fullName: string | null;
  mobileNumber: string | null;
}

export interface AuthPayload {
  user: AuthUser;
}

export interface SignUpInput {
  fullName: string;
  mobileNumber: string;
  email: string;
  password: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

export interface MeQueryData {
  me: AuthUser | null;
}

export interface SignUpMutationData {
  signUp: AuthPayload;
}

export interface SignUpMutationVariables {
  input: SignUpInput;
}

export interface SignInMutationData {
  signIn: AuthPayload;
}

export interface SignInMutationVariables {
  input: SignInInput;
}
