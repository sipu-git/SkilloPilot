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
import { SIGN_IN_MUTATION } from "@/features/auth/auth.graphql";
import type { SignInMutationData, SignInMutationVariables } from "@/features/auth/auth.types";
import { useAuth } from "@/features/auth/use-auth";
import { extractZodFieldErrors, signInFormSchema, type FieldErrors } from "@/lib/validation";
import { parseApolloError } from "@/lib/graphql-errors";

type SignInField = "email" | "password";

export default function LoginPage() {
  const router = useRouter();
  const { refetchMe, isAuthenticated } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors<SignInField>>({});
  const [submitError, setSubmitError] = useState<{ title: string; message: string } | null>(null);

  const [signIn, { loading }] = useMutation<SignInMutationData, SignInMutationVariables>(
    SIGN_IN_MUTATION
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const parsed = signInFormSchema.safeParse({ email, password });
    if (!parsed.success) {
      setFieldErrors(extractZodFieldErrors<SignInField>(parsed.error));
      return;
    }

    setFieldErrors({});

    try {
      await signIn({
        variables: {
          input: parsed.data,
        },
      });
      await refetchMe();
      router.push("/dashboard");
    } catch (err) {
      const parsedErr = parseApolloError(err, "Unable to sign in with those credentials.");
      setSubmitError({ title: parsedErr.title, message: parsedErr.message });
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue your career conversations."
      footer={
        <>
          New to SkillPilot?{" "}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {isAuthenticated ? (
        <Alert variant="info" className="mb-5">
          <AlertCircle />
          <div>
            <AlertTitle>You’re already logged in</AlertTitle>
            <AlertDescription>
              <Link href="/dashboard" className="font-medium underline">
                Open your chats
              </Link>{" "}
              to continue.
            </AlertDescription>
          </div>
        </Alert>
      ) : null}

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
          <Label htmlFor="login-email">Email address</Label>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
            disabled={loading}
          />
          {fieldErrors.email ? (
            <p id="login-email-error" className="text-xs text-destructive">
              {fieldErrors.email}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="login-password">Password</Label>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
            disabled={loading}
          />
          {fieldErrors.password ? (
            <p id="login-password-error" className="text-xs text-destructive">
              {fieldErrors.password}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="mt-2 w-full" size="lg" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </form>
    </AuthShell>
  );
}
