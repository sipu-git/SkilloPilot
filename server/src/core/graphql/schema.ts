import type { Request, Response } from "express";
import type { PrismaClient } from "../../generated/prisma/client.js";
import { AuthTypesDef } from "../../features/auth/graphql/auth.query.js";
import { authResolver } from "../../features/auth/graphql/auth.resolver.js";
import { PublicUser } from "../../features/auth/auth.service.js";
import { AgentTypesDef } from "../../features/agents/graphql/schemas/agent.query.js";
import { ConversationTypesDef } from "../../features/agents/graphql/schemas/conversation.query.js";
import { QueryResolver } from "../../features/agents/graphql/resolvers/query.resolver.js";
import { mutationResolver } from "../../features/agents/graphql/resolvers/mutation.resolver.js";
import { DashboardTypesDef } from "../../features/dashboard/graphql/dashboard.query.js";
import { DashboardResolver } from "../../features/dashboard/graphql/dashboard.resolver.js";
import { JobFinderTypesDef } from "../../features/job-finder/graphql/job-finder.query.js";
import { JobFinderResolver } from "../../features/job-finder/graphql/job-finder.resolver.js";
import { DailyPracticeTypesDef } from "../../features/career-pratice-mcqs/graphql/career-pratice.query.js";
import { DailyPracticeResolver } from "../../features/career-pratice-mcqs/graphql/career-pratice.resolver.js";
import { MockInterviewTypesDef } from "../../features/ai-mock-interview/graphql/queries/mock-interview.query.js";
import { MockInterviewMutationResolver } from "../../features/ai-mock-interview/graphql/resolvers/mutation.resolver.js";
import { MockInterviewQueryResolver } from "../../features/ai-mock-interview/graphql/resolvers/query.resolver.js";
import { uploadResolver as MockInterviewUploadResolver } from "../../features/ai-mock-interview/graphql/resolvers/upload.resolver.js";

export interface GraphQLContext {
  prisma: PrismaClient;
  req: Request;
  res: Response;
  user: PublicUser | null;
  signal: AbortSignal;
}

const baseTypeDefs = `#graphql
  type Query {
    hello: String!
    databaseStatus: String!
  }
`;

const baseResolvers = {
  Query: {
    hello: () => "Hello from SkillPilot AI GraphQL API",
    databaseStatus: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
      await context.prisma.$queryRaw`SELECT 1`;
      return "connected";
    },
  },
};

export const typeDefs = [baseTypeDefs, AuthTypesDef,
  AgentTypesDef, ConversationTypesDef, DashboardTypesDef,
  JobFinderTypesDef, DailyPracticeTypesDef, MockInterviewTypesDef];

export const resolvers = {
  Query: {
    ...baseResolvers.Query,
    ...authResolver.Query,
    ...QueryResolver.Query,
    ...DashboardResolver.Query,
    ...JobFinderResolver.Query,
    ...MockInterviewQueryResolver
  },
  Mutation: {
    ...authResolver.Mutation,
    ...mutationResolver.Mutation,
    ...DashboardResolver.Mutation,
    ...DailyPracticeResolver.Mutation,
    ...MockInterviewMutationResolver,
    ...MockInterviewUploadResolver
  },
};
