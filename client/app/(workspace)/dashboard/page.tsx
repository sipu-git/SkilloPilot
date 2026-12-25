"use client";

import { ProtectedGate } from "@/components/auth/protected-gate";
import { ResumeAssistant } from "@/features/chat/components/resume-assistant";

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
