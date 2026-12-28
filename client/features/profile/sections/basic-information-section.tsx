import { FileText, Link2, UserRound } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ProfileSectionFrame } from "@/components/profile/profile-section-frame";
import type { ProfileFieldChange, ProfileDraft } from "@/features/profile/profile.types";

export function BasicInformationSection({
  draft,
  changes,
  accountName,
}: {
  draft: ProfileDraft;
  changes: ProfileFieldChange;
  accountName: string;
}) {
  return (
    <ProfileSectionFrame id="basic-information" title="Basic information" description="Your professional identity, current role, and profile links." icon={FileText}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2"><Label htmlFor="profile-display-name">Preferred name</Label><Input id="profile-display-name" className="bg-transparent" value={draft.displayName} onChange={(event) => changes.displayName(event.target.value)} maxLength={120} placeholder={accountName || "How should we address you?"} /></div>
        <div className="space-y-2"><Label htmlFor="profile-headline">Professional headline</Label><Input id="profile-headline" className="bg-transparent" value={draft.headline} onChange={(event) => changes.headline(event.target.value)} maxLength={180} placeholder="Full-stack developer building reliable web products" /></div>
        <div className="space-y-2"><Label htmlFor="profile-current-title">Current or recent title</Label><Input id="profile-current-title" className="bg-transparent" value={draft.currentTitle} onChange={(event) => changes.currentTitle(event.target.value)} maxLength={160} placeholder="Software Developer" /></div>
        <div className="space-y-2"><Label htmlFor="profile-industry">Industry</Label><Input id="profile-industry" className="bg-transparent" value={draft.industry} onChange={(event) => changes.industry(event.target.value)} maxLength={120} placeholder="Software / SaaS" /></div>
        <div className="space-y-2 md:col-span-2"><Label htmlFor="profile-summary">Professional summary</Label><Textarea id="profile-summary" className="min-h-28 resize-y bg-transparent" value={draft.professionalSummary} onChange={(event) => changes.professionalSummary(event.target.value)} maxLength={5000} placeholder="Summarize your experience, strengths, and the work you want to do." /><p className="text-[11px] text-muted-foreground">Keep this factual and based on your real experience.</p></div>
        <div className="space-y-2"><Label htmlFor="profile-linkedin">LinkedIn profile</Label><div className="relative"><Link2 aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="profile-linkedin" type="url" className="bg-transparent pl-9" value={draft.linkedinUrl} onChange={(event) => changes.linkedinUrl(event.target.value)} maxLength={512} placeholder="https://linkedin.com/in/your-name" /></div></div>
        <div className="space-y-2"><Label htmlFor="profile-github">GitHub profile</Label><div className="relative"><UserRound aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="profile-github" type="url" className="bg-transparent pl-9" value={draft.githubUrl} onChange={(event) => changes.githubUrl(event.target.value)} maxLength={512} placeholder="https://github.com/your-name" /></div></div>
        <div className="space-y-2 md:col-span-2"><Label htmlFor="profile-portfolio">Portfolio or personal website</Label><Input id="profile-portfolio" type="url" className="bg-transparent" value={draft.portfolioUrl} onChange={(event) => changes.portfolioUrl(event.target.value)} maxLength={512} placeholder="https://your-portfolio.example" /></div>
      </div>
    </ProfileSectionFrame>
  );
}
