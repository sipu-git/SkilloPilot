import { MapPin } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ProfileSectionFrame } from "@/components/profile/profile-section-frame";

export function LocationsSection({
  value,
  onChange,
  workModes,
  onWorkModesChange,
  employmentTypes,
  onEmploymentTypesChange,
}: {
  value: string;
  onChange: (value: string) => void;
  workModes: string;
  onWorkModesChange: (value: string) => void;
  employmentTypes: string;
  onEmploymentTypesChange: (value: string) => void;
}) {
  return (
    <ProfileSectionFrame id="preferred-locations" title="Work preferences" description="Choose your preferred locations, work arrangement, and employment type." icon={MapPin}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2"><Label htmlFor="profile-locations">Preferred locations</Label><Textarea id="profile-locations" className="min-h-20 resize-y bg-transparent" value={value} onChange={(event) => onChange(event.target.value)} maxLength={1_200} placeholder="Bengaluru, Remote" /><p className="text-[11px] leading-5 text-muted-foreground">Add up to 10 locations separated by commas or new lines.</p></div>
        <div className="space-y-2"><Label htmlFor="profile-work-modes">Work arrangement</Label><Textarea id="profile-work-modes" className="min-h-20 resize-y bg-transparent" value={workModes} onChange={(event) => onWorkModesChange(event.target.value)} maxLength={200} placeholder="Remote, Hybrid, On-site" /><p className="text-[11px] text-muted-foreground">Use Remote, Hybrid, or On-site.</p></div>
        <div className="space-y-2"><Label htmlFor="profile-employment-types">Employment type</Label><Textarea id="profile-employment-types" className="min-h-20 resize-y bg-transparent" value={employmentTypes} onChange={(event) => onEmploymentTypesChange(event.target.value)} maxLength={240} placeholder="Full-time, Contract" /><p className="text-[11px] text-muted-foreground">For example, full-time, contract, or internship.</p></div>
      </div>
    </ProfileSectionFrame>
  );
}
