"use client";

import { useState, type ReactNode } from "react";
import { useMutation } from "@apollo/client/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu, BookOpenCheck, MessageSquare, Mic2, PanelLeftClose, PanelLeftOpen, SquarePen, Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useChat } from "@/features/chat/use-chat";
import { DELETE_CAREER_CONVERSATION } from "@/features/agents/agents.graphql";
import { BrandMark } from "@/components/states/feedback-states";
import { AccountMenu } from "@/components/layout/account-menu";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup,
  SidebarGroupLabel, SidebarHeader, SidebarProvider, useSidebar
} from "@/components/ui/sidebar";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "../ui/separator";

const toolNavItems = [
  { label: "Daily practice", href: "/pratices-quizes", icon: BookOpenCheck },
  { label: "AI Interview", href: "/mock-interview", icon: Mic2 },
] as const;

function SidebarInnerContent({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { threads, activeThreadId, createNewThread, selectThread, deleteThread } = useChat();
  const [deleteCareerConversation] = useMutation<{ deleteCareerConversation: boolean }, { id: string }>(DELETE_CAREER_CONVERSATION);

  function handleNewChat() {
    createNewThread();
    if (pathname !== "/dashboard") {
      router.push("/dashboard");
    }
    onNavigate?.();
  }

  function handleSelectThread(id: string) {
    selectThread(id);
    if (pathname !== "/dashboard") {
      router.push("/dashboard");
    }
    onNavigate?.();
  }

  async function handleDeleteThread(threadId: string) {
    const thread = threads.find((item) => item.id === threadId);
    if (!thread) return;

    try {
      if (thread.serverConversationId) {
        const result = await deleteCareerConversation({
          variables: { id: thread.serverConversationId },
        });
        if (!result.data?.deleteCareerConversation) return;
      }
      deleteThread(thread.id);
    } catch (error) {
      console.error("Could not delete the conversation.", error);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleNewChat}
        title={collapsed ? "New chat" : undefined}
        className={cn(
          "mb-3 flex w-full items-center gap-2.5 rounded-xl bg-sidebar-active px-3 py-2.5 text-sm font-medium text-sidebar-active-fg shadow-xs transition-all hover:opacity-92 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
          collapsed && "justify-center px-2"
        )}
      >
        <SquarePen className="size-4 shrink-0 text-sidebar-active-icon" />
        {!collapsed ? <span>New chat</span> : null}
      </button>

      <SidebarGroup className="pb-1">
        {!collapsed ? <SidebarGroupLabel>Tools</SidebarGroupLabel> : null}
        <nav aria-label="Tools" className="space-y-2">
          {toolNavItems.map(({ label, href, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                onClick={() => onNavigate?.()}
                title={collapsed ? label : undefined}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm transition-colors",
                  collapsed && "justify-center px-2",
                  isActive
                    ? "bg-accent font-medium text-accent-foreground"
                    : "text-muted-foreground hover:bg-surface-muted/60 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" />
                {!collapsed ? <span>{label}</span> : null}
              </Link>
            );
          })}
        </nav>
      </SidebarGroup>
      <Separator orientation="horizontal" className="my-3" />
      {!collapsed ? (
        <SidebarGroup className="flex-1">
          <SidebarGroupLabel>Recents</SidebarGroupLabel>
          {threads.length === 0 ? (
            <p className="px-2.5 py-2 text-xs leading-relaxed text-muted-foreground/80">
              Your conversations will appear here as you chat.
            </p>
          ) : (
            <ul className="space-y-0.5" aria-label="Recent conversations">
              {threads.map((thread) => {
                const isActive = thread.id === activeThreadId && pathname === "/dashboard";
                return (
                  <li key={thread.id} className="group relative flex items-center">
                    <button
                      type="button"
                      onClick={() => handleSelectThread(thread.id)}
                      className={cn(
                        "flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 pr-8 text-left text-sm transition-colors cursor-pointer",
                        isActive
                          ? "bg-surface-muted font-medium text-foreground"
                          : "text-muted-foreground hover:bg-surface-muted/60 hover:text-foreground"
                      )}
                    >
                      <MessageSquare className="size-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{thread.title}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteThread(thread.id)}
                      aria-label={`Delete conversation ${thread.title}`}
                      className="absolute right-1.5 inline-flex size-6 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:bg-surface hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </SidebarGroup>
      ) : null}
    </>
  );
}

function WorkspaceChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { collapsed, toggleSidebar } = useSidebar();
  const { activeThread } = useChat();
  const [mobileOpen, setMobileOpen] = useState(false);

  const headerTitle = pathname === "/profile"
    ? "Career profile"
    : pathname === "/settings"
      ? "Settings"
      : pathname === "/daily-practice"
        ? "Daily practice"
        : pathname === "/interview"
          ? "AI Interview"
          : activeThread?.title || "New chat";

  return (
    <div className="flex h-dvh w-full max-w-full overflow-hidden">
      {/* Minimal Claude-style collapsible desktop sidebar */}
      <Sidebar>
        <SidebarHeader className={cn("justify-between", collapsed && "justify-center px-2")}>
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <BrandMark />
            {!collapsed ? (
              <span className="truncate font-display text-sm font-bold tracking-tight text-foreground">
                SkillPilot
              </span>
            ) : null}
          </Link>
          {!collapsed ? (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Collapse sidebar"
              className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"
            >
              <PanelLeftClose className="size-4" />
            </button>
          ) : null}
        </SidebarHeader>

        <SidebarContent>
          {collapsed ? (
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Expand sidebar"
              className="mx-auto mb-3 flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"
            >
              <PanelLeftOpen className="size-4" />
            </button>
          ) : null}
          <SidebarInnerContent collapsed={collapsed} />
        </SidebarContent>

        <SidebarFooter>
          <AccountMenu collapsed={collapsed} />
        </SidebarFooter>
      </Sidebar>

      {/* Main chat canvas */}
      <div className="flex h-dvh min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-sidebar/75 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
              <DialogTrigger asChild>
                <button
                  type="button"
                  aria-label="Open conversations"
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground hover:bg-surface-muted lg:hidden"
                >
                  <Menu className="size-4" />
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogTitle className="flex items-center gap-2.5 pr-8">
                  <BrandMark />
                  <span>SkillPilot</span>
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Your recent conversations and account menu
                </DialogDescription>
                <div className="mt-4 flex flex-1 flex-col overflow-y-auto">
                  <SidebarInnerContent collapsed={false} onNavigate={() => setMobileOpen(false)} />
                </div>
                <div className="mt-4 border-t border-border pt-3">
                  <AccountMenu onNavigate={() => setMobileOpen(false)} />
                </div>
              </DialogContent>
            </Dialog>

            <h1 className="truncate font-display text-sm font-semibold text-foreground sm:text-base">
              {headerTitle}
            </h1>
          </div>

          <ThemeToggle />
        </header>

        <main id="main-content" className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden px-4 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <WorkspaceChrome>{children}</WorkspaceChrome>
    </SidebarProvider>
  );
}
