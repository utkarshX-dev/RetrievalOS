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

  const sections = [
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
    <div className="flex h-full flex-col bg-[#0B0B0B]">
      <div className="flex h-[64px] shrink-0 items-center justify-between border-b border-[#202020] px-4">
        <Brand href="/dashboard" size="sm" />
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
              {section.items.map(({ label, href, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-[4px] px-2 text-[12.5px] font-medium transition-colors",
                      active
                        ? "bg-[#202020] text-[#F4F4F4]"
                        : "text-[#A2A2A2] hover:bg-[#141414] hover:text-[#F4F4F4]"
                    )}
                  >
                    <Icon
                      size={14}
                      className={active ? "text-[#F4F4F4]" : "text-[#777777]"}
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
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] border-r border-[#292929] lg:block">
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
        <header className="sticky top-0 z-20 flex h-[64px] items-center justify-between gap-4 border-b border-[#292929] bg-[#080808]/95 px-4 backdrop-blur-sm sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#292929] text-[#F4F4F4] lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={15} />
            </button>
            <div className="flex items-center gap-2 font-mono text-[11px] text-[#777777] min-w-0">
              <span className="hidden sm:inline truncate">
                {workspace?.name ?? "Workspace"}
              </span>
              {activeProject && (
                <>
                  <span className="hidden sm:inline text-[#444444]">/</span>
                  <Link
                    href={`/projects/${activeProject.id}`}
                    className="truncate text-[#F4F4F4] hover:underline"
                  >
                    {activeProject.name}
                  </Link>
                </>
              )}
              {eyebrow && (
                <>
                  <span className="text-[#444444]">/</span>
                  <span className="truncate uppercase tracking-[0.8px]">
                    {eyebrow}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <CommandPalette
              projects={projectsData?.items ?? []}
              activeProjectId={firstProjectId}
            />
            {providers?.storage_mode === "local_dev_fallback" && (
              <span
                className="hidden rounded-[4px] border border-[#292929] bg-[#101010] px-2 py-1 font-mono text-[9.5px] tracking-[0.5px] text-[#777777] md:inline-flex"
                title="MongoDB unreachable; using persistent local dev fallback store"
              >
                LOCAL DEV DB
              </span>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-8">
          <div className="mb-7 flex flex-col justify-between gap-4 border-b border-[#202020] pb-6 sm:flex-row sm:items-end">
            <div>
              {eyebrow && (
                <div className="mb-2 font-mono text-[10px] tracking-[1.15px] uppercase text-[#858585]">
                  {eyebrow}
                </div>
              )}
              <h1 className="text-[28px] font-medium leading-[34px] tracking-[-1.1px] text-[#F4F4F4] sm:text-[32px]">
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
