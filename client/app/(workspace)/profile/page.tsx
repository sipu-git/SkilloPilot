"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

const CareerProfilePage = dynamic(
  () => import("@/features/profile/career-profile-page").then((module) => module.CareerProfilePage),
  { loading: () => <Skeleton className="mx-auto my-6 h-[680px] w-[calc(100%-2rem)] max-w-7xl rounded-3xl bg-transparent" /> },
);

export default function ProfileRoute() {
  return <CareerProfilePage />;
}
