import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatSimilarity(similarity: number): string {
  if (!Number.isFinite(similarity)) return "N/A";
  return `${Math.round(similarity * 100)}%`;
}

export function getInitials(fullName?: string | null, email?: string | null): string {
  const source = (fullName?.trim() || email?.trim() || "SP").split(/[\s@._-]+/).filter(Boolean);
  if (source.length >= 2) {
    return `${source[0][0]}${source[1][0]}`.toUpperCase();
  }
  return source[0].slice(0, 2).toUpperCase();
}
