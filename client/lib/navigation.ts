import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  FileText,
  Sparkles,
  GitCompareArrows,
  Compass,
  TrendingUp,
  Mic,
  Settings,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  icon: LucideIcon;
  connected: boolean;
  mobilePrimary?: boolean;
}

export const APP_NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    shortLabel: "Home",
    description: "Session overview and API status",
    icon: LayoutDashboard,
    connected: true,
    mobilePrimary: true,
  },
  {
    href: "/assistant",
    label: "Resume Assistant",
    shortLabel: "Assistant",
    description: "Ask questions about an indexed resume",
    icon: Sparkles,
    connected: true,
    mobilePrimary: true,
  },
  {
    href: "/job-match",
    label: "Job Match",
    shortLabel: "Match",
    description: "Compare resume evidence to a job description",
    icon: GitCompareArrows,
    connected: true,
    mobilePrimary: true,
  },
  {
    href: "/resumes",
    label: "Resumes",
    shortLabel: "Resumes",
    description: "Listing & upload API unavailable",
    icon: FileText,
    connected: false,
    mobilePrimary: true,
  },
  {
    href: "/roadmap",
    label: "Roadmap",
    shortLabel: "Roadmap",
    description: "Career roadmap API unavailable",
    icon: Compass,
    connected: false,
  },
  {
    href: "/progress",
    label: "Progress",
    shortLabel: "Progress",
    description: "Progress tracking API unavailable",
    icon: TrendingUp,
    connected: false,
  },
  {
    href: "/interview",
    label: "Interview Prep",
    shortLabel: "Interview",
    description: "Interview prep API unavailable",
    icon: Mic,
    connected: false,
  },
  {
    href: "/settings",
    label: "Settings",
    shortLabel: "Settings",
    description: "Account details & session notes",
    icon: Settings,
    connected: true,
  },
];

export const MOBILE_PRIMARY_NAV = APP_NAV_ITEMS.filter((item) => item.mobilePrimary);
