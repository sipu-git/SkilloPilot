"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { ArrowLeft, Moon, Sun, UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/use-auth";
import { useTheme } from "@/components/theme/theme-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorState, PageLoadingState } from "@/components/states/feedback-states";
import { Input } from "@/components/ui/input";
import { DASHBOARD_SUMMARY_QUERY, UPDATE_CAREER_PROFILE_MUTATION, type DashboardSummaryData, type UpdateCareerProfileData } from "@/features/dashboard/dashboard.graphql";
import { parseApolloError } from "@/lib/graphql-errors";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { user, loading, error, isAuthenticated, refetchMe } = useAuth();
  const { theme, mounted, setTheme } = useTheme();
  const { data: summaryData, refetch: refetchSummary } = useQuery<DashboardSummaryData>(DASHBOARD_SUMMARY_QUERY, { skip: !isAuthenticated });
  const [updateCareerProfile, { loading: savingProfile }] = useMutation<UpdateCareerProfileData>(UPDATE_CAREER_PROFILE_MUTATION);
  const [displayName, setDisplayName] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const currentTheme = mounted ? theme : "light";

  useEffect(() => {
    const profile = summaryData?.dashboardSummary.profile;
    if (!profile) return;
    setDisplayName(profile.displayName ?? "");
    setTargetRole(profile.targetRole ?? "");
    setExperienceYears(profile.experienceYears == null ? "" : String(profile.experienceYears));
  }, [summaryData]);

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage(null);
    setProfileError(null);
    const years = experienceYears.trim() === "" ? null : Number(experienceYears);
    if (years !== null && (!Number.isInteger(years) || years < 0 || years > 80)) {
      setProfileError("Enter a whole number from 0 to 80 for years of experience.");
      return;
    }
    try {
      await updateCareerProfile({ variables: { input: { displayName: displayName.trim() || null, targetRole: targetRole.trim() || null, experienceYears: years } } });
      await refetchSummary();
      setProfileMessage("Your career profile has been saved.");
    } catch (requestError) {
      setProfileError(parseApolloError(requestError, "Could not save your profile. Please try again.").message);
    }
  }

  if (loading) return <PageLoadingState label="Loading settings…" />;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1"><h2 className="font-display text-2xl font-semibold tracking-tight text-foreground">Settings</h2><p className="text-sm text-muted-foreground">Manage your career profile and appearance.</p></div>
        <Button asChild variant="outline" size="sm"><Link href="/dashboard"><ArrowLeft className="size-3.5" />Back to dashboard</Link></Button>
      </div>

      {error ? <ErrorState error={error} onRetry={() => void refetchMe()} actionLabel="Try again" /> : null}

      <Card id="profile" className="scroll-mt-20">
        <CardHeader>
          <div className="flex items-center gap-2.5"><span className="inline-flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground"><UserRound className="size-4" /></span><div><CardTitle>Profile</CardTitle><CardDescription>These details help tailor career guidance to your goals.</CardDescription></div></div>
        </CardHeader>
        <CardContent>
          {isAuthenticated && user ? (
            <>
              <dl className="mb-5 divide-y divide-border rounded-xl border border-border bg-surface-subtle text-sm">
                <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3"><dt className="text-muted-foreground">Account name</dt><dd className="font-medium text-foreground sm:col-span-2">{user.fullName?.trim() || "Not added yet"}</dd></div>
                <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3"><dt className="text-muted-foreground">Email</dt><dd className="break-all font-medium text-foreground sm:col-span-2">{user.email}</dd></div>
                <div className="grid grid-cols-1 gap-1 px-4 py-3 sm:grid-cols-3"><dt className="text-muted-foreground">Phone</dt><dd className="text-foreground sm:col-span-2">{user.mobileNumber?.trim() || "Not added yet"}</dd></div>
              </dl>
              <form onSubmit={(event) => void handleProfileSubmit(event)} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5 text-sm font-medium text-foreground">Preferred name<Input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={120} placeholder={user.fullName ?? "How should we address you?"} /></label>
                  <label className="space-y-1.5 text-sm font-medium text-foreground">Target role<Input value={targetRole} onChange={(event) => setTargetRole(event.target.value)} maxLength={160} placeholder="For example, Frontend Engineer" /></label>
                  <label className="space-y-1.5 text-sm font-medium text-foreground sm:max-w-xs">Years of experience<Input type="number" min={0} max={80} step={1} value={experienceYears} onChange={(event) => setExperienceYears(event.target.value)} placeholder="Optional" /></label>
                </div>
                {profileError ? <p role="alert" className="text-sm text-destructive">{profileError}</p> : null}
                {profileMessage ? <p role="status" className="text-sm text-primary">{profileMessage}</p> : null}
                <Button type="submit" disabled={savingProfile}>{savingProfile ? "Saving…" : "Save career profile"}</Button>
              </form>
            </>
          ) : (
            <div className="flex flex-col items-start gap-3 rounded-xl border border-dashed border-border bg-surface-subtle p-4 text-sm text-muted-foreground"><p>You aren’t logged in right now.</p><div className="flex flex-wrap gap-2"><Button asChild size="sm"><Link href="/login">Log in</Link></Button><Button asChild size="sm" variant="outline"><Link href="/signup">Create account</Link></Button></div></div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Appearance</CardTitle><CardDescription>Choose how SkillPilot looks on this device.</CardDescription></CardHeader>
        <CardContent><div className="grid grid-cols-2 gap-3">
          <button type="button" onClick={() => setTheme("light")} aria-pressed={currentTheme === "light"} className={cn("flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer", currentTheme === "light" ? "border-primary bg-accent text-accent-foreground" : "border-border bg-surface-subtle text-foreground hover:bg-surface-muted")}><Sun className="size-4" />Light</button>
          <button type="button" onClick={() => setTheme("dark")} aria-pressed={currentTheme === "dark"} className={cn("flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors cursor-pointer", currentTheme === "dark" ? "border-primary bg-accent text-accent-foreground" : "border-border bg-surface-subtle text-foreground hover:bg-surface-muted")}><Moon className="size-4" />Dark</button>
        </div></CardContent>
      </Card>
    </div>
  );
}
