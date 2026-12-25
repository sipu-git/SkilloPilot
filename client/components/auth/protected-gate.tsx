"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/features/auth/use-auth";
import {
  ErrorState,
  PageLoadingState,
  UnauthenticatedState,
} from "@/components/states/feedback-states";

export function ProtectedGate({
  children,
  title,
  description,
}: {
  children: ReactNode;
  title?: string;
  description?: string;
}) {
  const { loading, error, isAuthenticated, refetchMe } = useAuth();

  if (loading) {
    return <PageLoadingState label="Verifying your SkillPilot session…" />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl py-8">
        <ErrorState
          error={error}
          onRetry={() => void refetchMe()}
          actionLabel="Retry session check"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <UnauthenticatedState title={title} description={description} />;
  }

  return <>{children}</>;
}
