import { Target } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProfileSectionFrame } from "@/components/profile/profile-section-frame";

export function GoalsSection({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <ProfileSectionFrame id="goals" title="Career goal" description="Set the role you want your career workspace to focus on." icon={Target}>
      <div className="max-w-xl space-y-2"><Label htmlFor="profile-target-role">Target role</Label><Input id="profile-target-role" className="bg-transparent" value={value} onChange={(event) => onChange(event.target.value)} maxLength={160} placeholder="For example, Full-Stack Developer" /><p className="text-[11px] leading-5 text-muted-foreground">This target role is the career goal currently supported by your profile.</p></div>
    </ProfileSectionFrame>
  );
}
