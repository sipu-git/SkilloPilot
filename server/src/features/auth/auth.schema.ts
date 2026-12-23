import z from "zod";

export const signUpSchema = z.object({
    fullName: z.string().trim().min(1).max(120),
    mobileNumber: z.string().trim().min(10).max(15),
    email: z.string().trim().email().max(320),
    password: z.string().min(12).max(128),
});

export const signInSchema = z.object({
    email: z.string().trim().email().max(320),
    password: z.string().min(1).max(128),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
