import { Wrench } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProfileSectionFrame } from "@/components/profile/profile-section-frame";

export function SkillsSection({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <ProfileSectionFrame id="skills" title="Skills" description="Add the skills you want associated with your profile." icon={Wrench}>
      <div className="space-y-2"><Label htmlFor="profile-skills">Skills</Label><Textarea id="profile-skills" className="min-h-24 resize-y bg-transparent" value={value} onChange={(event) => onChange(event.target.value)} maxLength={4_800} placeholder="React, TypeScript, PostgreSQL" /><p className="text-[11px] leading-5 text-muted-foreground">Separate skills with commas or put one skill on each line. You can enter up to 60.</p></div>
    </ProfileSectionFrame>
  );
}
