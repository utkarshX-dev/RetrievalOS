"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import {
  BarChart3,
  Bot,
  FileText,
  FlaskConical,
  FolderKanban,
  Gauge,
  KeyRound,
  LayoutDashboard,
  MessageSquareCode,
  Plus,
  Rocket,
  ScrollText,
  Search,
  Settings,
  Workflow,
} from "lucide-react";
import type { Project } from "@/types";

export function CommandPalette({
  projects,
  activeProjectId,
}: {
  projects: Project[];
  activeProjectId?: string;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const targetProj = activeProjectId || projects[0]?.id;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden h-9 items-center gap-2.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 text-[12px] text-[var(--text-secondary)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all hover:border-[var(--accent)] hover:text-[var(--text-primary)] sm:inline-flex"
      >
        <Search size={13} className="text-[var(--accent)]" />
        <span>Quick jump</span>
        <kbd className="ml-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-main)] px-1.5 py-0.5 font-mono text-[9.5px] text-[var(--text-secondary)]">
          ⌘K
        </kbd>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/75 pt-[14vh] px-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-[540px] overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_24px_72px_rgba(0,0,0,0.45)]"
            onClick={(e) => e.stopPropagation()}
          >
            <Command className="w-full">
              <div className="flex items-center border-b border-[var(--border)] px-3.5 focus-within:border-b-[var(--border-strong)]">
                <Search size={15} className="mr-2.5 text-[#64748B]" />
                <Command.Input
                  autoFocus
                  placeholder="Jump to page, project, or action..."
                  className="h-12 w-full bg-transparent text-[13.5px] text-[#FFFFFF] placeholder:text-[#64748B] outline-none focus-visible:outline-none focus-visible:outline-offset-0"
                />
                <kbd className="rounded border border-[#1E293B] px-1.5 py-0.5 font-mono text-[9.5px] text-[#64748B]">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-[340px] overflow-y-auto p-2 text-[13px]">
                <Command.Empty className="py-8 text-center text-[12.5px] text-[#64748B]">
                  No matching commands.
                </Command.Empty>

                <Command.Group heading="Workspace" className="px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[#64748B]">
                  <Command.Item
                    onSelect={() => go("/dashboard")}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#94A3B8] aria-selected:bg-[#1E293B] aria-selected:text-[#FFFFFF]"
                  >
                    <LayoutDashboard size={14} /> Overview
                  </Command.Item>
                  <Command.Item
                    onSelect={() => go("/projects")}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#94A3B8] aria-selected:bg-[#1E293B] aria-selected:text-[#FFFFFF]"
                  >
                    <FolderKanban size={14} /> Projects
                  </Command.Item>
                  <Command.Item
                    onSelect={() => go("/projects/new")}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#94A3B8] aria-selected:bg-[#1E293B] aria-selected:text-[#2563EB]"
                  >
                    <Plus size={14} /> Create New Project
                  </Command.Item>
                  <Command.Item
                    onSelect={() => go("/settings")}
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#94A3B8] aria-selected:bg-[#1E293B] aria-selected:text-[#FFFFFF]"
                  >
                    <Settings size={14} /> Settings &amp; Providers
                  </Command.Item>
                </Command.Group>

                {targetProj && (
                  <Command.Group heading="Active Project" className="mt-2 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[#64748B]">
                    {[
                      { label: "Knowledge Base", seg: "knowledge-base", icon: FileText },
                      { label: "Pipeline Architecture", seg: "pipeline", icon: Workflow },
                      { label: "Autonomous Agents", seg: "agents", icon: Bot },
                      { label: "Evaluation", seg: "evaluation", icon: Gauge },
                      { label: "Experiments", seg: "experiments", icon: FlaskConical },
                      { label: "Playground", seg: "playground", icon: MessageSquareCode },
                      { label: "Deployments", seg: "deployments", icon: Rocket },
                      { label: "API Keys", seg: "api-keys", icon: KeyRound },
                      { label: "Analytics", seg: "analytics", icon: BarChart3 },
                      { label: "Query Logs", seg: "logs", icon: ScrollText },
                    ].map(({ label, seg, icon: Icon }) => (
                      <Command.Item
                        key={seg}
                        onSelect={() => go(`/projects/${targetProj}/${seg}`)}
                        className="flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#94A3B8] aria-selected:bg-[#1E293B] aria-selected:text-[#FFFFFF]"
                      >
                        <Icon size={14} /> {label}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {projects.length > 0 && (
                  <Command.Group heading="Switch Project" className="mt-2 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[#64748B]">
                    {projects.map((p) => (
                      <Command.Item
                        key={p.id}
                        onSelect={() => go(`/projects/${p.id}`)}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-[#94A3B8] aria-selected:bg-[#1E293B] aria-selected:text-[#FFFFFF]"
                      >
                        <span>{p.name}</span>
                        <span className="font-mono text-[10px] text-[#64748B]">{p.pipeline_status}</span>
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}
              </Command.List>
            </Command>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
