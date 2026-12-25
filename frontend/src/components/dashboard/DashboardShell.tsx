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
import { cn } from "@/components/ui/primitives";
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
      <div className="flex min-h-screen items-center justify-center bg-[#080B12] text-[#94A3B8]">
        <div className="flex items-center gap-3 text-sm">
          <Activity size={16} className="animate-pulse text-[#60A5FA]" />
          Loading workspace...
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0B1019]">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#1E293B] px-5">
        <Brand href="/dashboard" size="default" />
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-2 text-[#94A3B8] transition-colors hover:bg-[#111827] hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X size={16} />
        </button>
      </div>

      {/* Active Project Selector */}
      <div className="border-b border-[#1E293B] px-4 py-4">
        <div className="mb-2 px-1 text-[11px] font-medium tracking-wide text-[#64748B]">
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
              className="h-10 w-full appearance-none rounded-lg border border-[#1E293B] bg-[#111827] pl-3 pr-8 text-[13px] font-medium text-white outline-none transition-colors focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/15"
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
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B]"
            />
          </div>
        ) : (
          <Link
            href="/projects/new"
            className="flex h-10 items-center justify-center rounded-lg border border-dashed border-[#334155] bg-[#111827] text-[13px] text-[#94A3B8] transition-colors hover:border-[#60A5FA] hover:text-white"
          >
            + Create project
          </Link>
        )}
      </div>

      {/* Nav sections */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {sections.map((section) => (
          <div key={section.label}>
            <div className="mb-2 px-3 text-[10px] font-semibold tracking-[0.1em] text-[#64748B]">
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
                      "group flex h-10 items-center gap-3 rounded-lg border border-transparent px-3 text-[13px] font-medium transition-colors",
                      active
                        ? "border-[#2563EB]/25 bg-[#2563EB]/10 text-white"
                        : "text-[#94A3B8] hover:bg-[#111827] hover:text-white",
                      blockedByMissingProject && "opacity-60"
                    )}
                  >
                    <Icon
                      size={14}
                      className={active ? "text-[#60A5FA]" : "text-[#64748B] group-hover:text-[#94A3B8]"}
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
      <div className="shrink-0 border-t border-[#1E293B] p-4">
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#1E293B] bg-[#111827] px-3 py-2.5">
          <div className="min-w-0">
            <div className="truncate text-[13px] font-medium text-white">
              {user.name}
            </div>
            <div className="truncate text-[11px] text-[#94A3B8]">
              {workspace?.name ?? user.email}
            </div>
          </div>
          <button
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="rounded-lg p-2 text-[#94A3B8] transition-colors hover:bg-[#1E293B] hover:text-white"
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
    <div className="min-h-screen bg-[#080B12] text-white">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] border-r border-[#1E293B] lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 lg:hidden"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="h-full w-[min(300px,88vw)] border-r border-[#1E293B] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-h-screen flex-col lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#1E293B] bg-[#080B12]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#1E293B] bg-[#111827] text-[#94A3B8] transition-colors hover:border-[#2563EB] hover:text-white lg:hidden"
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={15} />
            </button>
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[#A3E635]"
              />
              <span className="truncate text-[14px] font-medium text-[#CBD5E1]">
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
                className="hidden items-center gap-2 rounded-lg border border-[#1E293B] bg-[#111827] px-3 py-1.5 text-[11px] text-[#94A3B8] md:inline-flex"
                title="MongoDB unreachable; using persistent local dev fallback store"
              >
                <span className="h-2 w-2 rounded-full bg-[#A3E635]" />
                LOCAL DEV DB
              </span>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-8 sm:px-6 lg:px-8 xl:px-10">
          <div className="mb-8 flex flex-col justify-between gap-5 border-b border-[#1E293B] pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#64748B]">
                {eyebrow ?? "Workspace"}
              </div>
              <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.035em] text-white sm:text-[32px]">
                {title}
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
