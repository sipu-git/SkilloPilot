"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronUp, LogOut, Settings, UserRound } from "lucide-react";
import { useAuth } from "@/features/auth/use-auth";
import { cn, getInitials } from "@/lib/utils";

export function AccountMenu({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { user, loading, isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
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
              disabled
              aria-disabled="true"
              className="flex w-full cursor-not-allowed items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm text-muted-foreground opacity-65"
            >
              <span className="inline-flex items-center gap-2.5">
                <LogOut className="size-4" />
                Log out
              </span>
              <span className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium">
                Soon
              </span>
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
