import { UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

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
    <Card>
      <CardContent className="flex flex-col items-center p-5 text-center sm:p-6">
        <div className="grid size-20 place-items-center rounded-full border-2 border-primary/20 bg-accent font-display text-xl font-semibold text-accent-foreground shadow-xs">
          {initials || <UserRound className="size-7" />}
        </div>
        <h2 className="mt-3.5 max-w-full truncate font-display text-base font-semibold text-foreground">
          {fullName || "Your profile"}
        </h2>
        <p className="mt-1 max-w-full break-all text-xs text-muted-foreground">{email}</p>
        <Badge variant="accent" className="mt-3.5">
          Personal career profile
        </Badge>
      </CardContent>
    </Card>
  );
}
