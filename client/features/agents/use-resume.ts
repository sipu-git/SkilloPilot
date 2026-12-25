"use client";

import { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { resumeIdCleared, resumeIdSet } from "@/features/agents/resume-slice";

export function useResume() {
  const dispatch = useAppDispatch();
  const resumeId = useAppSelector((state) => state.resume.resumeId);
  const setResumeId = useCallback((id: string) => dispatch(resumeIdSet(id)), [dispatch]);
  const clearResumeId = useCallback(() => dispatch(resumeIdCleared()), [dispatch]);
  return { resumeId, setResumeId, clearResumeId };
}
