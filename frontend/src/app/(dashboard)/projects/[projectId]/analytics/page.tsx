"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { Card, Select, Skeleton } from "@/components/ui/primitives";
import { api } from "@/lib/api";
import type { AnalyticsResponse } from "@/types";

export default function AnalyticsPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const [days, setDays] = useState(14);

  const { data, isLoading } = useQuery({
    queryKey: ["analytics", projectId, days],
    queryFn: () =>
      api<AnalyticsResponse>(`/api/v1/projects/${projectId}/analytics?days=${days}`),
  });

  return (
    <DashboardShell
      title="Analytics"
      eyebrow="MONITORING & USAGE"
      projectId={projectId}
      actions={
        <Select
          value={days}
          onChange={(e) => setDays(Number(e.target.value))}
          className="w-[150px] h-8 text-[12px]"
          aria-label="Time window"
        >
          <option value={7}>Last 7 days</option>
          <option value={14}>Last 14 days</option>
          <option value={30}>Last 30 days</option>
          <option value={90}>Last 90 days</option>
        </Select>
      }
    >
      {isLoading || !data ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: "Total Queries", v: data.total_queries.toLocaleString() },
              { k: "Avg / P95 Latency", v: `${data.avg_latency_ms} / ${data.p95_latency_ms} ms` },
              { k: "Failed / Unanswered", v: `${data.failed_queries} / ${data.unanswered_queries}` },
              { k: "Est. Cost", v: `$${data.estimated_cost_usd.toFixed(5)}` },
            ].map((m) => (
              <Card key={m.k} className="p-4">
                <div className="text-[11px] text-[#94A3B8]">{m.k}</div>
                <div className="mt-2.5 text-[24px] font-medium tracking-[-0.6px] text-[#FFFFFF]">
                  {m.v}
                </div>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[14px] font-medium text-[#FFFFFF]">Query Volume</h2>
                <span className="font-mono text-[10px] text-[#64748B]">LAST {days}D</span>
              </div>
              <div className="h-[230px]">
                {data.volume_series.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-[12px] text-[#64748B]">
                    No query activity in selected period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.volume_series}>
                      <CartesianGrid stroke="#1E293B" vertical={false} />
                      <XAxis dataKey="date" stroke="#64748B" fontSize={10} />
                      <YAxis stroke="#64748B" fontSize={10} />
                      <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid #1E293B", fontSize: 11 }} />
                      <Bar dataKey="queries" fill="#2563EB" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            <Card className="p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[14px] font-medium text-[#FFFFFF]">Latency Trend (ms)</h2>
                <span className="font-mono text-[10px] text-[#64748B]">
                  P50 {data.p50_latency_ms} ms
                </span>
              </div>
              <div className="h-[230px]">
                {data.volume_series.length === 0 ? (
                  <div className="flex h-full items-center justify-center text-[12px] text-[#64748B]">
                    No latency data in selected period
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data.volume_series}>
                      <CartesianGrid stroke="#1E293B" vertical={false} />
                      <XAxis dataKey="date" stroke="#64748B" fontSize={10} />
                      <YAxis stroke="#64748B" fontSize={10} />
                      <Tooltip contentStyle={{ background: "#1E293B", border: "1px solid #1E293B", fontSize: 11 }} />
                      <Line type="monotone" dataKey="avg_latency_ms" stroke="#2563EB" strokeWidth={1.8} dot={{ fill: "#60A5FA", r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="p-5">
              <h2 className="mb-3 border-b border-[#1E293B] pb-2.5 text-[13.5px] font-medium text-[#FFFFFF]">
                Common Queries
              </h2>
              {data.common_queries.length === 0 ? (
                <div className="py-6 text-[12px] text-[#64748B]">No queries recorded yet.</div>
              ) : (
                <div className="space-y-2 text-[12px]">
                  {data.common_queries.map((q) => (
                    <div key={q.query} className="flex justify-between gap-2 text-[#94A3B8]">
                      <span className="truncate">{q.query}</span>
                      <span className="font-mono text-[#FFFFFF]">{q.count}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 border-b border-[#1E293B] pb-2.5 text-[13.5px] font-medium text-[#FFFFFF]">
                Unanswered Questions
              </h2>
              {data.unanswered_list.length === 0 ? (
                <div className="py-6 text-[12px] text-[#64748B]">None detected.</div>
              ) : (
                <div className="space-y-2 text-[12px] text-[#94A3B8]">
                  {data.unanswered_list.map((q, i) => (
                    <div key={i} className="truncate">{q.query}</div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5">
              <h2 className="mb-3 border-b border-[#1E293B] pb-2.5 text-[13.5px] font-medium text-[#FFFFFF]">
                Feedback &amp; Tokens
              </h2>
              <div className="space-y-2.5 font-mono text-[11.5px]">
                <div className="flex justify-between"><span className="text-[#64748B]">Positive</span><span className="text-[#FFFFFF]">{data.positive_feedback}</span></div>
                <div className="flex justify-between"><span className="text-[#64748B]">Negative</span><span className="text-[#FFFFFF]">{data.negative_feedback}</span></div>
                <div className="flex justify-between"><span className="text-[#64748B]">Total Tokens</span><span className="text-[#FFFFFF]">{data.total_tokens.toLocaleString()}</span></div>
              </div>
              <p className="mt-4 border-t border-[#1E293B] pt-3 text-[11px] text-[#64748B]">
                {data.cost_basis}
              </p>
            </Card>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
