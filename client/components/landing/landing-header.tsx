"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/features/auth/use-auth";
import { BrandMark } from "@/components/states/feedback-states";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getInitials } from "@/lib/utils";

export function LandingHeader() {
  const { user, loading, isAuthenticated } = useAuth();
  const displayName = user?.fullName?.trim() || user?.email || "";

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BrandMark />
          <span className="truncate font-display text-base font-bold tracking-tight text-foreground">
            SkillPilot
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <ThemeToggle />

          {loading ? (
            <div
              className="flex items-center gap-2"
              role="status"
              aria-label="Loading account"
            >
              <Skeleton className="hidden h-9 w-20 rounded-lg sm:block" />
              <Skeleton className="h-9 w-28 rounded-lg" />
            </div>
          ) : isAuthenticated && user ? (
            <div className="flex items-center gap-2 sm:gap-3">
              <Link
                href="/settings"
                className="hidden items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-muted sm:inline-flex"
              >
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent text-[10px] font-semibold text-accent-foreground">
                  {getInitials(user.fullName, user.email)}
                </span>
                <span className="max-w-[160px] truncate">{displayName}</span>
              </Link>
              <Button asChild size="sm">
                <Link href="/dashboard">
                  Open chat
                  <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/signup">Get started</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
