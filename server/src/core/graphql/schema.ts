import type { Request, Response } from "express";
import type { PrismaClient } from "../../generated/prisma/client.js";
import { AuthTypesDef } from "../../features/auth/graphql/auth.query.js";
import { authResolver } from "../../features/auth/graphql/auth.resolver.js";

export interface GraphQLContext {
  prisma: PrismaClient;
  req: Request;
  res: Response;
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

export const typeDefs = [baseTypeDefs, AuthTypesDef];

export const resolvers = {
  Query: {
    ...baseResolvers.Query,
    ...authResolver.Query,
  },
  Mutation: authResolver.Mutation,
};
