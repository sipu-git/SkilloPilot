import Link from "next/link";
import { AlertCircle, Lock, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ParsedGraphQLError } from "@/lib/graphql-errors";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={
        className ??
        "inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#122038] text-[#f6f4ef] shadow-xs"
      }
      aria-hidden="true"
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 3L19 7.2V16.8L12 21L5 16.8V7.2L12 3Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M12 8.2L14.8 12L12 15.8L9.2 12L12 8.2Z" fill="#2dd4bf" />
      </svg>
    </span>
  );
}

export function PageLoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      className="mx-auto flex w-full max-w-2xl flex-col gap-5 py-12"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <Skeleton className="mx-auto h-10 w-10 rounded-2xl" />
      <Skeleton className="mx-auto h-7 w-64" />
      <Skeleton className="mx-auto h-4 w-80 max-w-full" />
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Skeleton className="h-20 rounded-2xl" />
        <Skeleton className="h-20 rounded-2xl" />
      </div>
    </div>
  );
}

export function ErrorState({
  error,
  onRetry,
  actionLabel = "Try again",
}: {
  error: ParsedGraphQLError;
  onRetry?: () => void;
  actionLabel?: string;
}) {
  const Icon = error.isNetworkError
    ? WifiOff
    : error.isUnauthenticated
      ? Lock
      : AlertCircle;

  const friendlyTitle = error.isNetworkError
    ? "We’re having trouble connecting"
    : error.isUnauthenticated
      ? "Please sign in to continue"
      : "Something went wrong";

  const friendlyMessage = error.isNetworkError
    ? "Please check your connection and try again in a moment."
    : error.isUnauthenticated
      ? "Sign in to your account to pick up where you left off."
      : error.message || "We couldn’t complete that request. Please try again.";

  return (
    <Card className="border-border bg-surface-subtle">
      <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-foreground">
            <Icon className="size-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-sm font-semibold text-foreground">{friendlyTitle}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{friendlyMessage}</p>
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          {error.isUnauthenticated ? (
            <Button asChild size="sm">
              <Link href="/login">Log in</Link>
            </Button>
          ) : null}
          {onRetry ? (
            <Button size="sm" variant="outline" onClick={onRetry}>
              <RefreshCw className="size-3.5" />
              {actionLabel}
            </Button>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

export function UnauthenticatedState({
  title = "Sign in to start chatting",
  description = "Create a free account or log in to review your resume and compare job descriptions.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center justify-center py-16 text-center sm:py-24">
      <div className="mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Lock className="size-5" />
      </div>
      <h1 className="font-display text-2xl font-semibold text-foreground">{title}</h1>
      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button asChild>
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/signup">Create account</Link>
        </Button>
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-subtle px-6 py-12 text-center">
      <div className="mb-4 inline-flex size-11 items-center justify-center rounded-xl bg-surface-muted text-muted-foreground">
        <Icon className="size-5" />
      </div>
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
