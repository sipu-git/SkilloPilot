"use client";

import Link from "next/link";
import { ArrowRight, Moon, Settings2, Sun, UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/use-auth";
import { useTheme } from "@/components/theme/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageLoadingState } from "@/components/states/feedback-states";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { user, loading, isAuthenticated } = useAuth();
  const { theme, mounted, setTheme } = useTheme();
  const currentTheme = mounted ? theme : "light";

  if (loading) return <PageLoadingState label="Loading settings…" />;

  return (
    <section className="mx-auto min-h-0 w-full max-w-4xl flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-7 pb-10 sm:px-6 lg:px-8">
      <header className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary"><Settings2 className="size-3.5" />Workspace preferences</p>
        <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Settings</h2>
        <p className="text-sm text-muted-foreground">Manage your account details and appearance.</p>
      </header>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5"><span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground"><UserRound className="size-4" /></span><div><CardTitle>Account</CardTitle><CardDescription>Your sign-in details and career profile shortcut.</CardDescription></div></div>
        </CardHeader>
        <CardContent>
          {isAuthenticated && user ? (
            <>
              <dl className="divide-y divide-border rounded-xl border border-border bg-surface-subtle text-sm">
                <div className="grid gap-1 px-4 py-3 sm:grid-cols-[150px_minmax(0,1fr)]"><dt className="text-muted-foreground">Name</dt><dd className="font-medium text-foreground">{user.fullName?.trim() || "Not added yet"}</dd></div>
                <div className="grid gap-1 px-4 py-3 sm:grid-cols-[150px_minmax(0,1fr)]"><dt className="text-muted-foreground">Email</dt><dd className="break-all font-medium text-foreground">{user.email}</dd></div>
                <div className="grid gap-1 px-4 py-3 sm:grid-cols-[150px_minmax(0,1fr)]"><dt className="text-muted-foreground">Phone</dt><dd className="font-medium text-foreground">{user.mobileNumber?.trim() || "Not added yet"}</dd></div>
              </dl>
              <Button asChild variant="outline" className="mt-4">
                <Link href="/profile"><UserRound className="size-4" />Manage career profile<ArrowRight className="size-4" /></Link>
              </Button>
            </>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border bg-surface-subtle p-4">
              <p className="text-sm text-muted-foreground">Sign in to view your account details.</p>
              <Button asChild size="sm"><Link href="/login">Log in</Link></Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Appearance</CardTitle><CardDescription>Choose how SkillPilot looks on this device.</CardDescription></CardHeader>
        <CardContent><div className="grid max-w-lg grid-cols-2 gap-3">
          <button type="button" onClick={() => setTheme("light")} aria-pressed={currentTheme === "light"} className={cn("flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer", currentTheme === "light" ? "border-primary bg-accent text-accent-foreground" : "border-border bg-surface-subtle text-foreground hover:bg-surface-muted")}><Sun className="size-4" />Light</button>
          <button type="button" onClick={() => setTheme("dark")} aria-pressed={currentTheme === "dark"} className={cn("flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer", currentTheme === "dark" ? "border-primary bg-accent text-accent-foreground" : "border-border bg-surface-subtle text-foreground hover:bg-surface-muted")}><Moon className="size-4" />Dark</button>
        </div></CardContent>
      </Card>
    </section>
  );
}
