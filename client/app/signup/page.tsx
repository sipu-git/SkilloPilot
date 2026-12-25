"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@apollo/client/react";
import { Loader2, ArrowRight, AlertCircle } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { SIGN_UP_MUTATION } from "@/features/auth/auth.graphql";
import type { SignUpMutationData, SignUpMutationVariables } from "@/features/auth/auth.types";
import { useAuth } from "@/features/auth/use-auth";
import { extractZodFieldErrors, signUpFormSchema, type FieldErrors } from "@/lib/validation";
import { parseApolloError } from "@/lib/graphql-errors";

type SignUpField = "fullName" | "mobileNumber" | "email" | "password";

export default function SignUpPage() {
  const router = useRouter();
  const { refetchMe } = useAuth();
  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignUpField>>({});
  const [submitError, setSubmitError] = useState<{ title: string; message: string } | null>(null);

  const [signUp, { loading }] = useMutation<SignUpMutationData, SignUpMutationVariables>(
    SIGN_UP_MUTATION
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = signUpFormSchema.safeParse({
      fullName,
      mobileNumber,
      email,
      password,
    });

    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors<SignUpField>(parsed.error));
      return;
    }

    setFieldErrors({});

    try {
      await signUp({
        variables: {
          input: parsed.data,
        },
      });
      await refetchMe();
      router.push("/dashboard");
    } catch (err) {
      const parsedErr = parseApolloError(err, "Unable to create your account.");
      setSubmitError({ title: parsedErr.title, message: parsedErr.message });
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start reviewing your resume and exploring job matches in one simple chat."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Log in
          </Link>
        </>
      }
    >
      {submitError ? (
        <Alert variant="destructive" className="mb-5">
          <AlertCircle />
          <div>
            <AlertTitle>{submitError.title}</AlertTitle>
            <AlertDescription>{submitError.message}</AlertDescription>
          </div>
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="signup-fullname">Full name</Label>
          <Input
            id="signup-fullname"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Alex Rivera"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            aria-invalid={Boolean(fieldErrors.fullName)}
            aria-describedby={fieldErrors.fullName ? "signup-fullname-error" : undefined}
            disabled={loading}
          />
          {fieldErrors.fullName ? (
            <p id="signup-fullname-error" className="text-xs text-destructive">
              {fieldErrors.fullName}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-mobile">Mobile number</Label>
          <Input
            id="signup-mobile"
            name="mobileNumber"
            type="tel"
            autoComplete="tel"
            placeholder="10 to 15 digits"
            value={mobileNumber}
            onChange={(e) => setMobileNumber(e.target.value)}
            aria-invalid={Boolean(fieldErrors.mobileNumber)}
            aria-describedby={
              fieldErrors.mobileNumber ? "signup-mobile-error" : "signup-mobile-hint"
            }
            disabled={loading}
          />
          {fieldErrors.mobileNumber ? (
            <p id="signup-mobile-error" className="text-xs text-destructive">
              {fieldErrors.mobileNumber}
            </p>
          ) : (
            <p id="signup-mobile-hint" className="text-xs text-muted-foreground">
              Required length: 10–15 characters.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-email">Email address</Label>
          <Input
            id="signup-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
            disabled={loading}
          />
          {fieldErrors.email ? (
            <p id="signup-email-error" className="text-xs text-destructive">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="signup-password">Password</Label>
          <Input
            id="signup-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 12 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={
              fieldErrors.password ? "signup-password-error" : "signup-password-hint"
            }
            disabled={loading}
          />
          {fieldErrors.password ? (
            <p id="signup-password-error" className="text-xs text-destructive">
              {fieldErrors.password}
            </p>
          ) : (
            <p id="signup-password-hint" className="text-xs text-muted-foreground">
              Minimum 12 characters (maximum 128).
            </p>
          )}
        </div>

        <Button type="submit" className="mt-2 w-full" size="lg" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Creating account…
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
