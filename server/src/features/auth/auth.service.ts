import argon2 from "argon2";
import { GraphQLError } from "graphql";
import { SignJWT, jwtVerify } from "jose";
import { PrismaClient } from "../../generated/prisma/client.js";
import { signInSchema, signUpSchema } from "./auth.schema.js";
import { env } from "../../core/config/env.js";

const signingKey = new TextEncoder().encode(env.JWT_SECRET);

export type PublicUser = {
    id: string;
    email: string;
    fullName: string | null;
};

function badInput(message: string): GraphQLError {
    return new GraphQLError(message, {
        extensions: { code: "BAD_USER_INPUT" },
    });
}

export function publicUser(user: {
    id: string;
    email: string;
    fullname: string | null;
}): PublicUser {
    return {
        id: user.id,
        email: user.email,
        fullName: user.fullname,
    };
}

function isUniqueConstraintError(error: unknown): boolean {
    return (
        typeof error === "object" && error !== null && "code" in error && error.code === "P2002"
    );
}

export class AuthService {
    constructor(private readonly prisma: PrismaClient) { }

    private async createSessionToken(userId: string): Promise<string> {
        return new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(userId)
            .setIssuedAt().setExpirationTime(`${env.SESSION_TTL_SECONDS}s`).sign(signingKey);
    }

    async signUp(rawInput: unknown) {
        const parsed = signUpSchema.safeParse(rawInput);

        if (!parsed.success) {
            throw badInput(parsed.error.issues[0]?.message ?? "Invalid signup input");
        }

        const input = parsed.data;
        const email = input.email.toLowerCase();
        const mobileNumber = input.mobileNumber.trim();

        const existingUser = await this.prisma.authUser.findUnique({
            where: { email },
        });

        if (existingUser) {
            throw new GraphQLError("An account with this email already exists", {
                extensions: { code: "BAD_USER_INPUT" },
            });
        }

        const passwordHash = await argon2.hash(input.password, {
            type: argon2.argon2id,
        });

        try {
            const user = await this.prisma.authUser.create({
                data: {
                    fullname: input.fullName,
                    mobileNumber: mobileNumber,
                    email,
                    password: passwordHash,
                },
            });

            return {
                user: publicUser(user),
                token: await this.createSessionToken(user.id),
            };
        } catch (error) {
            // Handles two signup requests racing to create the same email.
            if (isUniqueConstraintError(error)) {
                throw new GraphQLError("An account with this email already exists", {
                    extensions: { code: "BAD_USER_INPUT" },
                });
            }

            throw error;
        }
    }

    async signIn(rawInput: unknown) {
        const parsed = signInSchema.safeParse(rawInput);

        if (!parsed.success) {
            throw badInput("Enter a valid email and password");
        }

        const input = parsed.data;
        const user = await this.prisma.authUser.findUnique({
            where: { email: input.email.toLowerCase() },
        });

        // Use the same message for an unknown email and a wrong password.
        const passwordIsValid = user !== null && await argon2.verify(user.password, input.password);

        if (!user || !passwordIsValid) {
            throw new GraphQLError("Email or password is incorrect", {
                extensions: { code: "UNAUTHENTICATED" },
            });
        }

        return {
            user: publicUser(user),
            token: await this.createSessionToken(user.id),
        };
    }

    async getUserFromSession(token: string): Promise<PublicUser | null> {
        try {
            const { payload } = await jwtVerify(token, signingKey, {
                algorithms: ["HS256"],
            });

            if (!payload.sub) {
                return null;
            }

            const user = await this.prisma.authUser.findUnique({
                where: { id: payload.sub },
            });

            return user ? publicUser(user) : null;
        } catch {
            // Missing, expired, or invalid tokens mean there is no active session.
            return null;
        }
    }

    // async signOut(token: string): Promise<void>{

    // }

}
