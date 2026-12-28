"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useMutation, useQuery } from "@apollo/client/react";
import { Check, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState, UnauthenticatedState } from "@/components/states/feedback-states";
import { useAuth } from "@/features/auth/use-auth";
import { parseApolloError } from "@/lib/graphql-errors";
import {
  CAREER_PROFILE_PAGE_QUERY, CAREER_RESUMES_QUERY, UPDATE_CAREER_PROFILE_MUTATION,
  type CareerProfile, type CareerProfilePageData, type UpdateCareerProfileData, type UpdateCareerProfileInput,
} from "@/features/profile/profile.graphql";
import type { ProfileDraft, ProfileSectionId } from "@/features/profile/profile.types";

const ProfileIdentityCard = dynamic(() => import("@/features/profile/sections/profile-identity-card").then((module) => module.ProfileIdentityCard), { loading: SectionLoading });
const ProfileSectionNav = dynamic(() => import("@/features/profile/sections/profile-section-nav").then((module) => module.ProfileSectionNav), { loading: SectionLoading });
const ProfileScoreCard = dynamic(() => import("@/features/profile/sections/profile-score-card").then((module) => module.ProfileScoreCard), { loading: SectionLoading });
const BasicInformationSection = dynamic(() => import("@/features/profile/sections/basic-information-section").then((module) => module.BasicInformationSection), { loading: SectionLoading });
const EducationSection = dynamic(() => import("@/features/profile/sections/education-section").then((module) => module.EducationSection), { loading: SectionLoading });
const SkillsSection = dynamic(() => import("@/features/profile/sections/skills-section").then((module) => module.SkillsSection), { loading: SectionLoading });
const ExperienceSection = dynamic(() => import("@/features/profile/sections/experience-section").then((module) => module.ExperienceSection), { loading: SectionLoading });
const GoalsSection = dynamic(() => import("@/features/profile/sections/goals-section").then((module) => module.GoalsSection), { loading: SectionLoading });
const LocationsSection = dynamic(() => import("@/features/profile/sections/locations-section").then((module) => module.LocationsSection), { loading: SectionLoading });
const ResumeSection = dynamic(() => import("@/features/profile/sections/resume-section").then((module) => module.ResumeSection), { loading: SectionLoading });

function SectionLoading() {
  return <Skeleton className="h-24 w-full rounded-2xl bg-transparent" />;
}

const emptyDraft: ProfileDraft = {
  displayName: "",
  headline: "",
  professionalSummary: "",
  currentTitle: "",
  industry: "",
  targetRole: "",
  experienceYears: "",
  skillsText: "",
  locationsText: "",
  workModesText: "",
  employmentTypesText: "",
  linkedinUrl: "",
  githubUrl: "",
  portfolioUrl: "",
  activeResumeId: "",
  education: [],
};

function toDraft(profile: CareerProfile | null | undefined): ProfileDraft {
  if (!profile) return emptyDraft;
  return {
    displayName: profile.displayName ?? "",
    headline: profile.headline ?? "",
    professionalSummary: profile.professionalSummary ?? "",
    currentTitle: profile.currentTitle ?? "",
    industry: profile.industry ?? "",
    targetRole: profile.targetRole ?? "",
    experienceYears: profile.experienceYears == null ? "" : String(profile.experienceYears),
    skillsText: profile.skills.join(", "),
    locationsText: profile.preferredLocations.join(", "),
    workModesText: profile.preferredWorkModes.join(", "),
    employmentTypesText: profile.employmentTypes.join(", "),
    linkedinUrl: profile.linkedinUrl ?? "",
    githubUrl: profile.githubUrl ?? "",
    portfolioUrl: profile.portfolioUrl ?? "",
    activeResumeId: profile.activeResumeId ?? "",
    education: profile.education.map((item) => ({
      clientId: item.id,
      institution: item.institution,
      degree: item.degree ?? "",
      fieldOfStudy: item.fieldOfStudy ?? "",
      startDate: item.startDate ?? "",
      endDate: item.endDate ?? "",
      grade: item.grade ?? "",
    })),
  };
}

function parseList(value: string) {
  const unique = new Map<string, string>();
  for (const raw of value.split(/[\n,]/)) {
    const item = raw.trim();
    if (item && !unique.has(item.toLocaleLowerCase())) unique.set(item.toLocaleLowerCase(), item);
  }
  return [...unique.values()];
}

function getCompletion(profile: CareerProfile | null | undefined) {
  if (!profile) return 0;
  const complete = [
    Boolean(profile.displayName?.trim() || profile.fullName?.trim()),
    Boolean(profile.headline?.trim() || profile.currentTitle?.trim()),
    Boolean(profile.professionalSummary?.trim()),
    Boolean(profile.targetRole?.trim()),
    profile.experienceYears !== null || profile.experiences.length > 0,
    profile.skills.length > 0,
    profile.education.length > 0,
    profile.preferredLocations.length > 0 || profile.preferredWorkModes.length > 0,
    Boolean(profile.activeResumeId),
  ];
  return Math.round((complete.filter(Boolean).length / complete.length) * 100);
}

export function CareerProfilePage() {
  const { loading: authLoading, isAuthenticated, user } = useAuth();
  const { data, loading, error, refetch } = useQuery<CareerProfilePageData>(CAREER_PROFILE_PAGE_QUERY, {
    skip: !isAuthenticated,
    notifyOnNetworkStatusChange: true,
  });
  const [saveProfile, { loading: saving }] = useMutation<UpdateCareerProfileData, { input: UpdateCareerProfileInput }>(UPDATE_CAREER_PROFILE_MUTATION, {
    refetchQueries: [{ query: CAREER_PROFILE_PAGE_QUERY }, { query: CAREER_RESUMES_QUERY }],
    awaitRefetchQueries: true,
  });
  const profile = data?.careerProfile ?? null;
  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [dirty, setDirty] = useState(false);
  const [editing, setEditing] = useState(false);
  const [activeSection, setActiveSection] = useState<ProfileSectionId>("basic-information");
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const form = dirty && draft ? draft : toDraft(profile);
  const score = getCompletion(profile);

  function update<Key extends keyof ProfileDraft>(key: Key, value: ProfileDraft[Key]) {
    setDraft((current) => ({ ...(current ?? toDraft(profile)), [key]: value }));
    setDirty(true);
    setNotice(null);
  }

  function cancelChanges() {
    setDraft(null);
    setDirty(false);
    setEditing(false);
    setNotice(null);
  }

  function startEditing() {
    setDraft(toDraft(profile));
    setDirty(false);
    setEditing(true);
    setNotice(null);
  }

  async function submit() {
    const years = form.experienceYears.trim() === "" ? null : Number(form.experienceYears);
    if (years !== null && (!Number.isInteger(years) || years < 0 || years > 80)) {
      setNotice({ kind: "error", text: "Enter a whole number from 0 to 80 for years of experience." });
      return;
    }
    const locations = parseList(form.locationsText);
    const skills = parseList(form.skillsText);
    if (locations.length > 10 || skills.length > 60) {
      setNotice({ kind: "error", text: "Keep locations to 10 entries and skills to 60 entries." });
      return;
    }
    if (form.education.length > 20 || form.education.some((item) => !item.institution.trim())) {
      setActiveSection("education-details");
      setNotice({ kind: "error", text: "Each education entry needs an institution. You can save up to 20 entries." });
      return;
    }
    const input: UpdateCareerProfileInput = {
      displayName: form.displayName.trim() || null,
      headline: form.headline.trim() || null,
      professionalSummary: form.professionalSummary.trim() || null,
      currentTitle: form.currentTitle.trim() || null,
      industry: form.industry.trim() || null,
      targetRole: form.targetRole.trim() || null,
      experienceYears: years,
      skills,
      preferredLocations: locations,
      preferredWorkModes: parseList(form.workModesText),
      employmentTypes: parseList(form.employmentTypesText),
      linkedinUrl: form.linkedinUrl.trim() || null,
      githubUrl: form.githubUrl.trim() || null,
      portfolioUrl: form.portfolioUrl.trim() || null,
      activeResumeId: form.activeResumeId || null,
      ...(JSON.stringify(form.education) === JSON.stringify(toDraft(profile).education) ? {} : {
        education: form.education.map((item) => ({
          institution: item.institution.trim(),
          degree: item.degree.trim() || null,
          fieldOfStudy: item.fieldOfStudy.trim() || null,
          startDate: item.startDate || null,
          endDate: item.endDate || null,
          grade: item.grade.trim() || null,
        })),
      }),
    };
    try {
      await saveProfile({ variables: { input } });
      setDraft(null);
      setDirty(false);
      setEditing(false);
      setNotice({ kind: "success", text: "Your career profile has been saved." });
    } catch (saveError) {
      setNotice({ kind: "error", text: parseApolloError(saveError, "Could not save your career profile.").message });
    }
  }

  function selectSection(section: ProfileSectionId) {
    setActiveSection(section);
    setNotice(null);
  }

  if (authLoading || (loading && !data)) {
    return <div className="mx-auto w-full max-w-7xl space-y-4 px-4 py-6 sm:px-6"><Skeleton className="h-[680px] rounded-3xl bg-transparent" /></div>;
  }
  if (!isAuthenticated) return <UnauthenticatedState title="Sign in to manage your career profile" />;
  if (error && !data) return <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6"><ErrorState error={parseApolloError(error, "We could not load your career profile.")} onRetry={() => void refetch()} /></div>;

  const fullName = profile?.displayName?.trim() || profile?.fullName?.trim() || user?.fullName?.trim() || "Your profile";
  const changes = {
    displayName: (value: string) => update("displayName", value),
    headline: (value: string) => update("headline", value),
    professionalSummary: (value: string) => update("professionalSummary", value),
    currentTitle: (value: string) => update("currentTitle", value),
    industry: (value: string) => update("industry", value),
    targetRole: (value: string) => update("targetRole", value),
    experienceYears: (value: string) => update("experienceYears", value),
    skillsText: (value: string) => update("skillsText", value),
    locationsText: (value: string) => update("locationsText", value),
    workModesText: (value: string) => update("workModesText", value),
    employmentTypesText: (value: string) => update("employmentTypesText", value),
    linkedinUrl: (value: string) => update("linkedinUrl", value),
    githubUrl: (value: string) => update("githubUrl", value),
    portfolioUrl: (value: string) => update("portfolioUrl", value),
    activeResumeId: (value: string) => update("activeResumeId", value),
    education: (value: ProfileDraft["education"]) => update("education", value),
  };

  return (
    <section className="mx-auto min-h-0 max-h-full w-full max-w-7xl flex-1 overflow-y-auto scrollbar-hidden px-3 py-4 pb-8 sm:px-6 sm:py-6 lg:px-8">
      <div className="grid min-h-full gap-4 rounded-3xl border border-border/70 bg-card p-3 sm:p-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6 lg:p-6">
        <aside className="space-y-4 border-b border-border pb-4 lg:border-b-0 lg:border-r lg:pb-0 lg:pr-5">
          <ProfileIdentityCard fullName={fullName} email={user?.email ?? ""} />
          <ProfileSectionNav activeSection={activeSection} onSelect={selectSection} />
        </aside>

        <div className="min-w-0 space-y-4">
          <header className="rounded-2xl border border-border bg-transparent p-4 sm:p-5">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.13em] text-muted-foreground">Career profile</p>
                <h1 className="mt-1 font-display text-xl font-semibold tracking-tight text-foreground sm:text-2xl">Build your career context</h1>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">Add or update the details SkillPilot can use across your workspace.</p>
              </div>
              <ProfileScoreCard score={score} />
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                {editing ? <>
                  <Button type="button" variant="outline" onClick={cancelChanges} disabled={saving}>Cancel</Button>
                  <Button type="button" onClick={() => void submit()} disabled={!dirty || saving}>{saving ? "Saving..." : "Save changes"}</Button>
                </> : <Button type="button" variant="outline" onClick={startEditing}><Pencil className="size-4" />Edit profile</Button>}
              </div>
            </div>
          </header>

          {notice ? <div role={notice.kind === "error" ? "alert" : "status"} className={`flex items-start gap-2 rounded-xl border px-3.5 py-3 text-sm ${notice.kind === "error" ? "border-destructive/30 text-destructive" : "border-border text-foreground"}`}>{notice.kind === "success" ? <Check className="mt-0.5 size-4 shrink-0" /> : null}<span>{notice.text}</span></div> : null}
          {error && data ? <div className="rounded-xl border border-destructive/30 px-3.5 py-3 text-xs text-destructive">Profile refresh failed. Your edits remain on screen. <button type="button" className="underline underline-offset-2" onClick={() => void refetch()}>Retry</button></div> : null}

          <div role="tabpanel" id="career-profile-panel" aria-labelledby={`profile-tab-${activeSection}`} className="max-h-[min(65vh,560px)] min-h-[380px] overflow-y-auto rounded-2xl border border-border/75 bg-transparent p-3 scrollbar-hidden sm:min-h-[440px] sm:p-5">
            {activeSection === "resumes" ? <ResumeSection activeResumeId={form.activeResumeId} editing={editing} onSelect={(id) => update("activeResumeId", id)} /> : <fieldset disabled={!editing || saving} className="min-w-0 disabled:[&_input]:cursor-default disabled:[&_input]:opacity-100 disabled:[&_textarea]:cursor-default disabled:[&_textarea]:opacity-100 disabled:[&_select]:cursor-default disabled:[&_select]:opacity-100">
              {activeSection === "basic-information" ? <BasicInformationSection draft={form} changes={changes} accountName={user?.fullName ?? ""} /> : null}
              {activeSection === "education-details" ? <EducationSection items={form.education} editing={editing} onChange={changes.education} /> : null}
              {activeSection === "skills" ? <SkillsSection value={form.skillsText} onChange={changes.skillsText} /> : null}
              {activeSection === "experience" ? <ExperienceSection value={form.experienceYears} onChange={changes.experienceYears} experiences={profile?.experiences ?? []} /> : null}
              {activeSection === "goals" ? <GoalsSection value={form.targetRole} onChange={changes.targetRole} /> : null}
              {activeSection === "preferred-locations" ? <LocationsSection value={form.locationsText} onChange={changes.locationsText} workModes={form.workModesText} onWorkModesChange={changes.workModesText} employmentTypes={form.employmentTypesText} onEmploymentTypesChange={changes.employmentTypesText} /> : null}
            </fieldset>}
          </div>
        </div>
      </div>
    </section>
  );
}
