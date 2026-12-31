export { cn } from "cn"

export function getInitials(fullName?: string | null, email?: string | null): string {
  const name = fullName?.trim();

  if (name) {
    const parts = name.split(/\s+/).filter(Boolean);
    const initials = parts.length > 1
      ? `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`
      : parts[0]?.slice(0, 2) ?? "";

    if (initials) return initials.toUpperCase();
  }

  const emailPrefix = email?.trim().split("@")[0];
  return emailPrefix?.slice(0, 2).toUpperCase() || "SP";
}
