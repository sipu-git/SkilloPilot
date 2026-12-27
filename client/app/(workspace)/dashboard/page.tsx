"use client";

import dynamic from "next/dynamic";
import { ProtectedGate } from "@/components/auth/protected-gate";

const ResumeAssistant = dynamic(
  () => import("@/features/chat/components/resume-assistant").then((module) => module.ResumeAssistant),
  { loading: () => <div className="mx-auto my-8 h-[32rem] w-full max-w-3xl animate-pulse rounded-2xl bg-surface-muted/50" /> }
);

export default function DashboardPage() {
  return (
    <ProtectedGate
      title="Log in to start chatting"
      description="Sign in to share your resume, paste job descriptions, and continue your career conversations."
    >
      <ResumeAssistant />
    </ProtectedGate>
  );
}
