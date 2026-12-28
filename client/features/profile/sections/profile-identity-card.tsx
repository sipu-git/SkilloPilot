import { UserRound } from "lucide-react";

function initialsFor(fullName: string, email: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length > 1) return `${parts[0][0]}${parts.at(-1)?.[0]}`.toUpperCase();
  if (parts[0]) return parts[0].slice(0, 2).toUpperCase();
  return email.slice(0, 2).toUpperCase();
}

export function ProfileIdentityCard({
  fullName,
  email,
}: {
  fullName: string;
  email: string;
}) {
  const initials = initialsFor(fullName, email);

  return (
    <section className="rounded-2xl border border-border/75 bg-transparent p-4 sm:p-5">
      <div className="flex flex-col items-center text-center">
        <div className="grid size-20 place-items-center rounded-full border border-border/80 bg-transparent font-display text-xl font-semibold text-primary">
          {initials || <UserRound className="size-7" />}
        </div>
        <h2 className="mt-3 max-w-full truncate font-display text-base font-semibold text-foreground">{fullName || "Your profile"}</h2>
        <p className="mt-1 max-w-full break-all text-xs text-muted-foreground">{email}</p>
        <span className="mt-3 rounded-full border border-border/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">Personal career profile</span>
      </div>
    </section>
  );
}
