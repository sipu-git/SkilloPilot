import { BriefcaseBusiness } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfileSectionFrame } from "@/components/profile/profile-section-frame";
import type { CareerExperience } from "@/features/profile/profile.graphql";

function formatDateRange(startDate: string | null, endDate: string | null, isCurrent: boolean) {
  if (!startDate && !endDate && !isCurrent) return null;
  const format = (value: string) => new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
  return `${startDate ? format(startDate) : ""} – ${isCurrent ? "Present" : endDate ? format(endDate) : ""}`;
}

export function ExperienceSection({ value, onChange, experiences = [] }: { value: string; onChange: (value: string) => void; experiences?: CareerExperience[] }) {
  return (
    <ProfileSectionFrame id="experience" title="Experience" description="Your overall experience and professional work history." icon={BriefcaseBusiness}>
      <div className="max-w-sm space-y-2"><Label htmlFor="profile-experience">Years of experience</Label><Input id="profile-experience" className="bg-transparent" type="number" min={0} max={80} step={1} value={value} onChange={(event) => onChange(event.target.value)} placeholder="Optional" /></div>
      {experiences.length ? <div className="mt-5 space-y-3">{experiences.map((item) => <article key={item.id} className="rounded-xl border border-border/65 bg-transparent p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="text-sm font-semibold text-foreground">{item.jobTitle}</h3><p className="mt-1 text-sm text-muted-foreground">{item.companyName}{item.location ? ` · ${item.location}` : ""}</p>{item.employmentType ? <p className="mt-1 text-xs text-muted-foreground">{item.employmentType}</p> : null}</div><p className="text-right text-xs text-muted-foreground">{formatDateRange(item.startDate, item.endDate, item.isCurrent)}</p></div>{item.description ? <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{item.description}</p> : null}{item.achievements.length ? <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-muted-foreground">{item.achievements.map((achievement, index) => <li key={`${item.id}-${index}`}>{achievement}</li>)}</ul> : null}</article>)}</div> : <p className="mt-5 rounded-xl border border-border/60 p-3.5 text-xs leading-5 text-muted-foreground">No role history is saved yet. Add company, title, dates, and achievements when available.</p>}
    </ProfileSectionFrame>
  );
}
