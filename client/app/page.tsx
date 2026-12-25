import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  FileText,
  MessageSquare,
  Sparkles,
} from "lucide-react";
import { LandingHeader } from "@/components/landing/landing-header";
import { Button } from "@/components/ui/button";

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: FileText,
    title: "Share your resume",
    description:
      "Attach your resume directly inside the chat whenever you want feedback or help tailoring your story.",
  },
  {
    step: "02",
    icon: Briefcase,
    title: "Paste a job description",
    description:
      "Add the role you’re interested in right beside your message—no separate forms or confusing screens.",
  },
  {
    step: "03",
    icon: MessageSquare,
    title: "Continue the conversation",
    description:
      "Ask follow-up questions, explore matching skills, spot gaps, and refine your answers in one calm chat.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <LandingHeader />

      <main id="main-content" className="flex-1">
        {/* Clean, warm, human-focused hero */}
        <section className="mx-auto flex max-w-4xl flex-col items-center px-4 pb-20 pt-16 text-center sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-xs">
            <Sparkles className="size-3.5 text-primary" />
            Your personal career assistant
          </span>

          <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl lg:text-[56px]">
            Prepare for your next role in one simple conversation.
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            SkillPilot helps you understand how your experience lines up with any job description,
            find the strongest keywords from your resume, and get clear answers you can actually use.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="lg" className="px-6">
              <Link href="/dashboard">
                Start chatting
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="px-6">
              <Link href="/signup">Create free account</Link>
            </Button>
          </div>
        </section>

        {/* Simple 3-step visual strip */}
        <section
          aria-label="How SkillPilot works"
          className="border-t border-border bg-surface-subtle/60 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-5xl space-y-10 px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-xl space-y-2 text-center">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Everything happens in one chat
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                No dashboards to learn and no complicated menus. Just bring your resume and the role
                you’re targeting.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {HOW_IT_WORKS.map(({ step, icon: Icon, title, description }) => (
                <div
                  key={step}
                  className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-[0_1px_2px_rgba(18,32,56,0.03)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">{step}</span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-lg font-semibold text-foreground">{title}</h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
          <p>SkillPilot — Thoughtful career guidance</p>
          <div className="flex items-center gap-5">
            <Link href="/login" className="hover:text-foreground">
              Log in
            </Link>
            <Link href="/signup" className="hover:text-foreground">
              Create account
            </Link>
            <Link href="/dashboard" className="hover:text-foreground">
              Open chat
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
