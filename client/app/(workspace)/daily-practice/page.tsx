"use client";

import dynamic from "next/dynamic";
import { ProtectedGate } from "@/components/auth/protected-gate";
import { Skeleton } from "@/components/ui/skeleton";

const DailyPracticePage = dynamic(
  () => import("@/features/daily-practice/daily-practice-page").then((module) => module.DailyPracticePage),
  { loading: () => <Skeleton className="mx-auto my-8 h-[680px] w-[calc(100%-2rem)] max-w-6xl rounded-3xl" /> },
);

export default function DailyPracticeRoute() {
  return (
    <ProtectedGate
      title="Sign in to practice"
      description="Your daily career practice uses the skills and target role saved in your career profile."
    >
      <DailyPracticePage />
    </ProtectedGate>
  );
}
