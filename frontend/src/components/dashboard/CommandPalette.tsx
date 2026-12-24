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
        className="hidden h-9 items-center gap-2.5 rounded-[6px] border border-[#323232] bg-[#141414] px-3 text-[12px] text-[#B0B0B0] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-all hover:border-[#FFE600]/60 hover:bg-[#1A1A1A] hover:text-[#F4F4F4] sm:inline-flex"
      >
        <Search size={13} className="text-[#FFE600]" />
        <span>Quick jump</span>
        <kbd className="ml-1.5 rounded-[4px] border border-[#323232] bg-[#0B0B0B] px-1.5 py-0.5 font-mono text-[9.5px] text-[#B0B0B0]">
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
            className="w-full max-w-[540px] overflow-hidden rounded-[6px] border-2 border-[#353535] bg-[#0B0B0B] shadow-[8px_8px_0px_#141414]"
            onClick={(e) => e.stopPropagation()}
          >
            <Command className="w-full">
              <div className="flex items-center border-b border-[#232323] px-3.5">
                <Search size={15} className="mr-2.5 text-[#777777]" />
                <Command.Input
                  autoFocus
                  placeholder="Jump to page, project, or action..."
                  className="h-12 w-full bg-transparent text-[13.5px] text-[#F4F4F4] placeholder:text-[#666666] outline-none"
                />
                <kbd className="rounded border border-[#292929] px-1.5 py-0.5 font-mono text-[9.5px] text-[#777777]">
                  ESC
                </kbd>
              </div>

              <Command.List className="max-h-[340px] overflow-y-auto p-2 text-[13px]">
                <Command.Empty className="py-8 text-center text-[12.5px] text-[#777777]">
                  No matching commands.
                </Command.Empty>

                <Command.Group heading="Workspace" className="px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[#666666]">
                  <Command.Item
                    onSelect={() => go("/dashboard")}
                    className="flex cursor-pointer items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[#BDBDBD] aria-selected:bg-[#1B1B1B] aria-selected:text-[#F4F4F4]"
                  >
                    <LayoutDashboard size={14} /> Overview
                  </Command.Item>
                  <Command.Item
                    onSelect={() => go("/projects")}
                    className="flex cursor-pointer items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[#BDBDBD] aria-selected:bg-[#1B1B1B] aria-selected:text-[#F4F4F4]"
                  >
                    <FolderKanban size={14} /> Projects
                  </Command.Item>
                  <Command.Item
                    onSelect={() => go("/projects/new")}
                    className="flex cursor-pointer items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[#BDBDBD] aria-selected:bg-[#1B1B1B] aria-selected:text-[#FFE600]"
                  >
                    <Plus size={14} /> Create New Project
                  </Command.Item>
                  <Command.Item
                    onSelect={() => go("/settings")}
                    className="flex cursor-pointer items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[#BDBDBD] aria-selected:bg-[#1B1B1B] aria-selected:text-[#F4F4F4]"
                  >
                    <Settings size={14} /> Settings &amp; Providers
                  </Command.Item>
                </Command.Group>

                {targetProj && (
                  <Command.Group heading="Active Project" className="mt-2 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[#666666]">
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
                        className="flex cursor-pointer items-center gap-2.5 rounded-[4px] px-2.5 py-2 text-[#BDBDBD] aria-selected:bg-[#1B1B1B] aria-selected:text-[#F4F4F4]"
                      >
                        <Icon size={14} /> {label}
                      </Command.Item>
                    ))}
                  </Command.Group>
                )}

                {projects.length > 0 && (
                  <Command.Group heading="Switch Project" className="mt-2 px-2 py-1 font-mono text-[9.5px] uppercase tracking-[0.8px] text-[#666666]">
                    {projects.map((p) => (
                      <Command.Item
                        key={p.id}
                        onSelect={() => go(`/projects/${p.id}`)}
                        className="flex cursor-pointer items-center justify-between rounded-[4px] px-2.5 py-2 text-[#BDBDBD] aria-selected:bg-[#1B1B1B] aria-selected:text-[#F4F4F4]"
                      >
                        <span>{p.name}</span>
                        <span className="font-mono text-[10px] text-[#777777]">{p.pipeline_status}</span>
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
