"use client";

import dynamic from "next/dynamic";
import { ProtectedGate } from "@/components/auth/protected-gate";
import { Skeleton } from "@/components/ui/skeleton";

const MockInterviewPage = dynamic(
  () => import("@/features/ai-mock-interview/mock-interview-page").then((module) => module.MockInterviewPage),
  {
    loading: () => <Skeleton className="mx-auto my-8 h-[680px] w-[calc(100%-2rem)] max-w-7xl rounded-3xl" />,
  },
);

export default function InterviewRoute() {
  return (
    <ProtectedGate
      title="Sign in to practice interviews"
      description="Use your saved career profile and active resume to prepare for a role-specific mock interview."
    >
      <MockInterviewPage />
    </ProtectedGate>
  );
}
