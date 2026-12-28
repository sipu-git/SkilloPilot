import {
  BriefcaseBusiness,
  GraduationCap,
  MapPin,
  FileText,
  Target,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProfileSectionId } from "@/features/profile/profile.types";

const sections: Array<{ id: ProfileSectionId; label: string; icon: LucideIcon }> = [
  { id: "basic-information", label: "Basic information", icon: UserRound },
  { id: "education-details", label: "Education details", icon: GraduationCap },
  { id: "skills", label: "Skills", icon: Wrench },
  { id: "experience", label: "Experience", icon: BriefcaseBusiness },
  { id: "goals", label: "Goals", icon: Target },
  { id: "preferred-locations", label: "Preferred locations", icon: MapPin },
  { id: "resumes", label: "Resumes", icon: FileText },
];

export function ProfileSectionNav({
  activeSection,
  onSelect,
}: {
  activeSection: ProfileSectionId;
  onSelect: (section: ProfileSectionId) => void;
}) {
  return (
    <nav role="tablist" aria-label="Career profile sections" aria-orientation="vertical" className="-mx-1 grid gap-1 px-1 pb-1 lg:mx-0 lg:px-0">
      {sections.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          id={`profile-tab-${id}`}
          role="tab"
          aria-selected={activeSection === id}
          aria-controls="career-profile-panel"
          tabIndex={activeSection === id ? 0 : -1}
          onClick={() => onSelect(id)}
          className={cn(
            "inline-flex min-h-10 w-full items-center gap-2 rounded-xl border border-transparent px-3 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            activeSection === id
              ? "bg-accent-foreground text-card"
              : "text-muted-foreground hover:border-border/50 hover:text-foreground",
          )}
        >
          <Icon className="size-4 shrink-0" aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  );
}
