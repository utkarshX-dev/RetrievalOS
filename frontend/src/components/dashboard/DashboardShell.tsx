"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bot,
  FileText,
  FlaskConical,
  FolderKanban,
  Gauge,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareCode,
  Rocket,
  ScrollText,
  Settings,
  Workflow,
  X,
  ChevronDown,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Brand } from "@/components/ui/Brand";
import { CommandPalette } from "@/components/dashboard/CommandPalette";
import { cn, StatusBadge } from "@/components/ui/primitives";
import { useAuth } from "@/components/providers";
import { api } from "@/lib/api";
import type { Project, ProvidersResponse } from "@/types";

export default function DashboardShell({
  title,
  eyebrow,
  projectId,
  actions,
  children,
}: {
  title: string;
  eyebrow?: string;
  projectId?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, workspace, loading, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: providers } = useQuery({
    queryKey: ["providers"],
    queryFn: () => api<ProvidersResponse>("/api/v1/settings/providers"),
    enabled: !!user,
    staleTime: 60_000,
  });

  const { data: projectsData } = useQuery({
    queryKey: ["projects"],
    queryFn: () => api<{ items: Project[] }>("/api/v1/projects"),
    enabled: !!user,
  });

  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  const activeProject = projectsData?.items?.find((p) => p.id === projectId);
  const firstProjectId = projectId || projectsData?.items?.[0]?.id;

  const projectLink = (segment: string) =>
    firstProjectId ? `/projects/${firstProjectId}/${segment}` : "/projects";

  const sections: {
    label: string;
    items: {
      label: string;
      href: string;
      icon: typeof LayoutDashboard;
      needsProject?: boolean;
    }[];
  }[] = [
    {
      label: "WORKSPACE",
      items: [
        { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { label: "Projects", href: "/projects", icon: FolderKanban },
      ],
    },
    {
      label: "RAG ENGINEERING",
      items: [
        { label: "Knowledge Base", href: projectLink("knowledge-base"), icon: FileText, needsProject: true },
        { label: "Pipeline", href: projectLink("pipeline"), icon: Workflow, needsProject: true },
        { label: "Agents", href: projectLink("agents"), icon: Bot, needsProject: true },
        { label: "Experiments", href: projectLink("experiments"), icon: FlaskConical, needsProject: true },
        { label: "Evaluation", href: projectLink("evaluation"), icon: Gauge, needsProject: true },
        { label: "Playground", href: projectLink("playground"), icon: MessageSquareCode, needsProject: true },
      ],
    },
    {
      label: "DEPLOY & MONITOR",
      items: [
        { label: "Deployments", href: projectLink("deployments"), icon: Rocket, needsProject: true },
        { label: "Analytics", href: projectLink("analytics"), icon: BarChart3, needsProject: true },
        { label: "Query Logs", href: projectLink("logs"), icon: ScrollText, needsProject: true },
      ],
    },
    {
      label: "PREFERENCES",
      items: [
        { label: "Settings", href: "/settings", icon: Settings },
        { label: "API Keys", href: firstProjectId ? `/projects/${firstProjectId}/api-keys` : "/api-keys", icon: KeyRound },
      ],
    },
  ];

  const isActive = (href: string) => {
    if (href === "/dashboard") return pathname === "/dashboard";
    if (href === "/projects") return pathname === "/projects" || pathname === "/projects/new";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080808] text-[#A2A2A2]">
        <div className="flex items-center gap-3 font-mono text-[11px] tracking-[1px] uppercase">
          <Activity size={14} className="animate-pulse text-[#F4F4F4]" />
          Loading workspace...
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#121212] via-[#0B0B0B] to-[#0F0F0F] shadow-[4px_0_24px_rgba(0,0,0,0.45)]">
      <div className="flex h-[68px] shrink-0 items-center justify-between border-b-2 border-[#2E2E2E] bg-[#0F0F0F] px-4">
        <Brand href="/dashboard" size="default" />
        <button
          onClick={() => setMobileOpen(false)}
          className="text-[#777777] hover:text-[#F4F4F4] lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>
      </div>

      {/* Active Project Selector */}
      <div className="border-b border-[#202020] px-3 py-3">
        <div className="mb-1.5 px-1 font-mono text-[9px] tracking-[1px] uppercase text-[#666666]">
          Active Project
        </div>
        {projectsData?.items && projectsData.items.length > 0 ? (
          <div className="relative">
            <select
              value={firstProjectId ?? ""}
              onChange={(e) => {
                const targetId = e.target.value;
                if (!targetId) return;
                if (projectId && pathname.includes(projectId)) {
                  router.push(pathname.replace(projectId, targetId));
                } else {
                  router.push(`/projects/${targetId}/knowledge-base`);
                }
                setMobileOpen(false);
              }}
              className="h-8 w-full appearance-none rounded-[4px] border border-[#292929] bg-[#101010] pl-2.5 pr-7 text-[12px] font-medium text-[#F4F4F4] outline-none focus:border-[#555555]"
              aria-label="Select active project"
            >
              {projectsData.items.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={12}
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#777777]"
            />
          </div>
        ) : (
          <Link
            href="/projects/new"
            className="flex h-8 items-center justify-center rounded-[4px] border border-dashed border-[#353535] bg-[#101010] text-[12px] text-[#A2A2A2] hover:border-[#555555] hover:text-[#F4F4F4]"
          >
            + Create project
          </Link>
        )}
      </div>

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((section) => (
          <div key={section.label}>
            <div className="mb-1.5 px-2 font-mono text-[9px] tracking-[1px] uppercase text-[#666666]">
              {section.label}
            </div>
            <div className="space-y-0.5">
              {section.items.map(({ label, href, icon: Icon, needsProject }) => {
                const blockedByMissingProject = Boolean(needsProject && !firstProjectId);
                const active = !blockedByMissingProject && isActive(href);
                return (
                  <Link
                    key={label}
                    href={href}
                    title={blockedByMissingProject ? "Create a project first to access this feature" : undefined}
                    onClick={() => {
                      setMobileOpen(false);
                      if (blockedByMissingProject) {
                        toast.info(`Create a project first to access ${label}`, {
                          description: "RAG Engineering and Deploy & Monitor tools are scoped to an active project.",
                        });
                      }
                    }}
                    className={cn(
                      "flex h-9 items-center gap-2.5 rounded-[4px] border px-2.5 text-[12.5px] font-medium transition-all",
                      active
                        ? "border-[#3B3B3B] border-l-[3px] border-l-[#FFE600] bg-[#1C1C1C] text-[#F4F4F4] shadow-[0_2px_10px_rgba(0,0,0,0.35)]"
                        : "border-transparent text-[#A8A8A8] hover:border-[#2A2A2A] hover:bg-[#161616] hover:text-[#F4F4F4]",
                      blockedByMissingProject && "opacity-60"
                    )}
                  >
                    <Icon
                      size={14}
                      className={active ? "text-[#FFE600]" : "text-[#7A7A7A]"}
                    />
                    <span className="truncate">{label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer profile & workspace */}
      <div className="shrink-0 border-t border-[#202020] p-3">
        <div className="flex items-center justify-between gap-2 rounded-[4px] border border-[#202020] bg-[#101010] px-2.5 py-2">
          <div className="min-w-0">
            <div className="truncate text-[12px] font-medium text-[#F4F4F4]">
              {user.name}
            </div>
            <div className="truncate text-[10px] text-[#777777]">
              {workspace?.name ?? user.email}
            </div>
          </div>
          <button
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="rounded p-1.5 text-[#777777] transition-colors hover:bg-[#1B1B1B] hover:text-[#F4F4F4]"
            title="Sign out"
            aria-label="Sign out"
          >
            <LogOut size={13} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#080808] text-[#F4F4F4]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] border-r-2 border-[#2F2F2F] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="h-full w-[250px] border-r border-[#292929]"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-h-screen flex-col lg:pl-[232px]">
        <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-4 border-b-2 border-[#343434] bg-gradient-to-r from-[#101010]/98 via-[#161616]/98 to-[#101010]/98 px-4 shadow-[0_8px_28px_rgba(0,0,0,0.6),inset_0_-1px_0_rgba(255,230,0,0.18)] backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#323232] bg-[#141414] text-[#F4F4F4] transition-colors hover:border-[#FFE600] lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={15} />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="h-4 w-[3px] shrink-0 rounded-full bg-[#FFE600] shadow-[0_0_10px_rgba(255,230,0,0.55)]"
              />
              <span className="truncate text-[16px] font-semibold tracking-[-0.02em] text-[#F4F4F4] sm:text-[17px]">
                {title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <CommandPalette
              projects={projectsData?.items ?? []}
              activeProjectId={firstProjectId}
            />
            {providers?.storage_mode === "local_dev_fallback" && (
              <span
                className="hidden items-center gap-1.5 rounded-[5px] border border-[#323232] bg-[#141414] px-2.5 py-1.5 font-mono text-[9.5px] tracking-[0.6px] text-[#B0B0B0] md:inline-flex"
                title="MongoDB unreachable; using persistent local dev fallback store"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#39FF88] shadow-[0_0_6px_rgba(57,255,136,0.7)]" />
                LOCAL DEV DB
              </span>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-8">
          <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#2A2A2A] pb-6 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-mono text-[30px] font-bold uppercase leading-[36px] tracking-[0.03em] text-[#F4F4F4] sm:text-[38px] sm:leading-[44px]">
                {eyebrow ?? title}
              </h1>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
