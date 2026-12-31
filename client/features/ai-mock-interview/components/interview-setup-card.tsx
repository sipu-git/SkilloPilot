import { FileText, Mic2, Sparkles, Type } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { MockInterviewMode } from "../mock-interview.types";
import { Spinner } from "@/components/ui/spinner";

export function InterviewSetupCard({
  resumes,
  selectedResumeId,
  jobDescription,
  questionCount,
  mode,
  loading,
  resumesLoading,
  onResumeChange,
  onJobDescriptionChange,
  onQuestionCountChange,
  onModeChange,
  onStart,
}: {
  resumes: Array<{ id: string; originalName: string; status: string; isActive: boolean }>;
  selectedResumeId: string;
  jobDescription: string;
  questionCount: number;
  mode: MockInterviewMode;
  loading: boolean;
  resumesLoading: boolean;
  onResumeChange: (resumeId: string) => void;
  onJobDescriptionChange: (value: string) => void;
  onQuestionCountChange: (value: number) => void;
  onModeChange: (value: MockInterviewMode) => void;
  onStart: () => void;
}) {
  const selectedResume = resumes.find((resume) => resume.id === selectedResumeId);
  const resumeReady = selectedResume?.status === "READY";
  const canStart = resumeReady && jobDescription.trim().length >= 80 && !loading;

  return (
    <Card className="overflow-hidden border-primary/15 shadow-[0_18px_55px_rgba(18,32,56,0.08)]">
      <CardHeader className="gap-3 border-b border-border/70 bg-gradient-to-br from-accent/60 via-card/80 to-card">
        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary" aria-hidden="true">
          <Sparkles className="size-5" />
        </div>
        <div>
          <CardTitle className="text-xl">Set up your mock interview</CardTitle>
          <CardDescription className="mt-1 max-w-2xl">
            SkillPilot uses the resume you select and the job description to prepare role-specific questions.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 p-5 sm:p-6">
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-foreground">Choose your practice format</legend>
          <div className="grid gap-3 sm:grid-cols-2" role="group" aria-label="Interview answer format">
            {([
              { value: "TEXT", label: "Text interview", description: "Write each answer and get feedback on its content.", Icon: Type },
              { value: "VOICE", label: "Voice interview", description: "Speak your answer and review communication feedback too.", Icon: Mic2 },
            ] as const).map(({ value, label, description, Icon }) => {
              const selected = mode === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  disabled={loading}
                  onClick={() => onModeChange(value)}
                  className={`flex min-h-24 items-start gap-3 rounded-xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60 ${selected ? "border-primary/50 bg-accent/55 shadow-sm" : "border-border/70 bg-surface/60 hover:border-primary/25 hover:bg-surface-muted/40"}`}
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${selected ? "bg-primary text-primary-foreground" : "bg-accent text-primary"}`}>
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-foreground">{label}</span>
                    <span className="mt-1 block text-xs leading-5 text-muted-foreground">{description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <section aria-labelledby="interview-resume-label" className="space-y-3 rounded-xl border border-border bg-surface/70 p-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary" aria-hidden="true">
              <FileText className="size-4" />
            </div>
            <div className="min-w-0">
              <h3 id="interview-resume-label" className="text-sm font-semibold text-foreground">Choose a resume</h3>
              <p className="mt-0.5 text-xs text-muted-foreground">Questions will be personalized using this resume and the job description.</p>
            </div>
          </div>

          {resumes.length > 0 ? (
            <div className="space-y-2">
              <label htmlFor="mock-interview-resume" className="text-sm font-medium text-foreground">Resume from your career profile</label>
              <select
                id="mock-interview-resume"
                value={selectedResumeId}
                onChange={(event) => onResumeChange(event.target.value)}
                disabled={resumesLoading || loading}
                aria-describedby="mock-interview-resume-help"
                className="h-11 w-full rounded-lg border border-input bg-surface px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
              >
                <option value="" disabled>Select a resume</option>
                {resumes.map((resume) => (
                  <option key={resume.id} value={resume.id} disabled={resume.status !== "READY"}>
                    {resume.originalName}{resume.isActive ? " · Active" : ""} · {resume.status === "READY" ? "Ready" : resume.status.replaceAll("_", " ").toLowerCase()}
                  </option>
                ))}
              </select>
              <p id="mock-interview-resume-help" className="text-xs leading-5 text-muted-foreground">
                {resumeReady
                  ? "This resume is ready for analysis. Other resumes are available when their processing finishes."
                  : "Choose a resume marked Ready. Resumes still processing cannot be used yet."}
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border px-3 py-3 text-sm text-muted-foreground">
              {resumesLoading ? "Loading your career profile resumes…" : "No resumes are available in your career profile yet."}
              {!resumesLoading ? (
                <Link href="/profile" className="ml-1 inline-flex min-h-8 items-center font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  Add a resume
                </Link>
              ) : null}
            </div>
          )}
        </section>

        <div className="space-y-2">
          <label htmlFor="mock-interview-job-description" className="text-sm font-medium text-foreground">
            Job description <span className="text-destructive" aria-hidden="true">*</span>
          </label>
          <Textarea
            id="mock-interview-job-description"
            value={jobDescription}
            onChange={(event) => onJobDescriptionChange(event.target.value)}
            placeholder="Paste the job description you’re preparing for…"
            aria-describedby="mock-interview-jd-help mock-interview-jd-count"
            aria-required="true"
            maxLength={30_000}
            className="min-h-48 resize-y"
          />
          <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground">
            <p id="mock-interview-jd-help">Use at least 80 characters so the interview can be tailored to the role.</p>
            <p id="mock-interview-jd-count" aria-live="polite">{jobDescription.length.toLocaleString()} / 30,000</p>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border/70 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <label htmlFor="mock-interview-question-count" className="text-sm font-medium text-foreground">
              Interview length
            </label>
            <select
              id="mock-interview-question-count"
              value={questionCount}
              onChange={(event) => onQuestionCountChange(Number(event.target.value))}
              className="h-10 min-w-48 rounded-lg border border-input bg-surface px-3 text-sm text-foreground shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {[5, 8, 10, 12].map((count) => (
                <option key={count} value={count}>{count} questions</option>
              ))}
            </select>
          </div>
          <Button type="button" onClick={onStart} disabled={!canStart} className="min-h-11 sm:min-w-52">
            {loading ? <span><Spinner />Preparing your interview…</span> : "Start mock interview"}
            {!loading ? <Sparkles aria-hidden="true" /> : null}
          </Button>
        </div>
        <p className="text-xs leading-5 text-muted-foreground">
          Your answers and feedback are private to your account. You can leave and resume an in-progress session later.
        </p>
      </CardContent>
    </Card>
  );
}
