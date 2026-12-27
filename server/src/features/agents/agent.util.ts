import { GraphQLError } from "graphql/error";
import { GraphQLContext } from "../../core/graphql/schema.js";

export function requireUserId(context: GraphQLContext): string {
  if (!context.user) {
    throw new GraphQLError("You must sign in first.", {
      extensions: { code: "UNAUTHENTICATED" },
    });
  }

  return context.user.id;
}