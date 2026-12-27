import { env } from "../../../core/config/env.js";
import type { GraphQLContext } from "../../../core/graphql/schema.js";
import { authService } from "../auth.controller.js";
import type { SignInInput, SignUpInput } from "../auth.schema.js";

export const authResolver = {
    Mutation: {
        signUp: async (_parent: unknown, args: { input: SignUpInput }, context: GraphQLContext) => {
            const result = await authService.signUp(args.input);

            context.res.cookie("skillpilot_session", result.token, {
                httpOnly: true,
                secure: env.NODE_ENV === "production",
                sameSite: env.NODE_ENV === "production" ? "none" : "lax",
                path: "/graphql",
                maxAge: env.SESSION_TTL_SECONDS * 1000,
            });

            return { user: result.user };
        },

        signIn: async (_parent: unknown, args: { input: SignInInput }, context: GraphQLContext) => {
            const result = await authService.signIn(args.input);

            context.res.cookie("skillpilot_session", result.token, {
                httpOnly: true,
                secure: env.NODE_ENV === "production",
                sameSite: env.NODE_ENV === "production" ? "none" : "lax",
                path: "/graphql",
                maxAge: env.SESSION_TTL_SECONDS * 1000,
            });

            return { user: result.user };
        },

        signOut: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
            context.res.clearCookie("skillpilot_session", {
                httpOnly: true,
                secure: env.NODE_ENV === "production",
                sameSite: env.NODE_ENV === "production" ? "none" : "lax",
                path: "/graphql",
            });
            return true;
        },

    },
    Query: {
        me: async (_parent: unknown, _args: unknown, context: GraphQLContext) => {
            const token = context.req.cookies["skillpilot_session"];
            if (!token) {
                return null;
            }
            return authService.getUserFromSession(token);
        },
    },
}
