import { z } from "zod";

export const signUpFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(120, "Full name must be 120 characters or fewer."),
  mobileNumber: z
    .string()
    .trim()
    .min(10, "Mobile number must be at least 10 characters.")
    .max(15, "Mobile number must be at most 15 characters."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(320, "Email must be 320 characters or fewer."),
  password: z
    .string()
    .min(12, "Password must be at least 12 characters.")
    .max(128, "Password must be 128 characters or fewer."),
});

export const signInFormSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .max(320, "Email must be 320 characters or fewer."),
  password: z
    .string()
    .min(1, "Password is required.")
    .max(128, "Password must be 128 characters or fewer."),
});

export const resumeIdSchema = z
  .string()
  .trim()
  .min(1, "Resume ID is required.")
  .max(200, "Resume ID is too long.")
  .refine((val) => !/\s/.test(val), "Resume ID cannot contain spaces.");

export const assistantQuestionSchema = z.object({
  resumeId: resumeIdSchema,
  question: z
    .string()
    .trim()
    .min(3, "Enter a question of at least 3 characters.")
    .max(25000, "Message must be 25,000 characters or fewer."),
});

export const generalQuestionSchema = z.object({
  question: z
    .string()
    .trim()
    .min(1, "Enter a message.")
    .max(25000, "Message must be 25,000 characters or fewer."),
});

export const jobMatchSchema = z.object({
  resumeId: resumeIdSchema.nullable().optional(),
  jobDescription: z
    .string()
    .trim()
    .min(20, "Paste at least 20 characters of the job description.")
    .max(25000, "Job description must be 25,000 characters or fewer."),
});

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export function extractZodFieldErrors<T extends string>(error: z.ZodError): FieldErrors<T> {
  const errors: FieldErrors<T> = {};
  for (const issue of error.issues) {
    const field = issue.path[0] as T | undefined;
    if (field && !errors[field]) {
      errors[field] = issue.message;
    }
  }
  return errors;
}
