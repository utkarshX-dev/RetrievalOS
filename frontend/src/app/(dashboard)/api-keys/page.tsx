"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { EmptyState, LinkButton } from "@/components/ui/primitives";
import { KeyRound } from "lucide-react";
import { api } from "@/lib/api";
import type { Project } from "@/types";

export default function ApiKeysRedirectPage() {
  const router = useRouter();
  const { data, isLoading } = useQuery({
    queryKey: ["projects"],
    queryFn: () => api<{ items: Project[] }>("/api/v1/projects"),
  });

  useEffect(() => {
    if (data?.items?.[0]) {
      router.replace(`/projects/${data.items[0].id}/api-keys`);
    }
  }, [data, router]);

  return (
    <DashboardShell title="API Keys" eyebrow="PREFERENCES">
      {!isLoading && !data?.items?.length && (
        <EmptyState
          icon={KeyRound}
          title="Create a project first"
          description="API keys are scoped to individual projects to enforce strict vector and document isolation."
          action={<LinkButton href="/projects/new" arrow>Create Project</LinkButton>}
        />
      )}
    </DashboardShell>
  );
}
