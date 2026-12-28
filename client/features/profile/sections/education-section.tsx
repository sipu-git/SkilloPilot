"use client";

import { GraduationCap, Info, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfileSectionFrame } from "@/components/profile/profile-section-frame";
import type { CareerEducation } from "@/features/profile/profile.graphql";
import type { CareerEducationDraft } from "@/features/profile/profile.types";

function formatDateRange(startDate: string | null, endDate: string | null) {
  if (!startDate && !endDate) return null;
  const format = (value: string) => {
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", timeZone: "UTC" }).format(date);
  };
  return `${startDate ? format(startDate) : ""} – ${endDate ? format(endDate) : "Present"}`;
}

export function EducationSection({
  items,
  editing,
  onChange,
}: {
  items: CareerEducationDraft[];
  editing: boolean;
  onChange: (items: CareerEducationDraft[]) => void;
}) {
  function addEducation() {
    onChange([...items, {
      clientId: crypto.randomUUID(),
      institution: "",
      degree: "",
      fieldOfStudy: "",
      startDate: "",
      endDate: "",
      grade: "",
    }]);
  }

  function updateItem(clientId: string, field: keyof Omit<CareerEducationDraft, "clientId">, value: string) {
    onChange(items.map((item) => item.clientId === clientId ? { ...item, [field]: value } : item));
  }

  function removeItem(clientId: string) {
    onChange(items.filter((item) => item.clientId !== clientId));
  }

  return (
    <ProfileSectionFrame id="education-details" title="Education details" description="Degrees and academic details included in your career profile." icon={GraduationCap}>
      {editing ? <div className="space-y-4">
        {items.map((item, index) => <article key={item.clientId} className="rounded-xl border border-border/65 bg-transparent p-4">
          <div className="mb-4 flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-foreground">Education {index + 1}</h3><Button type="button" variant="ghost" size="sm" onClick={() => removeItem(item.clientId)} aria-label={`Remove education ${index + 1}`}><Trash2 className="size-4 text-destructive" />Remove</Button></div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2"><Label htmlFor={`education-institution-${item.clientId}`}>Institution <span aria-hidden="true">*</span></Label><Input id={`education-institution-${item.clientId}`} value={item.institution} onChange={(event) => updateItem(item.clientId, "institution", event.target.value)} maxLength={180} placeholder="University or institution" required /></div>
            <div className="space-y-2"><Label htmlFor={`education-degree-${item.clientId}`}>Degree or qualification</Label><Input id={`education-degree-${item.clientId}`} value={item.degree} onChange={(event) => updateItem(item.clientId, "degree", event.target.value)} maxLength={160} placeholder="Master of Computer Applications" /></div>
            <div className="space-y-2"><Label htmlFor={`education-field-${item.clientId}`}>Field of study</Label><Input id={`education-field-${item.clientId}`} value={item.fieldOfStudy} onChange={(event) => updateItem(item.clientId, "fieldOfStudy", event.target.value)} maxLength={160} placeholder="Computer Applications" /></div>
            <div className="space-y-2"><Label htmlFor={`education-start-${item.clientId}`}>Start date</Label><Input id={`education-start-${item.clientId}`} type="date" value={item.startDate} onChange={(event) => updateItem(item.clientId, "startDate", event.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor={`education-end-${item.clientId}`}>End date</Label><Input id={`education-end-${item.clientId}`} type="date" value={item.endDate} onChange={(event) => updateItem(item.clientId, "endDate", event.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor={`education-grade-${item.clientId}`}>Grade or result</Label><Input id={`education-grade-${item.clientId}`} value={item.grade} onChange={(event) => updateItem(item.clientId, "grade", event.target.value)} maxLength={80} placeholder="Optional" /></div>
          </div>
        </article>)}
        {items.length === 0 ? <div className="flex items-start gap-3 rounded-xl border border-border/60 p-3.5"><Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><p className="text-xs leading-5 text-muted-foreground">Add your degree, institution, dates, and result. You can add more than one education entry.</p></div> : null}
        <Button type="button" variant="outline" onClick={addEducation} disabled={items.length >= 20}><Plus className="size-4" />Add education</Button>
        {items.length >= 20 ? <p className="text-xs text-muted-foreground">You can save up to 20 education entries.</p> : null}
      </div> : items.length ? <div className="space-y-3">{items.map((item) => <article key={item.clientId} className="rounded-xl border border-border/65 bg-transparent p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h3 className="text-sm font-semibold text-foreground">{item.degree || item.fieldOfStudy || "Education"}</h3><p className="mt-1 text-sm text-muted-foreground">{item.institution}</p>{item.fieldOfStudy && item.degree ? <p className="mt-1 text-xs text-muted-foreground">{item.fieldOfStudy}</p> : null}</div><div className="text-right text-xs text-muted-foreground">{formatDateRange(item.startDate || null, item.endDate || null)}{item.grade ? <p className="mt-1">{item.grade}</p> : null}</div></div></article>)}</div> : <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-transparent p-3.5"><Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><p className="text-xs leading-5 text-muted-foreground">No education entries are saved yet. Choose Edit profile to add a degree and institution.</p></div>}
    </ProfileSectionFrame>
  );
}

export function educationToDraft(items: CareerEducation[]): CareerEducationDraft[] {
  return items.map((item) => ({
    clientId: item.id,
    institution: item.institution,
    degree: item.degree ?? "",
    fieldOfStudy: item.fieldOfStudy ?? "",
    startDate: item.startDate ?? "",
    endDate: item.endDate ?? "",
    grade: item.grade ?? "",
  }));
}
