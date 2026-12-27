"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApolloClient, useMutation } from "@apollo/client/react";
import { ChevronUp, LogOut, Settings, UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/use-auth";
import { cn, getInitials } from "@/lib/utils";
import { SIGN_OUT_MUTATION } from "@/features/auth/auth.graphql";
import { useAppDispatch } from "@/lib/redux/hooks";
import { sessionResolved } from "@/features/auth/auth-slice";
import { parseApolloError } from "@/lib/graphql-errors";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

export function AccountMenu({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { user, loading, isAuthenticated } = useAuth();
  const client = useApolloClient();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [signOut, { loading: signingOut }] = useMutation(SIGN_OUT_MUTATION);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!isAuthenticated || !user) {
    return (
      <Link
        href="/login"
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-surface-muted/80",
          collapsed && "justify-center"
        )}
        title={collapsed ? "Log in" : undefined}
      >
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-muted text-muted-foreground">
          <UserRound className="size-4" />
        </span>
        {!collapsed ? (
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-medium text-foreground">
              {loading ? "Loading…" : "Log in"}
            </p>
          </div>
        ) : null}
      </Link>
    );
  }

  const initials = getInitials(user.fullName, user.email);
  const displayName = user.fullName?.trim() || user.email;

  async function handleSignOut() {
    setLogoutError(null);
    try {
      await signOut();
      dispatch(sessionResolved(null));
      await client.clearStore();
      setConfirmLogout(false);
      onNavigate?.();
      router.replace("/login");
    } catch (error) {
      setLogoutError(parseApolloError(error, "Could not log out. Please try again.").message);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        title={collapsed ? displayName : undefined}
        className={cn(
          "flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-surface-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
          collapsed && "justify-center"
        )}
      >
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-semibold text-accent-foreground">
          {initials}
        </span>
        {!collapsed ? (
          <>
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-medium text-foreground">{displayName}</p>
              <p className="truncate text-[11px] text-muted-foreground">{user.email}</p>
            </div>
            <ChevronUp
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
                open && "rotate-180"
              )}
            />
          </>
        ) : null}
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Account menu"
          className={cn(
            "absolute z-50 w-60 rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[0_12px_32px_rgba(18,32,56,0.14)]",
            collapsed ? "bottom-0 left-full ml-2" : "bottom-full left-0 mb-2"
          )}
        >
          <div className="border-b border-border px-3 py-2">
            <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>

          <div className="py-1">
            <Link
              href="/settings#profile"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted"
            >
              <UserRound className="size-4 text-muted-foreground" />
              Profile
            </Link>
            <Link
              href="/settings"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onNavigate?.();
              }}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-foreground transition-colors hover:bg-surface-muted"
            >
              <Settings className="size-4 text-muted-foreground" />
              Settings
            </Link>
          </div>

          <div className="border-t border-border pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => { setOpen(false); setConfirmLogout(true); }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-destructive/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <LogOut className="size-4" />
              Log out
            </button>
          </div>
        </div>
      ) : null}

      <Dialog open={confirmLogout} onOpenChange={(next) => { if (!signingOut) setConfirmLogout(next); }}>
        <DialogContent closeLabel="Close logout confirmation" className="inset-y-auto left-1/2 top-1/2 h-auto w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-surface p-6 shadow-xl">
          <div className="space-y-2 pr-8">
            <DialogTitle>Log out of SkillPilot?</DialogTitle>
            <DialogDescription>You can sign back in at any time. Your saved conversations and career profile will remain in your account.</DialogDescription>
          </div>
          {logoutError ? <p role="alert" className="mt-4 rounded-lg bg-destructive/5 px-3 py-2 text-sm text-destructive">{logoutError}</p> : null}
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" disabled={signingOut} onClick={() => setConfirmLogout(false)}>Cancel</Button>
            <Button type="button" variant="destructive" disabled={signingOut} onClick={() => void handleSignOut()}>
              <LogOut className="size-4" />{signingOut ? "Logging out…" : "Log out"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
