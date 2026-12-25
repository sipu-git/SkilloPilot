import Link from "next/link";
import type { ReactNode } from "react";
import { CheckCircle2, FileSearch, MessageSquare } from "lucide-react";
import { BrandMark } from "@/components/states/feedback-states";

const HIGHLIGHTS = [
  {
    icon: FileSearch,
    title: "Understand your fit clearly",
    description: "See which skills in your resume match a role and where you can strengthen your story.",
  },
  {
    icon: MessageSquare,
    title: "One calm conversation",
    description: "Attach your resume, paste a job description, and ask follow-up questions naturally.",
  },
  {
    icon: CheckCircle2,
    title: "Private by design",
    description: "Your account is protected with a secure session so only you can access your workspace.",
  },
];

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh w-full grid-cols-1 bg-background lg:grid-cols-12">
      {/* Calm editorial brand panel on desktop */}
      <div className="hidden flex-col justify-between bg-[#122038] p-10 text-[#f6f4ef] lg:col-span-5 lg:flex xl:p-14">
        <Link href="/" className="inline-flex w-fit items-center gap-3 rounded-lg">
          <BrandMark className="inline-flex size-9 items-center justify-center rounded-xl bg-white/10 text-[#5eead4]" />
          <div className="leading-tight">
            <p className="font-display text-base font-bold tracking-tight">SkillPilot</p>
            <p className="text-xs text-white/65">Career Assistant</p>
          </div>
        </Link>

        <div className="max-w-md space-y-8">
          <div className="space-y-3">
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-tight">
              Clarity and confidence for every application.
            </h2>
            <p className="text-sm leading-relaxed text-white/75">
              Compare your resume against any job description and get helpful, honest guidance—all
              in one simple chat.
            </p>
          </div>

          <ul className="space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, title: itemTitle, description }) => (
              <li key={itemTitle} className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10 text-[#5eead4]">
                  <Icon className="size-4" />
                </span>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-white">{itemTitle}</p>
                  <p className="text-xs leading-relaxed text-white/65">{description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-white/50">SkillPilot · Built for job seekers</p>
      </div>

      {/* Form panel */}
      <main
        id="main-content"
        className="flex flex-col items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7"
      >
        <div className="w-full max-w-[420px]">
          <Link href="/" className="mb-8 inline-flex items-center gap-2.5 lg:hidden">
            <BrandMark />
            <span className="font-display text-base font-bold tracking-tight text-foreground">
              SkillPilot
            </span>
          </Link>

          <div className="space-y-1.5">
            <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-surface p-5 shadow-[0_1px_3px_rgba(18,32,56,0.05)] sm:p-7">
            {children}
          </div>

          <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div>
        </div>
      </main>
    </div>
  );
}
