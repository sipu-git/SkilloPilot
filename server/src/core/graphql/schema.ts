import type { Request, Response } from "express";
import type { PrismaClient } from "../../generated/prisma/client.js";
import { AuthTypesDef } from "../../features/auth/graphql/auth.query.js";
import { authResolver } from "../../features/auth/graphql/auth.resolver.js";
import { PublicUser } from "../../features/auth/auth.service.js";
import { AgentTypesDef } from "../../features/agents/graphql/agent.query.js";
import { agentResolver } from "../../features/agents/graphql/agent.resolver.js";

export interface GraphQLContext {
  prisma: PrismaClient;
  req: Request;
  res: Response;
  user: PublicUser | null;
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

export const typeDefs = [baseTypeDefs, AuthTypesDef, AgentTypesDef];

export const resolvers = {
  Query: {
    ...baseResolvers.Query,
    ...authResolver.Query,
    ...agentResolver.Query,
  },
  Mutation: {
    ...authResolver.Mutation,
    ...agentResolver.Mutation,
  },
};
